#!/usr/bin/env node
// End-to-end: the real built app in headless Chromium, talking (JSONP and
// sendBeacon) to the real backend/Code.gs running on the in-memory sheet
// mock. No real network: this script answers every request.
//
// Scenarios:
//   1. practice without signing in logs nothing
//   2. signed-in practice: every question (all four formats, right and
//      wrong) becomes exactly one attempt row, delivered by the normal
//      20-second timer; TimeLog's correct total matches the attempt log;
//      the leaderboard still shows the student
//   3. closing the page mid-session: the queued attempts still arrive, once,
//      whether the beacon gets through or (3b) every beacon is lost
//   4. the recap's "Try one" is logged
//   5. new app + old backend: nothing breaks, attempts wait in the queue,
//      then arrive once the backend is updated
//   6. auto-update: a new build is picked up, but never mid-session
//   7. mirror-style load (the app document.write()-ten into an iframe, the
//      way the Apps Script mirror serves it): the attempt log works there
//   8. the mastery view: only the preview account sees it; one row per
//      Unit 4 concept (declared concepts, grouped under topic headings)
//      with the right band; answers not uploaded yet count, and aren't
//      double-counted once they upload
//   9. adaptive practice: off for everyone but the preview account; for it,
//      a weak concept comes up 5x as often as a mastered one, each question
//      really is from the concept it's labelled with, answers feed the
//      session without double counting, and "Practice my weak spots" asks
//      only for weak and shaky concepts
//
// Needs Playwright with Chromium installed:
//   NODE_PATH=/path/to/node_modules node tests/test_attempts_browser.js
// Without Playwright it prints SKIP and exits 0.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { loadBackend } = require('./gas_mock');

let pw;
try { pw = require('playwright'); } catch (e) {
  console.log('SKIP: browser tests need Playwright (NODE_PATH=/path/to/node_modules node tests/test_attempts_browser.js)');
  process.exit(0);
}

const BASE = path.join(__dirname, '..');
const SRC = fs.readFileSync(path.join(BASE, 'backend', 'Code.gs'), 'utf8');
const BASELINE_COMMIT = '7a8db5b';
const API = 'https://backend.test/exec';
const APP = 'https://app.test/geometry-study/';
const MIRROR = 'https://mirror.test/exec';

let fails = 0, passes = 0;
const check = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL:', msg); } };
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want),
  `${msg}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (fn()) return true; await sleep(150); }
  return fn();
}

function build(api) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gs-e2e-'));
  for (const f of ['build.py', 'template.html', 'client.js']) fs.copyFileSync(path.join(BASE, f), path.join(tmp, f));
  fs.cpSync(path.join(BASE, 'topics'), path.join(tmp, 'topics'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'backend.json'), JSON.stringify({ api }));
  execFileSync('python3', ['-I', path.join(tmp, 'build.py')], { stdio: 'ignore' });
  const html = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
  fs.rmSync(tmp, { recursive: true, force: true });
  return html;
}
function newBackend(src, sheets) {
  const be = loadBackend(src, { seed: Date.now() & 0xffff, props: { PUSH_KEY: 'k' }, sheets });
  if (!sheets) be.get({ action: 'setup' });
  return be;
}
const attemptRows = (st) => (st.be.sheet('Attempts') || [[]]).slice(1);
const timeTotals = (st, name) => (st.be.sheet('TimeLog') || []).slice(1).filter((r) => r[0] === name)
  .reduce((a, r) => ({ seconds: a.seconds + r[2], correct: a.correct + r[3] }), { seconds: 0, correct: 0 });

async function harness(browser, opts = {}) {
  const ctx = await browser.newContext();
  const st = { be: newBackend(opts.backendSrc || SRC), html: opts.html, calls: [], errors: [], blocked: [] };
  await ctx.route(() => true, (route) => { st.blocked.push(route.request().url()); return route.abort(); });
  await ctx.route((u) => u.href.startsWith(API), async (route) => {
    const req = route.request();
    const params = Object.fromEntries(new URL(req.url()).searchParams);
    if (opts.dropBeacons && req.method() === 'POST') { st.dropped = (st.dropped || 0) + 1; return route.abort(); }
    if (st.failLogAttempts && params.action === 'logAttempts' && params.callback)
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: `${params.callback}({"ok":false,"error":"down"});` });
    const r = req.method() === 'POST' ? st.be.post(params) : st.be.get(params);
    st.calls.push({ method: req.method(), action: params.action, re: params.re, urlLen: req.url().length,
      result: r.jsonp !== undefined ? r.jsonp.replace(/^[^(]*\(|\);$/g, '') : JSON.stringify(r) });
    if (r.jsonp !== undefined) return route.fulfill({ status: 200, contentType: 'application/javascript', body: r.jsonp });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(r) });
  });
  await ctx.route((u) => u.href.startsWith(APP), (route) => route.fulfill({ status: 200, contentType: 'text/html', body: st.html }));
  await ctx.route((u) => u.href.startsWith(MIRROR), (route) => route.fulfill({ status: 200, contentType: 'text/html', body:
    '<!doctype html><html><body style="margin:0"><iframe id="f" style="width:100%;height:100vh;border:0"></iframe><script>' +
    'var d=document.getElementById("f").contentDocument;d.open();d.write(' +
    JSON.stringify(st.html).replace(/<\/script/gi, '<\\/script') + ');d.close();</script></body></html>' }));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => st.errors.push(String(e)));
  return { ctx, page, st };
}

async function signUp(f, first, li) {
  await f.evaluate(() => nav('signup'));
  await f.fill('#fname', first);
  await f.fill('#lini', li);
  await f.click('#signinbtn');
  await f.waitForFunction(() => ME && ME.token, null, { timeout: 10000 });
}
async function startPractice(f, pool) {
  await f.evaluate((p) => startPractice(p, 'E2E'), pool);
  await f.waitForSelector('#s-practice.on');
}
// Answer the current practice question through the UI, right or wrong on
// purpose; returns what the attempt log should record for it.
async function answerOne(f, wrong) {
  const q = await f.evaluate(() => {
    const c = PR.current;
    return c && { kind: c.kind, topic: c.topic, concept: c.kind === 'flash' ? 'vocab' : ((c.p || c.pv || {}).concept || c.topic),
      tag: document.getElementById('ptag').textContent,
      ans: c.p ? c.p.answer : null, ansText: c.p ? c.p.choices[c.p.answer] : null,
      n: c.p ? c.p.choices.length : 0, steps: c.pv ? c.pv.steps.map((s) => ({ answer: s.answer, n: s.options.length })) : null };
  });
  if (!q) throw new Error('no current question');
  if (q.kind === 'mc') {
    await f.locator('#answers .btn').nth(wrong ? (q.ans + 1) % q.n : q.ans).click();
  } else if (q.kind === 'exact') {
    await f.fill('#exactin', wrong ? 'zzz' : q.ansText);
    await f.click('#exactbtn');
  } else if (q.kind === 'flash') {
    await f.click('.flash');
    await f.click(wrong ? '#gstill' : '#gknow');
  } else if (q.kind === 'prove') {
    for (let i = 0; i < q.steps.length; i++) {
      await f.waitForFunction((i) => PR.current && PR.current.step === i && document.querySelector('#preason' + i + '.active'), i);
      const s = q.steps[i];
      if (wrong && i === 0) await f.locator('#ropts .ropt').nth((s.answer + 1) % s.n).click();
      await f.locator('#ropts .ropt').nth(s.answer).click();
    }
  }
  await f.waitForSelector('#prnext', { state: 'visible' });
  return { topic: q.topic, concept: q.concept, tag: q.tag, kind: q.kind, ok: wrong ? 0 : 1 };
}
async function answerMany(f, count, pattern) {
  const out = [];
  for (let i = 0; i < count; i++) { out.push(await answerOne(f, pattern(i))); await f.click('#prnext'); }
  return out;
}
// The mastery screen's chip and stat for answers oks (1/0, oldest first),
// worked out here independently: newest counts 1, each older 0.85x.
function expectRow(oks) {
  if (!oks.length) return ['Not started', 'No answers yet'];
  let num = 0, den = 0, w = 1, streak = 0;
  for (let i = oks.length - 1; i >= 0; i--) { num += w * oks[i]; den += w; w *= 0.85; }
  for (let i = oks.length - 1; i >= 0 && oks[i]; i--) streak++;
  const pct = Math.round(100 * num / den);
  const band = pct < 70 ? 'Weak' : (pct > 85 && streak >= 3 ? 'Mastered' : 'Shaky');
  let stat = pct + '% · ' + oks.length + (oks.length === 1 ? ' try' : ' tries');
  if (pct > 85 && streak < 3) stat += ' · get ' + (3 - streak) + ' more right in a row';
  return [band, stat];
}
const queueLen = (f) => f.evaluate(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length);

(async () => {
  const HTML = build(API);
  const browser = await pw.chromium.launch();
  const allErrors = [];
  try {
    // ---- 1. not signed in: nothing logged ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      await startPractice(page, ['triangle-angle-sum', 'proofs-intro']);
      await answerMany(page, 6, (i) => i % 2 === 1);
      await page.evaluate(() => flushAttempts(false));
      await sleep(500);
      check(!st.calls.some((c) => c.action === 'logAttempts'), 'anonymous practice sends no attempts');
      eq(await queueLen(page), 0, 'anonymous practice queues nothing');
      eq(attemptRows(st).length, 0, 'anonymous practice stores nothing');
      allErrors.push(...st.errors);
      await ctx.close();
    }

    // ---- 2-4. signed-in practice, page close, Try one ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      await signUp(page, 'Tess', 'Q');
      // proofs-intro has the prove format; parallel-transversals' numeric
      // answers make typed (exact) questions common.
      await startPractice(page, ['triangle-angle-sum', 'proofs-intro', 'parallel-transversals']);
      const expected = [], seen = { mc: 0, exact: 0, flash: 0, prove: 0 };
      for (let i = 0; i < 200 && (expected.length < 30 || Object.values(seen).some((v) => v < 2)); i++) {
        const r = await answerOne(page, i % 3 === 2);
        expected.push(r); seen[r.kind]++;
        await page.click('#prnext');
      }
      check(Object.values(seen).every((v) => v >= 2), `all four formats exercised ${JSON.stringify(seen)}`);
      console.log(`  info: answered ${expected.length} questions ${JSON.stringify(seen)}, ${expected.filter((e) => !e.ok).length} wrong on purpose`);
      // No manual flush: the 20-second timer has to deliver everything.
      await waitFor(() => attemptRows(st).length >= expected.length, 50000);
      const rows = attemptRows(st);
      eq(rows.length, expected.length, 'one row per answered question');
      eq(rows.map((r) => [r[0], r[3], r[4], r[5], r[6]]), expected.map((e) => ['Tess Q.', e.topic, e.concept, e.kind, e.ok]),
        'rows match the answers in order (name, topic, concept, kind, correct)');
      check(expected.some((e) => e.concept === 'vocab') && expected.some((e) => e.topic === 'triangle-angle-sum' && !['vocab', 'triangle-angle-sum'].includes(e.concept))
        && expected.some((e) => e.concept === 'proofs-intro'), 'concepts logged: flashcards as vocab, tagged topics by concept, untagged by topic');
      check(expected.every((e) => !/ · /.test(e.tag)), 'no adaptive concept labels for other students');
      check(new Set(rows.map((r) => r[7])).size === rows.length, 'no duplicate attempt ids');
      check(rows.every((r, i) => typeof r[1] === 'number' && (i === 0 || r[1] >= rows[i - 1][1])), 'timestamps are numbers, in order');
      const sends = st.calls.filter((c) => c.action === 'logAttempts');
      check(sends.length >= 2, `batched into several requests (${sends.length})`);
      check(Math.max(...sends.map((c) => c.urlLen)) < 2000, `request URLs stay short (max ${Math.max(...sends.map((c) => c.urlLen))})`);

      await page.locator('#s-practice button', { hasText: 'End session' }).click();
      const wantCorrect = expected.filter((e) => e.ok).length;
      await waitFor(() => timeTotals(st, 'Tess Q.').correct === wantCorrect, 10000);
      const tt = timeTotals(st, 'Tess Q.');
      eq(tt.correct, wantCorrect, 'TimeLog correct total matches the attempt log');
      check(tt.seconds > 0, 'TimeLog seconds still recorded');
      await page.evaluate(() => nav('board'));
      await page.waitForSelector('#boardrows .brow', { timeout: 10000 });
      check((await page.textContent('#boardrows')).includes('Tess Q.'), 'leaderboard lists the student');
      eq(await queueLen(page), 0, 'queue empty once delivered');

      // 3. close the page with attempts still queued
      const before = attemptRows(st).length;
      await startPractice(page, ['triangle-angle-sum']);
      const late = await answerMany(page, 4, (i) => i === 1);
      const nc = st.calls.length;
      await page.goto('about:blank'); // page hidden + pagehide -> sendBeacon
      const viaBeacon = await waitFor(() => attemptRows(st).length >= before + late.length, 3000);
      await page.goto(APP); // the next visit confirms them (or delivers them, if the beacon was lost)
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length === 0, null, { timeout: 12000 });
      console.log(`  info: attempts queued at page close arrived ${viaBeacon ? 'via sendBeacon, then were confirmed' : 'on the next visit (beacon lost)'}`);
      const after = attemptRows(st);
      eq(after.length, before + late.length, 'attempts queued at page close arrive exactly once');
      eq(after.slice(before).map((r) => [r[3], r[5], r[6]]), late.map((e) => [e.topic, e.kind, e.ok]), 'late attempts are the right ones');
      check(new Set(after.map((r) => r[7])).size === after.length, 'still no duplicate ids');
      const resend = st.calls.slice(nc).filter((c) => c.action === 'logAttempts' && c.method === 'GET');
      check(resend.length >= 1 && resend[0].re === '1', 'next visit re-sends beaconed attempts with re=1');
      if (viaBeacon && resend[0]) check(/"dup":4/.test(resend[0].result), `the confirming re-send stored nothing new (${resend[0].result})`);

      // 4. the recap's "Try one"
      await page.evaluate(() => startRecap('triangle-angle-sum'));
      for (let i = 0; i < 80 && !(await page.$('#tryone')); i++) await page.click('#recapnext');
      const kind = await page.evaluate(() => TRY.kind);
      if (kind === 'mc') await page.locator('#tanswers .btn').nth(await page.evaluate(() => TRY.p.answer)).click();
      else { await page.fill('#texact', await page.evaluate(() => TRY.p.choices[TRY.p.answer])); await page.click('#tcheck'); }
      const n0 = attemptRows(st).length;
      await page.evaluate(() => flushAttempts(false));
      await waitFor(() => attemptRows(st).length === n0 + 1, 5000);
      const tr = attemptRows(st).slice(-1)[0] || [];
      eq([tr[3], tr[4], tr[5], tr[6]], ['triangle-angle-sum', await page.evaluate(() => TRY.p.concept), kind, 1], 'recap "Try one" logged, with its concept');
      allErrors.push(...st.errors);
      check(st.blocked.length === 0, `no unexpected network requests (${st.blocked.slice(0, 3).join(', ')})`);
      await ctx.close();
    }

    // ---- 3b. every beacon lost: the next visit still delivers, once ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML, dropBeacons: true });
      await page.goto(APP);
      await signUp(page, 'Wren', 'T');
      await startPractice(page, ['triangle-angle-sum']);
      const ex = await answerMany(page, 3, (i) => i === 0);
      const queued = await queueLen(page), rowsAtClose = attemptRows(st).length; // the 20 s timer may have sent some
      await page.goto('about:blank');
      await sleep(1000);
      check(queued > 0 && st.dropped > 0 && attemptRows(st).length === rowsAtClose,
        `beacons for the ${queued} still-queued attempts were sent and lost (${st.dropped} dropped)`);
      await page.goto(APP);
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length === 0, null, { timeout: 12000 });
      eq(attemptRows(st).map((r) => [r[0], r[3], r[5], r[6]]), ex.map((e) => ['Wren T.', e.topic, e.kind, e.ok]),
        'with every beacon lost, the next visit delivers each attempt exactly once');
      allErrors.push(...st.errors);
      await ctx.close();
    }

    // ---- 5. new app, old backend, then backend updated ----
    let baseline = null;
    try { baseline = execFileSync('git', ['show', `${BASELINE_COMMIT}:backend/Code.gs`], { cwd: BASE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch (e) { /* */ }
    if (!baseline) console.log('SKIP: old-backend scenario (baseline commit not available)');
    else {
      const { ctx, page, st } = await harness(browser, { html: HTML, backendSrc: baseline });
      await page.goto(APP);
      await signUp(page, 'Olga', 'P');
      await startPractice(page, ['classifying-triangles']);
      const ex = await answerMany(page, 6, (i) => i === 2);
      await page.evaluate(() => flushAttempts(false));
      await waitFor(() => st.calls.some((c) => c.action === 'logAttempts'), 5000);
      check(st.calls.some((c) => c.action === 'logAttempts' && /unknown action/.test(c.result)), 'old backend answers "unknown action"');
      eq(await queueLen(page), 6, 'attempts stay queued while the backend is old');
      await page.locator('#s-practice button', { hasText: 'End session' }).click();
      await waitFor(() => timeTotals(st, 'Olga P.').correct === 5, 8000);
      eq(timeTotals(st, 'Olga P.').correct, 5, 'logTime unaffected with the old backend');
      await page.waitForFunction(() => !AQ_BUSY); // the end-of-session send to the old backend has come back
      st.be = newBackend(SRC, st.be.sheetsStore); // paste new Code.gs, deploy new version
      // No manual flush: the regular 20-second timer picks the queue up.
      await waitFor(() => attemptRows(st).length === 6, 25000);
      eq(attemptRows(st).map((r) => [r[0], r[3], r[5], r[6]]), ex.map((e) => ['Olga P.', e.topic, e.kind, e.ok]), 'queued attempts arrive once the backend is updated');
      eq(await queueLen(page), 0, 'queue drained after the update');
      allErrors.push(...st.errors);
      await ctx.close();
    }

    // ---- 6. auto-update still works, and still waits for the session ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      const id1 = await page.evaluate(() => window.__BUILD_ID__);
      await signUp(page, 'Uma', 'R');
      await startPractice(page, ['triangle-angle-sum']);
      const ex = await answerMany(page, 2, () => false);
      st.html = HTML.replace(`__BUILD_ID__="${id1}"`, '__BUILD_ID__="0123456789ab"');
      await page.evaluate(() => window.dispatchEvent(new Event('focus')));
      await sleep(2500);
      eq(await page.evaluate(() => [window.__BUILD_ID__, document.querySelector('#s-practice.on') !== null]), [id1, true],
        'no reload in the middle of a practice session');
      await page.locator('#s-practice button', { hasText: 'End session' }).click();
      let id2 = null;
      for (let i = 0; i < 40 && id2 !== '0123456789ab'; i++) {
        await sleep(250);
        try { id2 = await page.evaluate(() => window.__BUILD_ID__); } catch (e) { /* page reloading */ }
      }
      eq(id2, '0123456789ab', 'new build applied automatically after the session');
      check(await page.evaluate(() => !!(ME && ME.token)), 'still signed in after the auto-update');
      await waitFor(() => attemptRows(st).length === ex.length, 8000);
      eq(attemptRows(st).length, ex.length, 'attempts from before the update were delivered');
      allErrors.push(...st.errors);
      await ctx.close();
    }

    // ---- 7. mirror-style load ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(MIRROR);
      await page.waitForFunction(() => document.getElementById('f').contentWindow.ME !== undefined);
      const f = page.frames().find((fr) => fr !== page.mainFrame());
      await signUp(f, 'Vic', 'S');
      await startPractice(f, ['proofs-intro']);
      const ex = await answerMany(f, 5, (i) => i === 0);
      await f.evaluate(() => flushAttempts(false));
      await waitFor(() => attemptRows(st).length === ex.length, 8000);
      eq(attemptRows(st).map((r) => [r[0], r[3], r[5], r[6]]), ex.map((e) => ['Vic S.', e.topic, e.kind, e.ok]), 'mirror-style: attempts logged');
      await f.evaluate(() => nav('board'));
      await f.waitForSelector('#s-board.on');
      await f.evaluate(() => goBack());
      await sleep(300);
      check(await f.evaluate(() => !!document.querySelector('.screen.on') && location.href !== 'about:blank'), 'mirror-style: in-app back keeps the app loaded');
      allErrors.push(...st.errors);
      await ctx.close();
    }

    // ---- 8. mastery view: only the preview account, per concept, current ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      await signUp(page, 'Tess', 'Q');
      check(!(await page.isVisible('#masterycard')), 'other students do not see My Mastery');
      await page.evaluate(() => nav('mastery'));
      await page.waitForSelector('#s-home.on');
      check(!(await page.isVisible('#s-mastery')), 'other students sent home from #/mastery');
      allErrors.push(...st.errors);
      await ctx.close();
    }
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      check(!(await page.isVisible('#masterycard')), 'signed out: no My Mastery card');
      await signUp(page, 'oliver', 'H');
      check(await page.isVisible('#masterycard'), 'oliver H. sees My Mastery on the home screen');
      check(!(await page.$('#signinwrap')), 'the sign-up button goes away once signed up');
      const endSession = () => page.locator('#s-practice button', { hasText: 'End session' }).click();
      await startPractice(page, ['classifying-triangles']);
      const answered = await answerMany(page, 6, () => false);   // all right
      await endSession();
      await startPractice(page, ['triangle-angle-sum']);
      answered.push(...await answerMany(page, 5, () => true));   // all wrong
      await endSession();
      await page.evaluate(() => nav(''));
      await page.click('#masterycard');
      await page.waitForSelector('#masteryrows .mrow');
      const readView = () => page.$$eval('#masteryrows .mrow', (rs) => rs.map((r) =>
        [r.getAttribute('data-topic') + '/' + r.getAttribute('data-concept'), r.querySelector('.mchip').textContent, r.querySelector('.mstat').textContent]));
      eq(await page.textContent('#masterytitle'), 'My Mastery: Unit 4', 'title names the current unit');
      // every declared concept of every current-unit topic gets a row, in
      // order; untouched ones say Not started
      const pool = await page.evaluate(() => currentPool());
      const declared = await page.evaluate(() => declaredMap(currentPool()));
      check(pool.includes('classifying-triangles') && pool.includes('triangle-angle-sum'), 'Unit 4 pool has both practiced topics');
      check(pool.every((id) => declared[id].length >= 3), 'every Unit 4 topic has concepts');
      const want = (oks) => expectRow(oks);
      const byKey = (list) => { const m = {}; list.forEach((a) => { const k = a.topic + '/' + a.concept; (m[k] = m[k] || []).push(a.ok); }); return m; };
      let got = byKey(answered);
      const expectedView = () => [].concat(...pool.map((id) => declared[id].map((c) => [id + '/' + c].concat(want(got[id + '/' + c] || []))))) ;
      eq(await readView(), expectedView(), 'one row per Unit 4 concept, in declared order, with the right band');
      eq(await page.$$eval('#masteryrows .mtopic', (hs) => hs.map((h) => h.textContent)),
        await page.evaluate(() => currentPool().map((id) => TOPICS[id].name)), 'a heading for each topic');
      check(await page.$$eval('#masteryrows .mrow .mname', (ns) => ns.some((n) => n.textContent === 'Vocabulary')), 'flashcards show as a Vocabulary row');
      const anyMastered = await page.$('.m-mastered .mfill');
      if (anyMastered) eq(await anyMastered.evaluate((e) => e.style.width), '100%', 'bar fill matches the percent');
      check(await page.isVisible('#weakbtn'), 'weak concepts -> "Practice my weak spots" button');

      // An answer the server hasn't got yet still counts, and isn't
      // double-counted once it lands.
      st.failLogAttempts = true;
      await startPractice(page, ['classifying-triangles']);
      answered.push(...await answerMany(page, 1, () => true));    // one wrong
      const lastKey = answered[answered.length - 1].topic + '/' + answered[answered.length - 1].concept;
      got = byKey(answered);
      await page.evaluate(() => nav('mastery'));
      const triesNow = got[lastKey].length;
      await page.waitForFunction(([k, n]) => [...document.querySelectorAll('#masteryrows .mrow')].some((r) =>
        r.getAttribute('data-topic') + '/' + r.getAttribute('data-concept') === k && r.querySelector('.mstat').textContent.includes(n + (n === 1 ? ' try' : ' tries'))), [lastKey, triesNow]);
      eq(await queueLen(page), 1, 'that answer is still only on this device');
      eq(await readView(), expectedView(), 'queued answer counted');
      st.failLogAttempts = false;
      await page.click('#s-mastery button:has-text("Refresh")');
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length === 0);
      await sleep(500);
      eq(await readView(), expectedView(), 'after it uploads: same numbers, no double count');
      eq(attemptRows(st).filter((r) => r[3] === 'classifying-triangles').length, 7, 'server has all 7');
      await page.click('#s-mastery .backbtn');
      await page.waitForSelector('#s-home.on');
      allErrors.push(...st.errors);
      await ctx.close();
    }
    // ---- 9. adaptive practice ----
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      // other students: the usual random mix, no adaptive line
      await signUp(page, 'Tess', 'Q');
      await page.evaluate(() => startPractice(currentPool(), 'Current Unit'));
      await page.waitForSelector('#s-practice.on');
      await sleep(400);
      eq(await page.evaluate(() => ADAPT), null, 'other students: no adaptive state');
      check(!(await page.isVisible('#pradapt')), 'other students: no adaptive line');
      check(!/ · /.test(await page.textContent('#ptag')), 'other students: plain topic tag');
      await ctx.close();
    }
    {
      const { ctx, page, st } = await harness(browser, { html: HTML });
      await page.goto(APP);
      await signUp(page, 'oliver', 'H');
      const token = await page.evaluate(() => ME.token);
      const declared = await page.evaluate(() => declaredMap(currentPool()));
      const WEAK = 'triangle-angle-sum/exterior-angle';
      check(declared['triangle-angle-sum'].includes('exterior-angle'), 'triangle-angle-sum declares exterior-angle');
      // history: the weak concept missed 6 times, every other concept right 4 times
      const seed = [];
      let n = 0;
      for (const topic of Object.keys(declared)) for (const concept of declared[topic]) {
        const key = topic + '/' + concept, k = key === WEAK ? 6 : 4;
        for (let i = 0; i < k; i++) seed.push([`seed${n}x`, topic, concept, concept === 'vocab' ? 'flash' : 'mc', key === WEAK ? 0 : 1, Date.now() - 3600e3 + (n++) * 1000].join(','));
      }
      for (let i = 0; i < seed.length; i += 40) {
        const r = st.be.get({ action: 'logAttempts', token, a: seed.slice(i, i + 40).join(';') });
        check(r.ok !== false, 'seeded history stored');
      }
      eq(attemptRows(st).length, seed.length, `${seed.length} history rows on the server`);

      await page.evaluate(() => startPractice(currentPool(), 'Current Unit'));
      await page.waitForSelector('#pradapt', { state: 'visible', timeout: 10000 });
      eq(await page.evaluate(() => ADAPT.rows.length), seed.length, 'session loaded the history');
      const targets = Object.values(declared).reduce((a, l) => a + l.length, 0);
      // 4000 picks: the weak concept should get 5/(5 + mastered count)
      const share = await page.evaluate((W) => {
        let hit = 0; for (let i = 0; i < 4000; i++) { const a = adaptAim(); if (a.topic + '/' + a.concept === W) hit++; }
        return hit / 4000;
      }, WEAK);
      const wantShare = 5 / (5 + targets - 1);
      check(Math.abs(share - wantShare) < 0.04, `weak concept comes up ${(share * 100).toFixed(1)}% of the time (want ${(wantShare * 100).toFixed(1)}%, uniform would be ${(100 / targets).toFixed(1)}%)`);
      // real questions through the UI: miss the weak concept, get the rest right
      const served = [];
      for (let i = 0; i < 24; i++) {
        const q = await page.evaluate(() => { const c = PR.current; return { topic: c.topic, concept: c.kind === 'flash' ? 'vocab' : (c.p || c.pv || {}).concept || c.topic }; });
        served.push(await answerOne(page, q.topic + '/' + q.concept === WEAK));
        await page.click('#prnext');
      }
      check(served.every((s) => declared[s.topic].includes(s.concept)), 'every question is from a declared concept');
      const labels = await page.evaluate((sv) => sv.map((s) => TOPICS[s.topic].tag + ' · ' + conceptLabel(s.topic, s.concept)), served);
      // the first question was picked before the history arrived (the usual mix, plain tag)
      eq(served.slice(1).map((s) => s.tag), labels.slice(1), 'each question is from the concept its tag line names');
      check(served[0].tag === labels[0] || served[0].tag === 'TRIANGLE', 'first question: aimed, or the usual mix with a plain tag');
      check(served.some((s) => s.topic + '/' + s.concept === WEAK), 'the weak concept came up');
      console.log(`  info: weak concept was ${served.filter((s) => s.topic + '/' + s.concept === WEAK).length} of ${served.length} questions`);
      eq(await page.evaluate(() => ADAPT.rows.length), seed.length + served.length, 'session answers feed the session');
      await page.evaluate(() => flushAttempts(false));
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length === 0, null, { timeout: 10000 });
      eq(await page.evaluate(() => ADAPT.rows.length), seed.length + served.length, 'no double count once they upload');
      eq(attemptRows(st).slice(seed.length).map((r) => [r[3], r[4], r[6]]), served.map((s) => [s.topic, s.concept, s.ok]),
        'server rows carry each question\'s concept');
      await page.locator('#s-practice button', { hasText: 'End session' }).click();

      // weak spots: only the weak concept now
      await page.evaluate(() => nav('mastery'));
      await page.waitForSelector('#weakbtn', { timeout: 10000 });
      eq(await page.textContent('.mfocus'), 'Only your 1 weak concept, weakest most often.', 'weak-spots line counts the concepts');
      await page.click('#weakbtn');
      await page.waitForSelector('#s-practice.on');
      eq(await page.textContent('#prtitle'), 'Weak Spots', 'weak-spots session title');
      const focus = [];
      for (let i = 0; i < 8; i++) { focus.push(await answerOne(page, false)); await page.click('#prnext'); }
      eq(focus.map((s) => s.topic + '/' + s.concept), focus.map(() => WEAK), 'weak-spots session asks only for the weak concept');
      allErrors.push(...st.errors);
      check(st.blocked.length === 0, `no unexpected network requests (${st.blocked.slice(0, 3).join(', ')})`);
      await ctx.close();
    }
  } catch (e) {
    fails++;
    console.log('FAIL: browser test crashed:', e && e.stack || e);
  } finally {
    await browser.close();
  }
  eq(allErrors, [], 'no JavaScript errors in the page');
  console.log(fails === 0 ? `ALL BROWSER TESTS PASSED (${passes} checks)` : `${fails} FAILURES (${passes} passed)`);
  process.exit(fails === 0 ? 0 : 1);
})();

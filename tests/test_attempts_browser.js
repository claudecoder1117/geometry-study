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
//      Unit 4 concept with the right band; answers not uploaded yet count,
//      and aren't double-counted once they upload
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
    return c && { kind: c.kind, topic: c.topic, ans: c.p ? c.p.answer : null, ansText: c.p ? c.p.choices[c.p.answer] : null,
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
  return { topic: q.topic, kind: q.kind, ok: wrong ? 0 : 1 };
}
async function answerMany(f, count, pattern) {
  const out = [];
  for (let i = 0; i < count; i++) { out.push(await answerOne(f, pattern(i))); await f.click('#prnext'); }
  return out;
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
      eq(rows.map((r) => [r[0], r[3], r[4], r[5], r[6]]), expected.map((e) => ['Tess Q.', e.topic, e.topic, e.kind, e.ok]),
        'rows match the answers in order (name, topic, concept, kind, correct)');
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
      eq([tr[3], tr[5], tr[6]], ['triangle-angle-sum', kind, 1], 'recap "Try one" logged');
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
      const endSession = () => page.locator('#s-practice button', { hasText: 'End session' }).click();
      await startPractice(page, ['classifying-triangles']);
      await answerMany(page, 6, () => false);   // all right
      await endSession();
      await startPractice(page, ['triangle-angle-sum']);
      await answerMany(page, 5, () => true);    // all wrong
      await endSession();
      await page.evaluate(() => nav(''));
      await page.click('#masterycard');
      await page.waitForSelector('#masteryrows .mrow');
      const readView = () => page.$$eval('#masteryrows .mrow', (rs) => rs.map((r) =>
        [r.getAttribute('data-concept'), r.querySelector('.mchip').textContent, r.querySelector('.mstat').textContent]));
      eq(await page.textContent('#masterytitle'), 'My Mastery: Unit 4', 'title names the current unit');
      // every current-unit topic gets a row, in pool order; untouched ones say Not started
      const known = {
        'classifying-triangles': ['Mastered', '100% · 6 tries'],
        'triangle-angle-sum': ['Weak', '0% · 5 tries'],
      };
      const pool = await page.evaluate(() => currentPool());
      check(pool.includes('classifying-triangles') && pool.includes('triangle-angle-sum'), 'Unit 4 pool has both practiced topics');
      eq(await readView(), pool.map((id) => [id].concat(known[id] || ['Not started', 'No answers yet'])),
        'one row per Unit 4 concept with the right band');
      eq(await page.$eval('.m-mastered .mfill', (e) => e.style.width), '100%', 'bar fill matches the percent');

      // An answer the server hasn't got yet still counts, and isn't
      // double-counted once it lands.
      st.failLogAttempts = true;
      await startPractice(page, ['classifying-triangles']);
      await answerMany(page, 1, () => true);    // one wrong
      await page.evaluate(() => nav('mastery'));
      await page.waitForFunction(() => /7 tries/.test(document.getElementById('masteryrows').textContent));
      eq(await queueLen(page), 1, 'that answer is still only on this device');
      eq((await readView())[0], ['classifying-triangles', 'Shaky', '78% · 7 tries'], 'queued answer counted (6 right then 1 wrong = 78%)');
      st.failLogAttempts = false;
      await page.click('#s-mastery button:has-text("Refresh")');
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('gs_aq') || '[]').length === 0);
      await sleep(500);
      eq((await readView())[0], ['classifying-triangles', 'Shaky', '78% · 7 tries'], 'after it uploads: same numbers, no double count');
      eq(attemptRows(st).filter((r) => r[3] === 'classifying-triangles').length, 7, 'server has all 7');
      await page.click('#s-mastery .backbtn');
      await page.waitForSelector('#s-home.on');
      allErrors.push(...st.errors);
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

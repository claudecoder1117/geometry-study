#!/usr/bin/env node
// Backend tests: run the real backend/Code.gs against an in-memory sheet
// mock (tests/gas_mock.js).
//   - the per-attempt log: logAttempts stores clean rows, rejects bad ones,
//     skips repeated ids, works over GET, POST (sendBeacon) and JSONP
//   - myAttempts returns only the caller's rows, filterable per concept
//   - parity: every pre-existing action (sign-up, joins, logTime, board,
//     mirror) gives byte-identical responses and sheet contents to the
//     backend as it was before the attempt log, even with attempt logging
//     interleaved
// Usage: node tests/test_backend.js     Exits non-zero on any failure.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { loadBackend } = require('./gas_mock');

const BASE = path.join(__dirname, '..');
const SRC = fs.readFileSync(path.join(BASE, 'backend', 'Code.gs'), 'utf8');
const BASELINE_COMMIT = '7a8db5b'; // source branch head before the per-attempt log

let fails = 0, passes = 0;
const check = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL:', msg); } };
const eq = (got, want, msg) => check(JSON.stringify(got) === JSON.stringify(want),
  `${msg}\n   got  ${JSON.stringify(got)}\n   want ${JSON.stringify(want)}`);

function newBackend(src = SRC, seed = 7) {
  const be = loadBackend(src, { seed, props: { PUSH_KEY: 'k' } });
  be.get({ action: 'setup' });
  return be;
}
function signup(be, name, dev) {
  const r = be.get({ action: 'register', name, deviceId: dev });
  check(r.ok && r.token, `register ${name}`);
  return r.token;
}
const rec = (...f) => f.join(',');

// ---- setup: new sheet, old headers untouched ----
{
  const be = newBackend();
  eq(be.sheet('Accounts')[0], ['name', 'token', 'deviceIds', 'created'], 'Accounts header unchanged');
  eq(be.sheet('JoinRequests')[0], ['name', 'deviceId', 'status', 'created'], 'JoinRequests header unchanged');
  eq(be.sheet('TimeLog')[0], ['name', 'date', 'seconds', 'correct'], 'TimeLog header unchanged');
  eq(be.sheet('Attempts')[0], ['name', 'ts', 'time', 'topic', 'concept', 'kind', 'correct', 'id'], 'Attempts header');
  check(be.sheetObj('Attempts').frozen === 1, 'Attempts header row frozen');
  be.get({ action: 'setup' });
  check(be.sheet('Attempts').length === 1, 'running setup twice does not duplicate the header');
}

// ---- the Attempts sheet appears on first use even if setup is never re-run ----
{
  const be = loadBackend(SRC, { seed: 3 });
  be.get({ action: 'setup' });
  be.sheetObj('Attempts').clear(); // as if the old setup had been run
  const tok = signup(be, 'Eve N.', 'd9');
  const r = be.get({ action: 'logAttempts', token: tok, a: rec('z1abcdef', 'seg-add', '', 'mc', 1, Date.now()) });
  eq(r, { ok: true, n: 1, dup: 0 }, 'logAttempts on an empty Attempts sheet');
  eq(be.sheet('Attempts')[0][0], 'name', 'header written lazily');
  check(be.sheet('Attempts').length === 2, 'one header + one row');
}

// ---- logAttempts: rows, repeats, transports ----
{
  const be = newBackend();
  const tok = signup(be, 'Ada L.', 'd1');
  const now = Date.now();
  const a = [
    rec('a1abcdef', 'triangle-angle-sum', '', 'mc', 1, now - 3000),
    rec('a2abcdef', 'triangle-angle-sum', 'exterior-angle', 'exact', 0, now - 2000),
    rec('a3abcdef', 'proofs-intro', '', 'prove', 1, now - 1000),
  ].join(';');
  eq(be.get({ action: 'logAttempts', token: 'nope', a }), { ok: false, error: 'unknown token' }, 'unknown token rejected');
  check(be.sheet('Attempts').length === 1, 'nothing stored for an unknown token');

  eq(be.get({ action: 'logAttempts', token: tok, a }), { ok: true, n: 3, dup: 0 }, 'batch of 3 stored');
  const rows = be.sheet('Attempts').slice(1);
  eq(rows.map((x) => [x[0], x[1], x[3], x[4], x[5], x[6], x[7]]), [
    ['Ada L.', now - 3000, 'triangle-angle-sum', 'triangle-angle-sum', 'mc', 1, 'a1abcdef'],
    ['Ada L.', now - 2000, 'triangle-angle-sum', 'exterior-angle', 'exact', 0, 'a2abcdef'],
    ['Ada L.', now - 1000, 'proofs-intro', 'proofs-intro', 'prove', 1, 'a3abcdef'],
  ], 'row columns: name, ts, topic, concept (blank = topic), kind, correct, id');
  check(rows.every((x) => x[2] && typeof x[2].getTime === 'function' && x[2].getTime() === x[1]),
    'time column is a real date equal to ts');
  check(rows.every((x) => typeof x[1] === 'number'), 'ts stored as a plain number');

  eq(be.get({ action: 'logAttempts', token: tok, a }), { ok: true, n: 0, dup: 3 }, 'resent batch is skipped');
  check(be.sheet('Attempts').length === 4, 'no duplicate rows after a resend');

  eq(be.get({ action: 'logAttempts', token: tok, a: [rec('b1abcdef', 'seg-add', '', 'mc', 1, now), rec('b1abcdef', 'seg-add', '', 'mc', 1, now)].join(';') }),
    { ok: true, n: 1, dup: 1 }, 'a repeated id inside one batch is stored once');

  eq(be.post({ action: 'logAttempts', token: tok, a: rec('c1abcdef', 'seg-add', '', 'flash', 0, now) }),
    { ok: true, n: 1, dup: 0 }, 'POST (sendBeacon) path stores attempts');

  const j = be.get({ action: 'logAttempts', token: tok, a: rec('d1abcdef', 'seg-add', '', 'mc', 1, now), callback: 'cb123' });
  check(j.mime === 'js' && j.jsonp === 'cb123({"ok":true,"n":1,"dup":0});', `JSONP response (got ${j.jsonp})`);
  check(be.lockState.held === 0, 'script lock always released');
}

// ---- a beacon-sent attempt confirmed much later (re=1) is still skipped ----
{
  const be = newBackend();
  const tok = signup(be, 'Di O.', 'd1');
  const now = Date.now();
  const old = rec('old0abcd', 'seg-add', '', 'mc', 1, now - 86400000);
  be.get({ action: 'logAttempts', token: tok, a: old });
  const s = be.sheetObj('Attempts');
  for (let i = 0; i < 1200; i++) s.appendRow(['Other K.', now, new Date(now), 'seg-add', 'seg-add', 'mc', 1, 'fill' + i + 'x']);
  eq(be.get({ action: 'logAttempts', token: tok, re: '1', a: old }), { ok: true, n: 0, dup: 1 },
    're=1 checks every stored id, not just the recent ones');
  eq(be.get({ action: 'logAttempts', token: tok, re: '1', a: rec('new0abcd', 'seg-add', '', 'mc', 0, now) }), { ok: true, n: 1, dup: 0 },
    're=1 still stores attempts it has not seen');
}

// ---- logAttempts: validation ----
{
  const be = newBackend();
  const tok = signup(be, 'Bo K.', 'd1');
  const now = Date.now();
  const bad = [
    rec('short', 'seg-add', '', 'mc', 1, now),                 // id too short
    rec('x1abcdef', 'Seg-Add', '', 'mc', 1, now),               // not a slug
    rec('x2abcdef', '=HYPERLINK("http://x")', '', 'mc', 1, now), // formula injection
    rec('x3abcdef', 'seg-add', '', 'essay', 1, now),            // unknown kind
    rec('x4abcdef', 'seg-add', '', 'constructor', 1, now),      // prototype name as kind
    rec('x5abcdef', 'seg-add', '', 'mc', 2, now),               // correct must be 0 or 1
    rec('x6abcdef', 'seg-add', '', 'mc', 1),                    // missing field
    rec('x7abcdef', 'seg-add', '', 'mc', 1, now, 'extra'),      // extra field
    rec('x8ab$def', 'seg-add', '', 'mc', 1, now),               // id charset
    '',
  ];
  const good = rec('g1abcdef', 'seg-add', 'Bad Concept!', 'mc', 1, now);
  eq(be.get({ action: 'logAttempts', token: tok, a: bad.concat([good]).join(';') }), { ok: true, n: 1, dup: 0 },
    'only the well-formed record is stored');
  const row = be.sheet('Attempts')[1];
  eq([row[3], row[4]], ['seg-add', 'seg-add'], 'an invalid concept falls back to the topic');

  const before = Date.now();
  be.get({ action: 'logAttempts', token: tok, a: [rec('f1abcdef', 'seg-add', '', 'mc', 1, now + 5 * 86400000), rec('f2abcdef', 'seg-add', '', 'mc', 1, 'abc')].join(';') });
  const sk = be.sheet('Attempts').slice(2);
  check(sk.length === 2 && sk.every((x) => x[1] >= before && x[1] <= Date.now()), 'far-off or garbage ts replaced by server time');

  const many = [];
  for (let i = 0; i < 70; i++) many.push(rec('m' + String(i).padStart(7, '0'), 'seg-add', '', 'mc', 1, now));
  eq(be.get({ action: 'logAttempts', token: tok, a: many.join(';') }), { ok: true, n: 50, dup: 0 }, 'one request stores at most 50');
  eq(be.get({ action: 'logAttempts', token: tok, a: '' }), { ok: true, n: 0, dup: 0 }, 'empty batch is a no-op');
  eq(be.get({ action: 'logAttempts', token: tok }), { ok: true, n: 0, dup: 0 }, 'missing batch is a no-op');
}

// ---- myAttempts: own rows, per concept ----
{
  const be = newBackend();
  const t1 = signup(be, 'Ada L.', 'd1'), t2 = signup(be, 'Cy M.', 'd2');
  const now = Date.now();
  be.get({ action: 'logAttempts', token: t1, a: [
    rec('p1abcdef', 'triangle-angle-sum', '', 'mc', 1, now - 5000),
    rec('p2abcdef', 'triangle-angle-sum', 'exterior-angle', 'exact', 0, now - 4000),
    rec('p3abcdef', 'classifying-triangles', '', 'flash', 1, now - 3000)].join(';') });
  be.get({ action: 'logAttempts', token: t2, a: rec('q1abcdef', 'triangle-angle-sum', '', 'mc', 0, now - 2500) });
  be.get({ action: 'logAttempts', token: t1, a: rec('p0abcdef', 'triangle-angle-sum', '', 'prove', 0, now - 9000) }); // arrives late

  let r = be.get({ action: 'myAttempts', token: t1 });
  check(r.ok && r.name === 'Ada L.', 'myAttempts answers for the token owner');
  eq(r.rows.map((x) => [x.topic, x.concept, x.kind, x.correct]), [
    ['triangle-angle-sum', 'triangle-angle-sum', 'prove', 0],
    ['triangle-angle-sum', 'triangle-angle-sum', 'mc', 1],
    ['triangle-angle-sum', 'exterior-angle', 'exact', 0],
    ['classifying-triangles', 'classifying-triangles', 'flash', 1],
  ], 'own rows only, oldest first');
  check(r.rows.every((x) => typeof x.ts === 'number'), 'ts comes back as a number');
  eq(be.get({ action: 'myAttempts', token: t1, concept: 'triangle-angle-sum' }).rows.length, 2, 'filter by concept');
  eq(be.get({ action: 'myAttempts', token: t1, topic: 'triangle-angle-sum' }).rows.length, 3, 'filter by topic');
  eq(be.get({ action: 'myAttempts', token: t1, since: String(now - 4500) }).rows.length, 2, 'filter by since');
  eq(be.get({ action: 'myAttempts', token: t2 }).rows.length, 1, 'another student sees only their own row');
  const s = be.sheetObj('Attempts');
  s.appendRow(s.rows[1].slice()); // the same attempt twice in the sheet
  eq(be.get({ action: 'myAttempts', token: t1 }).rows.length, 4, 'a duplicated id counts once');
  eq(be.get({ action: 'myAttempts', token: 'nope' }), { ok: false, error: 'unknown token' }, 'unknown token rejected');
  check(be.sheet('TimeLog').length === 1, 'attempt logging never writes TimeLog');
}

// ---- parity with the backend from before the attempt log ----
let baseline = null;
try {
  baseline = execFileSync('git', ['show', `${BASELINE_COMMIT}:backend/Code.gs`], { cwd: BASE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
} catch (e) { /* no git history here */ }
if (!baseline) {
  console.log(`SKIP: parity test (commit ${BASELINE_COMMIT} not available)`);
} else {
  const script = [
    { action: 'checkName', name: 'Ada L.' },
    { action: 'register', name: 'Ada L.', deviceId: 'dev-a' },
    { action: 'register', name: 'Ada L.', deviceId: 'dev-x' },
    { action: 'register', name: 'bad name', deviceId: 'dev-b' },
    { action: 'register', name: 'Cy M.', deviceId: 'dev-c' },
    { action: 'checkName', name: 'Ada L.' },
    { action: 'requestJoin', name: 'Ada L.', deviceId: 'dev-a2' },
    { action: 'joinStatus', name: 'Ada L.', deviceId: 'dev-a2' },
    { action: 'pendingJoins', tokenOf: 'Ada L.', deviceId: 'dev-a' },
    { action: 'resolveJoin', tokenOf: 'Ada L.', deviceId: 'dev-a', reqDeviceId: 'dev-a2', decision: 'approve' },
    { action: 'joinStatus', name: 'Ada L.', deviceId: 'dev-a2' },
    { action: 'requestJoin', name: 'Cy M.', deviceId: 'dev-c2' },
    { action: 'resolveJoin', tokenOf: 'Cy M.', deviceId: 'dev-c', reqDeviceId: 'dev-c2', decision: 'deny' },
    { action: 'joinStatus', name: 'Cy M.', deviceId: 'dev-c2' },
    { action: 'logTime', tokenOf: 'Ada L.', seconds: '20', correct: '3' },
    { action: 'logTime', tokenOf: 'Ada L.', seconds: '5000', correct: '900' },
    { action: 'logTime', tokenOf: 'Cy M.', seconds: '-5', correct: '2' },
    { action: 'logTime', tokenOf: 'Cy M.', seconds: '0', correct: '0' },
    { action: 'logTime', token: 'nope', seconds: '20', correct: '1' },
    { action: 'board', range: 'day', metric: 'seconds' },
    { action: 'board', range: 'week', metric: 'correct' },
    { action: 'board', range: 'ever', metric: 'seconds' },
    { action: 'board', range: 'ever', metric: 'correct', callback: 'cbX' },
    { action: 'pushApp', key: 'k', html: '<p>mirror</p>' },
    { action: 'pushApp', key: 'wrong', html: 'x' },
    { action: '' },
    { action: 'nonsense' },
  ];
  function play(be, interleaveAttempts) {
    const out = [];
    let n = 0;
    for (const step of script) {
      const p = Object.assign({}, step);
      if (p.tokenOf) {
        const acct = be.sheet('Accounts').find((r) => r[0] === p.tokenOf);
        p.token = acct ? acct[1] : '';
        delete p.tokenOf;
      }
      const r = be.get(p);
      if (r && r.at) delete r.at; // pushApp timestamp (minute resolution)
      out.push(r);
      if (interleaveAttempts) {
        const acct = be.sheet('Accounts').find((x) => x[0] === 'Ada L.');
        if (acct) be.get({ action: 'logAttempts', token: acct[1], a: rec('i' + String(n++).padStart(7, '0'), 'seg-add', '', 'mc', n % 2, Date.now()) });
      }
    }
    out.interleaved = n;
    return out;
  }
  const oldBe = newBackend(baseline, 11), newBe = newBackend(SRC, 11);
  const oldOut = play(oldBe, false), newOut = play(newBe, true);
  script.forEach((s, i) => eq(newOut[i], oldOut[i], `parity: ${JSON.stringify(s)} responds exactly as before`));
  for (const name of ['Accounts', 'JoinRequests', 'TimeLog', 'AppHtml'])
    eq(newBe.sheet(name), oldBe.sheet(name), `parity: ${name} sheet identical to the old backend`);
  check(newOut.interleaved > 20 && newBe.sheet('Attempts').length - 1 === newOut.interleaved,
    `interleaved attempts were all stored alongside (${newOut.interleaved})`);
}

console.log(fails === 0 ? `ALL BACKEND TESTS PASSED (${passes} checks)` : `${fails} FAILURES (${passes} passed)`);
process.exit(fails === 0 ? 0 : 1);

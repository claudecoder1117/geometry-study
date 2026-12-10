#!/usr/bin/env node
// Build tests: build index.html in a scratch copy and check the things the
// live app depends on.
//   - every placeholder is filled; __BUILD_ID__ is stamped, and the
//     update checker's own pattern finds it (that's how open copies of
//     the app notice a new build and reload)
//   - the auto-update script is byte-identical to the one before the
//     attempt log
//   - logTime, the API helper and the leaderboard code are byte-identical
//     to before
//   - no history.back() call anywhere (it unloads the Apps Script mirror)
// Usage: node tests/test_build.js     Exits non-zero on any failure.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const BASE = path.join(__dirname, '..');
const BASELINE_COMMIT = '7a8db5b'; // source branch head before the per-attempt log

let fails = 0, passes = 0;
const check = (cond, msg) => { if (cond) passes++; else { fails++; console.log('FAIL:', msg); } };

// ---- build in a scratch copy (the repo itself never gets an index.html) ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gs-build-'));
for (const f of ['build.py', 'template.html', 'client.js', 'backend.json']) {
  if (fs.existsSync(path.join(BASE, f))) fs.copyFileSync(path.join(BASE, f), path.join(tmp, f));
}
fs.cpSync(path.join(BASE, 'topics'), path.join(tmp, 'topics'), { recursive: true });
const log = execFileSync('python3', ['-I', path.join(tmp, 'build.py')], { encoding: 'utf8' });
const html = fs.readFileSync(path.join(tmp, 'index.html'), 'utf8');
fs.rmSync(tmp, { recursive: true, force: true });
check(/built index\.html/.test(log), 'build.py ran');

// ---- placeholders + build id ----
for (const ph of ['/*__MANIFEST__*/', '/*__TOPIC_FILES__*/', '/*__CLIENT__*/', '/*__BACKEND__*/', '/*__BUILD_ID__*/'])
  check(!html.includes(ph), `placeholder ${ph} left in the build`);
const stamped = html.match(/window\.__BUILD_ID__="([0-9a-f]{12})"/);
check(stamped, 'build id stamped as 12 hex chars');
const checkerFinds = html.match(/__BUILD_ID__="([0-9a-f]+)"/); // the update checker's own regex
check(stamped && checkerFinds && checkerFinds[1] === stamped[1], 'update checker pattern finds the stamped build id');
const cfg = fs.existsSync(path.join(BASE, 'backend.json')) ? JSON.parse(fs.readFileSync(path.join(BASE, 'backend.json'), 'utf8')) : {};
if (cfg.api) check(html.includes('var BACKEND=' + JSON.stringify(cfg.api) + ';'), 'backend URL baked into the client');

// ---- the attempt log is wired in ----
check(/function logAttempt\(/.test(html) && /function flushAttempts\(/.test(html), 'attempt log present in the build');
check(/PR\.answered\+\+;if\(ok\)PR\.correct\+\+;\s*logAttempt\(cur\.topic,/.test(html), 'every graded practice question logs an attempt');
check(/TRY\.answered=true;\s*logAttempt\(RC\.id,/.test(html), 'the recap "Try one" logs an attempt');

// ---- the mastery view is wired in and gated ----
check(/__MASTERY_START__[\s\S]*function masteryOf\([\s\S]*__MASTERY_END__/.test(html), 'mastery math present in the build');
check(/id="masterycard"[^>]*style="display:none"/.test(html), 'My Mastery card starts hidden');
check(/case 'mastery': if\(masteryAllowed\(\)\)\{openMastery\(\);\}else\{replaceNav\(''\);\}/.test(html), '#/mastery is gated by masteryAllowed()');
check(/var MASTERY_PREVIEW=\[[^\]]*\];/.test(html), 'preview account list present');
check(/function adaptStart\(\)\{[^}]*?if\(!masteryAllowed\(\)\)return;/.test(html), 'adaptive practice is gated by masteryAllowed()');
check(/function startPractice\([^)]*\)\{[\s\S]*?adaptStart\(\);\s*nextQ\(\);/.test(html), 'every practice session starts the adaptive loader before the first question');

// ---- no history.back() calls (comments mentioning it are fine) ----
const code = (s) => s.split('\n').filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join('\n');
check(!/history\.back\s*\(/.test(code(html)), 'no history.back() call in the built app');
check(!/history\.back\s*\(/.test(code(fs.readFileSync(path.join(BASE, 'backend', 'Code.gs'), 'utf8'))), 'no history.back() call in Code.gs');

// ---- unchanged vs. before the attempt log ----
function gitShow(file) {
  try {
    return execFileSync('git', ['show', `${BASELINE_COMMIT}:${file}`], { cwd: BASE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (e) { return null; }
}
const oldTpl = gitShow('template.html'), oldClient = gitShow('client.js');
if (!oldTpl || !oldClient) {
  console.log(`SKIP: unchanged-code checks (commit ${BASELINE_COMMIT} not available)`);
} else {
  const updater = (s) => { const m = s.match(/<script>\n\/\/ Auto-update:[\s\S]*?<\/script>/); return m && m[0]; };
  check(updater(oldTpl) && updater(oldTpl) === updater(html), 'auto-update script identical to before');
  check(oldTpl.includes("window.__BUILD_ID__=/*__BUILD_ID__*/'dev';") && html.includes('window.__BUILD_ID__="'), 'build id line intact');
  const fn = (s, name) => {
    const start = s.indexOf('function ' + name + '(');
    if (start < 0) return null;
    const end = s.indexOf('\n}\n', start);
    return s.slice(start, end + 2);
  };
  const cur = fs.readFileSync(path.join(BASE, 'client.js'), 'utf8');
  for (const name of ['flushTime', 'api', 'openBoard', 'setBoard', 'loadBoard'])
    check(fn(oldClient, name) && fn(oldClient, name) === fn(cur, name), `client ${name}() identical to before`);
  const timers = (s) => (s.match(/setInterval\(function\(\)\{flushTime\(false\);\},20000\);\nwindow\.addEventListener\('pagehide',function\(\)\{flushTime\(true\);\}\);/) || [null])[0];
  check(timers(oldClient) && timers(cur), 'logTime heartbeat + page-hide flush unchanged');
}

console.log(fails === 0 ? `ALL BUILD TESTS PASSED (${passes} checks)` : `${fails} FAILURES (${passes} passed)`);
process.exit(fails === 0 ? 0 : 1);

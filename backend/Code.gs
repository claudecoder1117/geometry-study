/***** Geometry Study — leaderboard backend *****
 * Deploy as web app: Execute as Me, Who has access: Anyone.
 * Run ?action=setup once to create the sheets.
 * The script works on a NEW spreadsheet (create one, paste this code,
 * run setup). Sheets: Accounts, JoinRequests, TimeLog, Attempts.
 *
 * SETUP
 * 1. Create a new Google spreadsheet (empty is fine).
 * 2. Extensions > Apps Script, paste this file, save.
 * 3. Open ?action=setup on the /dev URL once (or run setup_ in the editor).
 * 4. Deploy > New deployment > Web app: Execute as Me, access Anyone.
 * 5. Put the exec URL in ~/workspace/games/study/backend.json as
 *    {"api": "https://script.google.com/macros/s/.../exec"}, then run
 *    python3 build.py to bake it into index.html.
 *
 * PAGE MIRROR (added Oct 20, 2026): opening the exec URL with NO action
 * serves the Geometry Study app itself (HtmlService) from HTML stored in
 * the AppHtml sheet — this is the school-laptop mirror, since github.io
 * is blocked there but script.google.com is not. Update the mirror with
 * action=pushApp (POST, form fields: key=<PUSH_KEY script property>,
 * html=<full built index.html>). The local helper is
 * ~/workspace/games/study/push_mirror.py (key in .push_key, never commit).
 *
 * ACTIONS (all GET; JSONP-friendly via ?callback=)
 *   checkName   name=            -> {ok, registered}
 *   register    name=, deviceId=  -> {ok, token}  (error 'taken' if registered)
 *   requestJoin name=, deviceId=  -> {ok, status}
 *   joinStatus  name=, deviceId=  -> {ok, status, token?}
 *   pendingJoins token=, deviceId= -> {ok, pending:[{deviceId, created}]}
 *   resolveJoin token=, deviceId=, reqDeviceId=, decision=approve|deny -> {ok}
 *   logTime     token=, seconds=, correct= -> {ok}
 *   board       range=day|week|ever, metric=seconds|correct -> {ok, rows:[{name, value}], date}
 *   logAttempts token=, a=id,topic,concept,kind,ok,ts;..., [re=1] -> {ok, n, dup}
 *   myAttempts  token=, [concept=], [topic=], [since=ms]  -> {ok, name, rows:[{ts, topic, concept, kind, correct}]}
 *
 * PER-ATTEMPT LOG (added Dec 2, 2026): one row per answered question in
 * the Attempts sheet (name, ts, time, topic, concept, kind, correct, id),
 * created on first use. It sits beside TimeLog: logTime and the
 * leaderboard read and write exactly what they did before. Only
 * right/wrong is stored, never question text or typed answers.
 * myAttempts returns the caller's own rows only (by token), so the data
 * is queryable per student per concept. Nothing computes mastery yet.
 *
 * SECURITY NOTE: identity is first name + last initial BY DESIGN (keep it
 * simple, per spec). The owner-approval gate is the protection: a new
 * device can never touch an account unless a device that already holds the
 * account token approves the join request.
 ************************************************************/

var TZ = 'America/New_York';

function out(data, cb) {
  var t = ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
  if (cb) t = ContentService.createTextOutput(cb + '(' + JSON.stringify(data) + ');')
    .setMimeType(ContentService.MimeType.JAVASCRIPT);
  return t;
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  var a = String(p.action || '').toLowerCase();
  var cb = p.callback || null;
  try {
    if (a === '') return serveApp_(); // base URL = the app page (mirror)
    if (a === 'pushapp') return out(pushApp_(p), cb);
    if (a === 'setup') return out({ ok: setup_() }, cb);
    if (a === 'checkname') return out(checkName_(p), cb);
    if (a === 'register') return out(register_(p), cb);
    if (a === 'requestjoin') return out(requestJoin_(p), cb);
    if (a === 'joinstatus') return out(joinStatus_(p), cb);
    if (a === 'pendingjoins') return out(pendingJoins_(p), cb);
    if (a === 'resolvejoin') return out(resolveJoin_(p), cb);
    if (a === 'logtime') return out(logTime_(p), cb);
    if (a === 'board') return out(board_(p), cb);
    if (a === 'logattempts') return out(logAttempts_(p), cb);
    if (a === 'myattempts') return out(myAttempts_(p), cb);
    return out({ ok: false, error: 'unknown action' }, cb);
  } catch (err) {
    return out({ ok: false, error: String(err) }, cb);
  }
}

// Page-hide flushes use navigator.sendBeacon (POST). Route them through
// the same handlers so the final seconds are actually recorded.
function doPost(e) { return doGet(e); }

function ss() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sh(name) {
  var s = ss().getSheetByName(name);
  if (!s) s = ss().insertSheet(name);
  return s;
}

function setup_() {
  var a = sh('Accounts');
  if (a.getLastRow() === 0) a.appendRow(['name', 'token', 'deviceIds', 'created']);
  var j = sh('JoinRequests');
  if (j.getLastRow() === 0) j.appendRow(['name', 'deviceId', 'status', 'created']);
  var t = sh('TimeLog');
  if (t.getLastRow() === 0) t.appendRow(['name', 'date', 'seconds', 'correct']);
  attemptsSheet_();
  return true;
}

function token(n) {
  var chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  var s = '';
  for (var i = 0; i < n; i++) s += chars.charAt(Math.floor(Math.random() * chars.length));
  return s;
}

function todayStr() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function nowStr() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }

function weekStart(dateStr) { // Monday of that week, yyyy-MM-dd
  var parts = dateStr.split('-');
  var d = new Date(parts[0], parts[1] - 1, parts[2]);
  var dow = (d.getDay() + 6) % 7; // Mon=0
  d.setDate(d.getDate() - dow);
  return Utilities.formatDate(d, TZ, 'yyyy-MM-dd');
}

function cleanName(n) {
  n = String(n || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  return n.replace(/[<>&"']/g, '');
}

// Display names look like "Nicholas R." or the same-name variant "Nicholas RM."
function validName(n) { return /^[A-Za-z][A-Za-z'\-]{0,14} [A-Z]{1,2}\.$/.test(n); }

// ---- account lookups ----
function findAccountByName(name) {
  var rows = sh('Accounts').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === name)
      return { row: i + 1, name: rows[i][0], token: rows[i][1],
               deviceIds: parseDevices(rows[i][2]) };
  }
  return null;
}

function findAccountByToken(tok) {
  var rows = sh('Accounts').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][1]) === String(tok))
      return { row: i + 1, name: rows[i][0], token: rows[i][1],
               deviceIds: parseDevices(rows[i][2]) };
  }
  return null;
}

function parseDevices(cell) {
  try {
    var v = JSON.parse(String(cell || '[]'));
    return Array.isArray(v) ? v.map(String) : [];
  } catch (e) { return []; }
}

function saveDevices(acct, ids) {
  sh('Accounts').getRange(acct.row, 3).setValue(JSON.stringify(ids));
}

// ---- sign-in / join flow ----
function checkName_(p) {
  var name = cleanName(p.name);
  if (!name) return { ok: false, error: 'name required' };
  return { ok: true, registered: !!findAccountByName(name) };
}

function register_(p) {
  var name = cleanName(p.name);
  var deviceId = String(p.deviceId || '').slice(0, 64);
  if (!name || !deviceId) return { ok: false, error: 'name and deviceId required' };
  if (!validName(name)) return { ok: false, error: 'bad name format' };
  if (findAccountByName(name)) return { ok: false, error: 'taken' };
  var tok = token(24);
  sh('Accounts').appendRow([name, tok, JSON.stringify([deviceId]), todayStr()]);
  return { ok: true, token: tok };
}

function findRequest(name, deviceId) {
  var rows = sh('JoinRequests').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === name && String(rows[i][1]) === String(deviceId))
      return { row: i + 1, name: rows[i][0], deviceId: String(rows[i][1]),
               status: rows[i][2], created: rows[i][3] };
  }
  return null;
}

function requestJoin_(p) {
  var name = cleanName(p.name);
  var deviceId = String(p.deviceId || '').slice(0, 64);
  if (!name || !deviceId) return { ok: false, error: 'name and deviceId required' };
  var acct = findAccountByName(name);
  if (!acct) return { ok: false, error: 'no account' };
  if (acct.deviceIds.indexOf(deviceId) >= 0)
    return { ok: true, status: 'approved', token: acct.token }; // already a member
  var req = findRequest(name, deviceId);
  if (req) return { ok: true, status: req.status };
  sh('JoinRequests').appendRow([name, deviceId, 'pending', nowStr()]);
  return { ok: true, status: 'requested' };
}

function joinStatus_(p) {
  var name = cleanName(p.name);
  var deviceId = String(p.deviceId || '').slice(0, 64);
  if (!name || !deviceId) return { ok: false, error: 'name and deviceId required' };
  var acct = findAccountByName(name);
  if (acct && acct.deviceIds.indexOf(deviceId) >= 0)
    return { ok: true, status: 'approved', token: acct.token };
  var req = findRequest(name, deviceId);
  if (!req) return { ok: true, status: 'none' };
  if (req.status === 'pending') return { ok: true, status: 'pending' };
  if (req.status === 'approved') {
    var a2 = findAccountByName(name);
    return { ok: true, status: 'approved', token: a2 ? a2.token : null };
  }
  // denied: consume the row so the client sees it exactly once
  sh('JoinRequests').deleteRow(req.row);
  return { ok: true, status: 'denied' };
}

function pendingJoins_(p) {
  var acct = findAccountByToken(String(p.token || ''));
  if (!acct) return { ok: false, error: 'unknown token' };
  if (acct.deviceIds.indexOf(String(p.deviceId || '')) < 0)
    return { ok: false, error: 'not a member' };
  var rows = sh('JoinRequests').getDataRange().getValues();
  var list = [];
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === acct.name && String(rows[i][2]) === 'pending')
      list.push({ deviceId: String(rows[i][1]), created: String(rows[i][3]) });
  }
  return { ok: true, pending: list };
}

function resolveJoin_(p) {
  var acct = findAccountByToken(String(p.token || ''));
  if (!acct) return { ok: false, error: 'unknown token' };
  if (acct.deviceIds.indexOf(String(p.deviceId || '')) < 0)
    return { ok: false, error: 'not a member' };
  var reqDeviceId = String(p.reqDeviceId || '').slice(0, 64);
  var req = findRequest(acct.name, reqDeviceId);
  if (!req || req.status !== 'pending') return { ok: false, error: 'not pending' };
  var jr = sh('JoinRequests');
  if (String(p.decision) === 'deny') {
    jr.getRange(req.row, 3).setValue('denied'); // joinStatus_ deletes it on read
  } else {
    var ids = acct.deviceIds;
    if (ids.indexOf(reqDeviceId) < 0) ids.push(reqDeviceId);
    saveDevices(acct, ids);
    jr.getRange(req.row, 3).setValue('approved');
  }
  return { ok: true };
}

// ---- time + correct logging ----
function logTime_(p) {
  var acct = findAccountByToken(String(p.token || ''));
  if (!acct) return { ok: false, error: 'unknown token' };
  var seconds = Math.max(0, Math.min(1800, parseInt(p.seconds || '0', 10) || 0));
  var correct = Math.max(0, Math.min(500, parseInt(p.correct || '0', 10) || 0));
  if (!seconds && !correct) return { ok: true };
  var date = todayStr();
  var t = sh('TimeLog');
  var rows = t.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === acct.name && String(rows[i][1]) === date) {
      t.getRange(i + 1, 3).setValue((parseInt(rows[i][2], 10) || 0) + seconds);
      t.getRange(i + 1, 4).setValue((parseInt(rows[i][3], 10) || 0) + correct);
      return { ok: true };
    }
  }
  t.appendRow([acct.name, date, seconds, correct]);
  return { ok: true };
}

// ---- per-attempt log (Attempts sheet) ----
// One row per answered question. Columns:
//   name     account display name (the same key TimeLog uses)
//   ts       epoch milliseconds, a plain number, so queries never depend on
//            how Sheets decides to read a date
//   time     the same moment as a real date-time, for reading the sheet
//   topic    topic id, e.g. triangle-angle-sum
//   concept  a finer concept id when the question carries one, else the topic id
//   kind     mc | exact | flash | prove
//   correct  1 or 0
//   id       client attempt id; a retried batch is matched on it and skipped
var ATTEMPTS = 'Attempts';
var ATTEMPT_COLS = ['name', 'ts', 'time', 'topic', 'concept', 'kind', 'correct', 'id'];
var ATTEMPT_KINDS = { mc: 1, exact: 1, flash: 1, prove: 1 };
var ATTEMPT_MAX_BATCH = 50;
var ATTEMPT_DEDUPE_TAIL = 1000; // recent rows checked for an id that was already stored
var DAY_MS = 86400000;

function attemptsSheet_() {
  var s = sh(ATTEMPTS);
  if (s.getLastRow() === 0) {
    s.appendRow(ATTEMPT_COLS);
    s.setFrozenRows(1);
    s.getRange('B:B').setNumberFormat('0');
    s.getRange('C:C').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  return s;
}

function slug_(v) {
  v = String(v || '');
  return /^[a-z0-9][a-z0-9-]{0,47}$/.test(v) ? v : '';
}

// a = "id,topic,concept,kind,ok,ts;..." -> clean records. Malformed records
// are dropped, not guessed at. An empty concept means "same as the topic".
function parseAttempts_(a, now) {
  var recs = [];
  var parts = String(a || '').split(';');
  for (var i = 0; i < parts.length && recs.length < ATTEMPT_MAX_BATCH; i++) {
    var f = parts[i].split(',');
    if (f.length !== 6) continue;
    var id = f[0], topic = slug_(f[1]), kind = f[3];
    if (!/^[A-Za-z0-9]{6,32}$/.test(id) || !topic) continue;
    if (!ATTEMPT_KINDS.hasOwnProperty(kind)) continue;
    if (f[4] !== '0' && f[4] !== '1') continue;
    var ts = parseInt(f[5], 10);
    // A device clock that is far off gets the server's time instead.
    if (!(ts > now - 60 * DAY_MS && ts < now + DAY_MS)) ts = now;
    recs.push({ id: id, topic: topic, concept: slug_(f[2]) || topic, kind: kind,
                ok: f[4] === '1' ? 1 : 0, ts: ts });
  }
  return recs;
}

function logAttempts_(p) {
  var acct = findAccountByToken(String(p.token || ''));
  if (!acct) return { ok: false, error: 'unknown token' };
  var now = Date.now();
  var recs = parseAttempts_(p.a, now);
  if (!recs.length) return { ok: true, n: 0, dup: 0 };
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var s = attemptsSheet_();
    var last = s.getLastRow();
    var seen = {};
    if (last > 1) {
      // Normal sends only need the recent rows. re=1 means the client is
      // confirming attempts it already sent by beacon, possibly days ago,
      // so check every stored id.
      var from = String(p.re) === '1' ? 2 : Math.max(2, last - ATTEMPT_DEDUPE_TAIL + 1);
      var ids = s.getRange(from, 8, last - from + 1, 1).getValues();
      for (var i = 0; i < ids.length; i++) seen[String(ids[i][0])] = 1;
    }
    var rows = [];
    for (var j = 0; j < recs.length; j++) {
      var r = recs[j];
      if (seen[r.id]) continue;
      seen[r.id] = 1;
      rows.push([acct.name, r.ts, new Date(r.ts), r.topic, r.concept, r.kind, r.ok, r.id]);
    }
    if (rows.length) s.getRange(last + 1, 1, rows.length, ATTEMPT_COLS.length).setValues(rows);
    return { ok: true, n: rows.length, dup: recs.length - rows.length };
  } finally {
    lock.releaseLock();
  }
}

// The caller's own attempts, oldest first, optionally narrowed to one
// concept or topic and to attempts at or after `since` (epoch ms). Rows
// with a repeated id count once. Raw rows only: no mastery math here.
function myAttempts_(p) {
  var acct = findAccountByToken(String(p.token || ''));
  if (!acct) return { ok: false, error: 'unknown token' };
  var concept = slug_(p.concept), topic = slug_(p.topic);
  var since = parseInt(p.since || '0', 10) || 0;
  var s = attemptsSheet_();
  var last = s.getLastRow();
  var rows = [];
  if (last > 1) {
    var vals = s.getRange(2, 1, last - 1, ATTEMPT_COLS.length).getValues();
    var seen = {};
    for (var i = 0; i < vals.length; i++) {
      var v = vals[i];
      if (String(v[0]) !== acct.name) continue;
      var ts = Number(v[1]);
      if (ts < since) continue;
      if (topic && String(v[3]) !== topic) continue;
      if (concept && String(v[4]) !== concept) continue;
      var id = String(v[7]);
      if (seen[id]) continue;
      seen[id] = 1;
      rows.push({ ts: ts, topic: String(v[3]), concept: String(v[4]), kind: String(v[5]),
                  correct: Number(v[6]) ? 1 : 0 });
    }
  }
  rows.sort(function (x, y) { return x.ts - y.ts; });
  if (rows.length > 2000) rows = rows.slice(rows.length - 2000);
  return { ok: true, name: acct.name, rows: rows };
}

// ---- app page mirror: serve the study app from this same web app ----
var APP_SHEET = 'AppHtml';
var APP_CHUNK = 45000; // under the 50k spreadsheet cell limit

function serveApp_() {
  var s = ss().getSheetByName(APP_SHEET);
  if (!s || s.getLastRow() < 2) {
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;padding:2rem">' +
      '<h1>Geometry Study</h1><p>The app has not been published to this mirror yet.</p></div>')
      .setTitle('Geometry Study');
  }
  var rows = s.getRange(2, 1, s.getLastRow() - 1, 2).getValues();
  rows.sort(function (a, b) { return a[0] - b[0]; });
  var html = rows.map(function (r) { return String(r[1]); }).join('');
  return HtmlService.createHtmlOutput(html)
    .setTitle('Geometry Study')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function pushApp_(p) {
  var key = PropertiesService.getScriptProperties().getProperty('PUSH_KEY');
  if (!key || String(p.key || '') !== key) return { ok: false, error: 'bad key' };
  var html = String(p.html || '');
  if (!html) return { ok: false, error: 'empty html' };
  if (html.length > 900000) return { ok: false, error: 'html too large' };
  var s = sh(APP_SHEET);
  s.clear();
  s.appendRow(['chunk', 'text']);
  var n = Math.ceil(html.length / APP_CHUNK);
  for (var i = 0; i < n; i++)
    s.appendRow([i, html.substr(i * APP_CHUNK, APP_CHUNK)]);
  return { ok: true, bytes: html.length, chunks: n, at: nowStr() };
}

// ---- leaderboard: time spent AND correct answers, day / week / all time ----
function board_(p) {
  var range = String(p.range || 'day');       // day | week | ever
  var metric = String(p.metric || 'seconds'); // seconds | correct
  var col = metric === 'correct' ? 3 : 2;
  var date = todayStr();
  var ws = weekStart(date);
  var totals = {};
  var rows = sh('TimeLog').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var name = String(rows[i][0]);
    if (!name) continue;
    var dstr = String(rows[i][1]);
    var inRange = range === 'ever' || dstr === date || (range === 'week' && dstr >= ws && dstr <= date);
    if (!inRange) continue;
    totals[name] = (totals[name] || 0) + (parseInt(rows[i][col], 10) || 0);
  }
  var outRows = Object.keys(totals)
    .filter(function (n) { return totals[n] > 0; })
    .map(function (n) { return { name: n, value: totals[n] }; })
    .sort(function (x, y) { return y.value - x.value; })
    .slice(0, 50);
  return { ok: true, rows: outRows, date: date };
}

/***** Geometry Study — leaderboard backend *****
 * Deploy as web app: Execute as Me, Who has access: Anyone.
 * Run ?action=setup once to create the sheets.
 * The script works on a NEW spreadsheet (create one, paste this code,
 * run setup). Sheets: Accounts, JoinRequests, TimeLog.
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

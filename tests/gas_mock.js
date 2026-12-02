// In-memory stand-in for the Apps Script services backend/Code.gs uses, so
// the real backend file runs under Node. Used by test_backend.js and
// test_attempts_browser.js.
//
//   const { loadBackend } = require('./gas_mock');
//   const be = loadBackend(sourceText, { seed: 1 });
//   be.get({ action: 'register', name: 'Ada L.', deviceId: 'd1' })  -> parsed JSON
//   be.sheet('Attempts')                                          -> 2-D array of cell values
//
// What it models: sheets as 2-D arrays (row 1 = header), appendRow,
// getDataRange, getRange(row, col, rows, cols) and getRange('B:B'),
// getValues / setValue / setValues, deleteRow, clear, getLastRow. Cell
// values are stored exactly as written; real Sheets may reinterpret
// date-like strings, which this mock does not try to imitate.
const vm = require('vm');

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

class Range {
  constructor(sheet, row, col, nr, nc) { Object.assign(this, { sheet, row, col, nr, nc }); }
  getValues() {
    const out = [];
    for (let r = 0; r < this.nr; r++) {
      const src = this.sheet.rows[this.row - 1 + r] || [];
      const line = [];
      for (let c = 0; c < this.nc; c++) {
        const v = src[this.col - 1 + c];
        line.push(v === undefined ? '' : v);
      }
      out.push(line);
    }
    return out;
  }
  setValue(v) { this.setValues([[v]]); return this; }
  setValues(vals) {
    if (vals.length !== this.nr || vals.some((l) => l.length !== this.nc))
      throw new Error(`setValues: got ${vals.length}x${vals[0] && vals[0].length}, range is ${this.nr}x${this.nc}`);
    for (let r = 0; r < this.nr; r++) {
      const idx = this.row - 1 + r;
      while (this.sheet.rows.length <= idx) this.sheet.rows.push([]);
      const line = this.sheet.rows[idx];
      for (let c = 0; c < this.nc; c++) line[this.col - 1 + c] = vals[r][c];
    }
    return this;
  }
  setNumberFormat(f) { this.sheet.formats[`${this.col}`] = f; return this; }
}

class Sheet {
  constructor(name) { this.name = name; this.rows = []; this.formats = {}; this.frozen = 0; }
  getLastRow() { return this.rows.length; }
  appendRow(vals) { this.rows.push(vals.slice()); return this; }
  getDataRange() {
    const nc = Math.max(1, ...this.rows.map((r) => r.length));
    return new Range(this, 1, 1, Math.max(1, this.rows.length), nc);
  }
  getRange(a, col, nr, nc) {
    if (typeof a === 'string') {
      const m = a.match(/^([A-Z]):\1$/);
      if (!m) throw new Error('mock getRange only supports whole-column A1 like "B:B"');
      const c = m[1].charCodeAt(0) - 64;
      return new Range(this, 1, c, Math.max(1, this.rows.length), 1);
    }
    if (!(a >= 1 && col >= 1)) throw new Error(`getRange: bad row/col ${a},${col}`);
    return new Range(this, a, col, nr || 1, nc || 1);
  }
  deleteRow(r) { this.rows.splice(r - 1, 1); return this; }
  clear() { this.rows = []; return this; }
  setFrozenRows(n) { this.frozen = n; return this; }
}

function pad(n) { return String(n).padStart(2, '0'); }
function formatDate(d, tz, fmt) {
  const parts = {};
  for (const p of new Intl.DateTimeFormat('en-US', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d)) parts[p.type] = p.value;
  const map = { yyyy: parts.year, MM: parts.month, dd: parts.day, HH: pad(parts.hour), mm: parts.minute };
  return fmt.replace(/yyyy|MM|dd|HH|mm/g, (k) => map[k]);
}

// opts.sheets: share another backend's spreadsheet (be.sheetsStore), e.g. to
// swap in a new Code.gs version over the same data.
function loadBackend(source, opts = {}) {
  const sheets = opts.sheets || {};
  const ss = {
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => (sheets[n] = new Sheet(n)),
  };
  const textOut = (s) => ({ body: s, mime: 'text', setMimeType(m) { this.mime = m; return this; } });
  const lockState = { held: 0, max: 0 };
  const ctx = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    ContentService: { createTextOutput: textOut, MimeType: { JSON: 'json', JAVASCRIPT: 'js' } },
    HtmlService: {
      createHtmlOutput: (h) => ({ html: h, setTitle() { return this; }, setSandboxMode() { return this; }, addMetaTag() { return this; } }),
      SandboxMode: { IFRAME: 'iframe' },
    },
    Utilities: { formatDate },
    LockService: {
      getScriptLock: () => ({
        waitLock() { lockState.held++; lockState.max = Math.max(lockState.max, lockState.held); },
        releaseLock() { lockState.held--; },
      }),
    },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (opts.props || {})[k] || null }) },
  };
  vm.createContext(ctx);
  if (opts.seed !== undefined) vm.runInContext('Math', ctx).random = mulberry32(opts.seed);
  vm.runInContext(source, ctx, { filename: 'Code.gs' });

  function call(fn, params) {
    const res = ctx[fn]({ parameter: Object.assign({}, params) });
    if (res && res.html !== undefined) return { html: res.html };
    if (params.callback) return { jsonp: res.body, mime: res.mime };
    return JSON.parse(res.body);
  }
  return {
    ctx,
    lockState,
    get: (params) => call('doGet', params),
    post: (params) => call('doPost', params),
    run: (fnName, ...args) => ctx[fnName](...args),
    sheet: (n) => (sheets[n] ? sheets[n].rows.map((r) => r.slice()) : null),
    sheetObj: (n) => sheets[n] || null,
    sheetNames: () => Object.keys(sheets),
    sheetsStore: sheets,
  };
}

module.exports = { loadBackend };

/**
 * CalCompute Board — Google Sheets backend
 * ----------------------------------------
 * A tiny JSON API in front of a Google Sheet.
 *
 * Deploy:
 *   Extensions → Apps Script → paste this file → Save
 *   Run setup() once (authorize)
 *   Deploy → New deployment → Web app
 *     Execute as: Me
 *     Who has access: Anyone
 *   Copy the /exec URL into the board's Cloud dialog.
 *
 * Sheet tabs created by setup():
 *   Cards    id | title | lane | week | status | owner | evidence | url | ac | notes | updatedAt
 *   Config   key | value           (edit_code lives here)
 *   Editors  email | name          (optional allow-list, on top of the shared edit code)
 */

var CARD_HEADERS = ['id', 'title', 'lane', 'week', 'status', 'owner', 'evidence', 'url', 'ac', 'notes', 'updatedAt'];
var EMAIL_HEADERS = ['email', 'name'];
var CONFIG_HEADERS = ['key', 'value'];

/* ------------------------------------------------------------------ */
/* setup                                                               */
/* ------------------------------------------------------------------ */

function setup() {
  sheet_('Cards', CARD_HEADERS);
  var cfg = sheet_('Config', CONFIG_HEADERS);
  if (!cfgGet_('edit_code', '')) {
    cfg.appendRow(['edit_code', 'CC-' + Math.floor(1000 + Math.random() * 9000)]);
  }
  var editors = sheet_('Editors', EMAIL_HEADERS);
  if (editors.getLastRow() < 2) {
    editors.appendRow([safeEmail_(), 'owner']);
  }
  return cfgGet_('edit_code', '');
}

function safeEmail_() {
  try {
    return String(Session.getEffectiveUser().getEmail() || '');
  } catch (e) {
    return '';
  }
}

/* ------------------------------------------------------------------ */
/* sheet helpers                                                       */
/* ------------------------------------------------------------------ */

function ss_() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function sheet_(name, headers) {
  var book = ss_();
  var sh = book.getSheetByName(name);
  if (!sh) sh = book.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(headers);
  return sh;
}

function cfgGet_(key, fallback) {
  var sh = sheet_('Config', CONFIG_HEADERS);
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0]) === key) return vals[i][1];
  }
  return fallback;
}

function findRow_(sh, id) {
  var last = sh.getLastRow();
  if (last < 2) return -1;
  var ids = sh.getRange(2, 1, last - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]) === String(id)) return i + 2;
  }
  return -1;
}

function readCards_() {
  var sh = sheet_('Cards', CARD_HEADERS);
  var vals = sh.getDataRange().getValues();
  var cards = [];
  var stamp = '';
  for (var i = 1; i < vals.length; i++) {
    var r = vals[i];
    if (!r[0]) continue;
    cards.push({
      id: String(r[0]),
      title: String(r[1] || ''),
      lane: String(r[2] || ''),
      week: String(r[3] || ''),
      status: String(r[4] || ''),
      owner: String(r[5] || ''),
      evidence: String(r[6] || ''),
      url: String(r[7] || ''),
      ac: String(r[8] || ''),
      notes: String(r[9] || ''),
      updatedAt: String(r[10] || '')
    });
    if (String(r[10] || '') > stamp) stamp = String(r[10] || '');
  }
  return { cards: cards, updatedAt: stamp };
}

function rowFor_(c) {
  return [
    c.id || '', c.title || '', c.lane || '', c.week || '', c.status || '',
    c.owner || '', c.evidence || '', c.url || '', c.ac || '', c.notes || '',
    new Date().toISOString()
  ];
}

function upsert_(c) {
  if (!c || !c.id) throw new Error('missing card id');
  var sh = sheet_('Cards', CARD_HEADERS);
  var row = rowFor_(c);
  var r = findRow_(sh, c.id);
  if (r > 0) sh.getRange(r, 1, 1, row.length).setValues([row]);
  else sh.appendRow(row);
}

function delete_(id) {
  var sh = sheet_('Cards', CARD_HEADERS);
  var r = findRow_(sh, id);
  if (r > 0) sh.deleteRow(r);
}

function replace_(cards) {
  var sh = sheet_('Cards', CARD_HEADERS);
  sh.clear();
  sh.appendRow(CARD_HEADERS);
  var rows = [];
  for (var i = 0; i < cards.length; i++) {
    if (cards[i] && cards[i].id) rows.push(rowFor_(cards[i]));
  }
  if (rows.length) sh.getRange(2, 1, rows.length, CARD_HEADERS.length).setValues(rows);
}

/* ------------------------------------------------------------------ */
/* permissions                                                         */
/* ------------------------------------------------------------------ */

function isEditor_(p) {
  var code = String(cfgGet_('edit_code', ''));
  if (code && p && p.code && String(p.code) === code) return true;

  var email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').toLowerCase(); } catch (e) {}
  if (!email) return false;

  var sh = sheet_('Editors', EMAIL_HEADERS);
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0] || '').toLowerCase() === email) return true;
  }
  return false;
}

/* ------------------------------------------------------------------ */
/* HTTP API                                                            */
/* ------------------------------------------------------------------ */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var out;
  try {
    if (p.action === 'data') {
      var d = readCards_();
      out = { ok: true, cards: d.cards, updatedAt: d.updatedAt, count: d.cards.length, now: new Date().toISOString() };
    } else if (p.action === 'whoami') {
      var email = '';
      try { email = String(Session.getActiveUser().getEmail() || ''); } catch (err) {}
      out = { ok: true, email: email, canEdit: isEditor_(p) };
    } else {
      out = { ok: false, error: 'unknown action' };
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return reply_(out, p.callback);
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  var out;
  var lock = null;
  try {
    if (!isEditor_(p)) throw new Error('Not allowed to edit. Check the edit code.');
    lock = LockService.getScriptLock();
    lock.waitLock(20000);

    if (p.action === 'upsert') {
      upsert_(JSON.parse(p.card));
    } else if (p.action === 'delete') {
      delete_(p.id);
    } else if (p.action === 'replace') {
      replace_(JSON.parse(p.cards));
    } else {
      throw new Error('unknown action');
    }
    out = { ok: true };
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (e2) {} }
  }
  return reply_(out, p.callback);
}

function reply_(obj, callback) {
  var json = JSON.stringify(obj);
  if (callback) {
    return ContentService.createTextOutput(callback + '(' + json + ')')
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

/* ------------------------------------------------------------------ */
/* convenience                                                         */
/* ------------------------------------------------------------------ */

function showEditCode() {
  var code = cfgGet_('edit_code', '');
  try {
    SpreadsheetApp.getUi().alert('Edit code: ' + code);
  } catch (e) {
    Logger.log('Edit code: ' + code);
  }
  return code;
}

/** Generate a new, longer edit code and store it in Config. */
function resetCode() {
  var code = 'CC-' +
    Math.random().toString(36).slice(2, 8).toUpperCase() +
    Math.random().toString(36).slice(2, 6).toUpperCase();
  var sh = sheet_('Config', CONFIG_HEADERS);
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0]) === 'edit_code') {
      sh.getRange(i + 1, 2).setValue(code);
      Logger.log('NEW_CODE=' + code);
      return code;
    }
  }
  sh.appendRow(['edit_code', code]);
  Logger.log('NEW_CODE=' + code);
  return code;
}

/** Print the current edit code to the execution log. */
function logCode() {
  Logger.log('EDIT_CODE=' + cfgGet_('edit_code', ''));
}

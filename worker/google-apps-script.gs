/**
 * Google Apps Script (Gratis) untuk Pencatat Pengunjung Portofolio via Google Sheets.
 *
 * Cara pasang (di akun Google milik Rizki sendiri, misalnya mrriskimuhammad321@gmail.com):
 * 1. Buat Google Sheet baru di Google Drive Rizki.
 * 2. Buka menu Extensions -> Apps Script, tempel kode ini, lalu simpan.
 * 3. Klik Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Salin URL Web App (`https://script.google.com/macros/s/.../exec`) ke `assets/visitor-config.js`.
 */

const SHEET_NAME = 'Visits';
const HEADERS = [
  'sessionId',
  'timestamp',
  'lastSeen',
  'ref',
  'lang',
  'page',
  'referrer',
  'device',
  'browser',
  'screen',
  'timezone',
  'events'
];

function getOrCreateSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  const sheet = getOrCreateSheet();
  const rows = sheet.getDataRange().getValues();
  const visits = [];
  for (let i = rows.length - 1; i >= 1 && visits.length < 200; i--) {
    const r = rows[i];
    visits.push({
      sessionId: String(r[0] || ''),
      timestamp: String(r[1] || ''),
      lastSeen: String(r[2] || ''),
      ref: String(r[3] || ''),
      lang: String(r[4] || 'EN'),
      page: String(r[5] || '/'),
      referrer: String(r[6] || 'Direct'),
      device: String(r[7] || ''),
      browser: String(r[8] || ''),
      screen: String(r[9] || ''),
      timezone: String(r[10] || ''),
      location: String(r[10] || '-'),
      events: String(r[11] || '')
        .split(' | ')
        .filter(Boolean)
    });
  }
  return jsonOut({ ok: true, mode: 'google-apps-script', total: Math.max(0, rows.length - 1), visits });
}

function doPost(e) {
  const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  const sheet = getOrCreateSheet();
  const data = sheet.getDataRange().getValues();
  const nowIso = new Date().toISOString();
  const sessionId = String(payload.sessionId || '');
  const eventLabel = String(payload.eventLabel || '');

  for (let i = 1; i < data.length; i++) {
    if (sessionId && String(data[i][0]) === sessionId) {
      const existingEvents = String(data[i][11] || '')
        .split(' | ')
        .filter(Boolean);
      if (eventLabel && existingEvents.indexOf(eventLabel) === -1) {
        existingEvents.push(eventLabel);
      }
      sheet.getRange(i + 1, 3).setValue(nowIso);
      sheet.getRange(i + 1, 12).setValue(existingEvents.join(' | '));
      return jsonOut({ ok: true, mode: 'google-apps-script', total: Math.max(0, data.length - 1) });
    }
  }

  sheet.appendRow([
    sessionId,
    nowIso,
    nowIso,
    String(payload.ref || ''),
    String(payload.lang || 'EN'),
    String(payload.page || '/'),
    String(payload.referrer || 'Direct'),
    String(payload.device || ''),
    String(payload.browser || ''),
    String(payload.screen || ''),
    String(payload.timezone || ''),
    eventLabel
  ]);

  return jsonOut({ ok: true, mode: 'google-apps-script', total: Math.max(0, sheet.getLastRow() - 1) });
}

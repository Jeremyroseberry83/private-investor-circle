// Reservations → Google Sheet
// Paste this into Extensions → Apps Script on the sheet, then deploy as a Web app.

const SHEET_NAME = 'Reservations';
const HEADERS = ['Received', 'Name', 'Email', 'Cell', 'Gathering', 'Guests', 'Notes', 'Invitations opt-in'];
const GATHERINGS = {
  bh: 'Beverly Hills · Feb 10, 2027',
  sf: 'San Francisco · Date TBA',
  sd: 'San Diego · Date TBA',
  mon: 'Monterey · Date TBA'
};

// Stops spreadsheet formulas from running if someone types "=" or "+" into a field.
function safe(value) {
  const text = String(value == null ? '' : value);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function doPost(e) {
  try {
    const p = (e && e.parameter) || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([
      new Date(),
      safe(p.name),
      safe(p.email),
      safe(p.phone),
      GATHERINGS[p.stop] || safe(p.stop),
      safe(p.guests),
      safe(p.notes),
      p.updates === 'yes' ? 'Yes' : 'No'
    ]);
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

// Opening the Web app URL in a browser should show ok:true, which confirms it is live.
function doGet() {
  return json({ ok: true, service: 'reservations' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// Reservations → Google Sheet
// Paste this into Extensions → Apps Script on the sheet, then deploy as a Web app.

const SHEET_ID = '1KUgsavle2x3yo2MRz-Ga6iNH8hC8ZH_AJiUFTjWbYtM'; // Gulfstream Beverly Hills reservations
const SHEET_NAME = 'Reservations';
// Email address that receives an alert for each new registration. Leave empty for no emails.
const NOTIFY_EMAIL = 'Jeremy@roseberrycapital.net,gigi@vestible.co';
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
    const ss = SpreadsheetApp.openById(SHEET_ID);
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
    // The row is already saved, so an email problem must not fail the submission.
    try { notify(p); } catch (err) { /* ignored */ }
    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

function notify(p) {
  if (!NOTIFY_EMAIL) return;
  const gathering = GATHERINGS[p.stop] || p.stop || '';
  const subject = 'New reservation: ' + (p.name || 'Unnamed') + ' · ' + gathering;
  const body = [
    'Name: ' + (p.name || ''),
    'Email: ' + (p.email || ''),
    'Cell: ' + (p.phone || ''),
    'Gathering: ' + gathering,
    'Guests: ' + (p.guests || ''),
    'Notes: ' + (p.notes || '-'),
    'Invitations opt-in: ' + (p.updates === 'yes' ? 'Yes' : 'No'),
    '',
    'Full list: ' + SpreadsheetApp.openById(SHEET_ID).getUrl()
  ].join('\n');
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
}

// Opening the Web app URL in a browser should show ok:true, which confirms it is live.
function doGet() {
  return json({ ok: true, service: 'reservations' });
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

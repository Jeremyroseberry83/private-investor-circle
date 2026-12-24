# Reservations to Google Sheet

The reservation form on `public/gulfstream/index.html` posts each submission to a Google Apps Script Web app, which adds a row to a Google Sheet.

## One-time setup (done by the account owner)

1. Create a new Google Sheet, for example "Gulfstream Beverly Hills reservations". Keep its sharing private. Do not share it by link.
2. In the sheet, choose **Extensions → Apps Script**. Delete the default code and paste in the contents of `Code.gs`. Save.
3. Choose **Deploy → New deployment**. Select type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   The form on the public page needs "Anyone" to send submissions. Only you can open the sheet.
4. Authorize the script when Google asks.
5. Copy the Web app URL (it ends in `/exec`). Open it in a browser. It should show `{"ok":true,"service":"reservations"}`.
6. Send that URL to be placed in `FORM_ENDPOINT` in `public/gulfstream/index.html`.

## Notes

- The URL is visible in the page source, so anyone can post to it. Spam rows are possible. Check the sheet occasionally.
- Each row has the time received, name, email, cell, gathering, guests, notes, and whether the person opted in to invitations.
- If you change `Code.gs` later, use **Deploy → Manage deployments → Edit → New version**. The URL stays the same.

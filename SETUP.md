# Shared editing setup — Google Sheet + Apps Script

The board works out of the box as a static page (edits stay in each visitor's browser).
This guide turns it into a **shared board**: one Google Sheet is the source of truth, and
everyone with the link sees the same cards.

Setup takes about 5 minutes and needs one Google account (the "owner").

---

## 1. Create the spreadsheet

1. Open <https://sheets.new>
2. Rename it to **CalCompute Board — Data** (top-left title).

You do not need to add columns by hand — the script creates them.

## 2. Add the backend script

1. In the spreadsheet: **Extensions → Apps Script**.
2. Delete the placeholder `function myFunction() {}`.
3. Open [`apps-script/Code.gs`](apps-script/Code.gs) in this repo, copy everything, paste it into the editor.
   – or, in the board's **Cloud** dialog, click **Copy Code.gs**.
4. **Save** (⌘S / Ctrl+S).

## 3. Run setup once

1. In the Apps Script toolbar pick the function **`setup`** and click **Run**.
2. Google asks for permission → **Review permissions** → choose your account.
3. If you see "Google hasn't verified this app": **Advanced → Go to … (unsafe)** → **Allow**.
   This is normal for a personal Apps Script project; the script only touches this spreadsheet.
4. Back in the spreadsheet, open the **Config** tab. Copy the value next to **`edit_code`** —
   for example `CC-4821`. This is the edit key you share with editors.

`setup()` creates three tabs:

| Tab | What it is |
| --- | --- |
| **Cards** | one row per card (the data) |
| **Config** | `edit_code` |
| **Editors** | optional email allow-list |

## 4. Deploy as a web app

1. In Apps Script: **Deploy → New deployment**.
2. Click the gear → **Web app**.
3. Set:
   - **Description:** `CalCompute board API`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. **Deploy**, then copy the **Web app URL** (it ends with `/exec`).

> "Anyone" means the API can be read by anyone with the URL — the same cards are already
> public on GitHub Pages. Writes still require the edit code (or an allow-listed email).

## 5. Connect the board

1. Open the board (the GitHub Pages link).
2. Click **Cloud** in the top bar.
3. Paste the **Web app URL** and the **edit code**.
4. **Connect & sync** → **Push board to Sheet** (first time only, seeds the 58 cards).
5. Done — the dot turns green and the board refreshes every ~20 seconds.

## 6. Share

- **Viewers / teacher:** just send the board link. No account needed.
- **Editors:** send them the board link **and** the edit code. They click **Cloud → Unlock**.
- **Sheet access (optional):** share the spreadsheet itself with editors
  (**Share → Editor**). They can then edit rows directly; the board picks it up on refresh.
  If their Google account is on the same domain as the owner, adding their email to the
  **Editors** tab also grants write access without the code.

## How sync works

- Reads: `GET <webapp>?action=data` (JSONP), polled every 20 s.
- Writes: `POST` with `action=upsert|delete|replace`, guarded by the edit code.
- Last write wins per card; conflicts are rare on a 3-person board.
- Everything is stored in the Sheet, so you keep a full history via **File → Version history**.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `Not allowed to edit` | Check the edit code in the **Config** tab. |
| Board still local after connecting | Re-check the `/exec` URL (not `/dev`), and redeploy if you changed the code. |
| Changes take ~20 s to appear | Expected; the board polls. Use **Pull now** to refresh immediately. |
| `Authorization required` on the Sheet | Run `setup()` again from the Apps Script editor. |

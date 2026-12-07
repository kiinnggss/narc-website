# Nigerian Action Rangers Corps Website

Instant-loading static informational and free registration site for the Nigerian Action Rangers Corps, hosted on GitHub Pages.

## Live URL

`https://kiinnggss.github.io/narc-website/`

## How instant loading works

`scripts/build-inline.py` compiles `template.html`, `styles.css`, `script.js`, and WebP-optimized versions of the four real images in `assets/` into a single `index.html`. Visitors receive the full page and all photos in one HTTP response with no lazy loading or separate image requests.

## Files

- `index.html` - Self-contained instant-loading production page deployed to GitHub Pages.
- `template.html`, `styles.css`, `script.js` - Editable source files.
- `scripts/build-inline.py` - Rebuilds `index.html` after editing source files or swapping photos.
- `google-apps-script.js` - Apps Script endpoint that appends each registration row into Google Sheets.
- `assets/` - Official emblem and corps photos (`narc-emblem.jpg`, `rangers-salute.jpg`, `rangers-formation.jpg`, `rangers-officer.jpg`).

## Connect registration to Google Sheets

1. Open [Google Sheets](https://sheets.new) and create a blank spreadsheet.
2. Click **Extensions -> Apps Script**.
3. Delete the starter code and paste the full contents of `google-apps-script.js`.
4. Save, then click **Deploy -> New deployment**.
5. Choose **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Authorize the script and copy the Web app URL.
7. Open `script.js`, paste the URL into `CONFIG.googleSheetWebhookUrl`, run `python3 scripts/build-inline.py`, and push `main`.

Every registration adds a row to a `Registrations` tab with columns:

`Submitted At | Full Name | Phone | State | Next of Kin Name | Next of Kin Phone`

Phone columns are formatted as text so leading zeros like `0803...` stay intact.

## Hosting on GitHub Pages

Pushing to `main` triggers `.github/workflows/deploy-pages.yml` and publishes directly to `https://kiinnggss.github.io/narc-website/` with no external host.

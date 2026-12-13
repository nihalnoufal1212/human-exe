# HUMAN.EXE

A privacy-first, terminal-inspired personality entertainment experience. It runs entirely in the browser: no account, backend, analytics, chat uploads, or AI API.

## Run locally

1. Extract the ZIP.
2. Open `index.html` in a modern browser.

For a local development server (recommended):

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

### Netlify
Drag the extracted `HumanEXE` folder into Netlify Drop, or connect its Git repository. No build command is needed; publish directory is `/`.

### Vercel
Import the repository into Vercel. Choose **Other** as framework if asked, leave build command empty, and set output directory to `.`. Alternatively deploy as a static site.

### GitHub Pages
Push the contents to a repository, then enable Pages from the `main` branch and `/` root.

## Project files

- `index.html` — app structure and screens
- `styles.css` — responsive visual system
- `app.js` — question bank, deterministic scoring, archetypes, reports, share/export
- `favicon.svg` — app icon

## Privacy

The app does not upload answers or store them remotely. The report is generated in the current browser session. The optional share link encodes the generated result metrics and archetype in the URL fragment (`#compare=...`); URL fragments are not sent in normal HTTP requests, but anyone you share the link with can read those encoded result details. The share card excludes individual answers.

The app loads Google Fonts from Google Fonts. If you want absolutely no third-party network requests, remove the Google Fonts `<link>` elements from `index.html`; system fallback fonts will be used. No question answers are sent to Google Fonts.

## Notes

- Scores are entertainment-only interpretations of answers, not validated psychological measurements.
- The 24-question bank and scoring weights are intentionally editable in `app.js`.
- Anonymous local use means there is no account recovery or cross-device report history.

## Extended HUMAN.EXE modules

The extended build adds a Brain Task Manager, score-driven psychological bug report, secret achievements, a separate What If...? diagnostic, friend compatibility, self/friend roasts, Group.exe, and five optional side modules (Social Battery, Decision Simulator, Midnight Mode, Biggest Enemy, Classified Dossier).

### Friend compatibility and Group.exe

1. Finish the main diagnostic and use **COPY RESULT LINK**.
2. Send the link to a friend. They should finish their own scan and send their result link back.
3. Open your own result, choose **CHECK FRIEND COMPATIBILITY**, paste their link, and run the report. You can also roast both systems.
4. For Group.exe, paste one result link per line (2–8 people) in Extra Modules. The group report is calculated locally in the browser.

These social features intentionally use share links instead of a server/database. The links contain archetype and metric scores, not raw answers or names. Anyone with a link can read those encoded report details. Group reports require manually collecting links; there is no live room or automatic invite syncing.

### Privacy note

All new calculations run locally. No answers, result links, or group data are sent to a HUMAN.EXE backend. The app still loads its existing Google Fonts stylesheet unless you remove those font links from `index.html` for a no-third-party-request setup.

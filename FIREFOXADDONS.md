# Firefox Add-ons Listing — Pool Deck

> Last Updated: 2026-12-01

Everything addons.mozilla.org (AMO) asks for when submitting Pool Deck, ready to paste. Listing copy is shared with [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) wherever the two stores ask the same thing. Items marked **Decision** are christopher's.

**Listing URL:** https://addons.mozilla.org/firefox/addon/pool-deck/. It goes live once review passes.

## Package

- Build the upload with `node scripts/package-extension.js --firefox --write`. It writes `dist/pool-deck-firefox-v<version>.zip`, which keeps the Firefox settings the Chrome package strips.
- `npx web-ext lint --source-dir <unzipped package>` runs the same checks AMO does. Version 0.1.0 passed with 0 errors and 0 warnings (web-ext 10.8.0).
- **Add-on ID:** `pool-deck@furioursus.dev`. It can never change once published.
- **Data collection:** declared in the manifest as `"required": ["none"]`, which Mozilla has required of every new add-on since 2025-11-03. That key needs Firefox 140 or later on desktop and 142 or later on Android, so those are the minimum versions.
- Each upload needs a higher `version` in `manifest.json` than the last one AMO accepted.

## Submission answers

| Question | Answer |
|----------|--------|
| How to distribute | On this site (listed on addons.mozilla.org) |
| Compatible applications | Firefox (desktop). Leave Firefox for Android unticked until it's been tested there. |
| Source code needed? | No. The package is the source as written, with no minifying, bundling or transpiling. |

## Listing

**Name:** Pool Deck

**Add-on URL:** `pool-deck` (addons.mozilla.org/firefox/addon/pool-deck/)

**Summary** (shown in search results, max 250 characters)

```text
Turn a Moxfield, Archidekt or Deckstats deck, or a Cube Cobra cube, into a CSV you can import into your Mana Pool seller inventory, with your choice of boards, card condition and price.
```

**Description:** paste the block under "Detailed Description" in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md). It reads the same in Firefox. AMO's install prompt words the permission as "Access your data for moxfield.com", so if you want an exact match, change the PERMISSIONS line to say that.

**Categories** — **Decision.** Suggested: Shopping.

**Support website:** https://github.com/furioursus/pool-deck/issues

**Support email** — **Decision.** Optional; shown publicly.

**License:** MIT License

**Privacy policy:** AMO wants the policy text itself, not a link. Paste the contents of [PRIVACY.md](PRIVACY.md).

**Notes to reviewer**

```text
No build step: the uploaded files are the source as written. To test, open a public Moxfield deck (for example [Decision: link to one of christopher's public decks]), click the Pool Deck toolbar button, and click Download CSV. It also works on Archidekt and Deckstats decks and Cube Cobra cubes, where it reads the page only after the toolbar button is clicked (activeTab). It reads the open deck's public card list and saves a CSV file locally. It sends no data anywhere.
```

**Screenshots:** reuse `store-assets/screenshot-1-popup.png`, `screenshot-2-csv.png` and `screenshot-3-warnings.png`. AMO accepts the 1280×800 size.

**Icon:** taken from the package (`icons/icon-128.png`); nothing to upload.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.1.0 | 2026-11-30 | First release: export a Moxfield deck as a Mana Pool CSV, with board, condition and price choices. | Submitted |
| 0.2.0 | 2026-12-01 | Adds Archidekt and Deckstats decks and Cube Cobra cubes, through `activeTab` and `scripting`. | Not uploaded |

## Review Notes

- Firefox treats the deck request like a request from the Moxfield page itself (since Firefox 101), the same as Chrome, so access to `moxfield.com` alone should be enough. Confirm this in Firefox before submitting.
- Firefox may ask the user to allow access to moxfield.com after install. The README covers that.
- The other sites need no host permission: clicking the toolbar button grants `activeTab` for that tab, in Firefox as in Chrome.

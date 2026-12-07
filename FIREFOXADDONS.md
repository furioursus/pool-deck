# Firefox Add-ons Listing — Pool Deck

> Last Updated: 2026-12-06

Everything addons.mozilla.org (AMO) asks for when submitting Pool Deck, ready to paste. Listing copy is shared with [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) wherever the two stores ask the same thing. Items marked **Decision** are christopher's.

**Listing URL:** https://addons.mozilla.org/firefox/addon/pool-deck/.

## Package

- Build the upload with `node scripts/package-extension.js --firefox --write`. It writes `dist/pool-deck-firefox-v<version>.zip`, which keeps the Firefox settings the Chrome package strips.
- `npx web-ext lint --source-dir <unzipped package>` runs the same checks AMO does. Version 0.3.0 passed with 0 errors, 0 warnings and 0 notices (web-ext 10.8.0).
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
Turn a Moxfield, Archidekt or Deckstats deck, a Cube Cobra cube, or a Moxfield binder or collection into a CSV you can import into your Mana Pool seller inventory, with your choice of boards, condition and price.
```

**Description:** paste the block under "Detailed Description" in [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md). It reads the same in Firefox.

**Categories** — **Decision.** Suggested: Shopping.

**Support website:** https://github.com/furioursus/pool-deck/issues

**Support email** — **Decision.** Optional; shown publicly.

**License:** MIT License

**Privacy policy:** AMO wants the policy text itself, not a link. Paste the contents of [PRIVACY.md](PRIVACY.md).

**Notes to reviewer**

```text
No build step: the uploaded files are the source as written, with no minifying, bundling or transpiling.

To test (no sign-in needed), open each page, click the Pool Deck toolbar button, then Download CSV:
Moxfield deck: [link]
Moxfield binder: https://moxfield.com/binders/4s9IuDmao0SAJNJU-KWlFA
Archidekt: [link]
Deckstats: [link]
Cube Cobra: https://cubecobra.com/cube/list/regular

Pool Deck has no host permissions. Each site is read only after the toolbar button is clicked (activeTab), when the popup injects the packaged shared.js and content.js (scripting). It reads the open deck's public card list and saves a CSV file locally. It sends no data anywhere.
```

**Release notes** (per version, shown on the listing)

0.3.0:

```text
Pool Deck now works with public Moxfield binders and shared Moxfield collections, as well as decks and cubes.

• Cards from a binder or collection keep the condition and language you set on Moxfield. Untick "Use each card's condition from Moxfield" to pick one condition for the whole file.
• MTGO and Arena copies are left out.
• Your own collection page on Moxfield is private; use its Share link, or put the cards in a Public binder.
```

0.2.1:

```text
Pool Deck now works with Archidekt and Deckstats decks and Cube Cobra cubes, as well as Moxfield.

• It no longer asks for access to moxfield.com. It reads a deck site only when you click its toolbar button, and only that tab.
• Deckstats only has TCGplayer prices, and Cube Cobra only has Mana Pool prices for nonfoil cards. Pool Deck tells you when it switches price source.
• Cube Cobra cards marked Not Owned or Borrowed are left out. Deckstats cards with no printing picked use Deckstats' default, and Pool Deck lists them so you can check.
• When Pool Deck can't reach a page, the popup now says why.
```

**Screenshots:** reuse `store-assets/screenshot-1-popup.png`, `screenshot-2-csv.png`, `screenshot-3-warnings.png` and `screenshot-4-binder.png`. AMO accepts the 1280×800 size.

**Icon:** taken from the package (`icons/icon-128.png`); nothing to upload.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.1.0 | 2026-11-30 | First release: export a Moxfield deck as a Mana Pool CSV, with board, condition and price choices. | Published |
| 0.2.0 | 2026-12-01 | Adds Archidekt and Deckstats decks and Cube Cobra cubes, through `activeTab` and `scripting`. | Never uploaded; replaced by 0.2.1 |
| 0.2.1 | 2026-12-05 | Drops the moxfield.com host permission and content script: Moxfield is now read through `activeTab` and `scripting` like the other sites. Fixes Archidekt, Deckstats and Cube Cobra in Firefox, which looked for the injected scripts in the wrong folder. | Published |
| 0.3.0 | 2026-12-06 | Adds public Moxfield binders and shared collections, with each card's own condition and language. No permission changes. | Not uploaded |

## Review Notes

- No site needs a host permission: clicking the toolbar button grants `activeTab` for that tab, in Firefox as in Chrome, and the popup injects the packaged scripts.
- The injected script fetches the deck as the page itself would, so cross-origin requests like Moxfield's `api2.moxfield.com` need no extra permission. Confirmed in Chrome and Firefox with 0.2.1.

# Chrome Web Store Listing — Pool Deck

> Last Updated: 2026-12-01

Everything the Chrome Web Store developer dashboard asks for, ready to paste. Items marked **Decision** are christopher's to fill in before submitting.

**Listing URL:** https://chromewebstore.google.com/detail/obbkfdelfghmbglilmmlhpohlpheonon (extension ID `obbkfdelfghmbglilmmlhpohlpheonon`). It goes live once review passes.

## Store Listing

**Extension Name**

Pool Deck

**Short Description** (manifest `description`, 115 of 132 characters)

Turn a Moxfield, Archidekt or Deckstats deck, or a Cube Cobra cube, into a CSV for your Mana Pool seller inventory.

**Detailed Description** (plain text; the store strips markdown)

```text
Pool Deck turns a public deck from Moxfield, Archidekt or Deckstats, or a cube from Cube Cobra, into a CSV file you can import straight into your Mana Pool seller inventory.

FEATURES
• Works with Moxfield, Archidekt and Deckstats decks and Cube Cobra cubes
• Keeps each card's exact printing, finish (normal, foil or etched) and language from the deck
• Choose which boards to include: commanders, mainboard, sideboard, maybeboard and more
• Set one condition for the whole file, from Near Mint to Damaged
• Price each card at Mana Pool's price or TCGplayer market, at any percent you choose, or leave prices blank
• Shows the copy count, printing count and total listing value before you download
• Warns you about cards with no price, proxies it left out, printings to double-check, and anything it had to skip
• Remembers your choices for the next deck

HOW TO USE
1. Open a public or unlisted deck on Moxfield, Archidekt or Deckstats, or a cube on Cube Cobra
2. Click the Pool Deck icon in your toolbar
3. Pick your boards, condition and price, then click Download CSV
4. Import the file from your Mana Pool seller inventory

GOOD TO KNOW
• Private decks aren't supported. Set the deck to Unlisted to export it.
• Prices are a snapshot from the deck site, so check anything expensive before it goes live.
• Deckstats only has TCGplayer prices, and Cube Cobra only has Mana Pool prices for nonfoil cards.
• Mana Pool skips rows with no price on import. Pool Deck lists those cards so you can add them by hand.

PRIVACY
Pool Deck doesn't collect, sell or share any data. It reads the deck you have open, builds the file in your browser, and saves only your export choices. No analytics, no tracking, no server.

PERMISSIONS
• "Read and change your data on moxfield.com": lets Pool Deck read the Moxfield deck you have open. It doesn't change anything on the page.
• On Archidekt, Deckstats and Cube Cobra, Pool Deck reads the page only when you click its toolbar button, and only that tab.
• Storage: remembers your export choices.

Pool Deck is an unofficial, fan-made tool. It isn't made, endorsed or supported by Moxfield, Archidekt, Deckstats, Cube Cobra or Mana Pool.

SUPPORT
Found a bug or have an idea? Open an issue at https://github.com/furioursus/pool-deck/issues
```

**Category** — **Decision.** Suggested: **Tools** (under Productivity). **Shopping** also fits, since it's for selling.

**Single Purpose**

Exports the deck or cube list open on a deck-building site (Moxfield, Archidekt, Deckstats or Cube Cobra) as a CSV file for importing into a Mana Pool seller inventory.

**Primary Language**

English (United States)

## Graphics & Assets

All files are in `store-assets/`. Rebuild them with `node scripts/store-assets.js --write`.

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon | 128×128 PNG | ✅ Ready | `icons/icon-128.png` |
| Screenshot 1 | 1280×800 | ✅ Ready | `store-assets/screenshot-1-popup.png` |
| Screenshot 2 | 1280×800 | ✅ Ready | `store-assets/screenshot-2-csv.png` |
| Screenshot 3 | 1280×800 | ✅ Ready | `store-assets/screenshot-3-warnings.png` |
| Small Promo Tile | 440×280 | ✅ Ready | `store-assets/promo-small.png` |
| Marquee Promo Tile | 1400×560 | ✅ Ready | `store-assets/promo-marquee.png` |

### Screenshot Notes

- **1, popup:** the popup on a deck, with its copy count, total value, board choices and Download button.
- **2, CSV:** the downloaded file opened as a table, showing printings, finishes, condition grade and prices.
- **3, warnings:** a deck with blank prices and a left-out proxy, showing how Pool Deck flags them.

Screenshots use the real popup with sample deck data, and no Moxfield or Mana Pool logos.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Saves the user's export choices (boards to include, card condition, price source and percent, whether to leave out proxies) so the next deck uses the same settings. Nothing else is stored. |
| `activeTab` | permissions | When the user clicks the toolbar button on an Archidekt, Deckstats or Cube Cobra deck, this gives the popup that one tab's address and lets it read that deck. Access ends when the tab navigates away, and Pool Deck never runs on a tab the user didn't click it on. |
| `scripting` | permissions | Injects Pool Deck's own packaged scripts (`shared.js`, `content.js`) into the tab `activeTab` granted, so they can read that deck's card list. No remote or generated code is ever injected. |
| `https://moxfield.com/*` | host_permissions | Pool Deck's main job is exporting the Moxfield deck the user has open. Its content script runs on moxfield.com to read that deck's public card list when the user clicks the toolbar button, and the popup needs the tab's address to know which deck is open. It never changes the page. |

**Remote code:** none. All code ships in the package; the only network request is reading the open deck's card list (JSON) from the site it's on: Moxfield, Archidekt, Deckstats or Cube Cobra.

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No.

The dashboard's data types all stay unchecked. For reviewers:

- **Website content:** the extension reads the open deck's card list from the deck site to build the CSV locally. Nothing is sent to the developer or any third party, and nothing is kept.
- **Settings sync:** export choices are saved in browser extension storage, which Chrome syncs through the user's Google account when Chrome sync is on. They aren't personal data and aren't sent to the developer.

### Data Use Certification

- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

## Privacy Policy

**Privacy Policy URL**

https://github.com/furioursus/pool-deck/blob/main/PRIVACY.md

## Distribution

- **Visibility** — **Decision.** Public (findable in the store), or Unlisted (only people with the link).
- **Regions** — All regions.
- **Price** — Free.

## Developer Info

- **Publisher Name** — **Decision.** Shown publicly on the listing.
- **Contact Email** — **Decision.** Shown publicly, and Google sends policy and takedown notices there, so it must be an address christopher checks.
- **Support URL** — https://github.com/furioursus/pool-deck/issues
- **Homepage URL** — https://github.com/furioursus/pool-deck

## Package

- Build the upload with `node scripts/package-extension.js --write`. It writes `dist/pool-deck-v<version>.zip` containing only what Chrome runs: the manifest, scripts, popup and icon PNGs.
- The packaged manifest drops the Firefox-only `browser_specific_settings` key, which Chrome would flag as unrecognized.
- Each upload needs a higher `version` in `manifest.json` than the last published one.

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 0.1.0 | 2026-11-30 | First release: export a Moxfield deck as a Mana Pool CSV, with board, condition and price choices. | Submitted |
| 0.2.0 | 2026-12-01 | Adds Archidekt and Deckstats decks and Cube Cobra cubes. New `activeTab` and `scripting` permissions, neither of which shows an install warning. | Not uploaded |

## Review Notes

### Known Issues / Limitations

- Private decks can't be read; the popup says so and suggests setting the deck to Unlisted.
- Reviewers testing it need a public Moxfield deck. **Decision:** paste a link to one of christopher's own public decks in the dashboard's test-instructions field, so it can't disappear before review.

### Rejection History

None yet.

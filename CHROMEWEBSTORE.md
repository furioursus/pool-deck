# Chrome Web Store Listing — Pool Deck

> Last Updated: 2026-12-06

Everything the Chrome Web Store developer dashboard asks for, ready to paste. Items marked **Decision** are christopher's to fill in before submitting.

**Listing URL:** https://chromewebstore.google.com/detail/obbkfdelfghmbglilmmlhpohlpheonon (extension ID `obbkfdelfghmbglilmmlhpohlpheonon`).

## Store Listing

**Extension Name**

Pool Deck

**Short Description** (manifest `description`, 131 of 132 characters)

Turn a Moxfield, Archidekt or Deckstats deck, a Cube Cobra cube, or a Moxfield binder or collection into a Mana Pool inventory CSV.

**Detailed Description** (plain text; the store strips markdown)

```text
Pool Deck turns a public deck from Moxfield, Archidekt or Deckstats, a cube from Cube Cobra, or a Moxfield binder or collection into a CSV file you can import straight into your Mana Pool seller inventory.

FEATURES
• Works with Moxfield, Archidekt and Deckstats decks, Cube Cobra cubes, and public Moxfield binders and collections
• Keeps each card's exact printing, finish (normal, foil or etched) and language
• Choose which boards to include: commanders, mainboard, sideboard, maybeboard and more
• Set one condition for the whole file, from Near Mint to Damaged, or keep each card's own condition from a Moxfield binder or collection
• Price each card at Mana Pool's price or TCGplayer market, at any percent you choose, or leave prices blank
• Shows the copy count, printing count and total listing value before you download
• Warns you about cards with no price, proxies it left out, printings to double-check, and anything it had to skip
• Remembers your choices for the next deck

HOW TO USE
1. Open a public or unlisted deck on Moxfield, Archidekt or Deckstats, a cube on Cube Cobra, or a public binder or shared collection on Moxfield
2. Click the Pool Deck icon in your toolbar
3. Pick your boards, condition and price, then click Download CSV
4. Import the file from your Mana Pool seller inventory

GOOD TO KNOW
• Private decks, binders and collections aren't supported. Set a deck to Unlisted, or a binder to Public, to export it.
• MTGO and Arena copies in a Moxfield binder or collection are left out.
• Prices are a snapshot from the deck site, so check anything expensive before it goes live.
• Deckstats only has TCGplayer prices, and Cube Cobra only has Mana Pool prices for nonfoil cards.
• Mana Pool skips rows with no price on import. Pool Deck lists those cards so you can add them by hand.

PRIVACY
Pool Deck doesn't collect, sell or share any data. It reads the deck you have open, builds the file in your browser, and saves only your export choices. No analytics, no tracking, no server.

PERMISSIONS
• Pool Deck reads a deck site only when you click its toolbar button, and only that tab. It has no access to any site until you do, and it never changes the page.
• Storage: remembers your export choices.

Pool Deck is an unofficial, fan-made tool. It isn't made, endorsed or supported by Moxfield, Archidekt, Deckstats, Cube Cobra or Mana Pool.

SUPPORT
Found a bug or have an idea? Open an issue at https://github.com/furioursus/pool-deck/issues
```

**Category** — **Decision.** Suggested: **Tools** (under Productivity). **Shopping** also fits, since it's for selling.

**Single Purpose**

Exports the card list open on a deck-building site (a Moxfield, Archidekt or Deckstats deck, a Cube Cobra cube, or a Moxfield binder or collection) as a CSV file for importing into a Mana Pool seller inventory.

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
| Screenshot 4 | 1280×800 | ✅ Ready | `store-assets/screenshot-4-binder.png` |
| Small Promo Tile | 440×280 | ✅ Ready | `store-assets/promo-small.png` |
| Marquee Promo Tile | 1400×560 | ✅ Ready | `store-assets/promo-marquee.png` |

### Screenshot Notes

- **1, popup:** the popup on a deck, with its copy count, total value, board choices and Download button.
- **2, CSV:** the downloaded file opened as a table, showing printings, finishes, condition grade and prices.
- **3, warnings:** a deck with blank prices and a left-out proxy, showing how Pool Deck flags them.
- **4, binder:** the popup on a Moxfield binder, with per-card conditions on and MTGO copies left out.
- Screenshot 1 and both promo tiles name decks, cubes and binders, not just Moxfield decks (since 0.3.0).

Screenshots use the real popup with sample deck and binder data, and no Moxfield or Mana Pool logos.

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `storage` | permissions | Saves the user's export choices (which deck boards to include, the card condition, whether to use each card's own condition from Moxfield, the price source and percent, and whether to leave out proxies) so the next deck uses the same settings. Nothing else is stored: no deck lists, card data, account details or browsing history. |
| `activeTab` | permissions | Pool Deck reads Moxfield, Archidekt, Deckstats and Cube Cobra decks, and Moxfield binders and collections, without asking for access to any site. When the user clicks the toolbar button on one of those pages, activeTab gives the popup that one tab's address, so it knows which deck is open, and lets it read that deck's card list. Access covers only that tab and ends when it navigates away. Pool Deck never runs on a page the user didn't click it on, and never changes the page. |
| `scripting` | permissions | Used together with activeTab. After the user clicks the toolbar button on a Moxfield, Archidekt, Deckstats or Cube Cobra deck, or a Moxfield binder or collection, the popup injects Pool Deck's own packaged files (shared.js and content.js) into that one tab so they can read the deck's public card list and build the CSV. Only files shipped in the extension are injected; no remote, generated or user-supplied code ever runs, and the page isn't changed. |

**Host permissions:** none, and no declared content scripts, so the dashboard shows no host permission field.

**Remote code:** none. All code ships in the package; the only network requests read the open deck's, binder's or collection's card list (JSON) from the site it's on: Moxfield, Archidekt, Deckstats or Cube Cobra. A large Moxfield binder or collection takes one request per 100 cards.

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
| 0.1.0 | 2026-11-30 | First release: export a Moxfield deck as a Mana Pool CSV, with board, condition and price choices. | Published |
| 0.2.0 | 2026-12-01 | Adds Archidekt and Deckstats decks and Cube Cobra cubes. New `activeTab` and `scripting` permissions, neither of which shows an install warning. | Never uploaded; replaced by 0.2.1 |
| 0.2.1 | 2026-12-05 | Drops the moxfield.com host permission and content script: Moxfield is now read through `activeTab` and `scripting` like the other sites, so Pool Deck has no install warning and no host permissions. The popup now shows the browser's reason when it can't reach a page. | Published |
| 0.3.0 | 2026-12-06 | Adds public Moxfield binders and shared collections, read page by page. Cards from them keep their own condition and language unless the user turns that off; MTGO and Arena copies are left out. No permission changes. | Not uploaded |

## Review Notes

### Known Issues / Limitations

- Private decks, binders and collections can't be read; the popup says so. On `moxfield.com/collection`, the owner's private view, it points to the collection's Share link.
- The test binder link is christopher's own "Dollar and Up to Sell" binder, seeded 2026-12-06 with 8 real cards; keep it Public through review.
- Deck links in the test instructions can vanish (an Archidekt deck used in development was deleted by 2026-12-05). Use christopher's own public decks so they stay up through review.

### Test Instructions

Paste into the dashboard's **Test instructions** tab, which allows 500 characters. It's 345 without the three deck links and about 498 with links of typical length (Moxfield around 49 characters, Archidekt around 36, Deckstats around 68), so pick short ones or trim the last sentence. **Decision:** fill in the three deck links with christopher's own public decks.

```text
No sign-in needed. On each page, click the Pool Deck button, then Download CSV:
Moxfield deck: [link]
Moxfield binder: https://moxfield.com/binders/4s9IuDmao0SAJNJU-KWlFA
Archidekt: [link]
Deckstats: [link]
Cube Cobra: https://cubecobra.com/cube/list/regular
Each site is read only after that click (activeTab). The CSV is built locally; nothing is sent anywhere.
```

### Rejection History

None yet.

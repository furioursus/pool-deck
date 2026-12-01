# Pool Deck

A free browser extension for Chrome and Firefox that turns a Moxfield deck into a CSV you can import into your Mana Pool seller inventory. It also comes as a userscript for Tampermonkey or Violentmonkey.

## Download

1. On this repo's page, click the green **Code** button, then **Download ZIP**.
2. Unzip it somewhere you'll keep it, like your Documents folder. The browser loads the extension from that folder, so don't delete it.

## Install

**Chrome, Edge, or Brave**

1. Go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the unzipped folder.
3. Click the puzzle-piece icon in the toolbar and pin **Pool Deck**.

**Firefox** (version 140 or later)

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose the `manifest.json` file inside the folder.
3. If nothing happens on moxfield.com, open the extensions menu, click the add-on's gear icon, and allow it on moxfield.com.

Firefox removes temporary add-ons when it restarts, so you'll need to load it again each time.

**Tampermonkey or Violentmonkey (any browser)**

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) if you don't have one.
2. In Chrome, Edge, or Brave, go to `chrome://extensions`, click **Details** on Tampermonkey (or Violentmonkey), and turn on **Allow User Scripts**. Without it, no userscripts run. On older browser versions that don't show this switch, turn on **Developer mode** (top right) instead. Firefox doesn't need this step.
3. Open [pool-deck.user.js](https://raw.githubusercontent.com/furioursus/pool-deck/main/pool-deck.user.js) and click **Install**.

The userscript checks this repo for updates on its own. You don't need the ZIP for it.

## Make a CSV

1. Open a deck on Moxfield. It must be Public or Unlisted.
2. Click the **Pool Deck** icon in the toolbar, or the **Pool Deck** button at the top right of the page if you use the userscript. It shows the deck's copies, printings and total listing value.
3. Pick the boards, condition and price, then click **Download CSV**.
4. Import the file from your Mana Pool seller inventory.

Your choices are saved, so the next deck uses the same settings. The extension and the userscript keep their settings separately.

## What goes in the file

The CSV uses the ManaBox format that Mana Pool imports: name, set code, collector number, finish, quantity, Scryfall ID, condition, language and price.

- **Printings:** each card keeps the exact printing, finish (normal, foil or etched) and language chosen on Moxfield. The same printing in two boards becomes one row.
- **Condition:** one condition for the whole file. Mana Pool reads ManaBox's grade names, so Near Mint is written as `mint`, not `near_mint` (Mana Pool reads `near_mint` as Lightly Played).
- **Price:** Mana Pool's price or TCGplayer market, as Moxfield shows them, times the percent you set, rounded to the cent. This becomes your listing price.
- **Missing prices:** a printing with no price for its finish (often etched cards and 30th Anniversary Edition) gets a blank price. Mana Pool skips blank-price rows on import, so Pool Deck lists them for you to add by hand.
- **Left out:** maybeboard (unless you tick it), tokens, cards marked as proxies (unless you untick that), and cards Moxfield has no Scryfall ID for.
- **Quantity:** at most 99 per printing; Pool Deck says when a row was capped.

## Good to know

- Private decks don't work yet. Set the deck to Unlisted, export, then set it back.
- Prices are a snapshot from Moxfield, not live Mana Pool prices; check anything expensive before it goes live.

## Disclaimer

This is an unofficial, fan-made tool. It isn't made, endorsed, or supported by Moxfield or Mana Pool, and their names appear here only to say which sites it works with. Please don't contact either of them for help with it.

The extension and the userscript read the deck you have open on moxfield.com, the same way the page itself does, and save a file to your computer. They never log in, upload, or change anything on Moxfield or Mana Pool, and they don't collect or send your data anywhere.

You use it at your own risk. It comes as is, with no guarantees, and I'm not responsible for wrong listings, prices, or anything else that happens while it's installed. Either site can change at any time, which may break things, so always check your Mana Pool inventory after an import. If something looks wrong, open an issue on this repo.

## Development

- `shared.js` holds the CSV logic both versions use. The extension adds `content.js` and `popup/`; the userscript adds `userscript/main.js`.
- `pool-deck.user.js` is generated, never edited by hand. After changing `shared.js`, `userscript/main.js` or the manifest's version, run `node scripts/build-userscript.js --write`. Without `--write` it only reports whether the file would change.
- `node --test test/shared.test.js` runs the tests, including ones that fail when `pool-deck.user.js` is out of date or the store package would miss a file Chrome loads.
- Bump `version` in `manifest.json` for each release; the userscript takes its version from there, which is how Tampermonkey notices an update, and the Chrome Web Store rejects an upload whose version isn't higher than the last.

### Store listings

- [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) and [FIREFOXADDONS.md](FIREFOXADDONS.md) hold everything the Chrome Web Store and addons.mozilla.org ask for: listing copy, permission justifications, privacy answers and version history. Update them in the same change as anything they describe.
- [PRIVACY.md](PRIVACY.md) is the privacy policy both listings use.
- `node scripts/package-extension.js --write` builds `dist/pool-deck-v<version>.zip` for Chrome from an allowlist of the files the browser runs, with the Firefox-only manifest settings removed. Add `--firefox` to build `dist/pool-deck-firefox-v<version>.zip`, which keeps them.
- `node scripts/store-assets.js --write` renders the screenshots and promo tiles in `store-assets/` from the real popup with sample deck data. Re-run it when the popup changes.

Both scripts only report what they would do unless you add `--write`.

## License

Free to use, change, and share under the [MIT License](LICENSE).

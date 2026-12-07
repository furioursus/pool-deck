# Developing Pool Deck

How the code is laid out, what the CSV contains, how to build the userscript and store packages, and where the store-listing notes live. The README is for users; this file is for anyone changing the code.

## Layout

- `shared.js` holds the CSV logic both versions use. The extension adds `content.js` and `popup/`; the userscript adds `userscript/main.js`.
- Each supported site is an entry in `SITES` in `shared.js`: how to read the deck ID from a URL, which boards it has, which price sources it has, its deck API, and an adapter that turns its JSON into Moxfield's shape. `build()` only reads that shape, so a new site is one more entry plus tests.
- A site whose list comes in pages has a `load(id, get)` instead of `api` and `normalize`; `fetchDeck()` hands it a `get` that applies the shared error handling. Several entries can share a host (Moxfield has three); `deckFrom()` picks the first whose `id()` matches the path.

## CSV format

The CSV uses the ManaBox format that Mana Pool imports: name, set code, collector number, finish, quantity, Scryfall ID, condition, language and price.

- **Printings:** each card keeps the exact printing, finish (normal, foil or etched) and language chosen on the deck site. The same printing in two boards becomes one row.
- **Condition:** one condition for the whole file, except on sites with per-card conditions (Moxfield binders and collections), where each card keeps its own unless the user turns that off. The same printing in two conditions becomes two rows. Mana Pool reads ManaBox's grade names, so Near Mint is written as `mint`, not `near_mint` (Mana Pool reads `near_mint` as Lightly Played).
- **Price:** Mana Pool's price or TCGplayer market, as the deck site shows them, times the percent set, rounded to the cent. This becomes the listing price.
- **Missing prices:** a printing with no price for its finish (often etched cards and 30th Anniversary Edition) gets a blank price. Mana Pool skips blank-price rows on import, so Pool Deck lists them for the user to add by hand.
- **Left out:** maybeboard (unless ticked), tokens, cards marked as proxies (unless unticked), and cards the site has no Scryfall ID for.
- **Quantity:** at most 99 per printing; Pool Deck says when a row was capped.

## Sites

Each site's API and quirks, as the adapters in `shared.js` read them.

| Site | Deck API | Boards | Prices | Language |
|------|----------|--------|--------|----------|
| Moxfield | `api2.moxfield.com/v3/decks/all/<id>` | Commanders, companions, mainboard, sideboard, maybeboard, signature spells, attractions, stickers | Mana Pool and TCGplayer, per finish | Per card |
| Archidekt | `archidekt.com/api/decks/<id>/` | From each card's first category: premier category = commanders, `Sideboard`, `Maybeboard` or any category outside the deck = maybeboard, the rest mainboard | Mana Pool and TCGplayer, nonfoil and foil | None; written as English |
| Deckstats | `deckstats.net/api/decks/<id>` | Zones `commander`, `main`, `sideboard`, `maybeboard`; `tokens` is skipped | TCGplayer only | None; written as English |
| Cube Cobra | `cubecobra.com/cube/api/cubeJSON/<id>` | Mainboard and maybeboard; `basics` is skipped | Mana Pool nonfoil only, TCGplayer nonfoil and foil | Per card |
| Moxfield binder | `api2.moxfield.com/v1/trade-binders/<id>/search` | None; one list | Mana Pool and TCGplayer, per finish | Per card |
| Moxfield collection | `api2.moxfield.com/v1/collections/search/<publicId>` | None; one list | Mana Pool and TCGplayer, per finish | Per card |

- **Archidekt etched:** Archidekt has no etched price. For a printing that only comes etched, its foil price is the etched price, so Pool Deck uses it; when the printing also comes in foil, the etched price stays blank.
- **Deckstats printings:** an entry with `set_id` 0 has no printing picked, and Deckstats fills in its default. Pool Deck keeps it and lists it in the popup for the user to check.
- **Deckstats prices:** a price marked `approximate` is borrowed from another printing, so Pool Deck leaves it blank.
- **Deckstats bot check:** Deckstats sits behind a Cloudflare check, so its API answers only from a real browser on deckstats.net, never from `curl`.
- **Cube Cobra status:** `Proxied` counts as a proxy; `Not Owned` and `Borrowed` are always left out.
- **Moxfield binders and collections:** the public search endpoints need no sign-in, but return at most 100 cards a page (a larger `pageSize` is ignored), so Pool Deck reads every page in turn. Each item carries its own `condition` (`mint`, `nearMint`, `slightlyPlayed`, `moderatelyPlayed`, `heavilyPlayed`, `damaged`), `finish` (`nonFoil`, `foil`, `etched`), `language` (`{ id, code, name }`, where `code` matches Scryfall's) and `game`; anything other than `paper` is left out. `card` is the same printing object decks use, prices included. `moxfield.com/collection` is the owner's private view and uses a signed-in endpoint, so Pool Deck points the user to the collection's Share link instead. `test/fixtures/moxfield-binder.json` is a trimmed real response.
- **Missing price source:** when a site lacks the chosen source, Pool Deck uses the one it has and says so in the popup, without changing the saved choice.

## Permissions

Pool Deck has no host permissions and declares no content scripts. Every site, Moxfield included, works through `activeTab` and `scripting`: clicking the toolbar button grants the popup that one tab, and the popup injects `shared.js` and `content.js` if they aren't there yet. Neither permission shows an install warning, so adding a site never makes Chrome disable Pool Deck for existing users, and the store skips the in-depth review that host permissions trigger. The injected file paths start with `/`: Firefox resolves them from the calling page (`popup/`), Chrome from the extension root, and a leading slash means the root in both. The injected script fetches deck data as the page would, so cross-origin APIs like `api2.moxfield.com` need no host permission either. A test fails if `host_permissions` or `content_scripts` appear, or if `permissions` grows beyond `storage`, `activeTab` and `scripting`.

## Userscript

- `pool-deck.user.js` is generated, never edited by hand. After changing `shared.js`, `userscript/main.js` or the manifest's version, run `node scripts/build-userscript.js --write`. Without `--write` it only reports whether the file would change.
- Tampermonkey updates it from the `main` branch on GitHub, so a push is a release for userscript users.

## Tests

`node --test test/shared.test.js` runs the tests, including ones that fail when `pool-deck.user.js` is out of date or the store package would miss a file Chrome loads.

## Releases

Bump `version` in `manifest.json` for each release. The userscript takes its version from there, which is how Tampermonkey notices an update, and both stores reject an upload whose version isn't higher than the last.

Tag each release `v<version>` (annotated) and publish a GitHub release for it with both store ZIPs from `dist/` attached, for people who install by hand.

## Store listings

- [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) and [FIREFOXADDONS.md](FIREFOXADDONS.md) hold everything the Chrome Web Store and addons.mozilla.org ask for: listing copy, permission justifications, privacy answers and version history. Update them in the same change as anything they describe.
- [PRIVACY.md](PRIVACY.md) is the privacy policy both listings use.
- `node scripts/package-extension.js --write` builds `dist/pool-deck-v<version>.zip` for Chrome from an allowlist of the files the browser runs, with the Firefox-only manifest settings removed. Add `--firefox` to build `dist/pool-deck-firefox-v<version>.zip`, which keeps them.
- `node scripts/store-assets.js --write` renders the screenshots and promo tiles in `store-assets/` from the real popup with sample deck data. Re-run it when the popup changes.

Both scripts only report what they would do unless you add `--write`.

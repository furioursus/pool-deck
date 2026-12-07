# Pool Deck

A free add-on for Chrome and Firefox that turns a deck from Moxfield, Archidekt or Deckstats, a cube from Cube Cobra, or a Moxfield binder or collection into a file you can import straight into your Mana Pool seller inventory. It also works with Tampermonkey or Violentmonkey.

## Get it from a store

- **Chrome, Edge, or Brave:** [Chrome Web Store](https://chromewebstore.google.com/detail/obbkfdelfghmbglilmmlhpohlpheonon)
- **Firefox** (version 140 or later): [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/pool-deck/)

## Download

To install by hand, you need the files first.

1. On this page, click the green **Code** button, then **Download ZIP**.
2. Unzip it somewhere you'll keep it, like your Documents folder. Don't delete the folder afterward, or the add-on stops working.

## Install by hand

**Chrome, Edge, or Brave**

1. Go to `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the unzipped folder.
3. Click the puzzle-piece icon in the toolbar and pin **Pool Deck**.

**Firefox** (version 140 or later)

1. Go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose the `manifest.json` file inside the folder.

You'll need to load it again each time you restart Firefox.

**Tampermonkey or Violentmonkey (any browser)**

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/) if you don't have one.
2. In Chrome, Edge, or Brave, go to `chrome://extensions`, click **Details** on Tampermonkey (or Violentmonkey), and turn on **Allow User Scripts**. If you don't see that switch, turn on **Developer mode** (top right) instead. Firefox doesn't need this step.
3. Open [pool-deck.user.js](https://raw.githubusercontent.com/furioursus/pool-deck/main/pool-deck.user.js) and click **Install**.

It updates itself, and you don't need the ZIP for it.

## Make a file for Mana Pool

1. Open a deck on Moxfield, Archidekt or Deckstats, a cube on Cube Cobra, or a binder or shared collection on Moxfield. Decks must be Public or Unlisted; binders and collections must be Public.
2. Click the **Pool Deck** icon in the toolbar. With Tampermonkey or Violentmonkey, click the **Pool Deck** button at the top right of the page instead. You'll see how many cards are in the deck and what they're worth.
3. Pick which parts of the deck to include, the card condition, and the price, then click **Download CSV**.
4. Import the file from your Mana Pool seller inventory.

Pool Deck remembers your choices for the next deck. The Tampermonkey version keeps its own choices, separate from the add-on's.

## What's in the file

- **Your exact cards:** each card keeps the set, foil or nonfoil, and language from the deck. Archidekt and Deckstats don't record language, so their cards are listed as English.
- **Condition:** for a deck or cube, every card gets the condition you pick, from Near Mint to Damaged. For a Moxfield binder or collection, each card keeps the condition and language you set on Moxfield, unless you untick **Use each card's condition from Moxfield** and pick one for the whole file. Moxfield's Mint is listed as Near Mint, Mana Pool's top grade.
- **Your price:** Mana Pool's price or TCGplayer's, at whatever percent you choose, or no price at all. Deckstats only has TCGplayer prices, so Pool Deck uses those there, and Cube Cobra only has Mana Pool prices for nonfoil cards.
- **Cards with no price:** some cards, often etched foils, have no price to copy. Mana Pool won't import those, so Pool Deck lists them for you to add by hand.
- **Left out:** the maybeboard (unless you tick it), tokens, and cards marked as proxies (unless you untick that). In a Moxfield binder or collection, MTGO and Arena copies are always left out. On Cube Cobra, cards marked Not Owned or Borrowed are always left out, and Proxied cards count as proxies.
- **Deckstats cards with no printing picked:** Deckstats fills in a printing for you, so Pool Deck uses it but lists those cards for you to check.
- **Up to 99 copies** of each card. Pool Deck tells you if it had to cut any down.

## Good to know

- Private decks don't work yet. Set the deck to Unlisted, make your file, then set it back.
- Your own Moxfield collection page (moxfield.com/collection) is private. Click **Share** on it and open the link it gives you, or put the cards you're selling in a Public binder.
- Prices come from the deck site and may be a little out of date, so check anything expensive before it goes live.

## Disclaimer

This is an unofficial, fan-made tool. It isn't made, endorsed, or supported by Moxfield, Archidekt, Deckstats, Cube Cobra, or Mana Pool, and their names appear here only to say which sites it works with. Please don't contact any of them for help with it.

Pool Deck only reads the deck you have open and saves a file to your computer. It never logs in, uploads, or changes anything on the deck sites or Mana Pool, and it doesn't collect or share your data.

You use it at your own risk. It comes as is, with no guarantees, and I'm not responsible for wrong listings, prices, or anything else that happens while it's installed. Any of these sites can change at any time, which may break things, so always check your Mana Pool inventory after an import. If something looks wrong, open an issue on this page.

## License

Free to use, change, and share under the [MIT License](LICENSE). Building or changing Pool Deck? See [DEVELOPMENT.md](DEVELOPMENT.md).

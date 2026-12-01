const assert = require('node:assert/strict');
const test = require('node:test');
const PD = require('../shared.js');

const card = (over = {}) => ({ name: 'Sol Ring', set: 'c21', cn: '263', scryfall_id: 'aaaaaaaa-0000-0000-0000-000000000001', lang: 'en', prices: { mp: 1.5, mp_foil: 4, usd: 2, usd_foil: 5 }, ...over });
const deck = (boards) => ({ name: 'Test', boards });

test('merges the same printing across boards and keeps finishes apart', () => {
  const r = PD.build(deck({
    mainboard: { cards: { a: { quantity: 2, finish: 'nonFoil', card: card() }, b: { quantity: 1, finish: 'foil', card: card() } } },
    sideboard: { cards: { c: { quantity: 1, finish: 'nonFoil', card: card() } } },
  }), {});
  assert.deepEqual(r.rows.map((x) => [x.finish, x.quantity, x.price]), [['nonfoil', 3, 1.5], ['foil', 1, 4]]);
});

test('skips proxies and unselected boards, flags missing prices and IDs', () => {
  const r = PD.build(deck({
    mainboard: { cards: { a: { quantity: 1, isProxy: true, card: card() }, b: { quantity: 1, finish: 'etched', card: card() }, c: { quantity: 1, card: card({ scryfall_id: null, name: 'Ghost' }) } } },
    maybeboard: { cards: { d: { quantity: 4, card: card({ scryfall_id: 'x' }) } } },
  }), {});
  assert.equal(r.report.proxies, 1);
  assert.deepEqual(r.report.noId, ['Ghost']);
  assert.equal(r.rows.length, 1);
  assert.equal(r.rows[0].finish, 'etched');
  assert.equal(r.rows[0].price, null);
  assert.equal(r.report.noPrice.length, 1);
});

test('caps at 99, applies percent, maps condition, quotes names', () => {
  const r = PD.build(deck({ mainboard: { cards: { a: { quantity: 120, card: card({ name: 'Say "Hi", All', set: 'tst', cn: '1' }) } } } }), { condition: 'LP', priceSource: 'tcg', pricePct: 90 });
  assert.deepEqual(r.report.capped, ['Say "Hi", All (120)']);
  assert.equal(PD.toCsv(r), 'Name,Set code,Collector number,Foil,Quantity,Scryfall ID,Condition,Language,Purchase price\n"Say ""Hi"", All",TST,1,normal,99,aaaaaaaa-0000-0000-0000-000000000001,near_mint,en,1.80\n');
});

test('reads deck IDs only from Moxfield deck URLs', () => {
  assert.equal(PD.deckIdFrom('https://moxfield.com/decks/3cp-Hq7mokC0ZINY7jgVQw'), '3cp-Hq7mokC0ZINY7jgVQw');
  assert.equal(PD.deckIdFrom('https://www.moxfield.com/decks/3cp-Hq7mokC0ZINY7jgVQw/primer'), '3cp-Hq7mokC0ZINY7jgVQw');
  assert.equal(PD.deckIdFrom('https://moxfield.com/decks/public'), null);
  assert.equal(PD.deckIdFrom('https://evil.com/decks/3cp-Hq7mokC0ZINY7jgVQw'), null);
});

test('lists every report problem in plain words', () => {
  const out = PD.notes({ proxies: 2, noPrice: ['A', 'B', 'C', 'D', 'E'], noId: ['X'], capped: ['Island (120)'] });
  assert.deepEqual(out, [
    '2 proxies left out',
    'No price for 5 printings; Mana Pool will skip them, so list by hand: A; B; C; D…',
    'Skipped 1 card with no Scryfall ID: X',
    'Capped at 99 copies: Island (120)',
  ]);
  assert.equal(PD.stats(100, 95, 821.61, 'mp'), '100 copies across 95 printings · $821.61 listed');
  assert.equal(PD.stats(1, 1, 0, 'none'), '1 copy across 1 printing');
});

test('the committed userscript matches its sources', () => {
  const fs = require('node:fs');
  const { render, OUT } = require('../scripts/build-userscript.js');
  assert.equal(fs.readFileSync(OUT, 'utf8'), render(), 'Run: node scripts/build-userscript.js --write');
});

test('the store package includes every file Chrome loads', () => {
  const fs = require('node:fs');
  const { FILES, chromeManifest } = require('../scripts/package-extension.js');
  const m = chromeManifest();
  const html = fs.readFileSync('popup/popup.html', 'utf8');
  const needed = [
    ...Object.values(m.icons),
    ...Object.values(m.action.default_icon),
    m.action.default_popup,
    ...m.content_scripts.flatMap((c) => [...(c.js || []), ...(c.css || [])]),
    ...[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((x) => require('node:path').join('popup', x[1])),
  ].map((f) => require('node:path').normalize(f));
  for (const f of new Set(needed)) assert.ok(FILES.includes(f), `${f} is missing from the package`);
  assert.equal(m.browser_specific_settings, undefined);
});

test('the Firefox package declares its ID and no data collection', () => {
  const { firefoxManifest } = require('../scripts/package-extension.js');
  const gecko = firefoxManifest().browser_specific_settings.gecko;
  assert.equal(gecko.id, 'pool-deck@furioursus.dev');
  assert.deepEqual(gecko.data_collection_permissions, { required: ['none'] });
  assert.ok(Number.parseFloat(gecko.strict_min_version) >= 140, 'data_collection_permissions needs Firefox 140+');
});

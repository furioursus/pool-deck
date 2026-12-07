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

test('reads deck IDs only from supported deck and cube URLs', () => {
  const ids = (u) => PD.deckFrom(u) && `${PD.deckFrom(u).site}:${PD.deckFrom(u).id}`;
  assert.equal(ids('https://moxfield.com/decks/3cp-Hq7mokC0ZINY7jgVQw'), 'moxfield:3cp-Hq7mokC0ZINY7jgVQw');
  assert.equal(ids('https://www.moxfield.com/decks/3cp-Hq7mokC0ZINY7jgVQw/primer'), 'moxfield:3cp-Hq7mokC0ZINY7jgVQw');
  assert.equal(ids('https://archidekt.com/decks/28879545/aang_crossroads'), 'archidekt:28879545');
  assert.equal(ids('https://deckstats.net/decks/4428800-Demons-Agro-Combo'), 'deckstats:4428800');
  assert.equal(ids('https://deckstats.net/decks/12345/678901-old-style/'), 'deckstats:678901');
  assert.equal(ids('https://cubecobra.com/cube/list/regular'), 'cubecobra:regular');
  assert.equal(PD.deckFrom('https://moxfield.com/decks/public'), null);
  assert.equal(PD.deckFrom('https://deckstats.net/decks/search/'), null);
  assert.equal(PD.deckFrom('https://cubecobra.com/cube/api/cubeJSON/regular'), null);
  assert.equal(PD.deckFrom('https://evil.com/decks/3cp-Hq7mokC0ZINY7jgVQw'), null);
});

const archiCard = (name, over = {}) => ({
  uid: `arch-${name}`, collectorNumber: '1', edition: { editioncode: 'tst' }, options: ['Normal', 'Foil'],
  oracleCard: { name, layout: 'normal' }, prices: { mp: 1, mpfoil: 3, tcg: 2, tcgfoil: 4 }, ...over,
});

test('maps Archidekt categories to boards and prices etched-only printings', () => {
  const deck = { ...PD.SITES.archidekt.normalize({
    name: 'Arch',
    categories: [{ name: 'Commander', isPremier: true, includedInDeck: true }, { name: 'Ramp', isPremier: false, includedInDeck: true }, { name: 'Wishlist', isPremier: false, includedInDeck: false }],
    cards: [
      { quantity: 1, modifier: 'Foil', categories: ['Commander'], card: archiCard('Boss') },
      { quantity: 2, modifier: 'Normal', categories: ['Ramp'], card: archiCard('Rock') },
      { quantity: 1, modifier: 'Etched', categories: [], card: archiCard('Shiny', { options: ['Etched'] }) },
      { quantity: 1, modifier: 'Etched', categories: [], card: archiCard('Both', { options: ['Normal', 'Foil', 'Etched'] }) },
      { quantity: 1, modifier: 'Normal', categories: ['Wishlist'], card: archiCard('Someday') },
      { quantity: 1, modifier: 'Normal', categories: [], card: archiCard('Treasure', { oracleCard: { name: 'Treasure', layout: 'token' } }) },
    ],
  }), site: 'archidekt' };
  const r = PD.build(deck, {});
  assert.deepEqual(r.rows.map((x) => [x.name, x.finish, x.quantity, x.price]), [['Boss', 'foil', 1, 3], ['Both', 'etched', 1, null], ['Rock', 'nonfoil', 2, 1], ['Shiny', 'etched', 1, 3]]);
  assert.equal(PD.build(deck, { boards: ['maybeboard'] }).rows[0].name, 'Someday');
});

test('reads Deckstats zones, skips approximate prices and flags default printings', () => {
  const entry = (name, over = {}) => ({
    name, amount: 1, zone: 'main', is_foil: false, set_id: 7, printing: { set_abbr: 'TST', collector_number: '9', scryfall_id: `ds-${name}` },
    price_finishes: { nonfoil: { prices: { usd: 2 }, price_matches: { usd: { approximate: false } } }, foil: { prices: { usd: 5 }, price_matches: { usd: { approximate: true } } } },
    ...over,
  });
  const deck = { ...PD.SITES.deckstats.normalize({
    deck: { name: 'DS' },
    entries: [entry('Leader', { zone: 'commander', is_commander: true }), entry('Plain'), entry('Glossy', { is_foil: true }), entry('Unpicked', { set_id: 0 }), entry('Goblin', { zone: 'tokens' })],
  }), site: 'deckstats' };
  const r = PD.build(deck, { priceSource: 'mp' });
  assert.equal(r.priceSource, 'tcg');
  assert.deepEqual(r.rows.map((x) => [x.name, x.price]), [['Glossy', null], ['Leader', 2], ['Plain', 2], ['Unpicked', 2]]);
  const out = PD.notes(r.report);
  assert.equal(out[0], 'Deckstats has no Mana Pool prices, so prices use TCGplayer market');
  assert.ok(out.some((n) => n.startsWith('No printing picked for 1 card, so it uses the site’s default; check it: Unpicked (TST 9)')));
});

test('reads Cube Cobra finishes and leaves out cards the owner lacks', () => {
  const c = (name, over = {}) => ({ cardID: `cc-${name}`, status: 'Owned', finish: 'Non-foil', details: { name, set: 'tst', collector_number: '3', language: 'en', prices: { mp: 1, usd: 2, usd_foil: 6 } }, ...over });
  const deck = { ...PD.SITES.cubecobra.normalize({
    name: 'Cube',
    cards: { mainboard: [c('Bolt'), c('Bolt'), c('Glow', { finish: 'Foil' }), c('Fake', { status: 'Proxied' }), c('Gone', { status: 'Not Owned' }), c('Lent', { status: 'Borrowed' })], maybeboard: [] },
  }), site: 'cubecobra' };
  const r = PD.build(deck, {});
  assert.deepEqual(r.rows.map((x) => [x.name, x.finish, x.quantity, x.price]), [['Bolt', 'nonfoil', 2, 1], ['Glow', 'foil', 1, null]]);
  assert.equal(r.report.proxies, 1);
  assert.equal(r.report.notOwned, 2);
  assert.equal(PD.build(deck, { priceSource: 'tcg' }).rows[1].price, 6);
});

test('reads Moxfield binder and collection links', () => {
  assert.deepEqual(PD.deckFrom('https://moxfield.com/binders/4s9IuDmao0SAJNJU-KWlFA'), { site: 'moxfieldBinder', id: '4s9IuDmao0SAJNJU-KWlFA' });
  assert.deepEqual(PD.deckFrom('https://www.moxfield.com/collection/AbC123xyz/'), { site: 'moxfieldCollection', id: 'AbC123xyz' });
  assert.equal(PD.deckFrom('https://moxfield.com/binders'), null);
  assert.equal(PD.deckFrom('https://moxfield.com/collection'), null);
  assert.match(PD.noDeckHint('https://moxfield.com/collection'), /Share on Moxfield/);
  assert.equal(PD.noDeckHint('https://moxfield.com/decks/public'), null);
  assert.deepEqual(PD.boardsFor('moxfieldBinder'), []);
  assert.equal(PD.hasCardConditions('moxfieldBinder'), true);
  assert.equal(PD.hasCardConditions('moxfield'), false);
  assert.equal(PD.subtitle('moxfieldBinder'), 'Moxfield binder → Mana Pool CSV');
});

test('pages through a Moxfield binder and keeps each card’s condition and language', async () => {
  const item = (name, over = {}) => ({ quantity: 1, condition: 'nearMint', finish: 'nonFoil', game: 'paper', language: { id: 'LD58x', code: 'en' }, card: card({ name, scryfall_id: `mx-${name}` }), ...over });
  const pages = [
    { tradeBinder: { name: 'For Sale' }, totalPages: 2, data: [item('Bolt', { quantity: 2 }), item('Bolt', { condition: 'moderatelyPlayed' }), item('Glow', { finish: 'foil', condition: 'mint' })] },
    { totalPages: 2, data: [item('Kanji', { language: { id: 'EP6jq' } }), item('Fake', { isProxy: true }), item('Online', { game: 'mtgo' }), item('Rough', { condition: 'damaged', cardLanguageId: 'kAVXO', language: undefined })] },
  ];
  const urls = [];
  const deck = { ...(await PD.SITES.moxfieldBinder.load('BinderId123456789', async (u) => { urls.push(u); return pages[urls.length - 1]; })), site: 'moxfieldBinder' };
  assert.equal(urls.length, 2);
  assert.match(urls[1], /^https:\/\/api2\.moxfield\.com\/v1\/trade-binders\/BinderId123456789\/search\?pageNumber=2&pageSize=100&/);
  assert.equal(deck.name, 'For Sale');
  const r = PD.build(deck, { condition: 'LP', boards: [] });
  assert.deepEqual(r.rows.map((x) => [x.name, x.finish, x.quantity, x.condition, x.lang]), [
    ['Bolt', 'nonfoil', 2, 'NM', 'en'], ['Bolt', 'nonfoil', 1, 'MP', 'en'], ['Glow', 'foil', 1, 'NM', 'en'], ['Kanji', 'nonfoil', 1, 'NM', 'ja'], ['Rough', 'nonfoil', 1, 'DMG', 'fr'],
  ]);
  assert.equal(r.report.proxies, 1);
  assert.equal(r.report.digital, 1);
  assert.ok(PD.notes(r.report).includes('1 MTGO or Arena card left out'));
  const csv = PD.toCsv(r).split('\n');
  assert.ok(csv[2].endsWith(',excellent,en,1.50'), csv[2]);
  assert.ok(csv[5].includes(',poor,fr,'), csv[5]);
  const flat = PD.build(deck, { condition: 'LP', cardConditions: false });
  assert.deepEqual(flat.rows.map((x) => [x.name, x.quantity, x.condition]).slice(0, 2), [['Bolt', 3, 'LP'], ['Glow', 1, 'LP']]);
});

test('turns a real Moxfield binder response into Mana Pool rows', async () => {
  const page = require('./fixtures/moxfield-binder.json');
  const deck = { ...(await PD.SITES.moxfieldBinder.load('4s9IuDmao0SAJNJU-KWlFA', async () => page)), site: 'moxfieldBinder' };
  const r = PD.build(deck, {});
  assert.equal(deck.name, 'Dollar and Up to Sell');
  assert.equal(r.copies, 8);
  assert.equal(r.value.toFixed(2), '187.54');
  assert.deepEqual(PD.notes(r.report), []);
  assert.equal(PD.toCsv(r).split('\n')[6], 'Shai-Hulud,SLD,2920,foil,1,b1ad67bd-6f37-434b-b6b4-876b4c238a43,mint,en,39.58');
});

test('Moxfield collections use the public search endpoint', async () => {
  let url;
  const deck = await PD.SITES.moxfieldCollection.load('Pub123', async (u) => { url = u; return { userName: 'pup', totalPages: 1, data: [] }; });
  assert.match(url, /^https:\/\/api2\.moxfield\.com\/v1\/collections\/search\/Pub123\?pageNumber=1&/);
  assert.equal(deck.name, 'pup’s collection');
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
    ...[...fs.readFileSync('popup/popup.js', 'utf8').matchAll(/files: \[([^\]]+)\]/g)].flatMap((x) => x[1].match(/[\w./-]+\.js/g).map((f) => f.replace(/^\//, ''))),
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

test('no host permissions, content scripts or install warnings', () => {
  const m = JSON.parse(require('node:fs').readFileSync('manifest.json', 'utf8'));
  assert.equal(m.host_permissions, undefined);
  assert.equal(m.content_scripts, undefined);
  for (const p of m.permissions) assert.ok(['storage', 'activeTab', 'scripting'].includes(p), `${p} would add an install warning`);
});

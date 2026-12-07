#!/usr/bin/env node
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const PD = require('../shared.js');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'store-assets');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const url = (p) => `file://${p.split(path.sep).map(encodeURIComponent).join('/')}`;

const uuid = (seed) => {
  const h = createHash('sha1').update(seed).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-a${h.slice(17, 20)}-${h.slice(20, 32)}`;
};
const card = (name, set, cn, prices, extra = {}) => ({ name, set, cn, scryfall_id: uuid(`${set}|${cn}`), lang: 'en', prices, ...extra });
const entry = (qty, c, extra = {}) => ({ quantity: qty, finish: 'nonFoil', card: c, ...extra });
const SAMPLE = {
  name: 'Landfall Commander',
  boards: {
    commanders: { cards: { a: entry(1, card('Tatyova, Benthic Druid', 'dom', '206', { mp_foil: 0.35, usd_foil: 0.45 }), { finish: 'foil' }) } },
    mainboard: {
      cards: Object.fromEntries(
        [
          entry(1, card('Abrupt Decay', 'rtr', '141', { mp: 1.32, usd: 2.28 })),
          entry(1, card('Aesi, Tyrant of Gyre Strait', 'dsc', '210', { mp: 12.5, usd: 14.25 })),
          entry(1, card('Avenger of Zendikar', 'cmm', '271', { mp: 2.04, usd: 2.5 })),
          entry(1, card('Crucible of Worlds', 'pwor', '2019', { mp_foil: 55.96, usd_foil: 62 }), { finish: 'foil' }),
          entry(1, card('Dryad of the Ilysian Grove', 'thb', '169', { mp: 1.1, usd: 1.42 })),
          entry(1, card('Field of the Dead', 'm20', '247', { mp: 0.89, usd: 1.05 })),
          entry(8, card('Forest', 'blb', '278', { mp: 0.1, usd: 0.12 })),
          entry(1, card('Hedge Shredder', 'dsk', '183', { mp: 0.6, usd: 0.71 })),
          entry(7, card('Island', 'blb', '268', { mp: 0.1, usd: 0.12 })),
          entry(1, card('Lotus Cobra', '2xm', '168', { mp: 3.4, usd: 3.9 })),
          entry(1, card('Natural Order', 'ema', '178', { mp: 8.75, usd: 9.6 })),
          entry(1, card('Oracle of Mul Daya', 'clb', '245', { mp: 1.65, usd: 1.99 })),
          entry(1, card('Scute Swarm', 'znr', '203', { mp: 1.9, usd: 2.2 })),
          entry(1, card('Sol Ring', 'c21', '263', { mp: 1.5, usd: 1.85 })),
          entry(1, card('Tireless Provisioner', 'mkm', '180', { mp: 0.95, usd: 1.12 })),
          entry(1, card('Tropical Island', '30a', '576', {})),
          entry(1, card('Bayou', '30a', '571', {})),
          entry(1, card('Underground Sea', '30a', '578', {})),
          entry(1, card('Mana Crypt', '2xm', '270', { mp: 140, usd: 150 }), { isProxy: true }),
          entry(1, card('Gaea’s Cradle', 'usg', '321', { mp: 900, usd: 950 }), { isProxy: true }),
        ].map((e, i) => [`m${i}`, e]),
      ),
    },
  },
};
const binderEntry = (qty, c, condition, extra = {}) => ({ quantity: qty, finish: 'nonFoil', condition, card: c, ...extra });
const BINDER = {
  site: 'moxfieldBinder',
  name: 'Trade Binder',
  boards: {
    mainboard: {
      cards: Object.fromEntries(
        [
          binderEntry(1, card('Shai-Hulud', 'sld', '2920', { mp: 43.76, mp_foil: 39.58, usd: 89.98, usd_foil: 66.67 }), 'NM'),
          binderEntry(1, card('Reliquary Tower', 'sld', '926', { mp_foil: 31.16, usd_foil: 95 }), 'NM', { finish: 'foil' }),
          binderEntry(2, card('Mystic Sanctuary', 'sld', '2143', { mp_foil: 19.86, usd_foil: 21.59 }), 'NM', { finish: 'foil' }),
          binderEntry(1, card('Quicksilver Amulet', 'sld', '2924', { mp: 18.74, usd: 39.81 }), 'LP'),
          binderEntry(2, card('Mental Note', 'sld', '2154', { mp: 7.29, usd: 6.71 }), 'NM'),
          binderEntry(1, card('Lotus Cobra', '2xm', '168', { mp: 3.4, usd: 3.9 }), 'MP'),
          binderEntry(3, card('Sol Ring', 'c21', '263', { mp: 1.5, usd: 1.85 }), 'NM'),
          binderEntry(1, card('Abrupt Decay', 'rtr', '141', { mp: 1.32, usd: 2.28 }), 'HP'),
          binderEntry(4, card('Lightning Bolt', 'm11', '149', { mp: 1.1, usd: 1.25 }), 'NM', { digital: true }),
        ].map((e, i) => [`b${i}`, e]),
      ),
    },
  },
};
const CLEAN = { ...SAMPLE, boards: { ...SAMPLE.boards, mainboard: { cards: Object.fromEntries(Object.entries(SAMPLE.boards.mainboard.cards).filter(([, e]) => e.card.prices.mp || e.card.prices.mp_foil).filter(([, e]) => !e.isProxy)) } } };

const summary = (deck, settings = {}) => {
  const r = PD.build(deck, settings);
  return { ok: true, deckName: deck.name, printings: r.rows.length, copies: r.copies, value: r.value, priceSource: r.priceSource, report: r.report, settings: r.settings };
};

const popupPage = (dir, name, res, settings = {}, tabUrl = 'https://moxfield.com/decks/sample0000000000000000') => {
  const stub = `<script>window.chrome={storage:{sync:{get:async()=>({settings:${JSON.stringify(settings)}}),set:async()=>{}}},runtime:{},tabs:{query:async()=>[{id:1,url:${JSON.stringify(tabUrl)}}],sendMessage:(id,m,cb)=>cb(${JSON.stringify(res)})}};</script>`;
  const html = fs
    .readFileSync(path.join(ROOT, 'popup/popup.html'), 'utf8')
    .replace('href="popup.css"', `href="${url(path.join(ROOT, 'popup/popup.css'))}"`)
    .replace('<script src="../shared.js"></script>', `${stub}<script src="${url(path.join(ROOT, 'shared.js'))}"></script>`)
    .replace('<script src="popup.js"></script>', `<script src="${url(path.join(ROOT, 'popup/popup.js'))}"></script>`)
    .replace('<body>', '<body style="overflow:hidden">');
  const file = path.join(dir, `${name}-popup.html`);
  fs.writeFileSync(file, html);
  return url(file);
};

const BASE_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; }
  body { font-family: "Avenir Next", system-ui, sans-serif; color: #f4f6f9; background: linear-gradient(135deg, #0b1220, #0c2f4d); overflow: hidden; position: relative; }
  .wave { position: absolute; inset: auto 0 0 0; height: 80px; background: #0369a1; opacity: .22; clip-path: path('M0 40c80-26 160-26 240 0s160 26 240 0 160-26 240 0 160 26 240 0 160-26 240 0 160 26 240 0 160-26 240 0V80H0z'); }
  h1 { margin: 0; font-size: 52px; line-height: 1.08; font-weight: 700; letter-spacing: -1px; }
  p { margin: 0; font-size: 24px; line-height: 1.4; color: #e0f2fe; font-weight: 500; }
  .tag { color: #7dd3fc; font-size: 18px; font-weight: 600; letter-spacing: .5px; text-transform: uppercase; }
  .brand { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 700; }
  .brand img { width: 48px; height: 48px; }
  .shot { border-radius: 14px; overflow: hidden; box-shadow: 0 24px 60px rgb(0 0 0 / .45); border: 1px solid #ffffff22; }
`;

const ICON = url(path.join(ROOT, 'icons/src/icon.svg'));
const brand = `<div class="brand"><img src="${ICON}" alt=""> Pool Deck</div>`;

const screenshot = (tag, title, body, frame, frameHeight) => `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
  body { width: 1280px; height: 800px; display: grid; grid-template-columns: 1fr 360px; gap: 70px; padding: 40px 90px; align-items: center; }
  .copy { display: grid; gap: 22px; align-content: center; }
  iframe { display: block; width: 360px; height: ${frameHeight}px; border: 0; background: #12161d; }
</style><div class="wave"></div><div class="copy">${brand}<span class="tag">${tag}</span><h1>${title}</h1><p>${body}</p></div><div class="shot">${frame}</div>`;

const csvTable = (csv) => {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const rows = csv.trim().split('\n').map((l) => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).slice(0, 9).map((c) => esc(c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'))));
  const [head, ...body] = rows;
  const shortId = (s) => `${s.slice(0, 8)}…`;
  return `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body
    .slice(0, 13)
    .map((r) => `<tr>${r.map((c, i) => `<td${i === 4 || i === 8 ? ' class="n"' : ''}>${i === 5 ? shortId(c) : c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table>`;
};

const jobs = (dir) => {
  const full = summary(SAMPLE);
  const clean = summary(CLEAN);
  const csv = PD.toCsv(PD.build(CLEAN, {}));
  return [
    {
      file: 'screenshot-1-popup.png', w: 1280, h: 800,
      html: screenshot('Deck → Mana Pool CSV', 'Turn a deck into a listing file in one click', 'Open a public deck on Moxfield, Archidekt or Deckstats, or a cube on Cube Cobra, pick your boards, condition and price, and download a CSV that Mana Pool imports.', `<iframe src="${popupPage(dir, 'one', clean)}"></iframe>`, 612),
    },
    {
      file: 'screenshot-2-csv.png', w: 1280, h: 800,
      html: `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
        body { width: 1280px; height: 800px; padding: 56px 70px; display: grid; gap: 26px; align-content: start; }
        .top { display: grid; gap: 14px; }
        .shot { background: #fff; color: #1f2733; }
        .bar { padding: 10px 16px; background: #eef1f5; border-bottom: 1px solid #dde2ea; font: 600 14px system-ui; color: #5b6577; }
        table { width: 100%; border-collapse: collapse; font: 14.5px/1.3 ui-monospace, Menlo, monospace; }
        th, td { padding: 8px 12px; text-align: left; border-bottom: 1px solid #e6e9ef; white-space: nowrap; }
        th { font: 700 13px system-ui; color: #5b6577; background: #f7f9fb; }
        td.n { text-align: right; }
        tr:nth-child(even) td { background: #fafbfc; }
      </style><div class="wave"></div><div class="top">${brand}<h1 style="font-size:44px">Exact printings, finishes and prices</h1><p>Every row keeps the deck's set, collector number, foil or etched finish and language, ready for Mana Pool's import.</p></div>
      <div class="shot"><div class="bar">landfall-commander-manapool.csv</div>${csvTable(csv)}</div>`,
    },
    {
      file: 'screenshot-3-warnings.png', w: 1280, h: 800,
      html: screenshot('No surprises', 'See what needs attention before you import', 'Pool Deck counts copies and value up front, leaves out proxies, and lists any card without a price so you can add it by hand.', `<iframe src="${popupPage(dir, 'three', full)}"></iframe>`, 712),
    },
    {
      file: 'screenshot-4-binder.png', w: 1280, h: 800,
      html: screenshot('Moxfield binders and collections', 'Sell straight from your binder', 'Open a public Moxfield binder or shared collection. Every card keeps the condition and language you set there, and MTGO and Arena copies stay out.', `<iframe src="${popupPage(dir, 'four', summary(BINDER), {}, 'https://moxfield.com/binders/sample000000000000000')}"></iframe>`, 498),
    },
    {
      file: 'promo-small.png', w: 440, h: 280,
      html: `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
        body { width: 440px; height: 280px; display: grid; place-content: center; justify-items: center; gap: 14px; text-align: center; }
        img { width: 96px; height: 96px; } h1 { font-size: 40px; } p { font-size: 17px; max-width: 340px; }
      </style><div class="wave" style="height:44px"></div><img src="${ICON}" alt=""><h1>Pool Deck</h1><p>Deck, cube or binder → Mana Pool CSV</p>`,
    },
    {
      file: 'promo-marquee.png', w: 1400, h: 560,
      html: `<!doctype html><meta charset="utf-8"><style>${BASE_CSS}
        body { width: 1400px; height: 560px; display: flex; align-items: center; gap: 70px; padding: 0 130px; }
        img { width: 260px; height: 260px; } h1 { font-size: 96px; letter-spacing: -2px; } p { font-size: 32px; margin-top: 14px; }
      </style><div class="wave"></div><img src="${ICON}" alt=""><div><h1>Pool Deck</h1><p>Turn a deck, cube or binder into a CSV<br>for your Mana Pool seller inventory.</p></div>`,
    },
  ];
};

if (require.main === module) {
  const write = process.argv.includes('--write');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pool-deck-assets-'));
  const list = jobs(dir);
  if (!write) {
    for (const j of list) console.log(`would write store-assets/${j.file} (${j.w}×${j.h})`);
    console.log('Dry run. Add --write to render them.');
    process.exit(0);
  }
  fs.mkdirSync(OUT, { recursive: true });
  for (const j of list) {
    const page = path.join(dir, j.file.replace('.png', '.html'));
    fs.writeFileSync(page, j.html);
    execFileSync(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', '--force-dark-mode', '--blink-settings=preferredColorScheme=0', '--virtual-time-budget=3000', `--window-size=${j.w},${j.h}`, `--screenshot=${path.join(OUT, j.file)}`, url(page)], { stdio: 'ignore' });
    console.log(`wrote store-assets/${j.file} (${j.w}×${j.h})`);
  }
}

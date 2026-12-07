const PD = (() => {
  const BOARDS = [
    { key: 'commanders', label: 'Commanders' },
    { key: 'companions', label: 'Companions' },
    { key: 'mainboard', label: 'Mainboard' },
    { key: 'sideboard', label: 'Sideboard' },
    { key: 'maybeboard', label: 'Maybeboard' },
    { key: 'signatureSpells', label: 'Signature spells' },
    { key: 'attractions', label: 'Attractions' },
    { key: 'stickers', label: 'Stickers' },
  ];

  const DEFAULT_SETTINGS = {
    boards: ['commanders', 'companions', 'mainboard', 'sideboard', 'signatureSpells', 'attractions', 'stickers'],
    condition: 'NM',
    priceSource: 'mp',
    pricePct: 100,
    skipProxies: true,
    cardConditions: true,
  };

  // Mana Pool reads ManaBox grades, not its own codes: "near_mint" lands as LP.
  const CONDITION_GRADE = { NM: 'mint', LP: 'near_mint', MP: 'excellent', HP: 'light_played', DMG: 'poor' };

  const PRICE_KEYS = {
    mp: { nonfoil: 'mp', foil: 'mp_foil', etched: 'mp_etched' },
    tcg: { nonfoil: 'usd', foil: 'usd_foil', etched: 'usd_etched' },
  };
  const PRICE_LABELS = { mp: 'Mana Pool prices', tcg: 'TCGplayer market' };

  const MAX_QTY = 99;
  const HEADER = ['Name', 'Set code', 'Collector number', 'Foil', 'Quantity', 'Scryfall ID', 'Condition', 'Language', 'Purchase price'];

  const num = (v) => {
    const n = Number(v);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const ARCHIDEKT_TOKENS = new Set(['token', 'double_faced_token', 'emblem', 'art_series']);

  const archidektBoard = (entry, categories) => {
    if (entry.companion) return 'companions';
    const name = entry.categories?.[0];
    if (!name) return 'mainboard';
    const cat = categories.get(name);
    if (cat?.isPremier) return 'commanders';
    if (name === 'Sideboard') return 'sideboard';
    if (name === 'Maybeboard' || cat?.includedInDeck === false) return 'maybeboard';
    return 'mainboard';
  };

  const fromArchidekt = (d) => {
    const categories = new Map((d.categories || []).map((c) => [c.name, c]));
    const boards = {};
    for (const entry of d.cards || []) {
      const c = entry.card || {};
      if (ARCHIDEKT_TOKENS.has(c.oracleCard?.layout)) continue;
      const p = c.prices || {};
      const etchedOnly = !(c.options || []).includes('Foil');
      const board = archidektBoard(entry, categories);
      (boards[board] ||= { cards: [] }).cards.push({
        quantity: entry.quantity,
        finish: String(entry.modifier || '').toLowerCase(),
        card: {
          name: c.oracleCard?.name || c.displayName || '',
          set: c.edition?.editioncode,
          cn: c.collectorNumber,
          scryfall_id: c.uid,
          lang: 'en',
          prices: {
            mp: p.mp,
            mp_foil: p.mpfoil,
            usd: p.tcg,
            usd_foil: p.tcgfoil,
            mp_etched: etchedOnly ? p.mpfoil : null,
            usd_etched: etchedOnly ? p.tcgfoil : null,
          },
        },
      });
    }
    return { name: d.name, boards };
  };

  const DECKSTATS_ZONES = { commander: 'commanders', main: 'mainboard', sideboard: 'sideboard', maybeboard: 'maybeboard' };

  const fromDeckstats = (d) => {
    const boards = {};
    for (const e of d.entries || []) {
      const board = e.is_commander ? 'commanders' : e.is_companion ? 'companions' : DECKSTATS_ZONES[e.zone];
      if (!board) continue;
      const pr = e.printing || {};
      const priceFor = (finish) => {
        const f = e.price_finishes?.[finish];
        return f?.price_matches?.usd?.approximate ? null : f?.prices?.usd;
      };
      (boards[board] ||= { cards: [] }).cards.push({
        quantity: e.amount,
        finish: e.is_foil ? 'foil' : 'nonfoil',
        isProxy: Boolean(e.is_proxy),
        defaultPrinting: !e.set_id,
        card: {
          name: e.name || '',
          set: pr.set_abbr,
          cn: pr.collector_number,
          scryfall_id: pr.scryfall_id,
          lang: 'en',
          prices: { usd: priceFor('nonfoil'), usd_foil: priceFor('foil') },
        },
      });
    }
    return { name: d.deck?.name, boards };
  };

  const CUBE_FINISH = { foil: 'foil', etched: 'etched' };
  const CUBE_NOT_OWNED = new Set(['Not Owned', 'Borrowed']);

  const fromCubeCobra = (d) => {
    const boards = {};
    for (const key of ['mainboard', 'maybeboard']) {
      const list = Array.isArray(d.cards?.[key]) ? d.cards[key] : [];
      boards[key] = {
        cards: list.map((c) => {
          const det = c.details || {};
          const p = det.prices || {};
          return {
            quantity: 1,
            finish: CUBE_FINISH[String(c.finish || '').toLowerCase()] || 'nonfoil',
            isProxy: c.status === 'Proxied',
            notOwned: CUBE_NOT_OWNED.has(c.status),
            card: {
              name: det.name || '',
              set: det.set,
              cn: det.collector_number,
              scryfall_id: det.scryfall_id || c.cardID,
              lang: det.language || 'en',
              prices: { mp: p.mp, usd: p.usd, usd_foil: p.usd_foil, usd_etched: p.usd_etched },
            },
          };
        }),
      };
    }
    return { name: d.name, boards };
  };

  const MOXFIELD_CONDITION = { mint: 'NM', nearMint: 'NM', lightlyPlayed: 'LP', slightlyPlayed: 'LP', moderatelyPlayed: 'MP', heavilyPlayed: 'HP', damaged: 'DMG' };
  const MOXFIELD_LANGUAGE = {
    LD58x: 'en', YxlpG: 'es', kAVXO: 'fr', YnWyB: 'de', EJ5yA: 'it', YdK6v: 'pt', EP6jq: 'ja', LmyKq: 'ko',
    k71wl: 'ru', YlgbQ: 'zhs', LVN4j: 'zht', E6QRq: 'ph', L3Mxq: 'qya', E0N4v: 'dw', YvdKx: 'tlh',
  };

  const fromMoxfieldItems = (name) => (items) => ({
    name,
    boards: {
      mainboard: {
        cards: items.map((e) => ({
          quantity: e.quantity,
          finish: e.finish,
          isFoil: e.isFoil,
          isProxy: Boolean(e.isProxy),
          digital: Boolean(e.game) && String(e.game).toLowerCase() !== 'paper',
          condition: MOXFIELD_CONDITION[e.condition] || null,
          card: { ...(e.card || {}), lang: e.language?.code || MOXFIELD_LANGUAGE[e.language?.id || e.cardLanguageId] || e.card?.lang || 'en' },
        })),
      },
    },
  });

  const moxfieldPages = (url, pickName) => async (id, get) => {
    const items = [];
    let first = null;
    for (let page = 1; page <= 500; page++) {
      const j = await get(url(id, page));
      first ||= j;
      items.push(...(j.data || []));
      if (page >= (Number(j.totalPages) || 0)) break;
    }
    return fromMoxfieldItems(pickName(first || {}))(items);
  };

  const MOXFIELD_QUERY = 'pageSize=100&pricingProvider=manapool&sortType=cardName&sortDirection=ascending&q=+';

  const SITES = {
    moxfield: {
      name: 'Moxfield',
      kind: 'deck',
      host: /(^|\.)moxfield\.com$/,
      id: (path) => path.match(/^\/decks\/([A-Za-z0-9_-]{16,})(?:\/|$)/)?.[1],
      boards: BOARDS.map((b) => b.key),
      prices: ['mp', 'tcg'],
      api: (id) => `https://api2.moxfield.com/v3/decks/all/${encodeURIComponent(id)}`,
      normalize: (d) => ({ name: d.name, boards: d.boards }),
    },
    moxfieldBinder: {
      name: 'Moxfield',
      kind: 'binder',
      host: /(^|\.)moxfield\.com$/,
      id: (path) => path.match(/^\/binders\/([A-Za-z0-9_-]{16,})\/?$/)?.[1],
      boards: [],
      cardConditions: true,
      prices: ['mp', 'tcg'],
      load: moxfieldPages(
        (id, page) => `https://api2.moxfield.com/v1/trade-binders/${encodeURIComponent(id)}/search?pageNumber=${page}&${MOXFIELD_QUERY}`,
        (j) => j.tradeBinder?.name,
      ),
    },
    moxfieldCollection: {
      name: 'Moxfield',
      kind: 'collection',
      host: /(^|\.)moxfield\.com$/,
      id: (path) => path.match(/^\/collection\/([A-Za-z0-9_-]{6,})\/?$/)?.[1],
      boards: [],
      cardConditions: true,
      prices: ['mp', 'tcg'],
      load: moxfieldPages(
        (id, page) => `https://api2.moxfield.com/v1/collections/search/${encodeURIComponent(id)}?pageNumber=${page}&${MOXFIELD_QUERY}`,
        (j) => {
          const owner = j.userName || j.user?.userName || j.createdBy?.userName;
          return owner ? `${owner}’s collection` : 'Moxfield collection';
        },
      ),
    },
    archidekt: {
      name: 'Archidekt',
      kind: 'deck',
      host: /(^|\.)archidekt\.com$/,
      id: (path) => path.match(/^\/decks\/(\d+)(?:\/|$)/)?.[1],
      boards: ['commanders', 'companions', 'mainboard', 'sideboard', 'maybeboard'],
      labels: { maybeboard: 'Maybeboard and other categories outside the deck' },
      prices: ['mp', 'tcg'],
      api: (id) => `https://archidekt.com/api/decks/${id}/`,
      normalize: fromArchidekt,
    },
    deckstats: {
      name: 'Deckstats',
      kind: 'deck',
      host: /(^|\.)deckstats\.net$/,
      id: (path) => path.match(/^\/decks\/(?:\d+\/)?(\d+)(?:-[^/]*)?\/?$/)?.[1],
      boards: ['commanders', 'companions', 'mainboard', 'sideboard', 'maybeboard'],
      prices: ['tcg'],
      api: (id) => `https://deckstats.net/api/decks/${id}`,
      normalize: fromDeckstats,
    },
    cubecobra: {
      name: 'Cube Cobra',
      kind: 'cube',
      host: /(^|\.)cubecobra\.com$/,
      id: (path) => path.match(/^\/cube\/(?:list|overview|playtest|analysis|history|about|primer|records|blog)\/([A-Za-z0-9_-]+)\/?$/)?.[1],
      boards: ['mainboard', 'maybeboard'],
      prices: ['mp', 'tcg'],
      api: (id) => `https://cubecobra.com/cube/api/cubeJSON/${encodeURIComponent(id)}`,
      normalize: fromCubeCobra,
    },
  };

  const siteOf = (url) => {
    try {
      const { hostname } = new URL(url);
      return Object.keys(SITES).find((k) => SITES[k].host.test(hostname)) || null;
    } catch {
      return null;
    }
  };

  const deckFrom = (url) => {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      return null;
    }
    for (const [site, s] of Object.entries(SITES)) {
      if (!s.host.test(parsed.hostname)) continue;
      const id = s.id(parsed.pathname);
      if (id) return { site, id };
    }
    return null;
  };

  const noDeckHint = (url) => {
    try {
      const { hostname, pathname } = new URL(url);
      if (SITES.moxfield.host.test(hostname) && /^\/collection\/?$/.test(pathname)) {
        return 'This is your private collection page. Use Share on Moxfield to get your collection’s public link, open it, then click Pool Deck again.';
      }
    } catch {}
    return null;
  };

  const boardsFor = (site) => {
    const s = SITES[site] || SITES.moxfield;
    return BOARDS.filter((b) => s.boards.includes(b.key)).map((b) => ({ ...b, label: s.labels?.[b.key] || b.label }));
  };

  const hasCardConditions = (site) => Boolean(SITES[site]?.cardConditions);

  const cleanSettings = (raw) => {
    const s = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    const known = new Set(BOARDS.map((b) => b.key));
    s.boards = Array.isArray(s.boards) ? s.boards.filter((b) => known.has(b)) : DEFAULT_SETTINGS.boards;
    if (!CONDITION_GRADE[s.condition]) s.condition = DEFAULT_SETTINGS.condition;
    if (!['mp', 'tcg', 'none'].includes(s.priceSource)) s.priceSource = DEFAULT_SETTINGS.priceSource;
    const pct = Number(s.pricePct);
    s.pricePct = Number.isFinite(pct) ? Math.min(500, Math.max(1, Math.round(pct))) : DEFAULT_SETTINGS.pricePct;
    s.skipProxies = Boolean(s.skipProxies);
    s.cardConditions = Boolean(s.cardConditions);
    return s;
  };

  const load = async () => cleanSettings((await chrome.storage.sync.get('settings')).settings);
  const save = async (settings) => chrome.storage.sync.set({ settings: cleanSettings(settings) });

  const finishOf = (entry) => {
    const f = String(entry.finish || '').toLowerCase();
    if (f === 'etched') return 'etched';
    if (f === 'foil' || entry.isFoil) return 'foil';
    return 'nonfoil';
  };

  const priceOf = (card, finish, source, pct) => {
    if (source === 'none') return null;
    const raw = num(card.prices?.[PRICE_KEYS[source][finish]]);
    return raw == null ? null : Math.max(0.01, Math.round(raw * pct) / 100);
  };

  const build = (deck, rawSettings) => {
    const settings = cleanSettings(rawSettings);
    const site = SITES[deck.site] || SITES.moxfield;
    const rows = new Map();
    const report = { proxies: 0, notOwned: 0, digital: 0, noId: [], noPrice: [], capped: [], defaultPrinting: [], priceFallback: null };
    const perCard = Boolean(site.cardConditions) && settings.cardConditions;
    const wanted = site.boards.length ? settings.boards.filter((b) => site.boards.includes(b)) : ['mainboard'];

    let priceSource = settings.priceSource;
    if (priceSource !== 'none' && !site.prices.includes(priceSource)) {
      priceSource = site.prices[0];
      report.priceFallback = `${site.name} has no ${PRICE_LABELS[settings.priceSource]}, so prices use ${PRICE_LABELS[priceSource]}`;
    }

    for (const board of wanted) {
      for (const entry of Object.values(deck.boards?.[board]?.cards || {})) {
        const card = entry.card || {};
        const qty = Number(entry.quantity) || 0;
        if (qty < 1) continue;
        if (entry.notOwned) {
          report.notOwned += qty;
          continue;
        }
        if (entry.digital) {
          report.digital += qty;
          continue;
        }
        if (entry.isProxy && settings.skipProxies) {
          report.proxies += qty;
          continue;
        }
        if (!card.scryfall_id) {
          report.noId.push(card.name || '(unnamed card)');
          continue;
        }
        const finish = finishOf(entry);
        const lang = String(card.lang || 'en').toLowerCase();
        const condition = (perCard && entry.condition) || settings.condition;
        const key = `${card.scryfall_id}|${finish}|${lang}|${condition}`;
        const row = rows.get(key);
        if (row) {
          row.quantity += qty;
          continue;
        }
        rows.set(key, {
          name: card.name || '',
          set: String(card.set || '').toUpperCase(),
          number: String(card.cn || ''),
          finish,
          quantity: qty,
          scryfallId: card.scryfall_id,
          lang,
          condition,
          price: priceOf(card, finish, priceSource, settings.pricePct),
          defaultPrinting: Boolean(entry.defaultPrinting),
        });
      }
    }

    const list = [...rows.values()].sort((a, b) => a.name.localeCompare(b.name) || a.set.localeCompare(b.set));
    for (const r of list) {
      if (r.quantity > MAX_QTY) {
        report.capped.push(`${r.name} (${r.quantity})`);
        r.quantity = MAX_QTY;
      }
      if (priceSource !== 'none' && r.price == null) report.noPrice.push(`${r.name} (${r.set} ${r.number}, ${r.finish})`);
      if (r.defaultPrinting) report.defaultPrinting.push(`${r.name} (${r.set} ${r.number})`);
    }

    const copies = list.reduce((n, r) => n + r.quantity, 0);
    const value = list.reduce((n, r) => n + (r.price || 0) * r.quantity, 0);
    return { rows: list, settings, priceSource, report, copies, value };
  };

  const quote = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const toCsv = (result) => {
    const lines = result.rows.map((r) =>
      [r.name, r.set, r.number, r.finish === 'nonfoil' ? 'normal' : r.finish, r.quantity, r.scryfallId, CONDITION_GRADE[r.condition || result.settings.condition], r.lang, r.price == null ? '' : r.price.toFixed(2)]
        .map(quote)
        .join(','),
    );
    return `${[HEADER.join(','), ...lines].join('\n')}\n`;
  };

  const fileName = (deckName) => {
    const slug = String(deckName || 'deck')
      .normalize('NFKD')
      .replace(/[^\w\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase()
      .slice(0, 60) || 'deck';
    return `${slug}-manapool.csv`;
  };

  const plural = (n, one, many = `${one}s`) => `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;

  const notes = (r) => {
    const out = [];
    const few = (list) => `${list.slice(0, 4).join('; ')}${list.length > 4 ? '…' : ''}`;
    if (r.priceFallback) out.push(r.priceFallback);
    if (r.proxies) out.push(`${plural(r.proxies, 'proxy', 'proxies')} left out`);
    if (r.digital) out.push(`${plural(r.digital, 'MTGO or Arena card')} left out`);
    if (r.notOwned) out.push(`${plural(r.notOwned, 'card')} marked Not Owned or Borrowed left out`);
    if (r.noPrice.length) out.push(`No price for ${plural(r.noPrice.length, 'printing')}; Mana Pool will skip ${r.noPrice.length === 1 ? 'it' : 'them'}, so list by hand: ${few(r.noPrice)}`);
    if (r.defaultPrinting?.length) out.push(`No printing picked for ${plural(r.defaultPrinting.length, 'card')}, so ${r.defaultPrinting.length === 1 ? 'it uses' : 'they use'} the site’s default; check ${r.defaultPrinting.length === 1 ? 'it' : 'them'}: ${few(r.defaultPrinting)}`);
    if (r.noId.length) out.push(`Skipped ${plural(r.noId.length, 'card')} with no Scryfall ID: ${few(r.noId)}`);
    if (r.capped.length) out.push(`Capped at 99 copies: ${r.capped.join('; ')}`);
    return out;
  };

  const stats = (copies, printings, value, priceSource) =>
    `${plural(copies, 'copy', 'copies')} across ${plural(printings, 'printing')}${
      priceSource === 'none' ? '' : ` · ${value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} listed`
    }`;

  const subtitle = (site) => (SITES[site] ? `${SITES[site].name} ${SITES[site].kind} → Mana Pool CSV` : 'Deck → Mana Pool CSV');

  const priceHint = (site) =>
    `Prices come from ${SITES[site] ? `${SITES[site].name}'s` : 'the deck site’s'} copy of each price and become your listing price on import.`;

  const fetchDeck = async ({ site, id }) => {
    const s = SITES[site];
    const get = async (url) => {
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (res.status === 404 || res.status === 403 || res.status === 401) {
        throw new Error(`${s.name} wouldn’t share this ${s.kind}. Private ${s.kind}s aren’t supported yet; make it ${s.kind === 'deck' ? 'Unlisted or ' : ''}Public and try again.`);
      }
      if (!res.ok) throw new Error(`${s.name} answered ${res.status}. Reload the page and try again.`);
      return res.json();
    };
    const data = s.load ? await s.load(id, get) : s.normalize(await get(s.api(id)));
    return { ...data, site };
  };

  const download = (text, name) => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  };

  return {
    BOARDS, SITES, DEFAULT_SETTINGS, CONDITION_GRADE,
    cleanSettings, load, save, siteOf, deckFrom, noDeckHint, boardsFor, hasCardConditions, build, toCsv, fileName, notes, stats, subtitle, priceHint, fetchDeck, download,
  };
})();

if (typeof module !== 'undefined') module.exports = PD;

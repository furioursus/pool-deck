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
  };

  // Mana Pool reads ManaBox grades, not its own codes: "near_mint" lands as LP.
  const CONDITION_GRADE = { NM: 'mint', LP: 'near_mint', MP: 'excellent', HP: 'light_played', DMG: 'poor' };

  const PRICE_KEYS = {
    mp: { nonfoil: 'mp', foil: 'mp_foil', etched: 'mp_etched' },
    tcg: { nonfoil: 'usd', foil: 'usd_foil', etched: 'usd_etched' },
  };

  const MAX_QTY = 99;
  const HEADER = ['Name', 'Set code', 'Collector number', 'Foil', 'Quantity', 'Scryfall ID', 'Condition', 'Language', 'Purchase price'];

  const cleanSettings = (raw) => {
    const s = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    const known = new Set(BOARDS.map((b) => b.key));
    s.boards = Array.isArray(s.boards) ? s.boards.filter((b) => known.has(b)) : DEFAULT_SETTINGS.boards;
    if (!CONDITION_GRADE[s.condition]) s.condition = DEFAULT_SETTINGS.condition;
    if (!['mp', 'tcg', 'none'].includes(s.priceSource)) s.priceSource = DEFAULT_SETTINGS.priceSource;
    const pct = Number(s.pricePct);
    s.pricePct = Number.isFinite(pct) ? Math.min(500, Math.max(1, Math.round(pct))) : DEFAULT_SETTINGS.pricePct;
    s.skipProxies = Boolean(s.skipProxies);
    return s;
  };

  const load = async () => cleanSettings((await chrome.storage.sync.get('settings')).settings);
  const save = async (settings) => chrome.storage.sync.set({ settings: cleanSettings(settings) });

  const deckIdFrom = (url) => {
    try {
      const u = new URL(url);
      if (!/(^|\.)moxfield\.com$/.test(u.hostname)) return null;
      return u.pathname.match(/^\/decks\/([A-Za-z0-9_-]{16,})(?:\/|$)/)?.[1] || null;
    } catch {
      return null;
    }
  };

  const finishOf = (entry) => {
    const f = String(entry.finish || '').toLowerCase();
    if (f === 'etched') return 'etched';
    if (f === 'foil' || entry.isFoil) return 'foil';
    return 'nonfoil';
  };

  const priceOf = (card, finish, settings) => {
    if (settings.priceSource === 'none') return null;
    const raw = Number(card.prices?.[PRICE_KEYS[settings.priceSource][finish]]);
    if (!Number.isFinite(raw) || raw <= 0) return null;
    return Math.max(0.01, Math.round(raw * settings.pricePct) / 100);
  };

  const build = (deck, rawSettings) => {
    const settings = cleanSettings(rawSettings);
    const rows = new Map();
    const report = { proxies: 0, noId: [], noPrice: [], capped: [] };

    for (const board of settings.boards) {
      for (const entry of Object.values(deck.boards?.[board]?.cards || {})) {
        const card = entry.card || {};
        const qty = Number(entry.quantity) || 0;
        if (qty < 1) continue;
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
        const key = `${card.scryfall_id}|${finish}|${lang}`;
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
          price: priceOf(card, finish, settings),
        });
      }
    }

    const list = [...rows.values()].sort((a, b) => a.name.localeCompare(b.name) || a.set.localeCompare(b.set));
    for (const r of list) {
      if (r.quantity > MAX_QTY) {
        report.capped.push(`${r.name} (${r.quantity})`);
        r.quantity = MAX_QTY;
      }
      if (settings.priceSource !== 'none' && r.price == null) report.noPrice.push(`${r.name} (${r.set} ${r.number}, ${r.finish})`);
    }

    const copies = list.reduce((n, r) => n + r.quantity, 0);
    const value = list.reduce((n, r) => n + (r.price || 0) * r.quantity, 0);
    return { rows: list, settings, report, copies, value };
  };

  const quote = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  const toCsv = (result) => {
    const grade = CONDITION_GRADE[result.settings.condition];
    const lines = result.rows.map((r) =>
      [r.name, r.set, r.number, r.finish === 'nonfoil' ? 'normal' : r.finish, r.quantity, r.scryfallId, grade, r.lang, r.price == null ? '' : r.price.toFixed(2)]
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
    if (r.proxies) out.push(`${plural(r.proxies, 'proxy', 'proxies')} left out`);
    if (r.noPrice.length) out.push(`No price for ${plural(r.noPrice.length, 'printing')}; Mana Pool will skip ${r.noPrice.length === 1 ? 'it' : 'them'}, so list by hand: ${few(r.noPrice)}`);
    if (r.noId.length) out.push(`Skipped ${plural(r.noId.length, 'card')} with no Scryfall ID: ${few(r.noId)}`);
    if (r.capped.length) out.push(`Capped at 99 copies: ${r.capped.join('; ')}`);
    return out;
  };

  const stats = (copies, printings, value, priceSource) =>
    `${plural(copies, 'copy', 'copies')} across ${plural(printings, 'printing')}${
      priceSource === 'none' ? '' : ` · ${value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} listed`
    }`;

  const fetchDeck = async (id) => {
    const res = await fetch(`https://api2.moxfield.com/v3/decks/all/${encodeURIComponent(id)}`);
    if (res.status === 404 || res.status === 403 || res.status === 401) {
      throw new Error('Moxfield wouldn’t share this deck. Private decks aren’t supported yet; set it to Unlisted or Public and try again.');
    }
    if (!res.ok) throw new Error(`Moxfield answered ${res.status}. Reload the page and try again.`);
    return res.json();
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

  return { BOARDS, DEFAULT_SETTINGS, CONDITION_GRADE, cleanSettings, load, save, deckIdFrom, build, toCsv, fileName, notes, stats, fetchDeck, download };
})();

if (typeof module !== 'undefined') module.exports = PD;

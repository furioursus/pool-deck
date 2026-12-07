if (!window.__poolDeckUserscript) {
  window.__poolDeckUserscript = true;

  const STORE_KEY = 'settings';
  const LOCAL_KEY = 'pool-deck:settings';

  const readSettings = async () => {
    try {
      if (typeof GM !== 'undefined' && GM.getValue) return PD.cleanSettings(await GM.getValue(STORE_KEY));
      if (typeof GM_getValue === 'function') return PD.cleanSettings(GM_getValue(STORE_KEY));
    } catch {}
    try {
      return PD.cleanSettings(JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null'));
    } catch {
      return PD.cleanSettings();
    }
  };

  const writeSettings = async (s) => {
    try {
      if (typeof GM !== 'undefined' && GM.setValue) return await GM.setValue(STORE_KEY, s);
      if (typeof GM_setValue === 'function') return GM_setValue(STORE_KEY, s);
    } catch {}
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(s));
    } catch {}
  };

  const CSS = `
    :host {
      --bg: #f4f6f9; --card: #ffffff; --ink: #1f2733; --muted: #5b6577; --line: #dde2ea;
      --accent: #1d4ed8; --accent-soft: #e8eefc; --warn: #c2410c; --tile: #0369a1;
      --caret: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%235b6577' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      all: initial;
      position: fixed; top: 64px; right: 16px; z-index: 2147483000;
      display: flex; flex-direction: column; align-items: flex-end; gap: 10px;
      font: 14px/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
      color-scheme: light dark;
    }
    @media (prefers-color-scheme: dark) {
      :host { --bg: #12161d; --card: #1b212b; --ink: #e8ecf2; --muted: #9aa5b7; --line: #2c3442;
        --accent: #8fb0ff; --accent-soft: #24304a; --warn: #fb923c;
        --caret: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%239aa5b7' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"); }
    }
    :host([hidden]) { display: none !important; }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    .launch { display: flex; align-items: center; gap: 8px; padding: 7px 12px 7px 8px;
      border: 1px solid #7dd3fc66; border-radius: 999px; background: var(--tile); color: #fff;
      font: 600 13px/1 system-ui, -apple-system, "Segoe UI", sans-serif; cursor: pointer;
      box-shadow: 0 4px 14px rgb(0 0 0 / 0.25); }
    .launch:hover { filter: brightness(1.1); }
    .launch svg { width: 22px; height: 22px; }
    .panel { display: grid; gap: 10px; width: 340px; max-height: calc(100vh - 120px);
      padding: 12px; overflow: auto; border: 1px solid var(--line); border-radius: 12px;
      background: var(--bg); color: var(--ink); box-shadow: 0 10px 34px rgb(0 0 0 / 0.3); }
    .head { display: flex; align-items: baseline; gap: 8px; padding: 0 2px; }
    h1 { margin: 0; font-size: 16px; }
    h2 { margin: 0; font-size: 13px; font-weight: 650; }
    .sub { flex: 1; margin: 0; color: var(--muted); font-size: 12px; }
    .x { padding: 2px 8px; border: 0; background: none; color: var(--muted); font-size: 18px; line-height: 1; cursor: pointer; }
    .x:hover { color: var(--ink); }
    .card { display: grid; gap: 8px; padding: 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); }
    .deck-name { font-size: 14px; }
    .hint, .status { margin: 0; color: var(--muted); font-size: 12px; }
    .status:empty { display: none; }
    .notes { display: grid; gap: 4px; margin: 0; padding: 0 0 0 16px; color: var(--warn); font-size: 12px; }
    .notes:empty { display: none; }
    .boards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 10px; }
    .check { display: flex; align-items: flex-start; gap: 8px; font-size: 12.5px; cursor: pointer; }
    .check input { margin: 2px 0 0; accent-color: var(--accent); }
    .field { display: flex; align-items: center; justify-content: space-between; gap: 10px; font-size: 12.5px; }
    select, input[type="number"] { padding: 5px 8px; border: 1px solid var(--line); border-radius: 7px;
      background: var(--bg); color: var(--ink); font: inherit; font-size: 12.5px; }
    select { appearance: none; padding-right: 26px; background-image: var(--caret); background-position: right 9px center;
      background-size: 10px 6px; background-repeat: no-repeat; cursor: pointer; }
    .pct { display: flex; align-items: center; gap: 4px; }
    .pct input { width: 64px; text-align: right; }
    .primary { padding: 9px 12px; border: 1px solid var(--accent); border-radius: 7px; background: var(--accent);
      color: #fff; font: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer; }
    .primary:hover { filter: brightness(1.08); }
    .primary:disabled { opacity: 0.5; cursor: not-allowed; }
    @media (prefers-color-scheme: dark) { .primary { color: #0d1320; } }
    .fine { margin: 0; color: var(--muted); font-size: 11px; }
    button:focus-visible, input:focus-visible, select:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  `;

  const ICON = `<svg viewBox="0 0 128 128" aria-hidden="true"><rect x="26" y="22" width="48" height="66" rx="6" fill="#b6c2d2" transform="rotate(-10 50 55)"/><rect x="40" y="20" width="48" height="66" rx="6" fill="#f4f6f9"/><rect x="46" y="27" width="36" height="26" rx="3" fill="#94a3b8"/><rect x="22" y="96" width="84" height="12" rx="5" fill="#1f2733"/><path d="M86 56 h12 v22 h10 l-16 18 l-16 -18 h10 z" fill="#f97316" stroke="#1f2733" stroke-width="3" stroke-linejoin="round"/></svg>`;

  const HTML = `
    <button type="button" class="launch" id="launch" aria-expanded="false" aria-controls="panel">${ICON}<span>Pool Deck</span></button>
    <section class="panel" id="panel" role="dialog" aria-labelledby="pd-title" hidden>
      <header class="head">
        <h1 id="pd-title">Pool Deck</h1>
        <p class="sub" id="sub"></p>
        <button type="button" class="x" id="close" aria-label="Close Pool Deck">×</button>
      </header>
      <section class="card" aria-live="polite">
        <h2 class="deck-name" id="deck-name">Loading deck…</h2>
        <p class="hint" id="deck-stats"></p>
        <ul class="notes" id="deck-notes"></ul>
      </section>
      <section class="card">
        <h2 id="h-boards">Boards to include</h2>
        <div class="boards" id="boards"></div>
        <label class="check"><input type="checkbox" id="skipProxies" /> <span>Leave out cards marked as proxies</span></label>
      </section>
      <section class="card">
        <h2>Listing</h2>
        <label class="check" id="card-conditions-field" hidden><input type="checkbox" id="cardConditions" /> <span>Use each card’s condition from Moxfield</span></label>
        <label class="field" id="condition-field"><span>Condition</span>
          <select id="condition">
            <option value="NM">Near Mint</option><option value="LP">Lightly Played</option>
            <option value="MP">Moderately Played</option><option value="HP">Heavily Played</option>
            <option value="DMG">Damaged</option>
          </select>
        </label>
        <label class="field"><span>Price</span>
          <select id="priceSource">
            <option value="mp">Mana Pool price</option><option value="tcg">TCGplayer market</option>
            <option value="none">Leave blank</option>
          </select>
        </label>
        <label class="field" id="pct-field"><span>Percent of that price</span>
          <span class="pct"><input id="pricePct" type="number" min="1" max="500" step="1" inputmode="numeric" /> %</span>
        </label>
        <p class="hint" id="price-hint"></p>
      </section>
      <button type="button" class="primary" id="export" disabled>Download CSV</button>
      <p class="status" id="status" role="status" aria-live="polite"></p>
      <p class="fine">Unofficial. Not affiliated with Mana Pool or any deck site. Double-check your inventory after importing.</p>
    </section>
  `;

  const start = async () => {
    let settings = await readSettings();
    let site = null;
    let deckRef = null;
    let deck = null;
    let error = null;
    let loadSeq = 0;

    const host = document.createElement('div');
    host.id = 'pool-deck-userscript';
    host.hidden = true;
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${CSS}</style>${HTML}`;
    document.body.append(host);
    const $ = (id) => root.getElementById(id);

    const renderSite = () => {
      $('sub').textContent = PD.subtitle(site);
      $('price-hint').textContent = PD.priceHint(site);
      const boards = PD.boardsFor(site);
      $('h-boards').hidden = !boards.length;
      $('boards').hidden = !boards.length;
      $('boards').replaceChildren(
        ...boards.map((b) => {
          const label = document.createElement('label');
          label.className = 'check';
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.value = b.key;
          input.addEventListener('change', () => {
            const on = new Set(settings.boards);
            input.checked ? on.add(b.key) : on.delete(b.key);
            update({ boards: PD.BOARDS.map((x) => x.key).filter((k) => on.has(k)) });
          });
          const span = document.createElement('span');
          span.textContent = b.label;
          label.append(input, ' ', span);
          return label;
        }),
      );
      renderControls();
    };

    const renderControls = () => {
      for (const input of $('boards').querySelectorAll('input')) input.checked = settings.boards.includes(input.value);
      $('condition').value = settings.condition;
      $('priceSource').value = settings.priceSource;
      $('pricePct').value = settings.pricePct;
      $('skipProxies').checked = settings.skipProxies;
      $('cardConditions').checked = settings.cardConditions;
      $('card-conditions-field').hidden = !PD.hasCardConditions(site);
      $('condition-field').hidden = PD.hasCardConditions(site) && settings.cardConditions;
      $('pct-field').hidden = settings.priceSource === 'none';
    };

    const note = (text) => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    };

    const renderDeck = () => {
      if (error || !deck) {
        $('deck-name').textContent = error ? 'Couldn’t read this deck' : 'Loading deck…';
        $('deck-stats').textContent = error || '';
        $('deck-notes').replaceChildren();
        $('export').disabled = true;
        return;
      }
      const result = PD.build(deck, settings);
      $('deck-name').textContent = deck.name || 'Untitled deck';
      $('deck-stats').textContent = PD.stats(result.copies, result.rows.length, result.value, result.priceSource);
      $('deck-notes').replaceChildren(...PD.notes(result.report).map(note));
      $('export').disabled = result.rows.length === 0;
    };

    const loadDeck = async () => {
      const seq = ++loadSeq;
      const ref = deckRef;
      deck = null;
      error = null;
      renderDeck();
      try {
        const data = await PD.fetchDeck(ref);
        if (seq !== loadSeq) return;
        deck = data;
      } catch (err) {
        if (seq !== loadSeq) return;
        error = err?.message || String(err);
      }
      renderDeck();
    };

    const update = async (patch) => {
      settings = PD.cleanSettings({ ...settings, ...patch });
      renderControls();
      renderDeck();
      await writeSettings(settings);
    };

    const isOpen = () => !$('panel').hidden;

    const setOpen = (open) => {
      $('panel').hidden = !open;
      $('launch').setAttribute('aria-expanded', String(open));
      if (open) {
        $('status').textContent = '';
        loadDeck();
        $('close').focus();
      }
    };

    $('launch').addEventListener('click', () => setOpen(!isOpen()));
    $('close').addEventListener('click', () => {
      setOpen(false);
      $('launch').focus();
    });
    root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && isOpen()) {
        setOpen(false);
        $('launch').focus();
      }
    });

    $('condition').addEventListener('change', (e) => update({ condition: e.target.value }));
    $('priceSource').addEventListener('change', (e) => update({ priceSource: e.target.value }));
    $('pricePct').addEventListener('change', (e) => update({ pricePct: e.target.value }));
    $('skipProxies').addEventListener('change', (e) => update({ skipProxies: e.target.checked }));
    $('cardConditions').addEventListener('change', (e) => update({ cardConditions: e.target.checked }));

    $('export').addEventListener('click', () => {
      if (!deck) return;
      const result = PD.build(deck, settings);
      if (!result.rows.length) {
        $('status').textContent = 'Nothing to export with these boards selected.';
        return;
      }
      PD.download(PD.toCsv(result), PD.fileName(deck.name));
      $('status').textContent = 'Downloaded. Import it from your Mana Pool seller inventory.';
    });

    const onRoute = () => {
      const ref = PD.deckFrom(location.href);
      if (ref?.id === deckRef?.id && ref?.site === deckRef?.site) return;
      deckRef = ref;
      if (ref && ref.site !== site) {
        site = ref.site;
        renderSite();
      }
      host.hidden = !ref;
      if (!ref) setOpen(false);
      else if (isOpen()) loadDeck();
    };

    onRoute();
    setInterval(onRoute, 500);
  };

  start();
}

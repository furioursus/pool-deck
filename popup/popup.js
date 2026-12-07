(async () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const NO_DECK = 'Open a deck on Moxfield, Archidekt or Deckstats, a cube on Cube Cobra, or a public Moxfield binder or collection, then click the extension again.';
  let settings = await PD.load();
  let tabId = null;
  let site = null;
  let previewSeq = 0;

  const renderBoards = () => {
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
        input.checked = settings.boards.includes(b.key);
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
  };

  const renderControls = () => {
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

  const renderDeck = (res) => {
    if (!res.ok) {
      $('h-deck').textContent = 'No deck here';
      $('deck-stats').textContent = res.error;
      $('deck-notes').replaceChildren();
      $('export').disabled = true;
      return;
    }
    $('h-deck').textContent = res.deckName;
    $('deck-stats').textContent = PD.stats(res.copies, res.printings, res.value, res.priceSource);
    $('deck-notes').replaceChildren(...PD.notes(res.report).map(note));
    $('export').disabled = res.printings === 0;
  };

  const message = (type) =>
    new Promise((resolve) => {
      chrome.tabs.sendMessage(tabId, { type, settings }, (res) => resolve(chrome.runtime.lastError ? null : res));
    });

  const connect = async () => {
    if (await message('pd:ping')) return null;
    try {
      const results = await chrome.scripting.executeScript({ target: { tabId }, files: ['/shared.js', '/content.js'] });
      const error = results?.find((r) => r?.error)?.error;
      if (error) return error?.message || String(error);
    } catch (err) {
      return err?.message || String(err);
    }
    return (await message('pd:ping')) ? null : 'the page didn’t answer';
  };

  const send = async (type) => {
    if (tabId == null) return { ok: false, error: NO_DECK };
    return (await message(type)) || { ok: false, error: 'Reload the page, then click the extension again.' };
  };

  const preview = async () => {
    const seq = ++previewSeq;
    const res = await send('pd:preview');
    if (seq === previewSeq) renderDeck(res);
  };

  const update = async (patch) => {
    settings = PD.cleanSettings({ ...settings, ...patch });
    renderControls();
    await PD.save(settings);
    preview();
  };

  $('condition').addEventListener('change', (e) => update({ condition: e.target.value }));
  $('priceSource').addEventListener('change', (e) => update({ priceSource: e.target.value }));
  $('pricePct').addEventListener('change', (e) => update({ pricePct: e.target.value }));
  $('skipProxies').addEventListener('change', (e) => update({ skipProxies: e.target.checked }));
  $('cardConditions').addEventListener('change', (e) => update({ cardConditions: e.target.checked }));

  $('export').addEventListener('click', async () => {
    $('export').disabled = true;
    $('status').textContent = 'Building CSV…';
    const res = await send('pd:export');
    renderDeck(res);
    $('status').textContent = res.ok
      ? 'Downloaded. Import it from your Mana Pool seller inventory.'
      : res.error;
  });

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const ref = tab && PD.deckFrom(tab.url || '');
  site = ref?.site || null;
  $('sub').textContent = PD.subtitle(site);
  $('price-hint').textContent = PD.priceHint(site);
  renderBoards();
  renderControls();

  if (!ref) {
    renderDeck({ ok: false, error: PD.noDeckHint(tab?.url || '') || NO_DECK });
  } else {
    tabId = tab.id;
    const failed = await connect();
    if (!failed) preview();
    else renderDeck({ ok: false, error: `Pool Deck couldn’t reach this page (${failed}). Reload it, then click the extension again.` });
  }
})();

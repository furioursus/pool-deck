(async () => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  let settings = await PD.load();
  let tabId = null;
  let previewSeq = 0;

  const renderBoards = () => {
    $('boards').replaceChildren(
      ...PD.BOARDS.map((b) => {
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
    $('deck-stats').textContent = PD.stats(res.copies, res.printings, res.value, res.settings.priceSource);
    $('deck-notes').replaceChildren(...PD.notes(res.report).map(note));
    $('export').disabled = res.printings === 0;
  };

  const send = (type) =>
    new Promise((resolve) => {
      if (tabId == null) return resolve({ ok: false, error: 'Open a deck on moxfield.com, then click the extension again.' });
      chrome.tabs.sendMessage(tabId, { type, settings }, (res) => {
        if (chrome.runtime.lastError || !res) {
          resolve({ ok: false, error: 'Reload the Moxfield tab, then click the extension again.' });
        } else resolve(res);
      });
    });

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

  $('export').addEventListener('click', async () => {
    $('export').disabled = true;
    $('status').textContent = 'Building CSV…';
    const res = await send('pd:export');
    renderDeck(res);
    $('status').textContent = res.ok
      ? 'Downloaded. Import it from your Mana Pool seller inventory.'
      : res.error;
  });

  renderBoards();
  renderControls();

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && PD.deckIdFrom(tab.url || '')) {
    tabId = tab.id;
    preview();
  } else {
    renderDeck({ ok: false, error: 'Open a deck on moxfield.com, then click the extension again.' });
  }
})();

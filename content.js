(() => {
  'use strict';
  if (window.__poolDeckLoaded) return;
  window.__poolDeckLoaded = true;

  const API = 'https://api2.moxfield.com/v3/decks/all/';

  const fetchDeck = async (id) => {
    const res = await fetch(API + encodeURIComponent(id));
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

  const summarize = (deck, result) => ({
    deckName: deck.name || 'Untitled deck',
    printings: result.rows.length,
    copies: result.copies,
    value: result.value,
    report: result.report,
    settings: result.settings,
  });

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (!msg || (msg.type !== 'pd:preview' && msg.type !== 'pd:export')) return false;
    (async () => {
      try {
        const id = PD.deckIdFrom(location.href);
        if (!id) throw new Error('Open a deck on Moxfield first.');
        const deck = await fetchDeck(id);
        const result = PD.build(deck, msg.settings);
        if (msg.type === 'pd:export') {
          if (!result.rows.length) throw new Error('Nothing to export with these boards selected.');
          download(PD.toCsv(result), PD.fileName(deck.name));
        }
        reply({ ok: true, ...summarize(deck, result) });
      } catch (err) {
        reply({ ok: false, error: err?.message || String(err) });
      }
    })();
    return true;
  });
})();

(() => {
  'use strict';
  if (window.__poolDeckLoaded) return;
  window.__poolDeckLoaded = true;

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
        const deck = await PD.fetchDeck(id);
        const result = PD.build(deck, msg.settings);
        if (msg.type === 'pd:export') {
          if (!result.rows.length) throw new Error('Nothing to export with these boards selected.');
          PD.download(PD.toCsv(result), PD.fileName(deck.name));
        }
        reply({ ok: true, ...summarize(deck, result) });
      } catch (err) {
        reply({ ok: false, error: err?.message || String(err) });
      }
    })();
    return true;
  });
})();

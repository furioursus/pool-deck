(() => {
  'use strict';
  if (window.__poolDeckLoaded) return;
  window.__poolDeckLoaded = true;

  const summarize = (deck, result) => ({
    site: deck.site,
    deckName: deck.name || 'Untitled deck',
    printings: result.rows.length,
    copies: result.copies,
    value: result.value,
    priceSource: result.priceSource,
    report: result.report,
    settings: result.settings,
  });

  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg?.type === 'pd:ping') {
      reply({ ok: true });
      return false;
    }
    if (!msg || (msg.type !== 'pd:preview' && msg.type !== 'pd:export')) return false;
    (async () => {
      try {
        const ref = PD.deckFrom(location.href);
        if (!ref) throw new Error('Open a deck first.');
        const deck = await PD.fetchDeck(ref);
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

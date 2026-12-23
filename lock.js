(async () => {
  const $ = id => document.getElementById(id), say = t => { $('m').textContent = t; };
  const base = new URL('./', location.href).pathname, q = new URLSearchParams(location.search);
  if (!('serviceWorker' in navigator) || !crypto.subtle) return say('This browser can’t unlock the site. Private windows in Firefox are a common cause; try a normal window.');
  const go = () => {
    const n = new URL(q.get('next') || base + 'shelf/', location.origin);
    location.replace(n.origin === location.origin && n.pathname.startsWith(base + 'shelf/') ? n.pathname + n.search + location.hash : base + 'shelf/');
  };
  const ready = navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready);
  ready.catch(() => {});
  if (q.has('lock')) { await Vault.forget(); history.replaceState(null, '', base); say('Locked.'); }
  else if (await Vault.recall()) { await ready; return go(); }

  $('f').addEventListener('submit', async e => {
    e.preventDefault(); $('b').disabled = true; say('Opening…');
    try {
      const cfg = await (await fetch('config.json', { cache: 'no-cache' })).json();
      const keys = await Vault.derive($('p').value, cfg);
      const bytes = Uint8Array.from(atob(cfg.check), c => c.charCodeAt(0));
      try { await Vault.open(keys, 'check', bytes); } catch (err) { say('That password didn’t work.'); $('p').select(); return; }
      await Vault.remember(keys, Date.now() + ($('k').checked ? 180 * 864e5 : 4 * 36e5));
      await ready; go();
    } catch (err) { say('Couldn’t reach the site. Check your connection and try again.'); }
    finally { $('b').disabled = false; }
  });
})();

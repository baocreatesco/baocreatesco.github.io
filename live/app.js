// Runs first in the copies of my own apps that open inside the portfolio (tools/live/apps.mjs).
// A copy is for trying: it starts clean every time, keeps nothing on the visitor's device, does not
// install itself and does not count as a visit to the real app.
(() => {
  // what the app stores lives as long as the page
  const memory = () => {
    const data = new Map();
    const box = {
      getItem: (k) => (data.has(String(k)) ? data.get(String(k)) : null),
      setItem: (k, v) => { data.set(String(k), String(v)); },
      removeItem: (k) => { data.delete(String(k)); },
      clear: () => data.clear(),
      key: (i) => [...data.keys()][i] ?? null,
    };
    return new Proxy(box, {
      get: (o, k) => (k === 'length' ? data.size : k in o ? o[k] : typeof k === 'string' && data.has(k) ? data.get(k) : undefined),
      set: (o, k, v) => { data.set(String(k), String(v)); return true; },
      deleteProperty: (o, k) => { data.delete(String(k)); return true; },
      has: (o, k) => k in o || data.has(String(k)),
      ownKeys: () => [...data.keys()],
      getOwnPropertyDescriptor: (o, k) => (data.has(String(k)) ? { value: data.get(String(k)), writable: true, enumerable: true, configurable: true } : undefined),
    });
  };
  for (const name of ['localStorage', 'sessionStorage']) {
    try { Object.defineProperty(window, name, { configurable: true, value: memory() }); } catch (e) { /* the browser keeps its own */ }
  }

  // no service worker: it would stay in the browser after the visit
  const never = new Promise(() => {});
  const worker = Object.assign(new EventTarget(), { controller: null, ready: never, register: () => never, getRegistration: async () => undefined, getRegistrations: async () => [], startMessages() {} });
  try { Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: worker }); } catch (e) { /* not there anyway */ }

  // my other apps open right here as copies too, everything else in a new tab
  const COPIES = { 'iphone-check': 'iphone-check', 941: '941', oborot: 'oborot', minimum: 'minimum', 'suong-cafe': 'suong', dela: 'dela', 'english-summer': 'english-summer' };
  const live = new URL('.', document.currentScript.src);
  addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.hasAttribute('download') || !/^https?:$/.test(a.protocol) || a.origin === location.origin) return;
    const [, folder, rest] = (a.origin === 'https://xbaox.github.io' && a.pathname.match(/^\/([^/]+)\/?(.*)$/)) || [];
    e.preventDefault();
    e.stopPropagation();
    if (COPIES[folder] && a.target !== '_blank') location.href = new URL(`${COPIES[folder]}/${rest}${a.search}`, live).href;
    else window.open(a.href, '_blank', 'noopener');
  }, true);
})();

// Counts how many times a page was opened: which page and by which link, nothing about the person.
//   <script src="/eye.js" defer></script>
// The link tells how the person came: ?s=mail, ?s=sms, ?s=ig, or ?hi=mail on the pages that greet their owner.
// works on any page of this site. The name of the page is its folder: /puppercuts/ is "puppercuts", the portfolio
// is "portfolio". The numbers are on a private page, only the owner of the site can open it.
//
// An opening counts when the page is on the screen and a person moved, touched or scrolled it, or just looked at it
// for eight seconds. The same page counts again half an hour after the person left it. Robots, pages inside other
// pages, copies on other addresses and the owner's own devices (they keep the key of the private page) don't count.
(() => {
  const SEND = 'https://yoefpifnclqsmcogrfcf.supabase.co/functions/v1/eye';
  const HALF_HOUR = 1800000;
  const get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: the page counts again next time */ } };

  const q = new URLSearchParams(location.search);
  const tag = (q.get('s') || q.get('hi') || (q.has('hi') ? 'hi' : '')).toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  const folder = location.pathname.split('/').filter((x) => x && !/\.html$/.test(x))[0];
  const here = !folder || folder === 'ru' ? 'portfolio' : folder.toLowerCase();
  const robot = navigator.webdriver || /bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit|embed/i.test(navigator.userAgent);
  const off = location.hostname !== 'baocreatesco.github.io' || window.top !== window || robot;

  const counted = new Set();
  function send(page) {
    const k = `eye:${page}`;
    if (Date.now() - (Number(get(k)) || 0) < HALF_HOUR) return;
    set(k, Date.now());
    counted.add(page);
    const body = JSON.stringify({ p: page, s: tag });
    if (navigator.sendBeacon && navigator.sendBeacon(SEND, body)) return;
    fetch(SEND, { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {});
  }

  // is there a person in front of the page?
  const SIGNS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown'];
  let awake = false;
  let looked = 0;
  let clock = 0;
  let waiting = [];
  function wake() {
    if (awake || document.visibilityState !== 'visible') return;
    awake = true;
    clearInterval(clock);
    SIGNS.forEach((n) => removeEventListener(n, wake, true));
    waiting.forEach(send);
    waiting = [];
  }
  function watch() {
    awake = false;
    looked = 0;
    clearInterval(clock);
    clock = setInterval(() => { if (document.visibilityState === 'visible' && (looked += 1) >= 8) wake(); }, 1000);
    SIGNS.forEach((n) => addEventListener(n, wake, { capture: true, passive: true }));
  }
  const seen = (page) => {
    if (off || get('bao-eye')) return;
    if (awake) send(page); else if (!waiting.includes(page)) waiting.push(page);
  };
  window.eye = { seen };
  if (off || get('bao-eye')) return;

  watch();
  seen(here);
  // the half hour starts when the person leaves; coming back later to the same tab is a new opening
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') counted.forEach((p) => set(`eye:${p}`, Date.now()));
    else { watch(); seen(here); }
  });
})();

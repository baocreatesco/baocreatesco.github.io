// Runs in every concept page that opens inside the portfolio: links that lead away only say where
// they would go, the thing worth trying gets a label, and the window around the page hears about
// scrolling and the Escape key.
(() => {
  const root = document.documentElement;
  const framed = window.parent !== window;
  root.classList.toggle('framed', framed);
  const ru = new URLSearchParams(location.search).get('l') === 'ru';
  const tell = (msg) => framed && window.parent.postMessage({ live: true, ...msg }, location.origin);

  const toast = Object.assign(document.createElement('div'), { className: 'live-toast' });
  toast.setAttribute('role', 'status');
  document.body.append(toast);
  let timer;
  const say = (text) => {
    toast.textContent = text;
    toast.classList.add('on');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('on'), 2600);
  };
  const LEADS = [
    [/baocreates/, 'Вы уже здесь, в портфолио', 'You are already here, in the portfolio'],
    [/^tel:/, 'На настоящем сайте кнопка звонит в заведение', 'On the real site this button calls the place'],
    [/^(mailto|sms):|wa\.me|ig\.me|instagram|facebook/, 'На настоящем сайте здесь откроется чат или профиль', 'On the real site this opens a chat or a profile'],
    [/maps|google/, 'На настоящем сайте здесь откроется карта', 'On the real site this opens the map'],
    [/./, 'На настоящем сайте здесь откроется заказ или запись', 'On the real site this opens ordering or booking'],
  ];
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.getAttribute('href').startsWith('#') || a.hasAttribute('download')) return;
    e.preventDefault();
    say(LEADS.find(([re]) => re.test(a.getAttribute('href')))[ru ? 1 : 2]);
  }, true);
  // a link to a place on the same page must not make a step in the history: "back" closes the work, not the step
  if (framed) document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    location.replace(a.getAttribute('href'));
  });
  document.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.action && !e.target.action.startsWith(location.origin)) say(LEADS[3][ru ? 1 : 2]); }, true);
  window.open = (url = '') => { say(LEADS.find(([re]) => re.test(url || '.'))[ru ? 1 : 2]); return null; };

  // the label on the thing to try, until the visitor touches it or scrolls away
  const ask = document.currentScript.dataset;
  const words = ru ? ask.ru : ask.en;
  const target = framed && ask.at && words && document.querySelector(ask.at);
  if (target) {
    const label = Object.assign(document.createElement('div'), { className: 'live-ask' });
    label.append(document.createElement('i'), words);
    let shown = false;
    const place = () => {
      const r = target.getBoundingClientRect();
      const w = label.offsetWidth;
      const x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
      const y = r.top + scrollY + (r.height > 220 ? Math.min(r.height / 2, innerHeight * 0.5) : -label.offsetHeight - 10);
      label.style.translate = `${x}px ${Math.max(8, y)}px`;
    };
    const hide = () => { label.classList.add('off'); setTimeout(() => label.remove(), 300); target.removeEventListener('pointerdown', hide, true); };
    new IntersectionObserver((all, io) => {
      if (!all[0].isIntersecting || shown) return;
      shown = true;
      io.disconnect();
      setTimeout(() => {
        document.body.append(label);
        place();
        addEventListener('resize', place);
        setTimeout(hide, 5200);
      }, 900);
    }, { threshold: 0.25 }).observe(target);
    target.addEventListener('pointerdown', hide, true);
  }

  if (framed) {
    addEventListener('keydown', (e) => { if (e.key === 'Escape') tell({ key: 'Escape' }); });
    let queued = false;
    const progress = () => { queued = false; const max = root.scrollHeight - innerHeight; tell({ scroll: max > 0 ? scrollY / max : 1, y: scrollY }); };
    addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(progress); } }, { passive: true });
    addEventListener('load', () => { tell({ ready: true }); progress(); });
  }
})();

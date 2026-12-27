// The sending page for Bao's iPhone. The list is encrypted (data.json); the key is the part of the link after "#",
// which browsers never send to the server, so the public repository shows neither the numbers nor the texts.

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PATHS = {
  sms: '<path d="M12 3.500c-5.200 0-9.300 3.300-9.300 7.600 0 2.500 1.400 4.600 3.500 6-.1 1.200-.6 2.300-1.500 3.200 1.900-.1 3.600-.9 4.800-2 .8.200 1.700.3 2.500.3 5.200 0 9.300-3.300 9.300-7.500s-4.100-7.600-9.300-7.600z"/>',
  play: '<path d="M7.500 5.300v13.400c0 1 1.100 1.600 1.900 1.100l10.700-6.700c.8-.5.8-1.700 0-2.200L9.400 4.200c-.8-.5-1.900.1-1.900 1.100z"/>',
  ok: '<path d="M4.500 12.500l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  copy: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 5.500V5A1.500 1.500 0 0 0 14 3.500H5A1.500 1.500 0 0 0 3.500 5v9A1.500 1.500 0 0 0 5 15.500h.5"/></g>',
  wall: '<rect x="3" y="3" width="8" height="8" rx="2.200"/><rect x="13" y="3" width="8" height="8" rx="2.200"/><rect x="3" y="13" width="8" height="8" rx="2.200"/><rect x="13" y="13" width="8" height="8" rx="2.200"/>',
};
const icon = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${PATHS[name]}</svg>`;
const digits = tel => '1' + tel.replace(/\D/g, '');
const smsLink = (tel, text) => `sms:${tel ? '+' + digits(tel) : ''}?&body=${encodeURIComponent(text)}`;
const plural = (n, one, few, many) => n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many;

/* What has already gone, kept on this phone only */
const STORE = 'go-2026-12-28';
let sent = {};
try { sent = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { /* private window: the ticks live until the page is closed */ }
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(sent)); } catch { /* as above */ } };
const has = (id, step) => Boolean(sent[id]?.[step]);
function mark(id, step, value = true) {
  if (id === 'try') return;
  (sent[id] ||= {})[step] = value;
  save();
  paint();
}

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 3600);
}
async function copy(text, note) {
  try { await navigator.clipboard.writeText(text); toast(note); } catch { toast('Не скопировалось, нажми ещё раз'); }
}

/* Films and pictures are loaded ahead: iPhone opens the share sheet only straight after a tap */
const files = new Map();
const TYPES = { mp4: 'video/mp4', jpg: 'image/jpeg' };
function load(id, ext) {
  const name = `${id}.${ext}`;
  if (!files.has(name)) {
    const job = fetch(`../${id}/film.${ext}`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(blob => { const file = new File([blob], name, { type: TYPES[ext] }); files.set(name, file); return file; })
      .catch(error => { files.delete(name); throw error; });
    files.set(name, job);
  }
  return files.get(name);
}
async function share(id, ext, button, owner = id) {
  let file = load(id, ext);
  if (!(file instanceof File)) {
    button.classList.add('wait');
    try { file = await file; } catch { toast('Не загрузилось. Проверь интернет и нажми ещё раз'); return; } finally { button.classList.remove('wait'); }
  }
  if (!navigator.canShare?.({ files: [file] })) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    toast('Здесь нельзя поделиться файлом, поэтому он скачан');
    return;
  }
  try { await navigator.share({ files: [file] }); mark(owner, 'v'); } catch (error) { if (error.name === 'NotAllowedError') toast('Загрузилось, нажми ещё раз'); }
}

/* Nothing goes out before the agreed hour, unless Bao decides otherwise */
let data;
const isOpen = () => Date.now() >= Date.parse(data.open) || Boolean(sent.early);
function sheet(html) {
  const d = $('#dlg');
  d.innerHTML = `<div class="in">${html}</div>`;
  if (!d.open) d.showModal();
}
const askEarly = () => sheet(`<h2>Ещё рано</h2><p>Решили отправлять в понедельник после 9:30: сначала уходят письма, потом Instagram, потом твои SMS.</p><button class="btn" data-do="close">Подожду</button><button class="close" data-do="early">Всё равно открыть</button>`);

const text = p => p.en && sent.lang === 'en' ? p.en : p.sms;
const step = (label, name) => `${icon(name, 'go')}${icon('ok', 'ok')}<span>${label}</span>`;
const bubble = value => `<button class="msg" data-do="open" aria-expanded="false"><span>${esc(value)}</span></button>`;

const tile = p => `<a class="tile" href="#${p.id}" data-id="${p.id}" data-do="jump" style="--bg:${p.bg}" aria-label="${esc(p.name)}"><img src="../${p.id}/film.jpg" alt="">${icon('ok')}</a>`;
const place = (p, i, all) => `<section class="place" id="${p.id}" data-id="${p.id}" style="--bg:${p.bg};--ink:${p.ink}">
  <div class="film"><video muted loop playsinline preload="none" poster="../${p.id}/film.jpg" aria-label="Видео сайта"></video></div>
  <div class="body">
    <div class="name"><h2>${esc(p.name)}</h2><button class="count" data-do="wall" aria-label="Ко всем местам">${i + 1} из ${all.length}${icon('wall')}</button></div>
    <button class="tel" data-do="copy" data-text="${esc(p.tel)}" data-note="Номер скопирован">${esc(p.who === p.name ? '' : p.who + ', ')}${esc(p.tel)}${icon('copy')}</button>
    ${p.en ? '<div class="lang"><button data-do="lang" data-lang="vi">По-вьетнамски</button><button data-do="lang" data-lang="en">По-английски</button></div>' : ''}
    ${bubble(text(p))}
    <div class="pair"><a class="btn" data-do="text" data-step="t">${step(p.wa ? 'WhatsApp' : 'Текст', 'sms')}</a><button class="btn" data-do="video" data-step="v">${step('Видео', 'play')}</button></div>
    <div class="more">${p.wa ? '' : '<button data-do="picture">Зелёная и без RCS? Картинка</button>'}${p.fb ? `<a data-do="facebook" data-step="f" href="https://www.facebook.com/${p.fb}" target="_blank" rel="noopener">Facebook${icon('ok', 'ok')}</a>` : ''}</div>
  </div>
</section>`;
const reminder = r => `<div class="row" data-id="${r.id}"><button data-do="read" aria-expanded="false"><b>${esc(r.name)}</b>${esc(r.tel)}</button><a class="btn" data-do="remind" data-step="t" href="${esc(smsLink(r.tel, r.text))}">${step('Текст', 'sms')}</a><div class="msg" hidden><span>${esc(r.text)}</span></div></div>`;
const answer = r => `<div class="answer"><b>${esc(r.k)}</b><div class="msg"><span>${esc(r.t)}</span></div><div class="more"><button data-do="copy" data-text="${esc(r.t)}" data-note="Ответ скопирован">${icon('copy')}Скопировать</button></div></div>`;

function render() {
  const n = data.places.length, m = data.remind.length;
  $('#app').innerHTML = `
  <section class="wall" id="wall"><h1>Понедельник, 9:30</h1>
    <p>${n} мест, на каждое два нажатия: сначала текст, потом видео тому же человеку.</p>
    <div class="tiles">${data.places.map(tile).join('')}</div>
    <button class="btn" style="--bg:#fff;--ink:#111114" data-do="try">Сначала попробуй на себе</button></section>
  ${data.places.map(place).join('')}
  <section class="rest" id="remind"><h2>Напоминания</h2><p>${m} ${plural(m, 'место', 'места', 'мест')}, где превью уже есть. Здесь только текст.</p>${data.remind.map(reminder).join('')}</section>
  <section class="rest"><h2>Если ответили</h2><p>Скинь мне ответ в чат или скопируй готовый. Кто написал STOP, тому больше не пишем.</p>${data.reply.map(answer).join('')}</section>
  <section class="rest foot"><h2>Закончил?</h2><p>Скопируй отчёт и вставь в чат, я запишу, кому ушло. Письма и Instagram отправлю я, у Velvet Air Decor телефона нет.</p><button class="btn wide" data-do="report">${icon('copy')}Скопировать отчёт</button></section>`;
  paint();
  watch();
}

function paint() {
  for (const el of document.querySelectorAll('[data-step]')) el.classList.toggle('done', has(el.closest('[data-id]').dataset.id, el.dataset.step));
  for (const el of document.querySelectorAll('.tile')) el.classList.toggle('done', has(el.dataset.id, 't') && has(el.dataset.id, 'v'));
  for (const p of data.places) {
    const s = document.getElementById(p.id), t = text(p);
    $('.msg span', s).textContent = t;
    $('[data-do=text]', s).href = p.wa ? `https://wa.me/${digits(p.tel)}?text=${encodeURIComponent(t)}` : smsLink(p.tel, t);
    for (const b of s.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', (sent.lang === 'en' ? 'en' : 'vi') === b.dataset.lang);
  }
}

/* The film on screen plays, the next one is already loading */
function watch() {
  const sections = [...document.querySelectorAll('.place')];
  const near = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    near.unobserve(e.target);
    const id = e.target.id, video = $('video', e.target);
    video.onerror = () => { video.onerror = null; video.src = `../${id}/film.mp4`; };
    Promise.resolve(load(id, 'mp4')).then(file => { video.src = URL.createObjectURL(file); if (video.dataset.on) video.play().catch(() => {}); }).catch(() => near.observe(e.target));
  }), { rootMargin: '100% 0px' });
  const seen = new IntersectionObserver(list => list.forEach(e => {
    const video = $('video', e.target);
    if (e.isIntersecting) { video.dataset.on = 1; if (video.src) video.play().catch(() => {}); } else { delete video.dataset.on; video.pause(); }
  }), { threshold: .4 });
  sections.forEach(s => { near.observe(s); seen.observe(s); });
}

function report() {
  const line = p => `${p.name}: ${[['t', p.wa ? 'WhatsApp' : 'текст'], ['v', 'видео'], ['f', 'Facebook']].filter(([k]) => has(p.id, k)).map(([, w]) => w).join(', ') || 'нет'}`;
  const gone = data.remind.filter(r => has(r.id, 't')).map(r => r.name);
  return `Отправил:\n${data.places.map(line).join('\n')}\nНапоминания: ${gone.length ? gone.join(', ') : 'нет'}`;
}

const actions = {
  jump(el, e) { e.preventDefault(); document.getElementById(el.dataset.id).scrollIntoView({ behavior: 'smooth' }); },
  wall() { $('#wall').scrollIntoView({ behavior: 'smooth' }); },
  close() { $('#dlg').close(); },
  early() { sent.early = 1; save(); $('#dlg').close(); toast('Открыто, можно отправлять'); },
  open(el) { el.setAttribute('aria-expanded', el.getAttribute('aria-expanded') !== 'true'); },
  read(el) { const m = $('.msg', el.parentElement); m.hidden = !m.hidden; el.setAttribute('aria-expanded', !m.hidden); },
  lang(el) { sent.lang = el.dataset.lang; save(); paint(); },
  copy(el) { copy(el.dataset.text, el.dataset.note); },
  report() { copy(report(), 'Отчёт скопирован, вставь в чат'); },
  try() {
    const p = data.places.find(x => x.id === data.example);
    sheet(`<h2>Как это увидит ${esc(p.who)}</h2><p>Нажми «Текст», выбери в «Сообщениях» себя и отправь. Потом «Видео», снова себе.</p><p>В понедельник смотри на кнопку отправки. Синяя: видео дойдёт как есть. Зелёная: если в поле ввода написано RCS, тоже отправляй видео, а если RCS нет, видео дойдёт мутным, и вместо него лучше картинка.</p><div class="pair"><a class="btn" href="${esc(smsLink('', p.sms))}">${icon('sms')}<span>Текст</span></a><button class="btn" data-do="tryVideo" data-id="${p.id}">${icon('play', 'go')}<span>Видео</span></button></div><button class="close" data-do="close">Закрыть</button>`);
    Promise.resolve(load(p.id, 'mp4')).catch(() => {});
  },
  tryVideo(el) { share(el.dataset.id, 'mp4', el, 'try'); },
};
/* These send something, so they wait for the agreed hour */
const sending = {
  text(el, id) { setTimeout(() => mark(id, 't'), 700); },
  remind(el, id) { setTimeout(() => mark(id, 't'), 700); },
  video(el, id) { share(id, 'mp4', el); },
  picture(el, id) { share(id, 'jpg', el); },
  facebook(el, id) { copy(data.places.find(p => p.id === id).fbt, 'Текст скопирован. Нажми Message на их странице и вставь'); setTimeout(() => mark(id, 'f'), 700); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-do]');
  if (!el) return;
  const name = el.dataset.do, id = el.closest('[data-id]')?.dataset.id;
  if (!sending[name]) return actions[name](el, e);
  if (!isOpen()) { e.preventDefault(); return askEarly(); }
  if (el.classList.contains('done') && (name === 'text' || name === 'remind')) {
    e.preventDefault();
    return sheet(`<h2>Уже отправлено</h2><p>Второй раз этому месту не пишем. Если текст не ушёл, верни кнопку и нажми ещё раз.</p><button class="btn" data-do="close">Понятно</button><button class="close" data-do="undo" data-id="${id}">Не ушёл, вернуть кнопку</button>`);
  }
  sending[name](el, id);
});
actions.undo = el => { mark(el.dataset.id, 't', false); $('#dlg').close(); };
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') e.target.close(); });

const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
try {
  const key = await crypto.subtle.importKey('raw', bytes(location.hash.slice(1)), 'AES-GCM', false, ['decrypt']);
  const box = await fetch('data.json?6e75d2').then(r => r.json());
  data = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data))));
  render();
} catch (error) {
  console.warn(error);
  $('#app').innerHTML = '<div class="lost"><h1>Ссылка неполная</h1><p>Открой её из чата целиком, вместе с частью после «#».</p></div>';
}

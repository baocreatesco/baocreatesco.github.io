// The sending page for Bao's iPhone: one big button that always does the next thing (text, film, Facebook, next place).
// The list is encrypted (data.json); the key is the part of the link after "#", which browsers never send to the server,
// so the public repository shows neither the numbers nor the texts.

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PATHS = {
  sms: '<path d="M12 3.500c-5.200 0-9.300 3.300-9.300 7.600 0 2.500 1.400 4.600 3.500 6-.1 1.200-.6 2.300-1.500 3.200 1.900-.1 3.600-.9 4.800-2 .8.200 1.700.3 2.500.3 5.200 0 9.300-3.300 9.300-7.500s-4.100-7.600-9.300-7.600z"/>',
  play: '<path d="M7.500 5.300v13.400c0 1 1.100 1.600 1.900 1.100l10.700-6.700c.8-.5.8-1.700 0-2.200L9.400 4.200c-.8-.5-1.900.1-1.900 1.100z"/>',
  page: '<path d="M13.600 21v-7.600h2.600l.5-3.100h-3.100V8.400c0-.9.400-1.700 1.700-1.700h1.500V4c-.4 0-1.300-.2-2.300-.2-2.500 0-4 1.500-4 4.200v2.300H7.700v3.100h2.800V21z"/>',
  ok: '<path d="M4.500 12.500l5 5 10-11" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  copy: '<g fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 5.500V5A1.500 1.500 0 0 0 14 3.500H5A1.500 1.500 0 0 0 3.500 5v9A1.500 1.500 0 0 0 5 15.500h.5"/></g>',
  wall: '<rect x="3" y="3" width="8" height="8" rx="2.200"/><rect x="13" y="3" width="8" height="8" rx="2.200"/><rect x="3" y="13" width="8" height="8" rx="2.200"/><rect x="13" y="13" width="8" height="8" rx="2.200"/>',
  lock: '<path d="M7 10V7.500a5 5 0 0 1 10 0V10" fill="none" stroke="currentColor" stroke-width="2.600"/><rect x="4.500" y="10" width="15" height="11" rx="3"/>',
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${PATHS[name]}</svg>`;
const digits = tel => '1' + tel.replace(/\D/g, '');
const messenger = p => `https://m.me/${p.fb.match(/(\d{9,})\/?$/)?.[1] || p.fb}?text=${encodeURIComponent(p.fbt)}`;
const smsLink = (tel, text) => `sms:${tel ? '+' + digits(tel) : ''}?&body=${encodeURIComponent(text)}`;
const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? few : many}`;
const places = n => plural(n, 'место', 'места', 'мест');

let data, items = [], cards = [], at = -1;

/* What has already gone, kept on this phone only: true = sent, 'skip' = left out on purpose */
let sent = {};
const store = () => `go-${data.open.slice(0, 10)}-3`;
const save = () => { try { localStorage.setItem(store(), JSON.stringify(sent)); } catch { /* private window: the ticks live until the page is closed */ } };
function record(id, step, value = true) {
  (sent[id] ||= {})[step] = value;
  sent.last = id;
  save();
}

/* t = the first message (SMS or WhatsApp), v = the film, f = a Facebook message. Some places can only be reached on Facebook: there the film follows it */
const steps = p => p.ch === 'fb' ? ['f', 'v'] : p.fb ? ['t', 'v', 'f'] : ['t', 'v'];
const nextStep = p => steps(p).find(s => !sent[p.id]?.[s]);
const words = p => p.ch === 'fb' ? p.fbt : p.en && sent.lang === 'en' ? p.en : p.text;
const isNew = p => !p.old;
const isOpen = () => Date.now() >= Date.parse(data.open) || Boolean(sent.early);
const date = part => new Intl.DateTimeFormat('ru-RU', { timeZone: 'America/Toronto', ...part }).format(new Date(data.open)).replace(/^0/, '');
const opens = () => `${date({ day: 'numeric', month: 'long' })} в ${date({ hour: 'numeric', minute: '2-digit' })}`;

let toastTimer;
function toast(text) {
  const el = $('#toast');
  el.textContent = text;
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 3600);
}
// The old way first: it is finished before a link leaves the page for another app
function copy(text, note) {
  const box = Object.assign(document.createElement('textarea'), { value: text, readOnly: true });
  box.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
  ($('#dlg').open ? $('#dlg') : document.body).append(box);
  box.select();
  box.setSelectionRange(0, text.length);
  const ok = document.execCommand('copy');
  box.remove();
  if (ok) toast(note);
  else navigator.clipboard.writeText(text).then(() => toast(note), () => toast('Не скопировалось, нажми ещё раз'));
}
function sheet(html) {
  const d = $('#dlg');
  d.innerHTML = `<div class="in">${html}</div>`;
  if (!d.open) d.showModal();
}

/* Films and pictures are loaded ahead: iPhone opens the share sheet only straight after a tap */
const files = new Map();
const TYPES = { mp4: 'video/mp4', jpg: 'image/jpeg' };
function load(id, ext) {
  const name = `${id}.${ext}`;
  if (!files.has(name)) {
    const job = fetch(`../${id}/film.${ext}?89dde9`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
      .then(blob => { const file = new File([blob], name, { type: TYPES[ext] }); files.set(name, file); return file; })
      .catch(error => { files.delete(name); throw error; });
    files.set(name, job);
  }
  return files.get(name);
}
// true when the file has been handed over, false when the share sheet was closed or the file is not here yet
async function share(id, ext, button) {
  let file = load(id, ext);
  if (!(file instanceof File)) {
    button.classList.add('wait');
    try { file = await file; } catch { toast('Не загрузилось. Проверь интернет и нажми ещё раз'); return false; } finally { button.classList.remove('wait'); }
  }
  if (!navigator.canShare?.({ files: [file] })) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    toast('Здесь нельзя поделиться файлом, поэтому он скачан');
    return true;
  }
  try { await navigator.share({ files: [file] }); return true; } catch (error) {
    if (error.name === 'NotAllowedError') toast('Загрузилось, нажми ещё раз');
    return false;
  }
}

/* The first screen: the new places at a glance, then the reminders, the ready answers and the report */
const bubble = value => `<div class="msg">${esc(value)}</div>`;
const tile = p => `<button class="tile" data-do="open" data-id="${p.id}" style="--at:${p.at}" aria-label="${esc(p.name)}"><img src="../${p.id}/film-s.jpg?89dde9" alt=""><span class="stamp">${icon('ok')}</span></button>`;
const answer = r => `<div class="answer"><b>${esc(r.k)}</b>${bubble(r.t)}<div class="more"><button data-do="copy" data-text="${esc(r.t)}" data-note="Ответ скопирован">${icon('copy')}Скопировать</button></div></div>`;
const card = p => `<div class="card" data-id="${p.id}"><video muted loop playsinline preload="none" poster="../${p.id}/film-s.jpg?89dde9" aria-label="Видео: ${esc(p.name)}"></video><span class="stamp">${icon('ok')}</span></div>`;

function render() {
  const old = items.filter(p => !isNew(p));
  $('#app').innerHTML = `
  <section class="home"><h1></h1><p></p>
    <div class="tiles">${items.filter(isNew).map(tile).join('')}</div>
    <button class="btn"></button>
    <div class="more"><button data-do="try">Попробовать на себе</button></div></section>
  ${old.length ? `<section class="rest"><h2>Напоминания</h2><p>Эти места уже получали превью и не ответили. Теперь пишем в SMS. Большая кнопка перейдёт к ним сама, после новых мест.</p><div class="tiles">${old.map(tile).join('')}</div></section>` : ''}
  <section class="rest"><h2>Если ответили</h2><p>Скинь мне ответ в чат или скопируй готовый. Кто написал STOP, тому больше не пишем.</p>${data.reply.map(answer).join('')}</section>
  <section class="rest foot"><h2>Закончил?</h2><p>Скопируй отчёт и вставь в чат, я запишу, кому ушло. Письма, Instagram и Facebook отправляю я.</p><button class="btn" data-do="report">${icon('copy')}<span>Скопировать отчёт</span></button></section>
  <section class="run" hidden aria-label="Отправка">
    <header><button data-do="home" aria-label="Ко всем местам">${icon('wall')}</button><div class="bars"></div><span class="count"></span></header>
    <div class="reel">${items.map(card).join('')}</div>
    <div class="panel"><div class="who"></div><div class="act"></div></div>
  </section>`;
  cards = [...document.querySelectorAll('.card')];
  follow();
  paint();
}

function paint() {
  const left = items.filter(nextStep), fresh = left.filter(isNew).length, notes = left.length - fresh, some = items.some(p => sent[p.id]);
  $('.home h1').textContent = left.length ? `${date({ weekday: 'long' }).replace(/^./, c => c.toUpperCase())}, ${date({ hour: 'numeric', minute: '2-digit' })}` : 'Всё ушло';
  $('.home p').textContent = !left.length ? 'Скопируй отчёт и вставь в чат.'
    : some ? `Осталось: ${[fresh && places(fresh), notes && plural(notes, 'напоминание', 'напоминания', 'напоминаний')].filter(Boolean).join(' и ')}.`
    : `${places(fresh)}. Нажимай одну большую кнопку, дальше она ведёт сама: текст, видео, следующее место.`;
  const b = $('.home .btn');
  b.dataset.do = left.length ? 'start' : 'report';
  b.innerHTML = left.length ? `<span>${some ? 'Продолжить' : 'Начать'}</span>` : `${icon('copy')}<span>Скопировать отчёт</span>`;
  for (const el of document.querySelectorAll('.tile, .card')) el.classList.toggle('done', !nextStep(items.find(p => p.id === el.dataset.id)));
  if (at >= 0) panel();
}

/* The sending screen: a row of films, and under it always the same button in the same place */
const SEND_TO = { sms: p => `В окне выбери ${p.tel}`, wa: () => 'В окне выбери WhatsApp и этот номер', fb: p => `В окне выбери Messenger и ${p.name}` };
const small = (name, label) => `<button data-do="${name}">${label}</button>`;
function control(p) {
  const s = nextStep(p);
  const main = (tag, name, label, svg) => `<${tag} class="btn" data-do="${name}">${icon(svg)}<span>${label}</span></${tag.split(' ')[0]}>`;
  if (!s) return `${main('button', 'forward', 'Отправлено, дальше', 'ok')}<p></p><div class="more">${small('again', 'Не ушло?')}</div>`;
  if (!isOpen()) return `${main('button', 'locked', `${date({ day: 'numeric', month: 'long' })}, ${date({ hour: 'numeric', minute: '2-digit' })}`, 'lock')}<p>До этого можно полистать и посмотреть</p><div class="more">${small('read', 'Прочитать текст')}</div>`;
  if (s === 't') return `${main(`a href="${esc(p.ch === 'wa' ? `https://wa.me/${digits(p.tel)}?text=${encodeURIComponent(words(p))}` : smsLink(p.tel, words(p)))}"`, 'text', p.ch === 'wa' ? 'Написать в WhatsApp' : 'Отправить текст', 'sms')}<p>${esc(p.note || 'Номер и текст уже там')}</p><div class="more">${small('read', 'Прочитать текст')}${small('skip', 'Пропустить')}</div>`;
  if (s === 'v') return `${main('button', 'film', 'Отправить видео', 'play')}<p>${esc(SEND_TO[p.ch](p))}</p><div class="more">${p.ch === 'sms' ? small('picture', 'Зелёная без RCS: картинка') : ''}${small('back', 'Текст не ушёл')}</div>`;
  return `${main(`a href="${esc(messenger(p))}" target="_blank" rel="noopener"`, 'page', 'Написать в Facebook', 'page')}<p>Если текста нет, вставь: он скопирован</p><div class="more"><a href="https://www.facebook.com/${esc(p.fb)}" target="_blank" rel="noopener" data-do="page">Нет Messenger</a>${small('noFacebook', 'Нет Facebook')}</div>`;
}
let shown = '';
function panel() {
  const p = items[at], group = items.filter(q => isNew(q) === isNew(p)), who = $('.who');
  $('.bars').innerHTML = group.map(q => `<i class="${nextStep(q) ? '' : 'full'}${q === p ? ' now' : ''}"></i>`).join('');
  $('.count').textContent = `${group.indexOf(p) + 1} из ${group.length}`;
  if (who.dataset.id !== p.id) {
    who.dataset.id = p.id;
    const person = p.who && p.who !== p.name ? `${esc(p.who)}, ` : '';
    who.innerHTML = `<h2>${esc(p.name)}</h2>${p.ch === 'fb' ? `<span class="tel">${person}Facebook</span>` : `<button class="tel" data-do="copy" data-text="${esc(p.tel)}" data-note="Номер скопирован">${person}${esc(p.tel)}${icon('copy')}</button>`}`;
  }
  const html = control(p);
  if (html !== shown) $('.act').innerHTML = shown = html;
}

function colour(bg, ink) {
  const s = $('.run').style;
  s.setProperty('--bg', bg);
  s.setProperty('--ink', ink);
}
const edge = bg => { document.documentElement.style.backgroundColor = $('meta[name=theme-color]').content = bg; };
const middle = i => cards[i].offsetLeft + (cards[i].offsetWidth - $('.reel').clientWidth) / 2;
function select(i) {
  if (i === at) return;
  at = i;
  const p = items[i], after = items[i + 1];
  colour(p.bg, p.ink);
  edge(p.bg);
  cards.forEach((c, n) => { c.classList.toggle('on', n === i); if (n !== i) $('video', c).pause(); });
  const video = $('video', cards[i]);
  video.poster = `../${p.id}/film.jpg?89dde9`;
  Promise.resolve(load(p.id, 'mp4')).then(file => {
    video.src ||= URL.createObjectURL(file);
    if (at === i) video.play().catch(() => { /* low power mode: the poster stays */ });
  }, () => { /* no network: the tap on the button says so */ });
  if (after) Promise.resolve(load(after.id, 'mp4')).catch(() => {});
  panel();
}
let sliding = false; // on the way to the place the button chose, the cards in between do not count
function go(i) {
  sliding = true;
  select(i);
  $('.reel').scrollTo({ left: middle(i), behavior: 'smooth' });
}
// A swipe changes the place too: the card nearest to the middle is the one the button works for
function follow() {
  const reel = $('.reel');
  let frame;
  reel.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (at < 0) return;
      const off = i => Math.abs(middle(i) - reel.scrollLeft), near = cards.reduce((best, c, i) => off(i) < off(best) ? i : best, 0);
      if (near === at) sliding = false;
      if (!sliding) select(near);
    });
  }, { passive: true });
  reel.addEventListener('touchstart', () => { sliding = false; }, { passive: true });
  new ResizeObserver(() => { if (at >= 0) fit(); }).observe(reel);
}
function fit() {
  const reel = $('.reel');
  reel.style.setProperty('--h', `${reel.clientHeight - 36}px`); // less the room for the shadow
  reel.scrollTo({ left: middle(at), behavior: sliding ? 'smooth' : 'instant' });
}

/* The picture of a place grows into its card and shrinks back, where the browser can do it */
const tileOf = i => $(`.tile[data-id="${items[i].id}"]`);
async function morph(from, to, change) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change();
  if (from) from.style.viewTransitionName = 'film';
  const move = document.startViewTransition(() => {
    change();
    if (from) from.style.viewTransitionName = '';
    if (to) to.style.viewTransitionName = 'film';
  });
  await move.finished.catch(() => {});
  if (to) to.style.viewTransitionName = '';
}
function openRun(i) {
  if (!history.state?.run) history.pushState({ run: true }, '');
  morph(tileOf(i), cards[i], () => {
    $('.run').hidden = false;
    document.documentElement.classList.add('running');
    select(i);
    fit();
  });
}
function closeRun() {
  const i = at;
  morph(cards[i], tileOf(i), () => {
    $('video', cards[i]).pause();
    at = -1;
    $('.run').hidden = true;
    document.documentElement.classList.remove('running');
    edge('#ffffff');
    paint();
  });
}
let leaving = false; // one step back is enough, even if the button and the timer ask together
function leave() {
  if (leaving || at < 0) return;
  leaving = true;
  history.back();
}
addEventListener('popstate', () => { leaving = false; if (at >= 0) closeRun(); });

/* A step is written down at the tap, and shown when he is back from Messages */
let waiting;
function comeBack(show) {
  waiting = show;
  setTimeout(() => { if (waiting === show && !document.hidden) { waiting = null; show(); } }, 1400);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden || at < 0) return;
  $('video', cards[at]).play().catch(() => {});
  if (waiting) { const show = waiting; waiting = null; setTimeout(show, 250); }
});
const following = from => { const rest = items.map((q, i) => i).filter(i => nextStep(items[i])); return rest.find(i => i > from) ?? rest[0]; };
function after(p) {
  paint();
  const here = items.indexOf(p);
  if (!nextStep(p)) setTimeout(() => { if (at === here) actions.forward(); }, 950);
}

function report() {
  const line = p => `${p.name}: ${[['t', p.ch === 'wa' ? 'WhatsApp' : 'SMS'], ['f', 'Facebook'], ['v', 'видео'], ['p', 'картинка']].filter(([k]) => sent[p.id]?.[k] === true).map(([, w]) => w).join(', ') || 'нет'}`;
  const list = of => items.filter(of).map(line).join('\n');
  const earlier = Object.keys(data.moved || {}).filter(id => sent[id]?.f === true).map(id => data.moved[id]); // written on Facebook before that moved to the computer
  return `Отправил:\n${list(isNew)}\n\nНапоминания:\n${list(p => !isNew(p))}${earlier.length ? `\n\nFacebook: ${earlier.join(', ')}` : ''}`;
}

const actions = {
  open(el) { openRun(items.findIndex(p => p.id === el.dataset.id)); },
  start() { openRun(following(-1)); },
  home() { leave(); },
  forward() { const i = following(at); if (i === undefined) leave(); else go(i); },
  close() { $('#dlg').close(); },
  copy(el) { copy(el.dataset.text, el.dataset.note); },
  report() { copy(report(), 'Отчёт скопирован, вставь в чат'); },
  locked() {
    sheet(`<h2>Ещё рано</h2><p>Начинаем ${opens()}: сначала уходят письма, потом Instagram, потом твои SMS.</p><button class="btn" data-do="close"><span>Подожду</span></button><button class="close" data-do="early">Всё равно открыть</button>`);
  },
  early() { sent.early = 1; save(); $('#dlg').close(); paint(); toast('Открыто, можно отправлять'); },
  read() {
    const p = items[at];
    sheet(`<h2>Текст для ${esc(p.who || p.name)}</h2>${p.en ? '<div class="lang"><button data-do="lang" data-lang="vi">По-вьетнамски</button><button data-do="lang" data-lang="en">По-английски</button></div>' : ''}${bubble(words(p))}<button class="btn" data-do="close"><span>Понятно</span></button>`);
    for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', (sent.lang === 'en' ? 'en' : 'vi') === b.dataset.lang);
  },
  lang(el) { sent.lang = el.dataset.lang; save(); paint(); actions.read(); },
  // what the big button does, step by step
  text() { const p = items[at]; record(p.id, 't'); comeBack(() => after(p)); },
  async film(el) { const p = items[at]; if (await share(p.id, 'mp4', el)) { record(p.id, 'v'); after(p); } },
  async picture() { const p = items[at]; if (await share(p.id, 'jpg', $('.act .btn'))) { record(p.id, 'p'); record(p.id, 'v', 'skip'); after(p); } },
  page() { const p = items[at]; copy(p.fbt, 'Текст скопирован'); record(p.id, 'f'); comeBack(() => after(p)); },
  // and the ways around it
  skip() { const p = items[at], all = steps(p), s = nextStep(p); for (const k of s === all[0] ? all : [s]) record(p.id, k, 'skip'); after(p); },
  noFacebook() { // one tap for all of them
    const here = items[at];
    for (const p of items) if (p.fb && !sent[p.id]?.f) for (const k of p.ch === 'fb' ? steps(p) : ['f']) record(p.id, k, 'skip');
    record(here.id, 'f', 'skip');
    toast('Хорошо, дальше без Facebook');
    after(here);
  },
  back() { const p = items[at], all = steps(p); record(p.id, all[all.indexOf(nextStep(p)) - 1], false); paint(); },
  again() { sheet('<h2>Что-то не ушло?</h2><p>Если место уже получило сообщение, второй раз ему не пишем. Если не получило, верни кнопки и отправь.</p><button class="btn" data-do="close"><span>Всё ушло</span></button><button class="close" data-do="undo">Не ушло, вернуть кнопки</button>'); },
  undo() { delete sent[items[at].id]; save(); $('#dlg').close(); paint(); },
  // the rehearsal: the same two taps, to himself
  try() {
    const p = items.find(x => x.id === data.example);
    sheet(`<h2>Как это увидит ${esc(p.who)}</h2><p>Нажми «Текст», выбери в «Сообщениях» себя и отправь. Потом «Видео», снова себе.</p><p>Когда будешь отправлять местам, смотри на кнопку отправки. Синяя: видео дойдёт как есть. Зелёная: если в поле ввода написано RCS, тоже отправляй видео, а если RCS нет, видео дойдёт мутным, и вместо него лучше картинка.</p><div class="pair"><a class="btn" href="${esc(smsLink('', p.text))}">${icon('sms')}<span>Текст</span></a><button class="btn" data-do="tryFilm" data-id="${p.id}">${icon('play')}<span>Видео</span></button></div><button class="close" data-do="close">Закрыть</button>`);
    Promise.resolve(load(p.id, 'mp4')).catch(() => {});
  },
  tryFilm(el) { share(el.dataset.id, 'mp4', el); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-do]');
  if (el) actions[el.dataset.do](el);
});
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg') e.target.close(); });

const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
try {
  const key = await crypto.subtle.importKey('raw', bytes(location.hash.slice(1)), 'AES-GCM', false, ['decrypt']);
  const box = await fetch('data.json?89dde9').then(r => r.json());
  data = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data))));
  try { sent = JSON.parse(localStorage.getItem(store())) || {}; } catch { /* as in save() */ }
  items = data.places;
  render();
  // the iPhone may drop the page while he is in Messages: open it again where he stopped
  if (history.state?.run) {
    const last = items.findIndex(p => p.id === sent.last), i = last >= 0 && nextStep(items[last]) ? last : following(last);
    if (i !== undefined) openRun(i);
  }
} catch (error) {
  console.warn(error);
  $('#app').innerHTML = '<div class="lost"><h1>Ссылка неполная</h1><p>Открой её из чата целиком, вместе с частью после «#».</p></div>';
}

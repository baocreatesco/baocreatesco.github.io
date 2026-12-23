// «Дела» — дела по дням: сегодня, календарь и список.
// Без фреймворков. Данные — Supabase (функции plan_*), офлайн — кэш и очередь изменений в localStorage.
import { SUPABASE_URL, SUPABASE_KEY, VERSION } from './config.js';

const DEMO = new URLSearchParams(location.search).has('demo');
const PREFIX = DEMO ? 'dela.demo.' : 'dela.';

/* ---------------- Справочники ---------------- */
const CATS = [
  ['school', 'Школа'], ['oborot', '«Оборот»'], ['work', 'Работа'], ['sites', 'Сайты'],
  ['money', 'Деньги'], ['life', 'Личное'], ['review', 'Разбор'],
];
const CAT = Object.fromEntries(CATS);
const MG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const MN = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const MS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const WD = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const WS = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];

const IC = {
  chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',
  chevR: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',
  chevD: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 12.5l4.2 4.2 8.8-9.4"/></svg>',
  tick: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.8v.1"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  cloudOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M8.5 8.6A5.5 5.5 0 0 0 6.6 18H17m3.6-1.6A4 4 0 0 0 17 10h-1.1A6.5 6.5 0 0 0 10 5.2"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.8"/><path d="M10.5 18.5h3"/></svg>',
  share: '<svg class="share-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 6.8L12 3l4 3.8M7 10H5.5v10.5h13V10H17"/></svg>',
  sun: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="8"/><path d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.5 3.5M33.2 33.2l3.5 3.5M11.3 36.7l3.5-3.5M33.2 14.8l3.5-3.5"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
};

/* ---------------- Даты ---------------- */
const pad = n => String(n).padStart(2, '0');
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return keyOf(d); };
const dow = s => (parse(s).getDay() + 6) % 7;
const monday = s => addDays(s, -dow(s));
const todayKey = () => keyOf(new Date());
const dayNum = s => parse(s).getDate();
const fmtDay = s => { const d = parse(s); return `${d.getDate()} ${MG[d.getMonth()]}`; };
const fmtShort = s => { const d = parse(s); return `${WS[dow(s)]}, ${d.getDate()} ${MS[d.getMonth()]}`; };
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
function weekRange(m) {
  const a = parse(m), b = parse(addDays(m, 6));
  return a.getMonth() === b.getMonth()
    ? `${a.getDate()}–${b.getDate()} ${MG[b.getMonth()]}`
    : `${a.getDate()} ${MG[a.getMonth()]} – ${b.getDate()} ${MG[b.getMonth()]}`;
}
function relLabel(s) {
  const n = daysBetween(S.today, s);
  return n === 0 ? 'сегодня' : n === 1 ? 'завтра' : n === -1 ? 'вчера' : n === 2 ? 'послезавтра' : '';
}
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return many;
  if (b === 1) return one;
  if (b >= 2 && b <= 4) return few;
  return many;
}
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const $ = (sel, root = document) => root.querySelector(sel);
const newId = () => 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const normKey = v => String(v || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');

/* ---------------- Хранилище ---------------- */
const store = {
  get(k, def) { try { const v = localStorage.getItem(PREFIX + k); return v == null ? def : JSON.parse(v); } catch { return def; } },
  set(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch { /* полное хранилище */ } },
  del(k) { try { localStorage.removeItem(PREFIX + k); } catch { /* */ } },
};

const S = {
  key: DEMO ? 'DEMO' : store.get('key', null),
  items: new Map(),
  rules: [],
  outbox: store.get('outbox', []),
  inflight: null,
  loaded: false,
  mut: 0,
  sig: '',
  ix: null,
  view: 'today',
  today: todayKey(),
  sel: todayKey(),
  calMonth: todayKey().slice(0, 7),
  calSel: todayKey(),
  dir: null,
  pop: null,
  sync: 'idle',
  lastSync: store.get('lastSync', 0),
  prefs: Object.assign({ theme: 'auto', lastCat: 'life', filter: 'all', showDone: false, showInfo: false, weekOpen: true, lateOpen: true, dismissed: [], installHidden: false }, store.get('prefs', {})),
};
const savePrefs = () => store.set('prefs', S.prefs);
const saveOutbox = () => store.set('outbox', S.outbox);

/* ---------------- Сеть ---------------- */
class NetError extends Error {}
class KeyError extends Error {}
class ApiError extends Error {}

function remoteApi() {
  async function call(fn, args) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 15000);
    let res;
    try {
      res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
        method: 'POST',
        headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify(args),
        cache: 'no-store',
        signal: ctrl.signal,
      });
    } catch {
      throw new NetError('offline');
    } finally {
      clearTimeout(timer);
    }
    let body = null;
    try { body = await res.json(); } catch { /* пустой ответ */ }
    if (!res.ok) {
      if (body && body.message === 'bad_key') throw new KeyError('bad_key');
      if (res.status >= 500 || res.status === 429 || res.status === 408) throw new NetError('server');
      throw new ApiError((body && body.message) || `HTTP ${res.status}`);
    }
    return body;
  }
  return {
    get: key => call('plan_get', { p_key: key }),
    save: (key, item) => call('plan_save', { p_key: key, p_item: item }),
    done: (key, id, done) => call('plan_done', { p_key: key, p_id: id, p_done: done }),
    del: (key, id) => call('plan_delete', { p_key: key, p_id: id }),
  };
}

function demoApi() {
  const K = 'dela.demo.db';
  const load = () => {
    let db = null;
    try { db = JSON.parse(localStorage.getItem(K)); } catch { /* */ }
    if (!db || db.anchor !== todayKey()) { db = demoSeed(todayKey()); localStorage.setItem(K, JSON.stringify(db)); }
    return db;
  };
  const put = db => localStorage.setItem(K, JSON.stringify(db));
  const wait = () => new Promise(r => setTimeout(r, 90));
  return {
    async get() { await wait(); const db = load(); return { items: db.items, rules: db.rules, now: new Date().toISOString() }; },
    async save(_, item) { await wait(); const db = load(); const i = db.items.findIndex(x => x.id === item.id); if (i >= 0) db.items[i] = { ...item }; else db.items.push({ ...item }); put(db); return { id: item.id }; },
    async done(_, id, done) { await wait(); const db = load(); const it = db.items.find(x => x.id === id); if (it) it.done = done; put(db); return { ok: !!it }; },
    async del(_, id) { await wait(); const db = load(); db.items = db.items.filter(x => x.id !== id); put(db); return { ok: true }; },
    reset() { localStorage.removeItem(K); },
  };
}

function demoSeed(t) {
  const d = n => addDays(t, n);
  const sun = addDays(monday(t), 6);
  let n = 0;
  const it = (day, cat, title, o = {}) => ({ id: 'demo' + (n++), day, week: null, time: o.time || null, ord: o.time ? mins(o.time) : (o.ord ?? 1440 + n), cat, title, note: o.note || null, info: !!o.info, done: !!o.done });
  const wk = (week, cat, title, o = {}) => ({ ...it(null, cat, title, o), week, ord: n });
  const items = [
    it(d(0), 'school', 'Короткий день: уроки до 14:00', { info: true, ord: 0 }),
    it(d(0), 'school', 'Контрольная по алгебре', { time: '09:10', note: 'Тригонометрия. Калькулятор в режиме RAD' }),
    it(d(0), 'oborot', 'Пост в канале про новую функцию', { time: '12:30' }),
    it(d(0), 'money', 'Отложить 10 % в копилку', { ord: 800, done: true }),
    it(d(0), 'life', 'Тренировка в зале', { time: '16:00', note: 'Ноги и 20 минут кардио' }),
    it(d(0), 'work', 'Отнести резюме в 3 кафе рядом с домом', { ord: 1050 }),
    it(d(0), 'sites', 'Созвон с пекарней про сайт', { time: '19:00', note: 'Показать макет главной, спросить про меню и фото' }),
    it(d(-1), 'school', 'Дочитать главу 5 по истории', {}),
    it(d(-1), 'life', 'Позвонить бабушке', { done: true }),
    it(d(1), 'school', 'Эссе по английскому: черновик', { note: '600–800 слов, тема: технологии в школе' }),
    it(d(1), 'life', 'Ужин с семьёй', { time: '18:30' }),
    it(d(2), 'school', 'Презентация по истории', { time: '10:00', note: 'Слайды 1–4 мои' }),
    it(d(2), 'oborot', 'Записать короткое видео про обновление', {}),
    it(d(3), 'work', 'Собеседование в кафе на углу', { time: '11:00', note: 'Взять резюме и паспорт' }),
    it(d(5), 'life', 'День рождения друга', { info: true, ord: 0 }),
    it(d(5), 'life', 'Купить подарок', {}),
    it(sun, 'review', 'Разбор недели', { time: '10:00', note: 'Что получилось, что перенести, план на неделю' }),
    it(d(9), 'school', 'Тест по химии', { time: '09:10' }),
    it(d(12), 'sites', 'Сдать сайт пекарни', { note: 'Домен, фото, проверить на телефоне' }),
    wk(monday(t), 'sites', 'Первый макет сайта для пекарни'),
    wk(monday(t), 'oborot', 'Ответить на отзывы пользователей'),
    wk(monday(t), 'school', 'Повторить формулы к тесту', { done: true }),
    wk(addDays(monday(t), 7), 'work', 'Пройти обучение по безопасности'),
    { ...it(null, 'life', 'Записаться к стоматологу'), ord: 0 },
    { ...it(null, 'sites', 'Собрать портфолио из трёх работ'), ord: 1 },
  ];
  const rules = [
    { id: 'demo-p', kind: 'period', title: 'Каникулы', note: null, cat: 'school', start: d(8), end: d(20), ord: 0 },
    { id: 'demo-d1', kind: 'daily', title: 'Чтение 10 минут перед сном', note: null, cat: 'life', start: d(-30), end: null, ord: 1 },
    { id: 'demo-d2', kind: 'daily', title: '23:00 свет, 7:30 подъём', note: null, cat: 'life', start: d(-30), end: null, ord: 2 },
    { id: 'demo-n', kind: 'note', title: 'Это демо «Дел»', note: 'Дела здесь выдуманные и хранятся только в этом браузере. Отметь дело, добавь своё или открой календарь.', cat: null, start: d(0), end: d(0), ord: 0 },
  ];
  return { anchor: t, items, rules };
}

const api = DEMO ? demoApi() : remoteApi();

/* ---------------- Данные ---------------- */
const normItem = x => ({
  id: x.id, day: x.day || null, week: x.week || null, time: x.time || null, ord: Number(x.ord) || 0,
  cat: CAT[x.cat] ? x.cat : 'life', title: x.title || '', note: x.note || null, info: !!x.info, done: !!x.done,
});
const serverItem = it => ({ id: it.id, day: it.day, week: it.week, time: it.time, ord: Math.round(it.ord), cat: it.cat, title: it.title, note: it.note, info: it.info, done: it.done });

function applyOp(op) {
  if (op.op === 'save') S.items.set(op.id, normItem(op.item));
  else if (op.op === 'done') { const it = S.items.get(op.id); if (it) it.done = op.done; }
  else if (op.op === 'del') S.items.delete(op.id);
  S.ix = null;
}

function applyServer(data, fromNet) {
  S.items = new Map((data.items || []).map(x => [x.id, normItem(x)]));
  S.rules = data.rules || [];
  for (const op of S.outbox) applyOp(op);
  S.ix = null;
  S.loaded = true;
  if (fromNet) store.set('cache', { items: data.items || [], rules: S.rules });
}

const byOrd = (a, b) => (a.ord - b.ord) || a.title.localeCompare(b.title, 'ru');
function ix() {
  if (S.ix) return S.ix;
  const day = new Map(), week = new Map(), none = [];
  for (const it of S.items.values()) {
    if (it.day) { if (!day.has(it.day)) day.set(it.day, []); day.get(it.day).push(it); }
    else if (it.week) { if (!week.has(it.week)) week.set(it.week, []); week.get(it.week).push(it); }
    else none.push(it);
  }
  day.forEach(a => a.sort(byOrd));
  week.forEach(a => a.sort(byOrd));
  none.sort(byOrd);
  return (S.ix = { day, week, none });
}
const dayItems = d => ix().day.get(d) || [];
const weekItems = m => ix().week.get(m) || [];
const rulesOn = (d, kind) => S.rules.filter(r => r.kind === kind && r.start <= d && (!r.end || d <= r.end)).sort((a, b) => a.ord - b.ord);
const periodOn = d => rulesOn(d, 'period')[0] || null;
function lateItems() {
  const t = S.today, m = monday(t), out = [];
  for (const it of S.items.values()) {
    if (it.info || it.done) continue;
    if ((it.day && it.day < t) || (!it.day && it.week && it.week < m)) out.push(it);
  }
  return out.sort((a, b) => ((a.day || a.week) < (b.day || b.week) ? -1 : (a.day || a.week) > (b.day || b.week) ? 1 : byOrd(a, b)));
}

/* ---------------- Очередь изменений и синхронизация ---------------- */
function queue(op) {
  S.mut++;
  applyOp(op);
  const fly = S.inflight;
  const same = o => o !== fly && o.id === op.id;
  if (op.op === 'done') {
    const pend = S.outbox.find(o => same(o) && o.op === 'save');
    if (pend) pend.item = { ...pend.item, done: op.done };
    else { S.outbox = S.outbox.filter(o => !(same(o) && o.op === 'done')); S.outbox.push(op); }
  } else {
    S.outbox = S.outbox.filter(o => !same(o));
    S.outbox.push(op);
  }
  saveOutbox();
  setSync('busy');
  clearTimeout(S.kickT);
  S.kickT = setTimeout(() => flush().then(() => setSync(S.outbox.length ? 'pending' : 'ok')).catch(onSyncError), 250);
}

let flushP = null;
function flush() {
  if (flushP) return flushP;
  flushP = (async () => {
    try {
      while (S.outbox.length) {
        const op = S.outbox[0];
        S.inflight = op;
        try {
          if (op.op === 'save') await api.save(S.key, serverItem(op.item));
          else if (op.op === 'done') await api.done(S.key, op.id, op.done);
          else await api.del(S.key, op.id);
        } catch (e) {
          if (!(e instanceof ApiError)) throw e;
          toast('Не сохранилось: ' + e.message);
        } finally {
          S.inflight = null;
        }
        const i = S.outbox.indexOf(op);
        if (i >= 0) S.outbox.splice(i, 1);
        saveOutbox();
      }
    } finally {
      flushP = null;
    }
  })();
  return flushP;
}

async function pull() {
  const m = S.mut;
  const data = await api.get(S.key);
  if (m !== S.mut) { S.again = true; return false; }
  const sig = JSON.stringify([data.items, data.rules]);
  if (sig === S.sig && S.loaded) return false;
  S.sig = sig;
  applyServer(data, true);
  return true;
}

let syncP = null;
function sync() {
  if (!S.key) return Promise.resolve();
  if (syncP) { S.again = true; return syncP; }
  syncP = (async () => {
    setSync('busy');
    let changed = false;
    try {
      await flush();
      changed = await pull();
      S.lastSync = Date.now();
      store.set('lastSync', S.lastSync);
      S.retry = 0;
      setSync(S.outbox.length ? 'pending' : 'ok');
    } catch (e) {
      onSyncError(e);
    } finally {
      syncP = null;
      if (changed && S.key) render();
      if (S.again) { S.again = false; setTimeout(sync, 60); }
    }
  })();
  return syncP;
}

function onSyncError(e) {
  if (e instanceof KeyError) { onBadKey(); return; }
  setSync(e instanceof NetError ? (S.outbox.length ? 'pending' : 'offline') : 'error');
  clearTimeout(S.retryT);
  S.retry = Math.min((S.retry || 0) + 1, 6);
  S.retryT = setTimeout(() => { if (document.visibilityState === 'visible') sync(); }, [0, 4, 10, 20, 30, 45, 60][S.retry] * 1000);
}

function onBadKey() {
  S.key = null;
  ['key', 'cache', 'outbox', 'lastSync'].forEach(k => store.del(k));
  S.outbox = [];
  S.items = new Map();
  S.loaded = false;
  closeSheet(true);
  renderLogin('Ключ больше не подходит. Попроси у Claude новый.');
}

const SYNC_TEXT = {
  idle: '', busy: 'Синхронизация…', ok: 'Синхронизировано', pending: 'Нет сети, изменения ждут',
  offline: 'Нет сети', error: 'Ошибка синхронизации',
};
function setSync(state) {
  S.sync = state;
  const line = $('#sync-line');
  if (line) {
    line.className = 'sync-line ' + state;
    line.textContent = state === 'ok' && S.lastSync ? `Синхронизировано · ${timeStr(S.lastSync)}` : SYNC_TEXT[state] || '';
  }
  document.querySelectorAll('.icon-btn .badge').forEach(b => { b.className = 'badge ' + state; b.hidden = state === 'ok' || state === 'idle'; });
  const ob = $('#offline-banner');
  if (ob) ob.hidden = !(state === 'pending' || (state === 'offline' && S.outbox.length));
}
const timeStr = ts => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

/* ---------------- Отрисовка: общие куски ---------------- */
function rowHTML(it, opt = {}) {
  const meta = [];
  if (it.time) meta.push(`<span class="row-time">${esc(it.time)}</span>`);
  if (opt.date && (it.day || it.week)) {
    const lbl = it.day ? fmtShort(it.day) : 'неделя ' + weekRange(it.week);
    meta.push(`<span class="row-date${opt.late ? ' late' : ''}">${esc(lbl)}</span>`);
  }
  meta.push(`<span class="row-cat">${esc(CAT[it.cat])}</span>`);
  if (it.info) meta.push('<span>для сведения</span>');
  const cls = `row cat-${it.cat}${it.done ? ' is-done' : ''}${it.info ? ' is-info' : ''}`;
  const lead = it.info
    ? `<span class="row-icon">${IC.info}</span>`
    : `<button class="check" type="button" role="checkbox" aria-checked="${it.done}" aria-label="${esc((it.done ? 'Снять отметку: ' : 'Отметить: ') + it.title)}" data-action="toggle" data-id="${esc(it.id)}">${IC.check}</button>`;
  return `<li class="${cls}" data-id="${esc(it.id)}">${lead}<button class="row-body" type="button" data-action="edit" data-id="${esc(it.id)}">` +
    `<span class="row-title"><span class="t">${esc(it.title)}</span></span>` +
    `<span class="row-meta">${meta.join('')}</span>` +
    (it.note ? `<span class="row-note">${esc(it.note)}</span>` : '') +
    `</button></li>`;
}
const listHTML = (items, opt = {}) => `<ul class="list${opt.cls ? ' ' + opt.cls : ''}">${items.map(it => rowHTML(it, opt)).join('')}</ul>`;
function dotsHTML(items, max = 5) {
  return `<span class="dots" aria-hidden="true">${items.slice(0, max).map(it => `<i class="cat-${it.cat}${it.done ? ' ok' : ''}${it.info ? ' i' : ''}"></i>`).join('')}</span>`;
}
function badgeHTML() {
  const hide = S.sync === 'ok' || S.sync === 'idle';
  return `<span class="badge ${S.sync}"${hide ? ' hidden' : ''}></span>`;
}

/* ---------------- Сегодня ---------------- */
function viewToday() {
  const d = S.sel, t = S.today;
  const per = periodOn(d);
  const rel = relLabel(d);
  const eyebrow = [`<span>${WD[dow(d)]}</span>`];
  if (rel) eyebrow.push(`<span class="rel">${rel}</span>`);
  if (per) eyebrow.push(`<span class="per">${esc(per.title.toLowerCase())}</span>`);
  const m = monday(d);
  const strip = Array.from({ length: 7 }, (_, i) => {
    const k = addDays(m, i);
    const cls = ['sd', k === d && 'is-sel', k === t && 'is-today', k < t && 'is-past', periodOn(k) && 'is-hol'].filter(Boolean).join(' ');
    const items = dayItems(k);
    return `<button class="${cls}" type="button" data-action="pick-day" data-day="${k}" aria-pressed="${k === d}" aria-label="${esc(WD[i] + ', ' + fmtDay(k) + (items.length ? ', дел: ' + items.length : ''))}">` +
      `<span class="sd-wd">${WS[i]}</span><span class="sd-n">${dayNum(k)}</span>${dotsHTML(items, 4)}</button>`;
  }).join('');

  let html = `<section class="view view-today" aria-label="День"><header class="dh"><div class="dh-row"><div>` +
    `<p class="dh-eyebrow">${eyebrow.join('')}</p><h1 class="dh-date">${fmtDay(d)}</h1></div>` +
    `<div class="dh-actions">${d !== t ? `<button class="pill accent" type="button" data-action="go-today">Сегодня</button>` : ''}` +
    `<button class="icon-btn only-m" type="button" data-action="settings" aria-label="Настройки">${IC.gear}${badgeHTML()}</button></div></div>` +
    `<div class="strip"><button class="strip-nav" type="button" data-action="week" data-step="-1" aria-label="Предыдущая неделя">${IC.chevL}</button>` +
    `<div class="strip-days">${strip}</div>` +
    `<button class="strip-nav" type="button" data-action="week" data-step="1" aria-label="Следующая неделя">${IC.chevR}</button></div></header>`;

  html += installBannerHTML();
  html += `<div class="banner offline" id="offline-banner"${S.sync === 'pending' || (S.sync === 'offline' && S.outbox.length) ? '' : ' hidden'}>${IC.cloudOff}<div class="banner-body"><p class="banner-title">Нет сети</p><p class="banner-text">Изменения сохранены на этом устройстве и отправятся сами, когда появится интернет.</p></div></div>`;
  for (const n of rulesOn(d, 'note')) {
    if (S.prefs.dismissed.includes(n.id)) continue;
    html += `<div class="banner note"><div class="banner-body"><p class="from">Записка от Claude</p><p class="banner-title">${esc(n.title)}</p>${n.note ? `<p class="banner-text">${esc(n.note)}</p>` : ''}</div>` +
      `<button class="x" type="button" data-action="dismiss" data-id="${esc(n.id)}" aria-label="Скрыть">${IC.close}</button></div>`;
  }

  if (!S.loaded) return html + `<div class="summary"></div><div class="list">${'<div class="skel"></div>'.repeat(4)}</div></section>`;

  const items = dayItems(d);
  const act = items.filter(x => !x.info);
  const k = act.filter(x => x.done).length;
  const anim = S.dir ? ` slide-${S.dir}` : '';
  S.dir = null;
  if (act.length) {
    const C = 2 * Math.PI * 20;
    const full = k === act.length;
    let sub;
    if (full) sub = d === t ? 'Можно выдохнуть' : 'Все дела дня отмечены';
    else {
      sub = `Осталось ${act.length - k} ${plural(act.length - k, 'дело', 'дела', 'дел')}`;
      if (d === t) {
        const now = new Date(), nm = now.getHours() * 60 + now.getMinutes();
        const next = act.find(x => !x.done && x.time && mins(x.time) >= nm - 15);
        if (next) sub += ` · дальше в ${next.time}`;
      }
    }
    html += `<div class="summary"><div class="ring${full ? ' full' : ''}" role="img" aria-label="Сделано ${k} из ${act.length}"><svg viewBox="0 0 48 48"><circle class="bg" cx="24" cy="24" r="20"/><circle class="fg" cx="24" cy="24" r="20" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${(C * (1 - k / act.length)).toFixed(2)}"/></svg><b>${k}/${act.length}</b></div>` +
      `<div><p class="summary-t">${full ? 'Всё сделано' : `Сделано ${k} из ${act.length}`}</p><p class="summary-s">${sub}</p></div></div>`;
  } else {
    html += '<div class="summary"></div>';
  }
  if (items.length) html += listHTML(items, { cls: anim.trim() });
  else html += `<div class="empty${anim}">${IC.sun}<p class="empty-t">Свободный день</p><p class="empty-s">Дел нет. Отдохни или добавь своё.</p><button class="btn small" type="button" data-action="new">${IC.plus}Добавить дело</button></div>`;

  if (d === t) {
    const late = lateItems();
    if (late.length) {
      const open = S.prefs.lateOpen;
      html += `<section class="block"><button class="block-head late" type="button" data-action="fold" data-pref="lateOpen" aria-expanded="${open}">${IC.chevD}<span>Хвосты</span><span class="n">${late.length}</span></button>` +
        (open ? listHTML(late, { date: true, late: true }) : '') + '</section>';
    }
  }
  const wk = weekItems(m);
  if (wk.length) {
    const open = S.prefs.weekOpen;
    const wd = wk.filter(x => x.done).length;
    html += `<section class="block"><button class="block-head" type="button" data-action="fold" data-pref="weekOpen" aria-expanded="${open}">${IC.chevD}<span>На этой неделе</span><span class="n">${wd} из ${wk.length}</span></button>` +
      (open ? listHTML(wk) : '') + '</section>';
  }
  const daily = rulesOn(d, 'daily');
  if (daily.length) {
    html += `<section class="block"><h2 class="block-head">Каждый день</h2><ul class="plain">${daily.map(r => `<li class="${r.cat ? 'cat-' + r.cat : ''}">${esc(r.title)}</li>`).join('')}</ul></section>`;
  }
  return html + '</section>';
}

/* ---------------- Календарь ---------------- */
function viewCal() {
  const [y, mo] = S.calMonth.split('-').map(Number);
  const first = `${y}-${pad(mo)}-01`;
  const last = `${y}-${pad(mo)}-${pad(new Date(y, mo, 0).getDate())}`;
  const start = monday(first), end = addDays(monday(last), 6);
  const t = S.today, sel = S.calSel;
  const used = new Set();
  let hasHol = false;
  let cells = '';
  for (let k = start; k <= end; k = addDays(k, 1)) {
    const items = dayItems(k);
    const per = periodOn(k);
    if (per && k >= first && k <= last) hasHol = true;
    if (k >= first && k <= last) items.forEach(x => used.add(x.cat));
    const cls = ['mc', (k < first || k > last) && 'out', k === t && 'today', k === sel && 'sel', k < t && 'past',
      per && 'hol', per && (dow(k) === 0 || !periodOn(addDays(k, -1))) && 'hol-start', per && (dow(k) === 6 || !periodOn(addDays(k, 1))) && 'hol-end'].filter(Boolean).join(' ');
    const shown = items.slice(0, 3);
    const more = items.length - shown.length;
    cells += `<button class="${cls}" type="button" data-action="cal-pick" data-day="${k}" aria-pressed="${k === sel}" aria-label="${esc(fmtDay(k) + (items.length ? ', дел: ' + items.length : '') + (per ? ', ' + per.title.toLowerCase() : ''))}">` +
      `<span class="mc-n">${dayNum(k)}</span>${dotsHTML(items, 6)}` +
      `<span class="mc-items">${shown.map(x => `<span class="mc-it cat-${x.cat}${x.done ? ' ok' : ''}${x.info ? ' i' : ''}">${x.time ? `<b>${x.time}</b> ` : ''}${esc(x.title)}</span>`).join('')}${more > 0 ? `<span class="mc-more">ещё ${more}</span>` : ''}</span></button>`;
  }
  const items = dayItems(sel);
  const rel = relLabel(sel);
  const per = periodOn(sel);
  const sub = [WD[dow(sel)], rel, per && per.title.toLowerCase()].filter(Boolean).join(' · ');
  const showToday = S.calMonth !== t.slice(0, 7) || sel !== t;
  const legend = CATS.filter(([c]) => used.has(c)).map(([c, l]) => `<span><i class="cat-${c}"></i>${esc(l)}</span>`).join('') +
    (hasHol ? `<span><i class="hol-sw"></i>${esc(periodOn(first)?.title || 'Каникулы')}</span>` : '');
  return `<section class="view view-cal" aria-label="Календарь"><header class="ph"><h1 class="ph-title">${MN[mo - 1]} <small>${y}</small></h1>` +
    `<div class="ph-actions">${showToday ? '<button class="pill accent" type="button" data-action="cal-today">Сегодня</button>' : ''}` +
    `<button class="icon-btn" type="button" data-action="month" data-step="-1" aria-label="Предыдущий месяц">${IC.chevL}</button>` +
    `<button class="icon-btn" type="button" data-action="month" data-step="1" aria-label="Следующий месяц">${IC.chevR}</button>` +
    `<button class="icon-btn only-m" type="button" data-action="settings" aria-label="Настройки">${IC.gear}${badgeHTML()}</button></div></header>` +
    `<div class="cal-layout"><div><div class="month"><div class="m-head" aria-hidden="true">${WS.map(w => `<span>${w}</span>`).join('')}</div><div class="m-grid">${cells}</div></div>` +
    (legend ? `<div class="legend">${legend}</div>` : '') + `</div>` +
    `<aside class="cal-day" id="cal-day" aria-label="Выбранный день"><div class="cd-head"><h2 class="cd-title"><small>${esc(sub)}</small>${fmtDay(sel)}</h2>` +
    `<button class="link" type="button" data-action="open-day">Открыть${IC.chevR}</button></div>` +
    (items.length ? listHTML(items) : `<div class="empty"><p class="empty-t">Дел нет</p><p class="empty-s">Свободный день</p><button class="btn small" type="button" data-action="new">${IC.plus}Добавить</button></div>`) +
    `</aside></div></section>`;
}

/* ---------------- Все дела ---------------- */
function viewAll() {
  const t = S.today, m0 = monday(t);
  const { filter, showDone, showInfo } = S.prefs;
  const pass = it => (filter === 'all' || it.cat === filter) && (showDone || !it.done) && (showInfo || !it.info);
  const late = lateItems().filter(pass);
  const left = [...S.items.values()].filter(it => !it.info && !it.done && (filter === 'all' || it.cat === filter) && !((it.day && it.day < t) || (!it.day && it.week && it.week < m0))).length;
  const groups = [];
  if (late.length) groups.push(`<section class="grp late"><h2 class="grp-h"><span>Хвосты</span><small></small><span class="n">${late.length}</span></h2>${listHTML(late, { date: true, late: true })}</section>`);

  const { day, week, none } = ix();
  const days = [...day.keys()].filter(k => k >= t).sort();
  const weeks = [...new Set([...days.map(monday), ...[...week.keys()].filter(w => w >= m0)])].sort();
  const dayGroup = k => {
    const items = dayItems(k).filter(pass);
    if (!items.length) return '';
    const rel = relLabel(k);
    const title = rel ? cap(rel) : cap(WD[dow(k)]);
    const small = rel ? `${WS[dow(k)]}, ${fmtDay(k)}` : fmtDay(k);
    return `<section class="grp"><h2 class="grp-h"><span>${esc(title)}</span><small>${esc(small)}</small><span class="n">${items.length}</span></h2>${listHTML(items)}</section>`;
  };
  const weekGroup = w => {
    const items = weekItems(w).filter(pass);
    if (!items.length) return '';
    return `<section class="grp"><h2 class="grp-h"><span>${w === m0 ? 'На этой неделе' : 'На неделе'}</span><small>${esc(weekRange(w))} · без дня</small><span class="n">${items.length}</span></h2>${listHTML(items)}</section>`;
  };
  for (const w of weeks) {
    const wdays = days.filter(k => monday(k) === w);
    if (w === m0) {
      groups.push(wdays.includes(t) ? dayGroup(t) : '', weekGroup(w), ...wdays.filter(k => k !== t).map(dayGroup));
    } else {
      groups.push(weekGroup(w), ...wdays.map(dayGroup));
    }
  }
  const undated = none.filter(pass);
  if (undated.length) groups.push(`<section class="grp"><h2 class="grp-h"><span>Без даты</span><small></small><span class="n">${undated.length}</span></h2>${listHTML(undated)}</section>`);
  if (showDone || showInfo) {
    const past = [...S.items.values()].filter(it => pass(it) && ((it.day && it.day < t) || (!it.day && it.week && it.week < m0)) && !(late.includes(it)));
    if (past.length) {
      past.sort((a, b) => ((a.day || a.week) > (b.day || b.week) ? -1 : (a.day || a.week) < (b.day || b.week) ? 1 : byOrd(a, b)));
      groups.push(`<section class="grp"><h2 class="grp-h"><span>Прошедшие</span><small>сначала свежие</small><span class="n">${past.length}</span></h2>${listHTML(past, { date: true })}</section>`);
    }
  }
  const body = groups.filter(Boolean).join('');
  const chips = [['all', 'Все']].concat(CATS).map(([c, l]) =>
    `<button class="chip${c === 'all' ? '' : ' cat-' + c}" type="button" data-action="filter" data-cat="${c}" aria-pressed="${filter === c}">${c === 'all' ? '' : '<i></i>'}${esc(l)}</button>`).join('');
  const meta = `Осталось ${left}` + (late.length ? ` · <span class="late">хвостов ${late.length}</span>` : '');
  return `<section class="view view-all" aria-label="Все дела"><header class="ph"><div><h1 class="ph-title">Все дела</h1><p class="ph-meta">${S.loaded ? meta : '&nbsp;'}</p></div>` +
    `<div class="ph-actions"><button class="icon-btn only-m" type="button" data-action="settings" aria-label="Настройки">${IC.gear}${badgeHTML()}</button></div></header>` +
    `<div class="filters"><div class="chips" role="toolbar" aria-label="Темы">${chips}</div>` +
    `<div class="toggles"><button class="tgl" type="button" data-action="pref" data-pref="showDone" aria-pressed="${showDone}">${IC.tick}Сделанные</button>` +
    `<button class="tgl" type="button" data-action="pref" data-pref="showInfo" aria-pressed="${showInfo}">${IC.tick}Для сведения</button></div></div>` +
    (S.loaded ? (body || `<p class="all-done">${filter === 'all' ? 'Пусто. Все дела сделаны.' : 'По этой теме дел нет.'}</p>`) : `<div class="list">${'<div class="skel"></div>'.repeat(5)}</div>`) +
    `</section>`;
}

/* ---------------- Баннер установки ---------------- */
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let installEvt = null;
function installBannerHTML() {
  if (DEMO || isStandalone() || S.prefs.installHidden) return '';
  if (installEvt) {
    return `<div class="banner">${IC.phone}<div class="banner-body"><p class="banner-title">Поставь «Дела» как приложение</p><p class="banner-text">Будет открываться отдельным окном и работать без сети.</p><button class="btn small primary" type="button" data-action="install">Установить</button></div><button class="x" type="button" data-action="hide-install" aria-label="Скрыть">${IC.close}</button></div>`;
  }
  if (isIOS()) {
    return `<div class="banner">${IC.phone}<div class="banner-body"><p class="banner-title">Поставь на экран «Домой»</p><p class="banner-text">В Safari нажми ${IC.share} «Поделиться», потом «На экран „Домой“». Ключ после этого нужно будет ввести ещё раз, это нормально.</p></div><button class="x" type="button" data-action="hide-install" aria-label="Скрыть">${IC.close}</button></div>`;
  }
  return '';
}

/* ---------------- Главная отрисовка ---------------- */
function render() {
  if (!S.key) { renderLogin(); return; }
  $('#login').hidden = true;
  $('#app').hidden = false;
  const main = $('#main');
  main.innerHTML = S.view === 'cal' ? viewCal() : S.view === 'all' ? viewAll() : viewToday();
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-current', b.dataset.view === S.view ? 'page' : 'false'));
  setSync(S.sync);
  if (S.pop) {
    const el = main.querySelector(`.row[data-id="${CSS.escape(S.pop)}"]`);
    if (el) el.classList.add('pop');
    S.pop = null;
  }
  if (S.focusId) {
    const el = main.querySelector(`.row[data-id="${CSS.escape(S.focusId)}"] .check`);
    if (el) el.focus({ preventScroll: true });
    S.focusId = null;
  }
}

function setView(v, opts = {}) {
  if (!['today', 'cal', 'all'].includes(v)) v = 'today';
  const changed = v !== S.view;
  S.view = v;
  history.replaceState(null, '', location.pathname + location.search + '#' + v);
  render();
  if (changed && !opts.keepScroll) window.scrollTo({ top: 0 });
}

function goDay(d) {
  S.dir = d > S.sel ? 'next' : d < S.sel ? 'prev' : null;
  S.sel = d;
  render();
}

/* ---------------- Вход ---------------- */
function renderLogin(msg = '') {
  $('#app').hidden = true;
  const L = $('#login');
  L.hidden = false;
  const canPaste = !!(navigator.clipboard && navigator.clipboard.readText);
  L.innerHTML = `<form class="login-card" id="login-form" novalidate>` +
    `<img src="icons/icon-192.png" alt="" width="88" height="88"><h1>Дела</h1><p>Дела по дням: сегодня, календарь и список</p>` +
    `<div class="key-row"><input id="key" name="key" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" maxlength="40" placeholder="Ключ доступа" aria-label="Ключ доступа">` +
    (canPaste ? '<button class="btn" type="button" data-action="paste-key">Вставить</button>' : '') + `</div>` +
    `<button class="btn primary wide" type="submit">Войти</button>` +
    `<p class="login-err" role="alert">${esc(msg)}</p>` +
    `<p class="login-hint">Ключ даёт Claude. Ввести его нужно один раз на каждом устройстве.<br><a href="?demo">Посмотреть демо</a></p></form>`;
  $('#login-form').addEventListener('submit', e => { e.preventDefault(); login($('#key').value); });
}

async function login(raw) {
  const err = $('#login .login-err');
  const btn = $('#login .btn.primary');
  const k = normKey(raw);
  if (k.length < 16) { err.textContent = 'Ключ короче, чем нужно. Проверь и вставь ещё раз.'; return; }
  btn.disabled = true;
  btn.textContent = 'Проверяю…';
  err.textContent = '';
  try {
    const data = await api.get(k);
    S.key = k;
    store.set('key', k);
    S.sig = JSON.stringify([data.items, data.rules]);
    applyServer(data, true);
    S.lastSync = Date.now();
    store.set('lastSync', S.lastSync);
    setSync('ok');
    S.view = 'today';
    S.sel = S.today;
    render();
    toast('Готово, дела на месте');
  } catch (e) {
    err.textContent = e instanceof KeyError ? 'Ключ не подошёл. Проверь его и попробуй ещё раз.'
      : e instanceof NetError ? 'Нет связи с сервером. Проверь интернет.' : 'Что-то пошло не так: ' + e.message;
    btn.disabled = false;
    btn.textContent = 'Войти';
  }
}

/* ---------------- Лист: открыть и закрыть ---------------- */
let ED = null;
function openSheet(html, onOpen) {
  closeSheet(true);
  const root = $('#sheet-root');
  root.innerHTML = `<div class="sheet-wrap"><div class="sheet-scrim" data-action="close-sheet"></div>${html}</div>`;
  const wrap = root.firstElementChild;
  S.prevFocus = document.activeElement;
  document.body.classList.add('locked');
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('open')));
  dragToClose(wrap.querySelector('.sheet'));
  if (onOpen) onOpen(wrap);
}
function closeSheet(instant) {
  const wrap = $('#sheet-root .sheet-wrap');
  if (!wrap) return;
  ED = null;
  document.body.classList.remove('locked');
  if (instant === true) wrap.remove();
  else { wrap.classList.remove('open'); setTimeout(() => wrap.remove(), 340); }
  if (S.prevFocus && S.prevFocus.isConnected) S.prevFocus.focus({ preventScroll: true });
  if (S.reloadPending) setTimeout(() => location.reload(), 360);
}
function dragToClose(sheet) {
  if (!sheet) return;
  let y0 = null, dy = 0, t0 = 0;
  sheet.addEventListener('touchstart', e => {
    const h = e.target.closest('.sheet-grab, .sheet-head');
    if (!h || e.target.closest('button') || sheet.scrollTop > 0) return;
    y0 = e.touches[0].clientY; dy = 0; t0 = Date.now();
    sheet.classList.add('dragging');
  }, { passive: true });
  sheet.addEventListener('touchmove', e => {
    if (y0 == null) return;
    dy = Math.max(0, e.touches[0].clientY - y0);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  const end = () => {
    if (y0 == null) return;
    y0 = null;
    sheet.classList.remove('dragging');
    sheet.style.transform = '';
    if (dy > 110 || (dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6)) closeSheet();
  };
  sheet.addEventListener('touchend', end);
  sheet.addEventListener('touchcancel', end);
}

/* ---------------- Редактор дела ---------------- */
function openEditor(id, preset = {}) {
  const base = id ? S.items.get(id) : null;
  if (id && !base) return;
  const defDay = preset.day || (S.view === 'cal' ? S.calSel : S.view === 'today' ? S.sel : S.today);
  const it = base ? { ...base } : { id: newId(), day: defDay, week: null, time: null, ord: 0, cat: S.prefs.lastCat || 'life', title: '', note: null, info: false, done: false };
  ED = { isNew: !base, prev: base ? { ...base } : null, it, cat: it.cat, when: it.day ? 'day' : it.week ? 'week' : 'none', week: it.week || monday(it.day || defDay) };
  const when = [['day', 'День'], ['week', 'Неделя'], ['none', 'Без даты']];
  const html = `<form class="sheet" id="ed" role="dialog" aria-modal="true" aria-labelledby="ed-h" novalidate>` +
    `<div class="sheet-grab" aria-hidden="true"></div><header class="sheet-head"><button class="link" type="button" data-action="close-sheet">Отмена</button>` +
    `<h2 id="ed-h">${ED.isNew ? 'Новое дело' : 'Дело'}</h2><button class="link go" type="submit">${ED.isNew ? 'Добавить' : 'Готово'}</button></header>` +
    `<div class="sheet-body"><textarea class="f-title" name="title" rows="1" maxlength="300" placeholder="Что сделать?" aria-label="Что сделать" enterkeyhint="done">${esc(it.title)}</textarea>` +
    `<div class="f-group"><span class="f-label">Тема</span><div class="cat-pick">${CATS.map(([c, l]) => `<button class="chip cat-${c}" type="button" data-action="ed-cat" data-cat="${c}" aria-pressed="${c === ED.cat}"><i></i>${esc(l)}</button>`).join('')}</div></div>` +
    `<div class="f-group"><span class="f-label">Когда</span><div class="seg" role="group" aria-label="Когда">${when.map(([w, l]) => `<button type="button" data-action="ed-when" data-when="${w}" aria-pressed="${w === ED.when}">${l}</button>`).join('')}</div>` +
    `<div class="when" data-when="day"${ED.when === 'day' ? '' : ' hidden'}><div class="quick">` +
    `<button class="chip" type="button" data-action="ed-quick" data-days="0">Сегодня</button><button class="chip" type="button" data-action="ed-quick" data-days="1">Завтра</button><button class="chip" type="button" data-action="ed-quick" data-days="7">Через неделю</button></div>` +
    `<div class="f-row"><label class="f-field"><span id="ed-dl">Дата</span><input type="date" name="day" value="${esc(it.day || defDay)}"></label>` +
    `<label class="f-field"><span>Время</span><input type="time" name="time" value="${esc(it.time || '')}"><button class="clear" type="button" data-action="ed-clear-time" aria-label="Без времени">×</button></label></div></div>` +
    `<div class="when" data-when="week"${ED.when === 'week' ? '' : ' hidden'}><div class="week-pick"><button class="icon-btn" type="button" data-action="ed-week" data-step="-1" aria-label="Неделей раньше">${IC.chevL}</button><b id="ed-wk">${esc(weekRange(ED.week))}</b><button class="icon-btn" type="button" data-action="ed-week" data-step="1" aria-label="Неделей позже">${IC.chevR}</button></div></div>` +
    `<p class="when banner-text" data-when="none"${ED.when === 'none' ? '' : ' hidden'}>Дело будет в списке «Без даты» во «Всех делах».</p></div>` +
    `<div class="f-group"><label class="f-label" for="ed-note">Заметка</label><textarea class="f-note" id="ed-note" name="note" rows="3" maxlength="4000" placeholder="Детали, адрес, ссылка">${esc(it.note || '')}</textarea>${linksHTML(it.note)}</div>` +
    `<label class="f-switch"><input type="checkbox" name="info"${it.info ? ' checked' : ''}><span class="sw"></span><span>Для сведения<small>Без галочки: событие, о котором надо помнить</small></span></label>` +
    (ED.isNew ? '' : `<div class="sheet-actions">${!it.info && it.day !== S.today ? '<button class="btn" type="button" data-action="ed-move" data-days="0">На сегодня</button>' : ''}` +
      `${!it.info ? '<button class="btn" type="button" data-action="ed-move" data-days="1">На завтра</button>' : ''}<button class="btn danger" type="button" data-action="ed-delete">Удалить</button></div>`) +
    `</div></form>`;
  openSheet(html, wrap => {
    const f = $('#ed', wrap);
    const title = f.elements.title;
    const grow = () => { title.style.height = 'auto'; title.style.height = title.scrollHeight + 'px'; };
    title.addEventListener('input', grow);
    title.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit(); } });
    f.elements.day.addEventListener('change', markQuick);
    f.addEventListener('submit', e => { e.preventDefault(); saveEditor(f); });
    requestAnimationFrame(grow);
    markQuick();
    if (ED.isNew) setTimeout(() => title.focus(), matchMedia('(min-width: 960px)').matches ? 60 : 260);
  });
}
function linksHTML(note) {
  const urls = String(note || '').match(/https?:\/\/[^\s<>"']+/g);
  if (!urls) return '';
  return `<div class="f-links">${urls.slice(0, 5).map(u => { const clean = u.replace(/[).,;!?]+$/, ''); return `<a href="${esc(clean)}" target="_blank" rel="noopener noreferrer">${esc(clean.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48))}</a>`; }).join('')}</div>`;
}
function markQuick() {
  const f = $('#ed');
  if (!f) return;
  const v = f.elements.day.value;
  f.querySelectorAll('[data-action="ed-quick"]').forEach(b => b.setAttribute('aria-pressed', String(addDays(S.today, +b.dataset.days) === v)));
  const dl = $('#ed-dl');
  if (dl) dl.textContent = /^\d{4}-\d{2}-\d{2}$/.test(v) ? `Дата · ${WS[dow(v)]}${relLabel(v) ? ', ' + relLabel(v) : ''}` : 'Дата';
}
function nextOrd(it, list) {
  const others = list.filter(x => x.id !== it.id);
  const max = others.reduce((m, x) => Math.max(m, x.ord), it.day ? 1439 : -1);
  return max + 1;
}
function saveEditor(f) {
  const title = f.elements.title.value.replace(/\s+/g, ' ').trim();
  if (!title) {
    f.elements.title.classList.remove('shake');
    void f.elements.title.offsetWidth;
    f.elements.title.classList.add('shake');
    f.elements.title.focus();
    return;
  }
  const it = { ...ED.it };
  const prev = ED.prev;
  it.title = title;
  it.note = f.elements.note.value.trim() || null;
  it.cat = ED.cat;
  it.info = f.elements.info.checked;
  if (it.info) it.done = false;
  if (ED.when === 'day') {
    it.day = f.elements.day.value || S.today;
    it.week = null;
    it.time = f.elements.time.value ? f.elements.time.value.slice(0, 5) : null;
  } else if (ED.when === 'week') {
    it.day = null; it.week = ED.week; it.time = null;
  } else {
    it.day = null; it.week = null; it.time = null;
  }
  const sameSlot = prev && prev.day === it.day && prev.week === it.week;
  if (it.time) it.ord = mins(it.time);
  else if (sameSlot) it.ord = prev.ord;
  else it.ord = nextOrd(it, it.day ? dayItems(it.day) : it.week ? weekItems(it.week) : ix().none);
  S.prefs.lastCat = it.cat;
  savePrefs();
  const isNew = ED.isNew;
  queue({ op: 'save', id: it.id, item: it });
  closeSheet();
  render();
  if (isNew) {
    const where = it.day ? (it.day === (S.view === 'cal' ? S.calSel : S.sel) && S.view !== 'all' ? '' : ' на ' + (relLabel(it.day) || fmtShort(it.day)))
      : it.week ? ' на неделю ' + weekRange(it.week) : ' без даты';
    toast('Добавлено' + where, it.day && S.view === 'today' && it.day !== S.sel ? { label: 'Показать', run: () => goDay(it.day) } : null);
  }
}
function moveItem(id, days) {
  const base = S.items.get(id);
  if (!base) return;
  const prev = { ...base };
  const it = { ...base, day: addDays(S.today, days), week: null };
  if (!it.time) it.ord = nextOrd(it, dayItems(it.day));
  queue({ op: 'save', id, item: it });
  closeSheet();
  render();
  toast(`Перенесено на ${days === 0 ? 'сегодня' : days === 1 ? 'завтра' : fmtShort(it.day)}`, { label: 'Отменить', run: () => { queue({ op: 'save', id, item: prev }); render(); } });
}
function deleteItem(id) {
  const it = S.items.get(id);
  if (!it) return;
  const copy = { ...it };
  queue({ op: 'del', id });
  closeSheet();
  render();
  toast('Дело удалено', { label: 'Вернуть', run: () => { queue({ op: 'save', id, item: copy }); render(); } });
}
function toggleDone(id) {
  const it = S.items.get(id);
  if (!it || it.info) return;
  const v = !it.done;
  queue({ op: 'done', id, done: v });
  if (v) { S.pop = id; if (navigator.vibrate) navigator.vibrate(8); }
  S.focusId = id;
  render();
  if (v && it.day) {
    const act = dayItems(it.day).filter(x => !x.info);
    if (act.length > 1 && act.every(x => x.done)) toast(it.day === S.today ? 'Все дела на сегодня сделаны. Красавчик!' : 'Все дела этого дня сделаны');
  }
}

/* ---------------- Настройки ---------------- */
function openSettings() {
  const themes = [['auto', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']];
  let install;
  if (isStandalone()) install = '<p>Уже стоит как приложение. Можно пользоваться.</p>';
  else if (installEvt) install = '<p>Поставь «Дела» отдельным приложением: своё окно, работает без сети.</p><button class="btn small primary" type="button" data-action="install">Установить</button>';
  else if (isIOS()) install = '<ol class="steps"><li>Открой эту страницу в <b>Safari</b>.</li><li>Нажми <b>«Поделиться»</b> внизу экрана.</li><li>Выбери <b>«На экран „Домой“»</b> и нажми <b>«Добавить»</b>.</li><li>Открой «Дела» с экрана «Домой» и введи ключ ещё раз.</li></ol>';
  else install = '<ol class="steps"><li>Открой эту страницу в <b>Chrome</b> или <b>Edge</b>.</li><li>Нажми значок установки справа в адресной строке или в меню выбери <b>«Установить „Дела“»</b>.</li></ol>';
  const pending = S.outbox.length ? ` Ждут отправки: ${S.outbox.length}.` : '';
  const syncTxt = S.lastSync ? `Последняя синхронизация: ${relLabel(keyOf(new Date(S.lastSync))) || fmtShort(keyOf(new Date(S.lastSync)))} в ${timeStr(S.lastSync)}.${pending}` : `Ещё не было.${pending}`;
  const html = `<form class="sheet" id="st" role="dialog" aria-modal="true" aria-labelledby="st-h" novalidate>` +
    `<div class="sheet-grab" aria-hidden="true"></div><header class="sheet-head"><span></span><h2 id="st-h">Настройки</h2><button class="link go" type="button" data-action="close-sheet">Готово</button></header>` +
    `<div class="sheet-body">` +
    `<div class="set-sec"><span class="f-label">Тема</span><div class="seg" role="group" aria-label="Тема">${themes.map(([v, l]) => `<button type="button" data-action="theme" data-theme="${v}" aria-pressed="${S.prefs.theme === v}">${l}</button>`).join('')}</div></div>` +
    `<div class="set-sec"><span class="f-label">Синхронизация</span><p>${esc(syncTxt)}</p><div class="btns"><button class="btn small" type="button" data-action="sync-now">Обновить сейчас</button></div></div>` +
    `<div class="set-sec"><span class="f-label">Поставить на устройство</span>${install}</div>` +
    (DEMO
      ? `<div class="set-sec"><span class="f-label">Демо</span><p>Это демо: дела выдуманные и хранятся только в этом браузере.</p><div class="btns"><button class="btn small" type="button" data-action="demo-reset">Начать заново</button></div></div>`
      : `<div class="set-sec"><span class="f-label">Это устройство</span><p>Вход по ключу, который кончается на ${esc(S.key.slice(-4))}. Выйди, если это чужое устройство.</p><div class="btns"><button class="btn small danger" type="button" data-action="logout">Выйти</button></div></div>`) +
    `<p class="sheet-foot">Дела ${esc(VERSION)}${DEMO ? ' · демо' : ''}</p></div></form>`;
  openSheet(html);
}

function applyTheme() {
  const t = S.prefs.theme;
  const root = document.documentElement;
  if (t === 'light' || t === 'dark') root.dataset.theme = t;
  else delete root.dataset.theme;
  const sysDark = matchMedia('(prefers-color-scheme: dark)').matches;
  document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
    const dark = t === 'auto' ? m.media.includes('dark') : t === 'dark';
    m.content = dark ? '#0e0f12' : '#f3f1ec';
  });
  return sysDark;
}

/* ---------------- Тост ---------------- */
let toastT = null;
function toast(text, action) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ''}`;
  if (action) el.querySelector('button').addEventListener('click', () => { hideToast(); action.run(); });
  el.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(hideToast, action ? 5200 : 2600);
}
function hideToast() { $('#toast').classList.remove('show'); }

/* ---------------- События ---------------- */
function onClick(e) {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const a = el.dataset.action;
  const id = el.dataset.id;
  switch (a) {
    case 'view': setView(el.dataset.view); break;
    case 'pick-day': goDay(el.dataset.day); break;
    case 'week': goDay(addDays(S.sel, 7 * +el.dataset.step)); break;
    case 'go-today': goDay(S.today); break;
    case 'toggle': toggleDone(id); break;
    case 'edit': openEditor(id); break;
    case 'new': openEditor(null); break;
    case 'settings': openSettings(); break;
    case 'close-sheet': closeSheet(); break;
    case 'fold': S.prefs[el.dataset.pref] = !S.prefs[el.dataset.pref]; savePrefs(); render(); break;
    case 'pref': S.prefs[el.dataset.pref] = !S.prefs[el.dataset.pref]; savePrefs(); render(); break;
    case 'filter': S.prefs.filter = el.dataset.cat; savePrefs(); render(); break;
    case 'dismiss': S.prefs.dismissed = [...new Set([...S.prefs.dismissed, id])].slice(-50); savePrefs(); render(); break;
    case 'hide-install': S.prefs.installHidden = true; savePrefs(); render(); break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; closeSheet(); render(); }); } break;
    case 'cal-pick': {
      const d = el.dataset.day;
      S.calSel = d;
      if (d.slice(0, 7) !== S.calMonth) S.calMonth = d.slice(0, 7);
      render();
      if (!matchMedia('(min-width: 960px)').matches) {
        const panel = $('#cal-day');
        const r = panel && panel.getBoundingClientRect();
        if (r && r.top > innerHeight - 160) panel.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      }
      break;
    }
    case 'open-day': S.sel = S.calSel; setView('today'); break;
    case 'month': shiftMonth(+el.dataset.step); break;
    case 'cal-today': S.calMonth = S.today.slice(0, 7); S.calSel = S.today; render(); break;
    case 'ed-cat': if (ED) { ED.cat = el.dataset.cat; el.parentElement.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === el))); } break;
    case 'ed-when': if (ED) {
      ED.when = el.dataset.when;
      const f = $('#ed');
      f.querySelectorAll('[data-action="ed-when"]').forEach(b => b.setAttribute('aria-pressed', String(b === el)));
      f.querySelectorAll('.when').forEach(w => { w.hidden = w.dataset.when !== ED.when; });
    } break;
    case 'ed-quick': { const f = $('#ed'); if (f) { f.elements.day.value = addDays(S.today, +el.dataset.days); markQuick(); } break; }
    case 'ed-clear-time': { const f = $('#ed'); if (f) f.elements.time.value = ''; break; }
    case 'ed-week': if (ED) { ED.week = addDays(ED.week, 7 * +el.dataset.step); $('#ed-wk').textContent = weekRange(ED.week); } break;
    case 'ed-move': if (ED) moveItem(ED.it.id, +el.dataset.days); break;
    case 'ed-delete': if (ED) deleteItem(ED.it.id); break;
    case 'theme': S.prefs.theme = el.dataset.theme; savePrefs(); applyTheme(); el.parentElement.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === el))); break;
    case 'sync-now': el.disabled = true; el.textContent = 'Обновляю…'; sync().finally(() => { if (el.isConnected) { closeSheet(); toast(S.sync === 'ok' ? 'Всё свежее' : 'Не получилось: нет сети'); } }); break;
    case 'logout': {
      if (!el.dataset.armed) {
        el.dataset.armed = '1';
        el.textContent = S.outbox.length ? `Не отправлено ${S.outbox.length}. Всё равно выйти?` : 'Нажми ещё раз, чтобы выйти';
        break;
      }
      S.key = null;
      ['key', 'cache', 'outbox', 'lastSync'].forEach(k => store.del(k));
      S.outbox = []; S.items = new Map(); S.loaded = false; S.sig = '';
      closeSheet(true);
      renderLogin();
      break;
    }
    case 'demo-reset': if (api.reset) { api.reset(); S.sig = ''; closeSheet(); sync(); } break;
    case 'paste-key':
      navigator.clipboard.readText().then(v => { const inp = $('#key'); inp.value = v.trim(); if (normKey(v).length >= 16) login(v); else inp.focus(); }).catch(() => $('#key').focus());
      break;
  }
}

function shiftMonth(step) {
  const [y, m] = S.calMonth.split('-').map(Number);
  const d = new Date(y, m - 1 + step, 1);
  S.calMonth = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  S.calSel = S.today.slice(0, 7) === S.calMonth ? S.today : `${S.calMonth}-01`;
  render();
}

function onKey(e) {
  if (e.key === 'Escape' && $('#sheet-root .sheet-wrap')) { e.preventDefault(); closeSheet(); return; }
  if ($('#sheet-root .sheet-wrap')) { trapFocus(e); return; }
  if (!S.key || e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = (e.target.tagName || '').toLowerCase();
  if (tag === 'input' || tag === 'textarea') return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const step = e.key === 'ArrowLeft' ? -1 : 1;
    if (S.view === 'today') goDay(addDays(S.sel, step));
    else if (S.view === 'cal') shiftMonth(step);
    else return;
    e.preventDefault();
  } else if (e.code === 'KeyN') { e.preventDefault(); openEditor(null); }
  else if (e.code === 'KeyT') { if (S.view === 'cal') { S.calMonth = S.today.slice(0, 7); S.calSel = S.today; render(); } else goDay(S.today); }
  else if (e.code === 'Digit1') setView('today');
  else if (e.code === 'Digit2') setView('cal');
  else if (e.code === 'Digit3') setView('all');
}
function trapFocus(e) {
  if (e.key !== 'Tab') return;
  const sheet = $('#sheet-root .sheet');
  const f = [...sheet.querySelectorAll('button, input, textarea, a[href]')].filter(x => !x.disabled && x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

function swipe() {
  const main = $('#main');
  let s = null;
  main.addEventListener('touchstart', e => {
    if (S.view !== 'today' || e.touches.length !== 1) { s = null; return; }
    const t = e.touches[0];
    s = { x: t.clientX, y: t.clientY, strip: !!e.target.closest('.strip'), t: Date.now() };
  }, { passive: true });
  main.addEventListener('touchend', e => {
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    const st = s;
    s = null;
    if (Math.abs(dx) < 64 || Math.abs(dy) > Math.abs(dx) * 0.55 || Date.now() - st.t > 650) return;
    goDay(addDays(S.sel, (dx < 0 ? 1 : -1) * (st.strip ? 7 : 1)));
  }, { passive: true });
}

function checkToday() {
  const t = todayKey();
  if (t === S.today) return false;
  const was = S.today;
  S.today = t;
  if (S.sel === was) S.sel = t;
  if (S.calSel === was) { S.calSel = t; S.calMonth = t.slice(0, 7); }
  S.ix = null;
  return true;
}

function readHash() {
  const h = location.hash.replace('#', '');
  if (['today', 'cal', 'all'].includes(h)) S.view = h;
  return h;
}

/* ---------------- Service worker ---------------- */
function registerSW() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(reg => { S.reg = reg; }).catch(() => { /* без офлайна */ });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!had || S.reloading) return;
    S.reloading = true;
    try { sessionStorage.setItem('dela.updated', '1'); } catch { /* */ }
    if ($('#sheet-root .sheet-wrap')) S.reloadPending = true;
    else location.reload();
  });
}

/* ---------------- Старт ---------------- */
function boot() {
  applyTheme();
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  const h = readHash();
  const cache = DEMO ? null : store.get('cache', null);
  if (S.key && cache) { applyServer(cache, false); S.sig = JSON.stringify([cache.items, cache.rules]); }
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  swipe();
  render();
  if (S.key) sync();
  if (h === 'new' && S.key) { history.replaceState(null, '', location.pathname + location.search + '#today'); openEditor(null); }
  registerSW();
  try { if (sessionStorage.getItem('dela.updated')) { sessionStorage.removeItem('dela.updated'); setTimeout(() => toast('Приложение обновилось'), 400); } } catch { /* */ }

  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (S.key && S.view === 'today') render(); });
  window.addEventListener('appinstalled', () => { installEvt = null; S.prefs.installHidden = true; savePrefs(); });
  window.addEventListener('online', () => sync());
  window.addEventListener('hashchange', () => { const v = location.hash.replace('#', ''); if (['today', 'cal', 'all'].includes(v) && v !== S.view) setView(v); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (checkToday() && S.key) render();
    if (S.reg) S.reg.update().catch(() => { /* */ });
    sync();
  });
  setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    if (checkToday() && S.key && !$('#sheet-root .sheet-wrap')) render();
  }, 30000);
  setInterval(() => { if (document.visibilityState === 'visible' && S.key) sync(); }, 45000);
}

boot();

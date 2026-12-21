(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wide = matchMedia('(min-width:900px)');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* Open now, always in Toronto time. Holiday hours are the ones on Google Maps. */
const H = {0: [11, 20], 1: [10, 22], 2: [10, 22], 3: [10, 22], 4: [10, 28], 5: [10, 28], 6: [10, 28]};
const X = {'2026-12-24': [11, 24], '2026-12-25': [10, 17]};
const parts = t => Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'}).formatToParts(t).map(p => [p.type, p.value]));
const clock = n => { n %= 24; return n === 0 ? 'midnight' : (n % 12 || 12) + (n < 12 ? ' am' : ' pm'); };
function hours() {
  const p = parts(new Date()), key = `${p.year}-${p.month}-${p.day}`, day = new Date(key + 'T12:00Z'), dow = day.getUTCDay(), h = +p.hour + p.minute / 60;
  const prev = new Date(+day - 864e5), today = X[key] || H[dow], last = X[prev.toISOString().slice(0, 10)] || H[prev.getUTCDay()];
  const late = h < last[1] - 24;
  const say = late ? `Open until ${clock(last[1])}` : h < today[0] ? `Opens at ${clock(today[0])}` : h < today[1] ? `Open until ${clock(today[1])}` : 'Closed for today';
  $$('[data-open]').forEach(n => { n.textContent = say; });
  $$('#hours div').forEach(r => r.classList.toggle('today', +r.dataset.d === (late ? prev.getUTCDay() : dow)));
  const row = $(`#hours [data-d="${dow}"] dd`);
  if (X[key]) row.textContent = `${clock(X[key][0])} to ${clock(X[key][1])}`;
  if (key > '2026-12-25') ['#xmas', '#hol'].forEach(s => $(s)?.remove());
}
hours(); setInterval(hours, 60000);

/* First screen video */
const vid = $('#pour'), pp = $('#pp');
let want = !calm && !navigator.connection?.saveData, seen = true;
const label = () => { pp.textContent = vid.paused ? 'Play video' : 'Pause video'; };
const run = () => { want && seen ? vid.play().catch(label) : vid.pause(); };
pp.hidden = false; label();
vid.addEventListener('play', label); vid.addEventListener('pause', () => { if (seen) label(); });
pp.addEventListener('click', () => { want = vid.paused; run(); });
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(vid);

/* Mile 1: the patty is filled as you scroll */
const rig = $('#rig'), stage = $('#stage'), cv = $('#build'), cx = cv.getContext('2d'), tower = $('#tower'), pick = $('#pick');
const N = 42, CUTS = new Set([16, 21, 23, 29, 33]), STEP = 46, frames = Array(N), stills = {};
const PATTY = {
  OG: {src: 'p-og', at: [.5, .5], bars: [['patty', 'Patty'], ['jerk', 'Jerk chicken'], ['sauce', 'House sauce'], ['plantain', 'Plantain']], alt: 'Open patty with jerk chicken, house sauce and fried plantain'},
  JMC: {src: 'p-jmc', at: [.62, .62], bars: [['patty', 'Patty'], ['mac', 'Mac & cheese'], ['jerk', 'Jerk chicken'], ['sauce', 'House sauce'], ['plantain', 'Plantain']], alt: 'A tray of patties stuffed with jerk chicken, mac and cheese and plantain'},
  OMC: {bars: [['patty', 'Patty', 0], ['mac', 'Mac & cheese', 13], ['oxtail', 'Oxtail', 25], ['plantain', 'Plantain', 34]], alt: 'Open patty filled with mac and cheese, oxtail and fried plantain'},
  Callaloo: {src: 'p-callaloo', at: [.5, .46], bars: [['vegpatty', 'Vegetable patty'], ['callaloo', 'Callaloo'], ['plantain', 'Plantain']], veg: 1, name: 'Callaloo', alt: 'Open vegetable patty with callaloo and fried plantain'},
  Ackee: {src: 'p-ackee', at: [.5, .5], bars: [['vegpatty', 'Patty'], ['ackee', 'Ackee & saltfish'], ['plantain', 'Plantain']], veg: 1, name: 'Ackee & saltfish', alt: 'Open patty with ackee and saltfish and fried plantain'}
};
let pos = 0, goal = 0, choice = 'OMC', mix = 1, from = null, W = 0, Ht = 0, raf = 0, loaded = false, shown = -1;

const load = src => { const im = new Image(); im.src = src; return (im.decode ? im.decode() : new Promise((y, n) => { im.onload = y; im.onerror = n; })).then(() => im); };
async function loadFrames() {
  if (loaded) return; loaded = true;
  const order = [...new Set([N - 1, 0, ...[8, 4, 2, 1].flatMap(s => Array.from({length: Math.ceil(N / s)}, (_, k) => k * s))])];
  if (calm) order.length = 1;
  const next = async () => { while (order.length) { const i = order.shift(); try { frames[i] = await load(`assets/seq/${String(i).padStart(2, '0')}.webp`); shown = -1; kick(); } catch {} } };
  await Promise.all([next(), next(), next(), next()]);
  for (const k in PATTY) if (PATTY[k].src) still(k);
}
const still = k => stills[k] ||= load(`assets/${PATTY[k].src}.webp`).then(im => (PATTY[k].im = im));
const nearest = i => { for (let d = 0; d < N; d++) { if (frames[i - d]) return frames[i - d]; if (frames[i + d]) return frames[i + d]; } };
function put(im, a, fx = .5, fy = .53) {
  if (!im || a <= 0) return;
  const e = 3, w = im.naturalWidth - 2 * e, h = im.naturalHeight - 2 * e, s = Math.max(W / w, Ht / h), dw = w * s, dh = h * s; // e: the outermost pixels of the film frames are off colour
  cx.globalAlpha = a;
  cx.drawImage(im, e, e, w, h, clamp(W / 2 - fx * dw, W - dw, 0), clamp(Ht * .5 - fy * dh, Ht - dh, 0), dw, dh);
}
function layer(k, a) {
  if (k !== 'OMC') return put(PATTY[k].im, a, ...PATTY[k].at);
  const i = Math.floor(pos), f = pos - i;
  if (f < .02 || i + 1 >= N) return put(nearest(i), a);
  if (CUTS.has(i + 1)) return put(nearest(f < .5 ? i : i + 1), a);
  put(nearest(i), a); put(nearest(i + 1), a * f);
}
function paint() { if (from) layer(from, 1); layer(choice, from ? mix : 1); cx.globalAlpha = 1; }

function stack(k) {
  const p = PATTY[k], n = p.bars.length;
  const row = (id, c = '') => `<li${c}><svg viewBox="0 0 480 168" aria-hidden="true"><use href="#a-${id}"/></svg><b></b></li>`;
  tower.innerHTML = row(p.veg ? 'veglid' : 'lid', ' class="lid"') + p.bars.slice().reverse().map(b => row(b[0])).join('');
  tower.classList.toggle('tall', n > 4);
  const li = [...tower.children]; li[0].lastChild.textContent = p.name || `The ${k}`;
  p.bars.forEach((b, i) => { li[n - i].lastChild.textContent = b[1]; });
  tower.setAttribute('aria-label', `${p.name || k}, from the bottom up`);
  cv.setAttribute('aria-label', p.alt);
  return li.reverse();
}
let bars = [];
function drop(all) { bars.forEach((li, i) => { li.style.setProperty('--d', `${i * 70}ms`); }); void tower.offsetWidth; bars.forEach(li => li.classList.add('on')); }
function choose(k, quick) {
  if (k === choice) return;
  const go = () => { from = choice; choice = k; mix = quick ? 1 : 0; shown = -1; bars = stack(k); if (k === 'OMC' && goal < N - 1) sync(); else drop(); kick(); };
  PATTY[k].src && !PATTY[k].im ? still(k).then(go) : go();
}
function sync() {
  if (choice !== 'OMC') return;
  const at = [...PATTY.OMC.bars.map(b => b[2]), N - 1.4];
  bars.forEach((li, i) => { li.style.setProperty('--d', '0ms'); li.classList.toggle('on', pos >= at[i]); });
}
let last = 0;
function tick(t) {
  raf = 0;
  const dt = Math.min(120, t - last || 16); last = t;
  const rest = Math.abs(goal - pos) < .5 ? Math.round(goal) : goal;
  pos += (rest - pos) * (1 - Math.exp(-dt / 85));
  if (Math.abs(rest - pos) < .02) pos = rest;
  if (from) { mix = Math.min(1, mix + dt / 260); if (mix >= 1) from = null; }
  if (shown !== pos || from || mix < 1) { paint(); shown = from ? -1 : pos; }
  sync();
  stage.classList.toggle('going', pos > 1.5);
  stage.classList.toggle('done', pos > N - 1.5);
  if (pos !== rest || from) kick();
}
const kick = () => { raf ||= requestAnimationFrame(t => { if (!last || t - last > 100) last = t - 16; tick(t); }); };
function follow() {
  const travel = rig.offsetHeight - stage.offsetHeight, top = rig.getBoundingClientRect().top - (wide.matches ? parseFloat(getComputedStyle(stage).top) || 0 : 0);
  if (calm) { goal = pos = N - 1; } else goal = clamp(-top / (travel - HOLD), 0, 1) * (N - 1);
  if (choice !== 'OMC' && goal < N - 2) { $('[value=OMC]', pick).checked = true; choose('OMC'); }
  if (goal !== pos) kick();
}
const HOLD = 420;
rig.style.setProperty('--travel', `${STEP * (N - 1) + HOLD}px`);
new ResizeObserver(() => {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  W = cv.width = Math.round(r.width * d); Ht = cv.height = Math.round(r.height * d); shown = -1; follow(); kick();
}).observe(cv.parentNode);
bars = stack('OMC');
pick.addEventListener('change', e => choose(e.target.value));
pick.addEventListener('focusin', () => { if (!stage.classList.contains('done')) requestAnimationFrame(() => scrollTo({top: scrollY + rig.getBoundingClientRect().bottom - stage.offsetHeight - HOLD * .5, behavior: 'instant'})); });
addEventListener('scroll', follow, {passive: true});
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { loadFrames(); o.disconnect(); } }, {rootMargin: '900px 0px'}).observe(rig);
follow();

/* The road to Bloor Street */
const lane = $('#lane'), track = $('#track'), land = $('#land'), far = $('#far'), wheel = $('#wheel'), disc = $('svg', wheel), road = $('#road');
let sw = 0, x0 = 0, amp = 0, base = 0, R = 0, farG = null;
const roadY = x => base + amp * Math.sin((x - x0) / sw * Math.PI);
const line = (f, a, b, s) => { let d = ''; for (let x = a; x <= b + s; x += s) d += `${d ? 'L' : 'M'}${x.toFixed(0)} ${f(x).toFixed(1)}`; return d; };
const palm = (x, y, s, lean) => {
  const tx = lean * 26, leaf = [[-66, 14, -40, -26], [-52, -22, -26, -38], [-8, -52, -14, -40], [44, -34, 20, -42], [68, 4, 42, -28], [50, 36, 40, -4], [-46, 40, -36, -2]];
  return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s})"><path d="M-6 0C${tx * .1 - 5} -60 ${tx * .5 - 6} -110 ${tx - 4} -150h8C${tx * .5 + 8} -108 ${tx * .1 + 9} -58 8 0Z"/><g transform="translate(${tx} -150)">${leaf.map(l => `<path d="M0 0Q${l[2]} ${l[3]} ${l[0]} ${l[1]}Q${l[2] * .72} ${l[3] * .28} 0 5Z"/>`).join('')}</g></g>`;
};
function pave() {
  const lw = lane.clientWidth; lane.style.setProperty('--lw', lw + 'px');
  const st = $('.stop', lane); sw = st.offsetWidth; const big = wide.matches;
  const w = track.offsetWidth, h = track.offsetHeight; amp = big ? 20 : 14; R = big ? 46 : 35;
  x0 = (lw - sw) / 2; const thick = big ? 78 : 60; base = h - (big ? 96 : 78);
  const hill = x => base - (big ? 96 : 74) - 26 * Math.sin(x / 210 + 1) - 16 * Math.sin(x / 97);
  let palms = ''; for (let k = 0; k <= 8; k++) { const x = x0 + sw * k + (k % 2 ? 10 : -12); palms += palm(x, roadY(x) - thick * .5 + 6, (big ? 1.42 : 1.12) * (1 + (k * 37 % 5 - 2) * .05), k % 2 ? 1 : -1); }
  const d = line(roadY, -20, w + 20, 10);
  land.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path fill="#17694a" d="${line(hill, 0, w, 14)}V${h}H0Z"/><g fill="#0c3d2b">${palms}</g><path fill="#12533b" d="${line(x => roadY(x) - thick * .5 - 14 - 8 * Math.sin(x / 60), 0, w, 10)}V${h}H0Z"/><g fill="none"><path d="${d}" stroke="#2b070d" stroke-width="${thick}"/><path d="${d}" stroke="#ffb21a" stroke-width="5" stroke-dasharray="30 26"/></g></svg>`;
  const fh = road.offsetHeight, fw = lw + (w - lw) * .35 + 40, y = fh - (big ? 250 : 205), sx = big ? lw * .74 : lw * .8, sr = big ? 210 : 128;
  far.innerHTML = `<svg width="${fw.toFixed(0)}" height="${fh}" viewBox="0 0 ${fw.toFixed(0)} ${fh}"><circle cx="${sx.toFixed(0)}" cy="${(y - (big ? 210 : 190)).toFixed(0)}" r="${sr}" fill="#ffd05f"/><g id="farg"><path fill="#3f9a62" d="${line(x => y - 46 * Math.sin(x / 190) - 22 * Math.sin(x / 83 + 2), -20, fw, 14)}V${fh}H0Z"/></g></svg>`;
  farG = $('#farg', far); roll();
}
const back = $('[data-go="-1"]'), fwd = $('[data-go="1"]');
function roll() {
  const s = lane.scrollLeft, c = s + lane.clientWidth / 2, max = lane.scrollWidth - lane.clientWidth;
  wheel.style.transform = `translateY(${(roadY(c) - track.offsetHeight + R * .55).toFixed(1)}px)`;
  disc.style.transform = `rotate(${(calm ? 0 : s / R).toFixed(3)}rad)`;
  if (farG && !calm) farG.setAttribute('transform', `translate(${(-s * .35).toFixed(1)})`);
  back.disabled = s < 8; fwd.disabled = s > max - 8;
}
lane.addEventListener('scroll', () => requestAnimationFrame(roll), {passive: true});
$$('[data-go]').forEach(b => b.addEventListener('click', () => lane.scrollBy({left: b.dataset.go * sw, behavior: calm ? 'auto' : 'smooth'})));
lane.addEventListener('keydown', e => { const k = {ArrowRight: 1, ArrowLeft: -1}[e.key]; if (k && e.target === lane) { e.preventDefault(); lane.scrollBy({left: k * sw, behavior: calm ? 'auto' : 'smooth'}); } });
let grab = null;
lane.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) grab = {x: e.clientX, s: lane.scrollLeft, on: false}; });
addEventListener('pointermove', e => { if (!grab) return; const dx = e.clientX - grab.x; if (!grab.on && Math.abs(dx) > 5) { grab.on = true; lane.classList.add('drag'); } if (grab.on) lane.scrollLeft = grab.s - dx; });
addEventListener('pointerup', e => {
  if (!grab) return; const g = grab; grab = null; if (!g.on) return;
  const dx = e.clientX - g.x, to = Math.round(g.s / sw) - Math.sign(dx) * Math.max(Math.abs(dx) > 50 ? 1 : 0, Math.round(Math.abs(dx) / sw));
  lane.scrollTo({left: to * sw, behavior: calm ? 'auto' : 'smooth'});
  lane.addEventListener('click', ev => ev.preventDefault(), {capture: true, once: true});
  setTimeout(() => lane.classList.remove('drag'), 450);
});
new ResizeObserver(pave).observe(lane);

/* Menu: one group at a time is enough on a phone, the whole board fits on a desk */
const groups = $$('.grp'), fold = () => groups.forEach((g, i) => { g.open = wide.matches || i === 0; $('summary', g).tabIndex = wide.matches ? -1 : 0; });
fold(); wide.addEventListener('change', fold);
})();

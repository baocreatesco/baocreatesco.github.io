// Единственный источник состояния: localStorage `englishSummer.v2`, подписки,
// действия планера/программы с симметричной синхронизацией, экспорт/импорт.
import {
  DEFAULT_LEVELS, DEFAULT_ADDONS, DEFAULT_RANKS, ADDON_COLORS, LEVEL_CYCLE
} from "./data/defaults.js";
import { LESSONS } from "./data/lessons.js";
import * as G from "./gamification.js";

const KEY = "englishSummer.v2";

const clone = (x) => JSON.parse(JSON.stringify(x));

const LESSON_IDS = new Set(LESSONS.map((l) => l.id));

export function defaultState() {
  return {
    settings: {
      levels: clone(DEFAULT_LEVELS),
      addons: clone(DEFAULT_ADDONS),
      ranks: clone(DEFAULT_RANKS)
    },
    days: {},
    lessonsDone: {},
    extraChecklist: { s1: false, s2: false, s3: false, s4: false, s5: false },
    streakRecord: 0
  };
}

/* ============ Миграция/санитизация входных данных ============ */

function migrate(raw) {
  const out = defaultState();
  if (!raw || typeof raw !== "object") return out;
  const s = raw.settings;
  if (s && typeof s === "object") {
    if (Array.isArray(s.levels)) {
      out.settings.levels = out.settings.levels.map((dl) => {
        const found = s.levels.find((l) => l && l.id === dl.id);
        if (!found) return dl;
        return {
          id: dl.id,
          name: String(found.name || dl.name),
          points: Number.isFinite(Number(found.points)) ? Number(found.points) : dl.points,
          duration: String(found.duration ?? dl.duration),
          desc: String(found.desc ?? dl.desc)
        };
      });
    }
    if (Array.isArray(s.addons)) {
      out.settings.addons = s.addons
        .filter((a) => a && typeof a.id === "string" && a.id)
        .map((a) => ({
          id: a.id,
          name: String(a.name || "Добавка"),
          color: ADDON_COLORS.includes(a.color) ? a.color : "blue",
          points: Number.isFinite(Number(a.points)) ? Number(a.points) : 0,
          defaultTime: String(a.defaultTime || "")
        }));
    }
    if (Array.isArray(s.ranks)) {
      out.settings.ranks = out.settings.ranks.map((dr, i) => {
        const r = s.ranks[i];
        if (!r) return dr;
        return {
          name: String(r.name || dr.name),
          minPts: Number.isFinite(Number(r.minPts)) ? Number(r.minPts) : dr.minPts
        };
      });
    }
  }
  if (raw.days && typeof raw.days === "object") {
    for (const [k, v] of Object.entries(raw.days)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !v || typeof v !== "object") continue;
      out.days[k] = {
        level: ["min", "norm", "full"].includes(v.level) ? v.level : null,
        // Инвариант «будущий день ⇒ план» держим и на импортированных данных.
        planned: isFuture(k) ? true : Boolean(v.planned),
        addons: Array.isArray(v.addons)
          ? v.addons
              .filter((a) => a && typeof a.addonId === "string")
              .map((a) => ({ addonId: a.addonId, ...(a.time ? { time: String(a.time) } : {}) }))
          : [],
        ...(typeof v.lessonId === "string" && LESSON_IDS.has(v.lessonId) ? { lessonId: v.lessonId } : {}),
        ...(typeof v.extraLessonId === "string" && LESSON_IDS.has(v.extraLessonId) ? { extraLessonId: v.extraLessonId } : {}),
        ...(v.note ? { note: String(v.note) } : {})
      };
    }
  }
  if (raw.lessonsDone && typeof raw.lessonsDone === "object") {
    for (const l of LESSONS) {
      if (raw.lessonsDone[l.id]) out.lessonsDone[l.id] = true;
    }
  }
  if (raw.extraChecklist && typeof raw.extraChecklist === "object") {
    for (const k of Object.keys(out.extraChecklist)) {
      out.extraChecklist[k] = Boolean(raw.extraChecklist[k]);
    }
  }
  out.streakRecord = Number.isFinite(Number(raw.streakRecord)) ? Number(raw.streakRecord) : 0;
  return out;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

let state = load();
const listeners = new Set();
let rankUpHandler = null;

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function onRankUp(fn) {
  rankUpHandler = fn;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch { /* нет места/приватный режим — молча живём в памяти */ }
}

function notify() {
  listeners.forEach((fn) => fn(state));
}

// Автосохранение при каждом действии + обновление рекорда серии.
function commit({ silent = false } = {}) {
  const cur = G.currentStreak(state);
  if (cur > state.streakRecord) state.streakRecord = cur;
  persist();
  if (!silent) notify();
}

// Принудительный notify (после «тихих» правок, например заметки).
export function flush() {
  notify();
}

/* ============ Дни ============ */

function isFuture(key) {
  return key > G.todayKey();
}

export function getDay(key) {
  return state.days[key] || null;
}

function ensureDay(key) {
  if (!state.days[key]) {
    state.days[key] = { level: null, planned: isFuture(key), addons: [] };
  }
  return state.days[key];
}

// День пустой во всех смыслах — можно удалить запись, чтобы не копить мусор.
function cleanupDay(key) {
  const d = state.days[key];
  if (!d) return;
  // «Вакуумный план» (нет ни уровня, ни добавок) на наступившем дне подтверждать нечего.
  if (d.level === null && !d.addons.length && !isFuture(key)) d.planned = false;
  if (
    d.level === null && !d.addons.length &&
    !d.note && !d.lessonId && !d.extraLessonId
  ) {
    delete state.days[key];
  }
}

/* ============ Уроки: помощники ============ */

export function nextUndoneLesson() {
  return LESSONS.find((l) => !state.lessonsDone[l.id]) || null;
}

export function allLessonsDone() {
  return LESSONS.every((l) => state.lessonsDone[l.id]);
}

export function doneLessonsCount() {
  return LESSONS.reduce((n, l) => n + (state.lessonsDone[l.id] ? 1 : 0), 0);
}

export function hasAddon(day, addonId) {
  return Boolean(day && day.addons.some((a) => a.addonId === addonId));
}

// Прикрепить урок к слоту факт-дня и отметить пройденным.
// Хранимый урок сохраняем, если он ещё не пройден; иначе — следующий непройденный.
function attachAndComplete(day, slot) {
  let id = day[slot];
  if (!id || state.lessonsDone[id]) {
    const nxt = nextUndoneLesson();
    id = nxt ? nxt.id : null;
  }
  if (id) {
    day[slot] = id;
    state.lessonsDone[id] = true;
  } else {
    delete day[slot]; // все 24 пройдены — режим повтора, урок не прикрепляется
  }
}

// Урок остаётся прикреплённым к какому-то другому факт-слоту (этого или другого дня)?
function lessonHeldByFact(id, exceptKey, exceptSlot) {
  return Object.entries(state.days).some(([k, d]) => {
    if (d.planned) return false;
    if (d.level === "full" && d.lessonId === id && !(k === exceptKey && exceptSlot === "lessonId")) return true;
    if (d.extraLessonId === id && hasAddon(d, "extra") && !(k === exceptKey && exceptSlot === "extraLessonId")) return true;
    return false;
  });
}

function detachAndUncomplete(key, day, slot) {
  const id = day[slot];
  if (id && !lessonHeldByFact(id, key, slot)) delete state.lessonsDone[id];
  delete day[slot];
}

/* ============ Поздравление с новым рангом ============ */

function withRankCheck(key, fn) {
  const monday = G.startOfWeek(G.parseKey(key));
  const before = G.rankIndex(G.weekPoints(state, monday), state.settings);
  fn();
  const after = G.rankIndex(G.weekPoints(state, monday), state.settings);
  if (after > before && rankUpHandler) {
    rankUpHandler(G.rankName(after, state.settings));
  }
}

/* ============ Действия планера ============ */

// Быстрый тап по чипу: на подошедшем дне с планом первый тап подтверждает план,
// дальше — цикл Пусто → Минималка → Нормальная → Полная → Пусто.
export function cycleDayLevel(key) {
  const day = state.days[key];
  // Подтверждаем только план с содержимым; запись из одной заметки сразу циклится.
  if (day && day.planned && !isFuture(key) && (day.level || day.addons.length)) {
    confirmPlan(key);
    return;
  }
  const cur = day ? day.level : null;
  const next = LEVEL_CYCLE[(LEVEL_CYCLE.indexOf(cur) + 1) % LEVEL_CYCLE.length];
  setDayLevel(key, next);
}

export function setDayLevel(key, levelId) {
  withRankCheck(key, () => {
    const day = ensureDay(key);
    const fact = !isFuture(key);
    const wasPlanned = day.planned;
    // Симметричная синхронизация: сняли/понизили фактическую полную — урок больше не «пройден».
    if (!day.planned && day.level === "full" && levelId !== "full") {
      detachAndUncomplete(key, day, "lessonId");
    }
    if (day.planned && levelId !== "full") delete day.lessonId;
    day.level = levelId;
    if (fact) day.planned = false;
    if (!day.planned && levelId === "full") attachAndComplete(day, "lessonId");
    // Выбор уровня в шторке тоже переводит план в факт — добавка «Доп. урок»
    // должна стать фактом симметрично confirmPlan.
    if (wasPlanned && !day.planned && hasAddon(day, "extra")) {
      attachAndComplete(day, "extraLessonId");
    }
    cleanupDay(key);
  });
  commit();
}

export function toggleAddon(key, addonId) {
  withRankCheck(key, () => {
    const day = ensureDay(key);
    const i = day.addons.findIndex((a) => a.addonId === addonId);
    if (i >= 0) {
      if (!day.planned && addonId === "extra") detachAndUncomplete(key, day, "extraLessonId");
      if (day.planned && addonId === "extra") delete day.extraLessonId;
      day.addons.splice(i, 1);
    } else {
      const def = state.settings.addons.find((a) => a.id === addonId);
      day.addons.push({
        addonId,
        ...(def && def.defaultTime ? { time: def.defaultTime } : {})
      });
      if (!day.planned && addonId === "extra") attachAndComplete(day, "extraLessonId");
    }
    cleanupDay(key);
  });
  commit();
}

// План → факт в сам день (или задним числом на прошедшем дне).
export function confirmPlan(key) {
  withRankCheck(key, () => {
    const day = ensureDay(key);
    day.planned = false;
    if (day.level === "full") attachAndComplete(day, "lessonId");
    if (hasAddon(day, "extra")) attachAndComplete(day, "extraLessonId");
  });
  commit();
}

// Смена прикреплённого урока из списка. На факт-дне отметка переносится со старого на новый.
export function setDayLesson(key, slot, lessonId) {
  const day = ensureDay(key);
  const isFactSlot =
    !day.planned &&
    (slot === "lessonId" ? day.level === "full" : hasAddon(day, "extra"));
  if (isFactSlot && day[slot] && day[slot] !== lessonId && !lessonHeldByFact(day[slot], key, slot)) {
    delete state.lessonsDone[day[slot]];
  }
  day[slot] = lessonId;
  if (isFactSlot && lessonId) state.lessonsDone[lessonId] = true;
  commit();
}

export function setDayNote(key, note, { silent = false } = {}) {
  const day = ensureDay(key);
  if (note) day.note = note;
  else delete day.note;
  cleanupDay(key);
  commit({ silent });
}

/* ============ Программа ============ */

// Ручная отметка урока: планер не трогаем (урок можно пройти и вне сессии).
export function toggleLessonDone(id) {
  if (state.lessonsDone[id]) delete state.lessonsDone[id];
  else state.lessonsDone[id] = true;
  commit();
}

/* ============ Extra ============ */

export function toggleChecklist(id) {
  state.extraChecklist[id] = !state.extraChecklist[id];
  commit();
}

/* ============ Настройки ============ */

export function updateLevel(id, patch) {
  const lvl = state.settings.levels.find((l) => l.id === id);
  if (!lvl) return;
  Object.assign(lvl, patch);
  if ("points" in patch) lvl.points = Math.max(0, Number(lvl.points) || 0);
  commit();
}

export function updateAddon(id, patch) {
  const a = state.settings.addons.find((x) => x.id === id);
  if (!a) return;
  Object.assign(a, patch);
  if ("points" in patch) a.points = Math.max(0, Number(a.points) || 0);
  commit();
}

export function addAddon() {
  const id = "a" + Date.now().toString(36);
  const used = new Set(state.settings.addons.map((a) => a.color));
  const color = ADDON_COLORS.find((c) => !used.has(c)) || "teal";
  state.settings.addons.push({ id, name: "Новый блок", color, points: 1, defaultTime: "" });
  commit();
  return id;
}

// Вычистить ссылки на несуществующие добавки из всех дней (после удаления/сброса).
function purgeAddonFromDays(id) {
  for (const [key, day] of Object.entries(state.days)) {
    const i = day.addons.findIndex((a) => a.addonId === id);
    if (i < 0) continue;
    if (id === "extra") {
      if (!day.planned) detachAndUncomplete(key, day, "extraLessonId");
      else delete day.extraLessonId;
    }
    day.addons.splice(i, 1);
    cleanupDay(key);
  }
}

export function removeAddon(id) {
  state.settings.addons = state.settings.addons.filter((a) => a.id !== id);
  purgeAddonFromDays(id);
  commit();
}

export function resetAddons() {
  const removed = state.settings.addons
    .map((a) => a.id)
    .filter((id) => !DEFAULT_ADDONS.some((d) => d.id === id));
  state.settings.addons = clone(DEFAULT_ADDONS);
  removed.forEach(purgeAddonFromDays);
  commit();
}

export function updateRank(index, patch) {
  const r = state.settings.ranks[index];
  if (!r) return;
  if ("name" in patch) r.name = String(patch.name || r.name);
  if ("minPts" in patch) {
    const v = Number(patch.minPts);
    if (Number.isFinite(v)) r.minPts = Math.max(1, Math.round(v));
  }
  commit();
}

/* ============ Экспорт / импорт / сброс ============ */

export function exportJSON() {
  return JSON.stringify(state, null, 2);
}

export function importJSON(text) {
  const parsed = JSON.parse(text); // бросит исключение при мусоре — ловит вызывающий
  if (!parsed || typeof parsed !== "object" || (!parsed.days && !parsed.settings)) {
    throw new Error("Это не похоже на экспорт English Summer");
  }
  state = migrate(parsed);
  commit();
}

export function resetAll() {
  state = defaultState();
  try {
    localStorage.removeItem(KEY);
  } catch { /* ignore */ }
  commit();
}

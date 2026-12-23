// Чистая логика: локальные ключи дат, недели с понедельника, очки, ранги, серия.
import { ZERO_RANK_NAME, RANK_GENITIVE } from "./data/defaults.js";

/* ============ Даты ============ */

const pad2 = (n) => String(n).padStart(2, "0");

// Ключ дня из ЛОКАЛЬНЫХ компонент даты — никакого toISOString (UTC сдвинет день).
export function dateKey(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function parseKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function todayKey() {
  return dateKey(new Date());
}

export function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

// Понедельник недели, содержащей date.
export function startOfWeek(date) {
  const shift = (date.getDay() + 6) % 7; // Пн=0 … Вс=6
  return addDays(date, -shift);
}

export function weekKeys(monday) {
  return Array.from({ length: 7 }, (_, i) => dateKey(addDays(monday, i)));
}

export const WEEKDAYS_SHORT = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const WEEKDAYS_FULL = [
  "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота", "Воскресенье"
];

export const MONTHS_GEN = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

// «14–20 июля» / «28 июля – 3 августа» / с годом, если неделя не в текущем году.
export function formatWeekRange(monday) {
  const sunday = addDays(monday, 6);
  const nowYear = new Date().getFullYear();
  const y = (d) => (d.getFullYear() !== nowYear ? ` ${d.getFullYear()}` : "");
  if (monday.getMonth() === sunday.getMonth()) {
    return `${monday.getDate()}–${sunday.getDate()} ${MONTHS_GEN[monday.getMonth()]}${y(sunday)}`;
  }
  return `${monday.getDate()} ${MONTHS_GEN[monday.getMonth()]}${y(monday)} – ${sunday.getDate()} ${MONTHS_GEN[sunday.getMonth()]}${y(sunday)}`;
}

export function formatDayTitle(key) {
  const d = parseKey(key);
  return `${WEEKDAYS_FULL[(d.getDay() + 6) % 7]}, ${d.getDate()} ${MONTHS_GEN[d.getMonth()]}`;
}

/* ============ Очки ============ */

export function levelPoints(levelId, settings) {
  if (!levelId) return 0;
  const lvl = settings.levels.find((l) => l.id === levelId);
  return lvl ? Number(lvl.points) || 0 : 0;
}

export function addonPoints(addonId, settings) {
  const a = settings.addons.find((x) => x.id === addonId);
  return a ? Number(a.points) || 0 : 0;
}

// Очки дня. План очков не даёт; добавки плюсуются к очкам достигнутого уровня.
export function dayPoints(day, settings) {
  if (!day || day.planned) return 0;
  let pts = levelPoints(day.level, settings);
  for (const a of day.addons || []) pts += addonPoints(a.addonId, settings);
  return pts;
}

export function weekPoints(state, monday) {
  return weekKeys(monday).reduce(
    (sum, k) => sum + dayPoints(state.days[k], state.settings),
    0
  );
}

/* ============ Ранги ============ */

export function sortedRanks(settings) {
  return [...settings.ranks].sort((a, b) => a.minPts - b.minPts);
}

// Индекс ранга в отсортированном списке; -1 = нулевой ранг «Тишина».
export function rankIndex(pts, settings) {
  const rs = sortedRanks(settings);
  let idx = -1;
  rs.forEach((r, i) => {
    if (pts >= r.minPts) idx = i;
  });
  return idx;
}

export function rankName(idx, settings) {
  if (idx < 0) return ZERO_RANK_NAME;
  return sortedRanks(settings)[idx].name;
}

// Следующий ранг и сколько очков не хватает; null, если ранг максимальный.
export function nextRankInfo(pts, settings) {
  const rs = sortedRanks(settings);
  const idx = rankIndex(pts, settings);
  if (idx >= rs.length - 1) return null;
  const next = rs[idx + 1];
  return { name: next.name, missing: next.minPts - pts };
}

export function rankGenitive(name) {
  return RANK_GENITIVE[name] || `«${name}»`;
}

// Верх мини-шкалы: порог высшего ранга + небольшой запас.
export function scaleMax(settings) {
  const rs = sortedRanks(settings);
  return (rs[rs.length - 1] ? rs[rs.length - 1].minPts : 21) + 2;
}

/* ============ Серия ============ */

// Текущая серия: незавершённый сегодняшний день без очков серию не рвёт;
// рвёт только завершившийся пустой день.
export function currentStreak(state) {
  const s = state.settings;
  const today = parseKey(todayKey());
  let streak = 0;
  if (dayPoints(state.days[dateKey(today)], s) >= 1) streak++;
  let d = addDays(today, -1);
  for (let guard = 0; guard < 4000; guard++) {
    if (dayPoints(state.days[dateKey(d)], s) >= 1) {
      streak++;
      d = addDays(d, -1);
    } else break;
  }
  return streak;
}

/* ============ Мелочи ============ */

export function plural(n, one, few, many) {
  const abs = Math.abs(n) % 100;
  const d = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (d === 1) return one;
  if (d >= 2 && d <= 4) return few;
  return many;
}

export function ptsWord(n) {
  return plural(n, "очко", "очка", "очков");
}

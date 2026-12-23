// Экран «Планер»: календарные недели, карточка прогресса, строки дней,
// шторка дня с уровнем, добавками, уроком, промптами и заметкой.
import * as store from "../store.js";
import * as G from "../gamification.js";
import {
  el, openSheet, segmented, copyText, chevronIcon, checkIcon, attachHSwipe
} from "./components.js";
import { lessonById, blockLessons, blockTheme, BLOCKS, LESSONS } from "../data/lessons.js";
import {
  DEFAULT_LEVELS, LEVEL_SHORT, LEVEL_CHIP_COLORS, EMPTY_LEVEL_DESC
} from "../data/defaults.js";
import { teacherPrompt, geminiPrompt, freeDialogPrompt, repeatPrompt, freeDialogTopic } from "../data/prompts.js";
import { openSettingsSheet } from "./settings.js";

let viewMonday = G.startOfWeek(new Date());

// Вызывается при смене календарного дня: вид возвращается к актуальной неделе.
export function onDayChange() {
  viewMonday = G.startOfWeek(new Date());
}

function shiftWeek(n) {
  viewMonday = G.addDays(viewMonday, n * 7);
  rerender();
}

let container = null;

function rerender() {
  if (container) render(container);
}

/* ============ Основной рендер ============ */

export function render(root) {
  container = root;
  const state = store.getState();
  const tKey = G.todayKey();
  const curMonday = G.startOfWeek(G.parseKey(tKey));
  const isCurrentWeek = G.dateKey(viewMonday) === G.dateKey(curMonday);

  root.replaceChildren(
    renderNav(isCurrentWeek, curMonday),
    renderWeekCard(state),
    renderDayList(state, tKey)
  );
}

function renderNav(isCurrentWeek, curMonday) {
  const arrow = (dir) =>
    el(
      "button.planner-nav__arrow",
      {
        ariaLabel: dir < 0 ? "Прошлая неделя" : "Следующая неделя",
        onClick: () => shiftWeek(dir),
        html:
          dir < 0
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
      }
    );

  const label = el(
    "button.planner-nav__label",
    {
      ariaLabel: isCurrentWeek ? "Текущая неделя" : "Вернуться к текущей неделе",
      onClick: () => {
        if (!isCurrentWeek) {
          viewMonday = curMonday;
          rerender();
        }
      }
    },
    isCurrentWeek
      ? G.formatWeekRange(viewMonday)
      : el("span.off-week", null, G.formatWeekRange(viewMonday))
  );

  return el(
    "header.planner-nav",
    null,
    arrow(-1),
    label,
    arrow(1),
    el("button.planner-nav__gear", {
      ariaLabel: "Настройки",
      onClick: () => openSettingsSheet(),
      html:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09a1.7 1.7 0 0 0 1.56-1.11 1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34h.01A1.7 1.7 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87v.01a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.56 1.03z"/></svg>'
    })
  );
}

/* ============ Карточка прогресса недели ============ */

function renderWeekCard(state) {
  const pts = G.weekPoints(state, viewMonday);
  const idx = G.rankIndex(pts, state.settings);
  const rank = G.rankName(idx, state.settings);
  const next = G.nextRankInfo(pts, state.settings);
  const streak = G.currentStreak(state);
  const done = store.doneLessonsCount();
  const nextLesson = store.nextUndoneLesson();
  const max = G.scaleMax(state.settings);

  const scale = el("div.scale", null, el("div.scale__fill"));
  scale.firstChild.style.width = Math.min(100, (pts / max) * 100) + "%";
  for (const r of G.sortedRanks(state.settings)) {
    const tick = el("div.scale__tick");
    if (pts >= r.minPts) tick.classList.add("passed");
    tick.style.left = Math.min(100, (r.minPts / max) * 100) + "%";
    scale.append(tick);
  }

  const caption = next
    ? `${pts} ${G.ptsWord(pts)} · ${rank} — до ${G.rankGenitive(next.name)} ещё ${next.missing}`
    : `${pts} ${G.ptsWord(pts)} · ${rank} — максимальный ранг недели!`;

  return el(
    "section.card",
    null,
    el(
      "div.wp-top",
      null,
      el("div.wp-pts", null, rank),
      el("div.wp-streak", null, `🔥 ${streak} · рекорд ${state.streakRecord}`)
    ),
    scale,
    el("div.wp-caption", null, caption),
    el(
      "div.wp-program",
      null,
      nextLesson
        ? ["Следующий урок: ", el("span.next-id", null, nextLesson.id), ` · пройдено ${done}/24`]
        : `Программа пройдена 24/24 🎉 · повтор с усложнением`
    )
  );
}

/* ============ Список дней ============ */

function renderDayList(state, tKey) {
  const list = el("div.card.day-list");
  attachHSwipe(list, () => shiftWeek(1), () => shiftWeek(-1));

  G.weekKeys(viewMonday).forEach((key, i) => {
    const day = state.days[key] || null;
    const d = G.parseKey(key);
    const isToday = key === tKey;
    const pts = G.dayPoints(day, state.settings);

    const row = el(
      "div.day-row",
      { onClick: () => openDaySheet(key) },
      el(
        "div.day-date",
        null,
        el("span.dow", null, G.WEEKDAYS_SHORT[i]),
        el("span.dnum", null, d.getDate())
      ),
      el("div.day-chips", null, levelChip(key, day, state), addonChips(day, state)),
      el(
        "div.day-end",
        null,
        pts >= 1
          ? el("span.done-check", null, checkIcon())
          : chevronIcon()
      )
    );
    if (isToday) row.classList.add("today");
    list.append(row);
  });
  return list;
}

function levelChip(key, day, state) {
  const level = day ? day.level : null;
  const cls = level ? `.c-${LEVEL_CHIP_COLORS[level]}` : ".chip--ghost";
  const planned = Boolean(day && day.planned && level);
  let label = "Пусто";
  if (level) {
    const lvl = state.settings.levels.find((l) => l.id === level);
    label = lvl ? lvl.name : level;
    const lessonRef = day.lessonId;
    if (level === "full" && lessonRef) label += ` · урок ${lessonRef}`;
  }
  const chip = el(
    `button.chip${cls}${planned ? ".chip--outline" : ""}`,
    {
      ariaLabel: `Уровень дня: ${label}${planned ? " (план)" : ""}. Тап меняет уровень`,
      onClick: (e) => {
        e.stopPropagation();
        store.cycleDayLevel(key);
      }
    },
    label
  );
  return chip;
}

function addonChips(day, state) {
  if (!day || !day.addons.length) return null;
  return day.addons.map((a) => {
    const def = state.settings.addons.find((x) => x.id === a.addonId);
    if (!def) return null;
    return el(
      `span.chip.c-${def.color}${day.planned ? ".chip--outline" : ""}`,
      null,
      a.time ? `${def.name} ${a.time}` : def.name
    );
  });
}

/* ============ Шторка дня ============ */

function segLevelLabel(lvl) {
  const def = DEFAULT_LEVELS.find((d) => d.id === lvl.id);
  return def && def.name === lvl.name ? LEVEL_SHORT[lvl.id] : lvl.name;
}

export function openDaySheet(key) {
  let repeatBlock = 1;
  let unsub = null;
  const sheet = openSheet({
    title: G.formatDayTitle(key),
    render: (content) => renderDaySheet(content, key, () => repeatBlock, (b) => {
      repeatBlock = b;
      sheet.refresh();
    }),
    onClose: () => {
      if (unsub) unsub();
      store.flush(); // после «тихих» правок заметки — синхронизировать экраны
    }
  });
  unsub = store.subscribe(() => sheet.refresh());
}

function renderDaySheet(content, key, getRepeatBlock, setRepeatBlock) {
  const state = store.getState();
  const day = state.days[key] || { level: null, planned: false, addons: [] };
  const tKey = G.todayKey();
  const isFuture = key > tKey;

  /* — Уровень — */
  const items = [
    { value: "none", label: "Пусто" },
    ...state.settings.levels.map((l) => ({ value: l.id, label: segLevelLabel(l) }))
  ];
  const seg = segmented(items, day.level || "none", (v) =>
    store.setDayLevel(key, v === "none" ? null : v)
  );

  const lvl = day.level ? state.settings.levels.find((l) => l.id === day.level) : null;
  const info = lvl
    ? el(
        "div.ds-level-info",
        null,
        el("b", null, `${lvl.points} ${G.ptsWord(lvl.points)} · ${lvl.duration}. `),
        lvl.desc
      )
    : el("div.ds-level-info", null, EMPTY_LEVEL_DESC);

  content.append(el("div.ds-section", null, el("div.ds-label", null, "Уровень дня"), seg, info));

  /* — План/факт — */
  if (day.planned && (day.level || day.addons.length)) {
    const hint = el(
      "div.ds-plan-hint",
      null,
      isFuture
        ? "Это план: контурный чип, очков пока не даёт. В сам день тап по чипу подтвердит его в факт."
        : "План ещё не подтверждён — очки не начислены."
    );
    content.append(hint);
    if (!isFuture) {
      content.append(
        el(
          "button.btn.btn--block",
          { onClick: () => store.confirmPlan(key), style: "margin-top:10px" },
          "Подтвердить: сделано ✓"
        )
      );
    }
  }

  /* — Добавки — */
  const chips = el(
    "div.ds-chips",
    null,
    state.settings.addons.map((a) => {
      const entry = day.addons.find((x) => x.addonId === a.id);
      const on = Boolean(entry);
      const label = on
        ? `${a.name}${entry && entry.time ? " " + entry.time : ""} · +${a.points}`
        : `${a.name} +${a.points}`;
      return el(
        `button.chip${on ? `.c-${a.color}` : ".chip--ghost"}`,
        { onClick: () => store.toggleAddon(key, a.id) },
        label
      );
    })
  );
  content.append(el("div.ds-section", null, el("div.ds-label", null, "Добавки"), chips));

  /* — Урок полной сессии — */
  if (day.level === "full") {
    content.append(lessonCard(key, day, "lessonId", "Урок полной сессии", getRepeatBlock, setRepeatBlock));
  }

  /* — Урок добавки «Доп. урок» — */
  if (day.addons.some((a) => a.addonId === "extra")) {
    content.append(lessonCard(key, day, "extraLessonId", "Доп. урок", getRepeatBlock, setRepeatBlock));
  }

  /* — Свободный диалог при «Нормальной» — */
  if (day.level === "norm") {
    const topic = freeDialogTopic(state.lessonsDone);
    content.append(
      el(
        "div.ds-section",
        null,
        el("div.ds-label", null, "Свободный диалог"),
        el(
          "button.btn.btn--tint.btn--block",
          { onClick: () => copyText(freeDialogPrompt(state.lessonsDone)) },
          "Скопировать промпт диалога"
        ),
        el("div.set-hint", null, `Тема: ${topic}`)
      )
    );
  }

  /* — Заметка — */
  const note = el("textarea.field", {
    rows: 2,
    placeholder: "Заметка…",
    onInput: (e) => store.setDayNote(key, e.target.value, { silent: true })
  });
  note.value = day.note || "";
  content.append(el("div.ds-section", null, el("div.ds-label", null, "Заметка"), note));
}

/* ============ Карточка урока в шторке ============ */

function lessonCard(key, day, slot, label, getRepeatBlock, setRepeatBlock) {
  const state = store.getState();

  // Все 24 пройдены и урок не прикреплён — «Повтор с усложнением».
  if (!day[slot] && store.allLessonsDone()) {
    const cur = getRepeatBlock();
    return el(
      "div.ds-section.lesson-card.card--inset.repeat-card",
      null,
      el("div.lc-label", null, `${label} · повтор с усложнением`),
      el("div.rc-desc", null, "Все 24 урока пройдены. Выбери блок — промпт поднимет планку: 85% английского, длинные ответы, темп быстрее."),
      el(
        "div.block-chips",
        null,
        BLOCKS.map((b) =>
          el(
            `button.block-chip${b === cur ? ".active" : ""}`,
            { onClick: () => setRepeatBlock(b) },
            b
          )
        )
      ),
      el(
        "div.lc-actions",
        null,
        el(
          "button.btn.btn--small",
          { onClick: () => copyText(repeatPrompt(getRepeatBlock())) },
          `Промпт повтора блока ${cur}`
        )
      )
    );
  }

  const attachedId = day[slot];
  const auto = !attachedId;
  const lesson = attachedId ? lessonById(attachedId) : store.nextUndoneLesson();
  if (!lesson) return null;

  return el(
    "div.ds-section.lesson-card.card--inset",
    null,
    el("div.lc-label", null, label + (day.planned && auto ? " · авто" : "")),
    el("div.lc-title", null, `${lesson.id} · ${lesson.title}`),
    el("div.lc-sub", null, `Блок ${lesson.week} · ${lesson.theme}`),
    el(
      "div.lc-actions",
      null,
      el(
        "button.btn.btn--small",
        { onClick: () => copyText(teacherPrompt(lesson, store.getState().lessonsDone)) },
        "Промпт учителя"
      ),
      el(
        "button.btn.btn--tint.btn--small",
        { onClick: () => copyText(geminiPrompt(lesson)) },
        "Промпт Gemini"
      ),
      el(
        "button.btn.btn--plain.btn--small",
        { onClick: () => openLessonPicker(key, slot, lesson.id) },
        "Сменить"
      )
    )
  );
}

/* ============ Пикер урока ============ */

function openLessonPicker(key, slot, currentId) {
  const picker = openSheet({
    title: "Выбрать урок",
    render: (content) => {
      const done = store.getState().lessonsDone;
      for (const b of BLOCKS) {
        content.append(el("div.lp-block-title", null, `Блок ${b} · ${blockTheme(b)}`));
        const list = el("div.list");
        for (const l of blockLessons(b)) {
          list.append(
            el(
              `button.list-row.lp-row${l.id === currentId ? ".current" : ""}`,
              {
                onClick: () => {
                  store.setDayLesson(key, slot, l.id);
                  picker.close();
                }
              },
              el("span.lp-id", null, l.id),
              el("span.lp-name", null, l.title),
              done[l.id] ? el("span.lp-done", null, checkIcon()) : null
            )
          );
        }
        content.append(list);
      }
    }
  });
}

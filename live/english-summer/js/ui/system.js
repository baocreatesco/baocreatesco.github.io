// Экран «Система»: полная справка в 4 карточках. Тексты вшиты, числа живые из настроек.
import * as store from "../store.js";
import * as G from "../gamification.js";
import { el } from "./components.js";
import {
  SYSTEM_TEXTS, RANK_DESCRIPTIONS, ZERO_RANK_NAME, ZERO_RANK_DESC, ADDON_SYSTEM_NOTES
} from "../data/defaults.js";

export function render(root) {
  const state = store.getState();
  root.replaceChildren(
    el("h1.screen-title", null, "Система"),
    levelsCard(state),
    scaleCard(state),
    rulesCard(),
    programCard()
  );
}

/* 1. Уровни дня */
function levelsCard(state) {
  const items = state.settings.levels.map((l) =>
    el(
      "div.sys-item",
      null,
      el("b", null, `${l.name} — `),
      el("span.pts", null, `${l.points} ${G.ptsWord(l.points)}, ${l.duration}. `),
      l.desc
    )
  );

  const addonParts = state.settings.addons.map((a) => {
    const note = ADDON_SYSTEM_NOTES[a.id];
    return `${a.name} +${a.points}${note ? ` (${note})` : ""}`;
  });

  return el(
    "section.card.sys-card",
    null,
    el("h2", null, SYSTEM_TEXTS.levelsTitle),
    el("div.sys-item", null, el("b", null, "Пусто — 0 очков. "), "День без занятий: серию рвёт только завершившийся пустой день."),
    items,
    el("div.sys-note", null, SYSTEM_TEXTS.nesting),
    el(
      "div.sys-note",
      null,
      el("b", null, "Добавки плюсуются: "),
      `${addonParts.join(", ")}; ${SYSTEM_TEXTS.addonsTail}.`
    )
  );
}

/* 2. Шкала недели */
function scaleCard(state) {
  const ranks = G.sortedRanks(state.settings);

  const rows = [
    el(
      "div.rank-row.zero",
      null,
      el("span.rr-pts", null, `0–${Math.max(0, (ranks[0] ? ranks[0].minPts : 4) - 1)}`),
      el(
        "span",
        null,
        el("span.rr-name", null, ZERO_RANK_NAME),
        el("div.rr-desc", null, ZERO_RANK_DESC)
      )
    ),
    ranks.map((r, i) => {
      const nextMin = ranks[i + 1] ? ranks[i + 1].minPts : null;
      // Соседние пороги вплотную → ранг действует на одном значении, «+» не рисуем.
      const range = nextMin && nextMin - 1 > r.minPts ? `${r.minPts}–${nextMin - 1}` : `${r.minPts}`;
      return el(
        "div.rank-row",
        null,
        el("span.rr-pts", null, i === ranks.length - 1 ? `${r.minPts}+` : range),
        el(
          "span",
          null,
          el("span.rr-name", null, r.name),
          el("div.rr-desc", null, RANK_DESCRIPTIONS[i] || "")
        )
      );
    })
  ];

  return el(
    "section.card.sys-card",
    null,
    el("h2", null, SYSTEM_TEXTS.scaleTitle),
    el("div.rank-table", null, rows),
    el("h2", { style: "margin-top:16px" }, SYSTEM_TEXTS.scenariosTitle),
    el(
      "div",
      null,
      SYSTEM_TEXTS.scenarios.map((s) =>
        el(
          "div.scen-row",
          null,
          el("span.sc-if", null, s.cond),
          el("span.sc-then", null, s.result)
        )
      )
    ),
    el("div.sys-note", null, SYSTEM_TEXTS.streakRule)
  );
}

/* 3. Правила */
function rulesCard() {
  return el(
    "section.card.sys-card",
    null,
    el("h2", null, SYSTEM_TEXTS.rulesTitle),
    SYSTEM_TEXTS.rules.map((r) => el("div.sys-item", null, r))
  );
}

/* 4. Как устроена программа */
function programCard() {
  return el(
    "section.card.sys-card",
    null,
    el("h2", null, SYSTEM_TEXTS.programTitle),
    el("div.sys-item", null, SYSTEM_TEXTS.program)
  );
}

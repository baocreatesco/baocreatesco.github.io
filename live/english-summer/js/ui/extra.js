// Экран «Extra»: советы Speaking Circles и чек-лист TDSB с сохраняемыми галочками.
import * as store from "../store.js";
import { el, checkIcon } from "./components.js";
import { EXTRA_TEXTS } from "../data/defaults.js";

export function render(root) {
  const state = store.getState();
  const doneSteps = EXTRA_TEXTS.checklist.filter((s) => state.extraChecklist[s.id]).length;

  root.replaceChildren(
    el("h1.screen-title", null, "Extra"),
    el(
      "section.card.sys-card",
      null,
      el("h2", null, EXTRA_TEXTS.circlesTitle),
      EXTRA_TEXTS.circles.map((tip) =>
        el("div.tip-row", null, el("span.tip-dot", null, "•"), el("span", null, tip))
      )
    ),
    el(
      "section.card.sys-card",
      null,
      el(
        "div.prog-head",
        null,
        el("h2", null, EXTRA_TEXTS.tdsbTitle),
        el("span.prog-percent", null, `${doneSteps}/5`)
      ),
      EXTRA_TEXTS.checklist.map((step, i) => {
        const done = Boolean(state.extraChecklist[step.id]);
        return el(
          "div.list-row.cl-row",
          { onClick: () => store.toggleChecklist(step.id) },
          el(`button.check${done ? ".on" : ""}`, {
            ariaLabel: `Шаг ${i + 1}${done ? " выполнен" : ""}`,
            onClick: (e) => {
              e.stopPropagation();
              store.toggleChecklist(step.id);
            }
          }, checkIcon()),
          el(
            `span.cl-text${done ? ".done" : ""}`,
            null,
            el("span.cl-num", null, `${i + 1}. `),
            step.text
          )
        );
      }),
      EXTRA_TEXTS.notes.map((n) => el("div.sys-note", null, n))
    )
  );
}

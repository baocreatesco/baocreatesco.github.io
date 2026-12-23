// Экран «Программа»: блоки 1–6, карточки уроков с раскрытием и промптами,
// прогресс курса, режим «Повтор с усложнением» после 6.4.
import * as store from "../store.js";
import { el, copyText, chevronIcon, checkIcon, attachHSwipe } from "./components.js";
import { blockLessons, blockTheme, BLOCKS } from "../data/lessons.js";
import { teacherPrompt, geminiPrompt, repeatPrompt } from "../data/prompts.js";

let activeBlock = 1;
let expandedId = null;
let repeatBlock = 1;
let container = null;

function rerender() {
  if (container) render(container);
}

export function render(root) {
  container = root;
  const state = store.getState();
  const done = store.doneLessonsCount();
  const percent = Math.round((done / 24) * 100);

  const progress = el("div.progress", null, el("div.progress__fill"));
  progress.firstChild.style.width = percent + "%";

  const blockChips = el(
    "div.block-chips",
    null,
    BLOCKS.map((b) => {
      const doneInBlock = blockLessons(b).filter((l) => state.lessonsDone[l.id]).length;
      return el(
        `button.block-chip${b === activeBlock ? ".active" : ""}`,
        {
          onClick: () => {
            activeBlock = b;
            expandedId = null;
            rerender();
          }
        },
        String(b),
        el("span.bc-done", null, `${doneInBlock}/4`)
      );
    })
  );

  const doneInActive = blockLessons(activeBlock).filter((l) => state.lessonsDone[l.id]).length;

  const cardsWrap = el(
    "div",
    null,
    el(
      "div.block-theme",
      null,
      el("h2", null, `Блок ${activeBlock} · ${blockTheme(activeBlock)}`),
      el("span.prog-percent", null, `${doneInActive}/4`)
    ),
    blockLessons(activeBlock).map((l) => lessonRow(l, state))
  );
  cardsWrap.style.display = "flex";
  cardsWrap.style.flexDirection = "column";
  cardsWrap.style.gap = "10px";
  attachHSwipe(
    cardsWrap,
    () => {
      if (activeBlock < 6) {
        activeBlock++;
        expandedId = null;
        rerender();
      }
    },
    () => {
      if (activeBlock > 1) {
        activeBlock--;
        expandedId = null;
        rerender();
      }
    }
  );

  root.replaceChildren(
    el(
      "div.prog-head",
      null,
      el("h1.screen-title", null, "Программа"),
      el("span.prog-percent", null, `${done}/24 · ${percent}%`)
    ),
    progress,
    blockChips,
    cardsWrap,
    state.lessonsDone["6.4"] ? repeatCard() : null
  );
}

function lessonRow(l, state) {
  const isDone = Boolean(state.lessonsDone[l.id]);
  const expanded = expandedId === l.id;

  const check = el(
    `button.check${isDone ? ".on" : ""}`,
    {
      ariaLabel: isDone ? `Урок ${l.id} пройден` : `Отметить урок ${l.id} пройденным`,
      onClick: (e) => {
        e.stopPropagation();
        store.toggleLessonDone(l.id);
      }
    },
    checkIcon()
  );

  const row = el(
    `div.card.lesson-row${expanded ? ".expanded" : ""}`,
    null,
    el(
      "div.lesson-row__head",
      {
        onClick: () => {
          expandedId = expanded ? null : l.id;
          rerender();
        }
      },
      check,
      el("span.lesson-row__id", null, l.id),
      el("span.lesson-row__title", null, l.title),
      el("span.lesson-row__chev", null, chevronIcon())
    ),
    expanded
      ? el(
          "div.lesson-row__body",
          null,
          el("div.lesson-detail", null, el("b", null, "Грамматика: "), l.grammar),
          el("div.lesson-detail", null, el("b", null, "Слова: "), l.vocab),
          el("div.lesson-detail", null, el("b", null, "Сценка: "), l.scene),
          el(
            "div.lc-actions",
            null,
            el(
              "button.btn.btn--small",
              { onClick: () => copyText(teacherPrompt(l, store.getState().lessonsDone)) },
              "Промпт учителя"
            ),
            el(
              "button.btn.btn--tint.btn--small",
              { onClick: () => copyText(geminiPrompt(l)) },
              "Промпт Gemini"
            )
          )
        )
      : null
  );
  return row;
}

function repeatCard() {
  return el(
    "div.card.repeat-card",
    null,
    el("div.lc-title", null, "Повтор с усложнением"),
    el(
      "div.rc-desc",
      null,
      "Экзамен 6.4 позади. Выбери блок — промпт проведёт повторный урок с поднятой планкой: 85% английского, развёрнутые ответы, темп быстрее."
    ),
    el(
      "div.block-chips",
      null,
      BLOCKS.map((b) =>
        el(
          `button.block-chip${b === repeatBlock ? ".active" : ""}`,
          {
            onClick: () => {
              repeatBlock = b;
              rerender();
            }
          },
          String(b)
        )
      )
    ),
    el(
      "div.lc-actions",
      null,
      el(
        "button.btn.btn--small",
        { onClick: () => copyText(repeatPrompt(repeatBlock)) },
        `Скопировать промпт повтора блока ${repeatBlock}`
      )
    )
  );
}

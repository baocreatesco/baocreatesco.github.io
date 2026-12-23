// Настройки (bottom-sheet из шестерёнки Планера): редакторы уровней, добавок,
// рангов; экспорт/импорт JSON и полный сброс.
import * as store from "../store.js";
import { el, openSheet, confirmDialog, copyText, toast } from "./components.js";
import { ADDON_COLORS, ZERO_RANK_NAME } from "../data/defaults.js";

export function openSettingsSheet() {
  const sheet = openSheet({
    title: "Настройки",
    render: (content) => renderSettings(content, () => sheet.refresh())
  });
}

function renderSettings(content, refresh) {
  const state = store.getState();

  /* ============ Уровни ============ */
  const levelsCard = el("div.set-card");
  for (const lvl of state.settings.levels) {
    levelsCard.append(
      el(
        "div.set-grid",
        null,
        el(
          "div.set-grid__row",
          null,
          el("input.field", {
            value: lvl.name,
            ariaLabel: "Название уровня",
            onChange: (e) => store.updateLevel(lvl.id, { name: e.target.value.trim() || lvl.name })
          }),
          el("input.field.field--num", {
            type: "number", inputmode: "numeric", min: "0", value: lvl.points,
            ariaLabel: "Очки уровня",
            onChange: (e) => store.updateLevel(lvl.id, { points: e.target.value })
          })
        ),
        el(
          "div.set-grid__row",
          null,
          el("input.field", {
            value: lvl.duration,
            ariaLabel: "Длительность",
            onChange: (e) => store.updateLevel(lvl.id, { duration: e.target.value })
          })
        ),
        el("textarea.field", {
          rows: 2,
          ariaLabel: "Описание уровня",
          onChange: (e) => store.updateLevel(lvl.id, { desc: e.target.value }),
          value: lvl.desc
        })
      )
    );
  }
  content.append(
    el("div.set-section", null, el("div.set-title", null, "Уровни дня · имя, очки, длительность, описание"), levelsCard,
      el("div.set-hint", null, "Три уровня — каркас системы, удалить их нельзя. «Пусто» всегда 0 очков."))
  );

  /* ============ Добавки ============ */
  const addonsCard = el("div.set-card");
  for (const a of state.settings.addons) {
    const dots = el(
      "div.dots",
      null,
      ADDON_COLORS.map((c) =>
        el(`button.dot.c-${c}${a.color === c ? ".sel" : ""}`, {
          ariaLabel: `Цвет ${c}`,
          onClick: () => {
            store.updateAddon(a.id, { color: c });
            refresh();
          }
        })
      )
    );
    addonsCard.append(
      el(
        "div.set-grid",
        null,
        el(
          "div.set-grid__row",
          null,
          el("input.field", {
            value: a.name,
            ariaLabel: "Название добавки",
            onChange: (e) => store.updateAddon(a.id, { name: e.target.value.trim() || a.name })
          }),
          el("input.field.field--num", {
            type: "number", inputmode: "numeric", min: "0", value: a.points,
            ariaLabel: "Очки добавки",
            onChange: (e) => store.updateAddon(a.id, { points: e.target.value })
          }),
          el("button.set-del", {
            ariaLabel: `Удалить добавку ${a.name}`,
            onClick: async () => {
              if (await confirmDialog(`Удалить добавку «${a.name}»?`, { confirmLabel: "Удалить", danger: true })) {
                store.removeAddon(a.id);
                refresh();
              }
            }
          }, "−")
        ),
        el(
          "div.set-grid__row",
          null,
          el("input.field", {
            value: a.defaultTime,
            placeholder: "Время по умолчанию, напр. 18:00",
            ariaLabel: "Время по умолчанию",
            onChange: (e) => store.updateAddon(a.id, { defaultTime: e.target.value.trim() })
          })
        ),
        dots
      )
    );
  }
  content.append(
    el(
      "div.set-section",
      null,
      el("div.set-title", null, "Добавки · плюсуются к уровню дня"),
      addonsCard,
      el(
        "div.lc-actions",
        null,
        el("button.btn.btn--tint.btn--small", {
          onClick: () => {
            store.addAddon();
            refresh();
          }
        }, "+ Добавить"),
        el("button.btn.btn--plain.btn--small", {
          onClick: async () => {
            if (await confirmDialog("Вернуть стандартные добавки «Клуб +2» и «Доп. урок +3»?\nСвои добавки будут удалены.", { confirmLabel: "Сбросить" })) {
              store.resetAddons();
              refresh();
            }
          }
        }, "Сбросить к стандартным")
      )
    )
  );

  /* ============ Ранги ============ */
  const ranksCard = el("div.set-card");
  ranksCard.append(
    el(
      "div.set-grid",
      null,
      el(
        "div.set-grid__row",
        null,
        el("input.field", { value: ZERO_RANK_NAME, disabled: true, ariaLabel: "Нулевой ранг" }),
        el("input.field.field--num", { value: "0", disabled: true, ariaLabel: "Порог нулевого ранга" })
      )
    )
  );
  state.settings.ranks.forEach((r, i) => {
    ranksCard.append(
      el(
        "div.set-grid",
        null,
        el(
          "div.set-grid__row",
          null,
          el("input.field", {
            value: r.name,
            ariaLabel: `Название ранга ${i + 1}`,
            onChange: (e) => store.updateRank(i, { name: e.target.value.trim() || r.name })
          }),
          el("input.field.field--num", {
            type: "number", inputmode: "numeric", min: "1", value: r.minPts,
            ariaLabel: `Порог ранга ${i + 1}`,
            onChange: (e) => store.updateRank(i, { minPts: e.target.value })
          })
        )
      )
    );
  });
  content.append(
    el("div.set-section", null,
      el("div.set-title", null, "Ранги недели · название и порог очков"),
      ranksCard,
      el("div.set-hint", null, `Неделя ниже первого порога — ранг «${ZERO_RANK_NAME}», он не редактируется.`))
  );

  /* ============ Данные ============ */
  content.append(
    el(
      "div.set-section",
      null,
      el("div.set-title", null, "Данные"),
      el(
        "div.lc-actions",
        null,
        el("button.btn.btn--tint.btn--small", {
          onClick: () => copyText(store.exportJSON(), "JSON скопирован в буфер")
        }, "Экспорт JSON"),
        el("button.btn.btn--tint.btn--small", { onClick: () => openImportSheet(refresh) }, "Импорт JSON"),
        el("button.btn.btn--danger.btn--small", {
          onClick: async () => {
            if (await confirmDialog("Стереть все данные и вернуть настройки по умолчанию?\nЭто действие необратимо.", { confirmLabel: "Стереть всё", danger: true })) {
              store.resetAll();
              refresh();
              toast("Данные сброшены");
            }
          }
        }, "Полный сброс")
      ),
      el("div.set-hint", null, "Экспорт кладёт полную копию данных в буфер обмена — сохрани её в заметки. Импорт заменяет все текущие данные.")
    )
  );
}

function openImportSheet(refreshParent) {
  const ta = el("textarea.field", { rows: 8, placeholder: "Вставь сюда JSON из экспорта…" });
  const importSheet = openSheet({
    title: "Импорт JSON",
    render: (content) => {
      content.append(
        ta,
        el("button.btn.btn--block", {
          style: "margin-top:12px",
          onClick: async () => {
            const text = ta.value.trim();
            if (!text) {
              toast("Поле пустое");
              return;
            }
            if (!(await confirmDialog("Заменить все текущие данные импортированными?", { confirmLabel: "Импортировать", danger: true }))) return;
            try {
              store.importJSON(text);
              importSheet.close();
              refreshParent();
              toast("Данные импортированы");
            } catch {
              toast("Не удалось прочитать JSON");
            }
          }
        }, "Импортировать")
      );
    }
  });
}

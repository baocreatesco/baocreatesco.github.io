// Общие UI-компоненты: el-хелпер, bottom-sheet, тост, конфетти,
// сегмент-контрол, диалог подтверждения, копирование в буфер.

/* ============ el: краткое создание DOM ============ */
// el("div.card", { onClick: fn, ariaLabel: "..." }, child1, child2, …)
export function el(spec, attrs, ...children) {
  const [tag, ...classes] = spec.split(".");
  const node = document.createElement(tag || "div");
  if (classes.length) node.className = classes.join(" ");
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === undefined || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (k === "class") {
        node.className += (node.className ? " " : "") + v;
      } else if (k === "html") {
        node.innerHTML = v;
      } else if (k === "value") {
        node.value = v;
      } else if (k in node && (k === "checked" || k === "disabled" || k === "readOnly")) {
        node[k] = v;
      } else {
        node.setAttribute(
          k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()),
          v === true ? "" : String(v)
        );
      }
    }
  }
  appendChildren(node, children);
  return node;
}

function appendChildren(node, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

const overlayRoot = () => document.getElementById("overlay-root");

/* ============ Bottom-sheet ============ */
// openSheet({ title, render(contentEl, api), onClose }) → { close, refresh, contentEl }
export function openSheet({ title = "", render, onClose }) {
  const content = el("div.sheet__content");
  const titleEl = el("div.sheet__title", null, title);
  const grabZone = el("div.sheet__grab-zone", null, el("div.sheet__grabber"));
  const sheet = el(
    "div.sheet",
    { role: "dialog", ariaModal: "true" },
    grabZone,
    titleEl,
    el("button.sheet__close", { ariaLabel: "Закрыть", onClick: () => api.close() }, "✕"),
    content
  );
  const backdrop = el("div.sheet-backdrop", { onClick: () => api.close() });
  const wrap = el("div.sheet-wrap", null, backdrop, sheet);
  overlayRoot().append(wrap);

  let closed = false;
  const api = {
    contentEl: content,
    close() {
      if (closed) return;
      closed = true;
      wrap.classList.remove("open");
      window.removeEventListener("keydown", onKey);
      setTimeout(() => wrap.remove(), 300);
      if (onClose) onClose();
    },
    refresh() {
      content.replaceChildren();
      render(content, api);
    },
    setTitle(t) {
      titleEl.textContent = t;
    }
  };

  const onKey = (e) => {
    if (e.key === "Escape") api.close();
  };
  window.addEventListener("keydown", onKey);

  // Свайп вниз за граббер закрывает шторку.
  let startY = null;
  grabZone.addEventListener("touchstart", (e) => {
    startY = e.touches[0].clientY;
  }, { passive: true });
  grabZone.addEventListener("touchmove", (e) => {
    if (startY === null) return;
    const dy = Math.max(0, e.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${dy}px)`;
  }, { passive: true });
  grabZone.addEventListener("touchend", (e) => {
    if (startY === null) return;
    const dy = e.changedTouches[0].clientY - startY;
    sheet.style.transform = "";
    if (dy > 70) api.close();
    startY = null;
  });

  api.refresh();
  requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add("open")));
  return api;
}

/* ============ Диалог подтверждения ============ */
export function confirmDialog(message, { confirmLabel = "Да", danger = false } = {}) {
  return new Promise((resolve) => {
    const finish = (val) => {
      wrap.classList.remove("open");
      setTimeout(() => wrap.remove(), 220);
      resolve(val);
    };
    const wrap = el(
      "div.dialog-wrap",
      null,
      el("div.dialog-backdrop", { onClick: () => finish(false) }),
      el(
        "div.dialog",
        { role: "alertdialog" },
        el("div.dialog__msg", null, message),
        el(
          "div.dialog__btns",
          null,
          el("button.btn.btn--tint", { onClick: () => finish(false) }, "Отмена"),
          el(
            `button.btn${danger ? ".btn--danger" : ""}`,
            { onClick: () => finish(true) },
            confirmLabel
          )
        )
      )
    );
    overlayRoot().append(wrap);
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add("open")));
  });
}

/* ============ Тост ============ */
let toastTimer = null;

export function toast(msg) {
  const root = document.getElementById("toast-root");
  root.replaceChildren();
  clearTimeout(toastTimer);
  const t = el("div.toast", null, msg);
  root.append(t);
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add("show")));
  toastTimer = setTimeout(() => {
    t.classList.remove("show");
    setTimeout(() => t.remove(), 260);
  }, 1900);
}

/* ============ Конфетти (чистый CSS + inline-стили) ============ */
const CONFETTI_COLORS = [
  "#4f8ef7", "#8b5cf6", "#34c759", "#ff9f0a", "#ff375f", "#40cbe0", "#ffd60a"
];

export function confetti() {
  const box = el("div.confetti-box");
  for (let i = 0; i < 54; i++) {
    const p = el("span.confetti-piece");
    p.style.left = Math.random() * 100 + "vw";
    p.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    p.style.animationDuration = 1.6 + Math.random() * 1.4 + "s";
    p.style.animationDelay = Math.random() * 0.5 + "s";
    p.style.width = 6 + Math.random() * 6 + "px";
    p.style.height = 10 + Math.random() * 8 + "px";
    box.append(p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3600);
}

/* ============ Сегмент-контрол ============ */
// items: [{ value, label }]
export function segmented(items, value, onChange) {
  const seg = el("div.seg", { role: "tablist" });
  for (const it of items) {
    const btn = el(
      "button.seg__btn",
      {
        role: "tab",
        ariaSelected: String(it.value === value),
        onClick: () => {
          if (it.value !== value) onChange(it.value);
        }
      },
      it.label
    );
    if (it.value === value) btn.classList.add("active");
    seg.append(btn);
  }
  return seg;
}

/* ============ Копирование в буфер ============ */
export async function copyText(text, msg = "Скопировано") {
  let ok = false;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch { /* упадём в фолбэк */ }
  }
  if (!ok) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.append(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
  }
  toast(ok ? msg : "Не удалось скопировать");
  return ok;
}

/* ============ Иконки ============ */
export function chevronIcon() {
  return el("span", {
    html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M9 5l7 7-7 7"/></svg>'
  }).firstChild;
}

export function checkIcon() {
  return el("span", {
    html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  }).firstChild;
}

/* ============ Горизонтальный свайп ============ */
export function attachHSwipe(node, onLeft, onRight) {
  let sx = null, sy = null;
  node.addEventListener("touchstart", (e) => {
    sx = e.touches[0].clientX;
    sy = e.touches[0].clientY;
  }, { passive: true });
  node.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    sx = sy = null;
    if (Math.abs(dx) > 52 && Math.abs(dy) < 46) {
      if (dx < 0) onLeft();
      else onRight();
    }
  });
}

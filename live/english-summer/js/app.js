// Входная точка: вкладки, оркестрация рендера, поздравление с рангом,
// смена дня, регистрация сервис-воркера.
import * as store from "./store.js";
import * as G from "./gamification.js";
import { toast, confetti } from "./ui/components.js";
import * as planner from "./ui/planner.js";
import * as program from "./ui/program.js";
import * as system from "./ui/system.js";
import * as extra from "./ui/extra.js";

const SCREENS = {
  system: { module: system, el: document.getElementById("screen-system") },
  planner: { module: planner, el: document.getElementById("screen-planner") },
  program: { module: program, el: document.getElementById("screen-program") },
  extra: { module: extra, el: document.getElementById("screen-extra") }
};

const TAB_ORDER = ["system", "planner", "program", "extra"];
let activeTab = "planner";

function setTab(tab) {
  if (!SCREENS[tab]) return;
  const prev = activeTab;
  activeTab = tab;
  SCREENS[tab].module.render(SCREENS[tab].el);
  for (const [name, s] of Object.entries(SCREENS)) {
    const isActive = name === tab;
    s.el.classList.toggle("active", isActive);
    if (isActive) {
      s.el.classList.remove("leave-left");
    } else if (name === prev) {
      // Уходящий экран уезжает в сторону, соответствующую направлению перехода.
      const dir = TAB_ORDER.indexOf(tab) > TAB_ORDER.indexOf(prev);
      s.el.classList.toggle("leave-left", dir);
    }
  }
  document.querySelectorAll("#tabbar .tab").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tab);
  });
  SCREENS[tab].el.scrollTop = 0;
}

function renderActive() {
  SCREENS[activeTab].module.render(SCREENS[activeTab].el);
}

/* ============ Инициализация ============ */

document.querySelectorAll("#tabbar .tab").forEach((btn) => {
  btn.addEventListener("click", () => setTab(btn.dataset.tab));
});

store.subscribe(renderActive);

store.onRankUp((rankName) => {
  toast(`Новый ранг недели: ${rankName}! 🎉`);
  confetti();
});

setTab("planner");

/* ============ Смена календарного дня ============ */
// Приложение может жить открытым через полночь: следим за сменой дня.
let lastDay = G.todayKey();

function checkDayChange() {
  const now = G.todayKey();
  if (now !== lastDay) {
    lastDay = now;
    planner.onDayChange(); // планер перескакивает на актуальную неделю (напр., Вс → Пн)
    renderActive();
  }
}

setInterval(checkDayChange, 30000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) checkDayChange();
});

/* ============ Сервис-воркер ============ */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* file:// или старый браузер — приложение работает и без офлайна */
    });
  });
}

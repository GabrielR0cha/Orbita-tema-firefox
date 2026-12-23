import { CORE_DEFAULTS, watchSettings } from "../../core/settings.js";
import { applyLook, systemDark } from "../../core/look.js";
import { createSky } from "../../core/sky.js";
import { el } from "../../core/dom.js";
import { goTo, hostOf, listTabs, moveTab } from "../../core/tabs.js";

const list = document.getElementById("list");
let tabs = [], selected = 0;

function render() {
  list.replaceChildren(...tabs.map((tab, i) => {
    const row = el("li", { id: `tab-${tab.id}`, role: "option", ariaSelected: String(i === selected) },
      el("span", { className: "number" }, String(i + 1)),
      el("span", { className: "text" },
        el("span", { className: "name" }, tab.title || hostOf(tab)),
        el("span", { className: "host" }, hostOf(tab) + (tab.pinned ? " · fixada" : ""))));
    row.classList.toggle("current", tab.active);
    row.addEventListener("click", () => { selected = i; open(); });
    return row;
  }));
  const current = list.children[selected];
  if (current) {
    list.setAttribute("aria-activedescendant", current.id);
    current.scrollIntoView({ block: "nearest" });
  }
}

async function open() {
  if (!tabs[selected]) return;
  await goTo(tabs[selected]);
  window.close();
}

// Com 10 abas ou mais, "1" pode ser o começo de "12": espera um instante.
let typed = "", timer = 0;
function typeDigit(digit) {
  clearTimeout(timer);
  typed += digit;
  if (Number(typed) > tabs.length) typed = digit;
  const n = Number(typed);
  if (n < 1 || n > tabs.length) { typed = ""; return; }
  selected = n - 1;
  render();
  if (n * 10 > tabs.length) open();
  else timer = setTimeout(open, 700);
}

let busy = false;
addEventListener("keydown", async e => {
  if (e.target.id === "settings" && e.key === "Enter") return;
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  if (/^[0-9]$/.test(e.key)) { e.preventDefault(); if (!busy) typeDigit(e.key); return; }
  const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
  if (!step && e.key !== "Enter" && e.key !== "Delete") return;
  e.preventDefault();
  if (busy || !tabs.length) return;
  clearTimeout(timer); typed = "";
  busy = true;
  try {
    if (step && e.shiftKey) {
      if (await moveTab(tabs, selected, step)) { selected += step; tabs = await listTabs(); }
    } else if (step) {
      selected = (selected + step + tabs.length) % tabs.length;
    } else if (e.key === "Enter") {
      return await open();
    } else {
      await browser.tabs.remove(tabs[selected].id);
      tabs.splice(selected, 1);
      // reindexa: as abas seguintes andaram uma posição
      tabs.forEach((t, i) => { if (i >= selected) t.index--; });
      selected = Math.min(selected, tabs.length - 1);
    }
    render();
  } finally { busy = false; }
});

document.getElementById("settings").addEventListener("click", async () => {
  await browser.tabs.create({ url: browser.runtime.getURL("pages/home/home.html#ajustes") });
  window.close();
});

const sky = createSky(document.getElementById("sky"));
let settings = CORE_DEFAULTS;
function apply(next) { settings = next; sky.configure(settings, applyLook(settings)); }
watchSettings(CORE_DEFAULTS, apply);
systemDark().addEventListener("change", () => apply(settings));

tabs = await listTabs();
selected = Math.max(0, tabs.findIndex(tab => tab.active));
render();
list.focus();

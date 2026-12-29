// Janela de navegador simulada: abas, atalhos e a lista "Experimente".
import { CORE_DEFAULTS } from "./src/core/settings.js";
import { accentOf, resolveMode, systemDark } from "./src/core/look.js";
import { el } from "./src/core/dom.js";

const $ = id => document.getElementById(id);
const STORE = "orbita-demo";
const read = () => JSON.parse(localStorage.getItem(STORE) ?? "{}");

if (!localStorage.getItem(STORE)) {
  localStorage.setItem(STORE, JSON.stringify({
    city: { name: "São Paulo", latitude: -23.55, longitude: -46.63 },
    favorites: [
      { id: "1", name: "Música", url: "https://musica.example/", type: "ringed", color: "gold", size: "large", x: 0.8, y: 0.28 },
      { id: "2", name: "Código", url: "https://codigo.example/", type: "star", color: "blue", size: "medium", x: 0.22, y: 0.4 },
      { id: "3", name: "E-mail", url: "https://email.example/", type: "gas", color: "coral", size: "medium", x: 0.6, y: 0.14 }
    ]
  }));
}

// ---------- abas ----------
const page = (id, title, host) => ({ id, title, url: `https://${host}/`, pinned: false, hidden: false });
let tabs = [
  { id: 1, title: "Início", url: "moz-extension://orbita/", home: true, pinned: false, hidden: false },
  page(2, "E-mail", "email.example"),
  page(3, "Código do projeto", "codigo.example"),
  page(4, "Documentação", "docs.example"),
  page(5, "Música", "musica.example")
];
let activeId = 1, nextId = 6;
const activeIndex = () => tabs.findIndex(tab => tab.id === activeId);

function render() {
  const active = tabs[activeIndex()];
  $("tabs").replaceChildren(...tabs.map(tab => {
    const button = el("button", { type: "button", className: "tab", role: "tab", ariaSelected: String(tab.id === activeId) }, tab.title);
    button.addEventListener("click", () => activate(tab.id));
    return button;
  }));
  $("address").textContent = active.home ? "Pesquise ou digite um endereço" : new URL(active.url).hostname;
  $("home").hidden = !active.home;
  $("page").hidden = Boolean(active.home);
  $("page-title").textContent = active.title;
}
function activate(id) { activeId = id; render(); }
function step(by) { activate(tabs[(activeIndex() + by + tabs.length) % tabs.length].id); }

const tabsApi = {
  query: async () => tabs.map((tab, index) => ({ ...tab, index, active: tab.id === activeId })),
  update: async id => activate(id),
  async move(id, { index }) {
    const [tab] = tabs.splice(tabs.findIndex(t => t.id === id), 1);
    tabs.splice(index, 0, tab);
    render();
  },
  async remove(id) {
    const index = tabs.findIndex(tab => tab.id === id);
    tabs = tabs.filter(tab => tab.id !== id);
    if (!tabs.length) tabs.push({ id: nextId++, title: "Início", url: "moz-extension://orbita/", home: true, pinned: false, hidden: false });
    if (id === activeId) activeId = tabs[Math.min(index, tabs.length - 1)].id;
    render();
  },
  async create() { openSettings(); }
};

// ---------- painel e ajustes ----------
let openedWithPanel = false;
function openPanel() {
  $("panel").src = "src/pages/panel/panel.html";
  $("panel").hidden = false;
}
function closePanel() {
  $("panel").hidden = true;
  $("panel").src = "about:blank";
  window.focus();
}
$("panel").addEventListener("load", () => {
  const body = $("panel").contentDocument?.body;
  if ($("panel").hidden || !body) return;
  new ResizeObserver(() => { $("panel").style.height = `${body.offsetHeight}px`; }).observe(body);
  $("panel").contentWindow.focus();
});
function openSettings() {
  closePanel();
  const home = tabs.find(tab => tab.home);
  if (home) activate(home.id);
  $("home").contentDocument.getElementById("open-settings").click();
}

// ---------- experimente ----------
function done(task) {
  const item = document.querySelector(`[data-task="${task}"]`);
  if (item.classList.contains("done")) return;
  item.classList.add("done");
  const left = document.querySelectorAll("[data-task]:not(.done)").length;
  say(left ? `Feito. ${left === 1 ? "Falta 1" : `Faltam ${left}`}.` : "Você já sabe usar a Órbita.");
}
function say(text) { $("message").textContent = text; }

const actions = {
  next() { step(1); done("next"); },
  previous() { step(-1); done("next"); },
  number(n) { if (tabs[n - 1]) { activate(tabs[n - 1].id); done("number"); } },
  panel() { if ($("panel").hidden) openPanel(); else closePanel(); openedWithPanel = true; },
  settings: openSettings
};
for (const button of document.querySelectorAll("[data-run]")) {
  button.addEventListener("click", () => actions[button.dataset.run](Number(button.dataset.value)));
}

function shortcut(event) {
  if (event.key === "Escape" && !$("panel").hidden) return closePanel();
  if (!event.altKey || !event.shiftKey) return;
  const digit = /^Digit([1-9])$/.exec(event.code)?.[1];
  const run = digit ? () => actions.number(Number(digit))
    : { ArrowRight: actions.next, ArrowLeft: actions.previous, ArrowUp: actions.panel }[event.code];
  if (!run) return;
  event.preventDefault();
  event.stopPropagation();
  run();
}
addEventListener("keydown", shortcut);
$("panel-button").addEventListener("click", actions.panel);
$("browser").addEventListener("pointerdown", event => {
  if (!$("panel").hidden && !event.target.closest("#panel-button")) closePanel();
});

// ---------- aparência ----------
let lastMode = read().mode ?? CORE_DEFAULTS.mode;
function applyLook() {
  const settings = { ...CORE_DEFAULTS, ...read() };
  const mode = resolveMode(settings.mode, systemDark().matches), { accent, select } = accentOf(settings.accent, mode);
  const root = document.documentElement;
  root.dataset.mode = mode;
  root.dataset.font = settings.font;
  root.style.setProperty("--accent", accent);
  root.style.setProperty("--select", select);
  $("favicon").href = `src/assets/logo/${mode}.svg`;
  $("bars").style.backgroundImage = settings.themeOn
    ? `url(src/assets/sky/${mode}/${settings.moving && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "stars" : "stars-still"}.png)` : "none";
  if (settings.mode !== lastMode) { lastMode = settings.mode; done("mode"); }
}
systemDark().addEventListener("change", applyLook);

// Chamado pelas páginas dentro da janela simulada (shim.js).
window.orbitaDemo = {
  tabsApi: {
    ...tabsApi,
    async update(id) { activate(id); if (openedWithPanel) done("panel"); }
  },
  settingsChanged: applyLook, shortcut, closePanel, say
};

applyLook();
render();
$("home").src = "src/pages/home/home.html";

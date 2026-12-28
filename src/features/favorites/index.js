import { el, icon } from "../../core/dom.js";
import { createBody } from "./body.js";
import { createForm } from "./form.js";
import { MAX_FAVORITES, clampPosition, freePosition, nextStyle, readFavorites } from "./favorites.js";

const DRAG_AFTER = 5; // pixels: abaixo disso é um clique
const KEY_STEP = 0.02;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export default {
  id: "favorites",
  region: "sky",
  enabledBy: "showFavorites",
  settings: [
    { section: "favorites", key: "showFavorites", type: "switch", label: "Mostrar favoritos no céu", default: true },
    { section: "favorites", key: "showFavoriteNames", type: "switch", label: "Nomes sempre visíveis", default: true, sub: true }
  ],

  mount({ root }) {
    const store = browser.storage.local;
    let favorites = [], saving = Promise.resolve();

    // Uma gravação por vez, sempre sobre o que está salvo: outra aba pode ter mudado a lista.
    function change(edit) {
      saving = saving.then(async () => {
        const saved = readFavorites((await store.get("favorites")).favorites);
        await store.set({ favorites: edit(saved) });
      }).catch(error => console.error("Não consegui salvar os favoritos:", error));
    }
    const place = ({ id, x, y }) => change(list => list.map(f => f.id === id ? { ...f, x, y } : f));

    const form = createForm({
      onSave: favorite => change(list => favorite.id
        ? list.map(f => f.id === favorite.id ? { ...favorite, x: f.x, y: f.y } : f)
        : [...list, { ...favorite, ...freePosition(list), id: crypto.randomUUID() }].slice(0, MAX_FAVORITES)),
      onRemove: id => change(list => list.filter(f => f.id !== id))
    });
    const add = el("button", { type: "button", className: "add" }, icon("plus"), "Novo favorito");
    add.addEventListener("click", () => form.open(nextStyle(favorites.length)));
    const list = el("ul", { ariaLabel: "Favoritos" });
    root.append(list, add, form.dialog);

    function createItem(favorite, index) {
      const link = el("a", { href: favorite.url, title: favorite.url, draggable: false },
        createBody(favorite), el("span", { className: "name" }, favorite.name));
      link.dataset.id = favorite.id;
      const edit = el("button", { type: "button", className: "edit", title: "Editar", ariaLabel: `Editar ${favorite.name}` }, icon("pencil"));
      edit.addEventListener("click", () => form.open(favorite));
      const item = el("li", {}, link, edit);
      item.style.setProperty("--delay", `${-index * 1.7}s`); // cada um flutua no seu tempo

      function move(x, y) {
        favorite.x = clampPosition(x);
        favorite.y = clampPosition(y);
        item.style.setProperty("--x", favorite.x);
        item.style.setProperty("--y", favorite.y);
      }
      move(favorite.x, favorite.y);

      let start = null, dragged = false;
      link.addEventListener("pointerdown", event => {
        dragged = false;
        if (event.button === 0) start = { px: event.clientX, py: event.clientY, x: favorite.x, y: favorite.y };
      });
      link.addEventListener("pointermove", event => {
        if (!start) return;
        const dx = event.clientX - start.px, dy = event.clientY - start.py;
        // Em telas estreitas os favoritos ficam em fila e não têm posição própria.
        if (!dragged && (Math.hypot(dx, dy) < DRAG_AFTER || getComputedStyle(item).position !== "absolute")) return;
        if (!dragged) { dragged = true; link.setPointerCapture(event.pointerId); item.classList.add("dragging"); }
        move(start.x + dx / root.clientWidth, start.y + dy / root.clientHeight);
      });
      const drop = () => {
        if (start && dragged) place(favorite);
        start = null;
        item.classList.remove("dragging");
      };
      link.addEventListener("pointerup", drop);
      link.addEventListener("pointercancel", drop);
      link.addEventListener("click", event => { if (dragged) event.preventDefault(); });
      link.addEventListener("dragstart", event => event.preventDefault());
      link.addEventListener("keydown", event => {
        dragged = false; // Enter depois de arrastar ainda abre
        const step = event.shiftKey && ARROWS[event.key];
        if (!step) return;
        event.preventDefault();
        move(favorite.x + step[0] * KEY_STEP, favorite.y + step[1] * KEY_STEP);
        place(favorite);
      });
      return item;
    }

    function render(saved) {
      const next = readFavorites(saved);
      // Mover já atualizou a tela: não redesenha, para não perder o foco nem o arrasto.
      if (JSON.stringify(next) === JSON.stringify(favorites)) return;
      const focused = list.contains(document.activeElement) ? document.activeElement.dataset.id : null;
      favorites = next;
      list.replaceChildren(...favorites.map(createItem));
      if (focused) list.querySelector(`[data-id="${CSS.escape(focused)}"]`)?.focus();
      add.disabled = favorites.length >= MAX_FAVORITES;
      add.title = add.disabled ? `O céu comporta ${MAX_FAVORITES} favoritos` : "";
    }
    store.get("favorites").then(({ favorites: saved }) => render(saved));
    browser.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.favorites) render(changes.favorites.newValue);
    });

    return {
      update(settings) {
        root.classList.toggle("moving", settings.moving);
        root.classList.toggle("names", settings.showFavoriteNames);
      }
    };
  }
};

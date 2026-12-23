// CPU, memória, disco e bateria. Quem lê é o programa em native/, porque o
// Firefox não dá esses dados a extensões.
import { el } from "../../core/dom.js";
import { rowsOf } from "./rows.js";

const HOST = "orbita_computador";

export default {
  id: "computer",
  region: "bottom-right",
  enabledBy: "showComputer",
  settings: [
    { section: "home", key: "showComputer", type: "switch", label: "Computador", default: true },
    { section: "home", key: "showComputerDetails", type: "switch", label: "Barras e disco sempre visíveis", default: false, sub: true }
  ],

  mount({ root }) {
    const list = el("dl", { tabIndex: 0, ariaLabel: "Computador", hidden: true });
    const status = el("p", { className: "hint" });
    let port = null;
    root.append(list);

    function show(stats) {
      list.replaceChildren(...rowsOf(stats).flatMap(({ label, value, percent, detail }) => {
        const more = detail ? "more" : "", fill = el("span");
        fill.style.width = `${percent}%`;
        return [
          el("dt", { className: more }, label),
          el("dd", { className: more }, value),
          el("div", { className: "bar more" }, fill)
        ];
      }));
      list.hidden = false;
      status.textContent = "Leitor conectado.";
    }

    return {
      update: settings => list.classList.toggle("pinned", settings.showComputerDetails),
      activate() {
        const current = port = browser.runtime.connectNative(HOST);
        current.onMessage.addListener(show);
        current.onDisconnect.addListener(() => {
          if (port !== current) return;
          port = null;
          list.hidden = true;
          status.textContent = "Leitor não encontrado. Rode o orbita_computador.py e abra uma nova aba.";
        });
      },
      deactivate() {
        port?.disconnect();
        port = null;
        status.textContent = "";
      },
      renderSettings: container => container.append(status)
    };
  }
};

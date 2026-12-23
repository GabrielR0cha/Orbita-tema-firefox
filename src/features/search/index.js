import { el } from "../../core/dom.js";

export default {
  id: "search",
  region: "center",
  enabledBy: "showSearch",
  settings: [
    { section: "home", key: "showSearch", type: "switch", label: "Busca", default: true }
  ],

  mount({ root }) {
    const input = el("input", { type: "search", placeholder: "Pesquisar na web", ariaLabel: "Pesquisar na web", autocomplete: "off" });
    const form = el("form", {}, input);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const text = input.value.trim();
      if (text) browser.search.query({ text, disposition: "CURRENT_TAB" });
    });
    root.append(form);
  }
};

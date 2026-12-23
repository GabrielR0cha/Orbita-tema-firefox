import { el } from "../../core/dom.js";

export default {
  id: "notes",
  region: "top-left",
  enabledBy: "showNotes",
  settings: [
    { section: "home", key: "showNotes", type: "switch", label: "Notas", default: false }
  ],

  mount({ root }) {
    const field = el("textarea", { placeholder: "Escreva algo para lembrar", spellcheck: false });
    root.append(el("label", {}, "Notas", field));

    let timer = 0;
    function save() {
      clearTimeout(timer);
      timer = 0;
      return browser.storage.local.set({ note: field.value });
    }
    field.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(save, 400); });
    addEventListener("pagehide", () => { if (timer) save(); });

    browser.storage.local.get("note").then(({ note = "" }) => { field.value = note; });
    browser.storage.onChanged.addListener(({ note }) => {
      if (note && document.activeElement !== field) field.value = note.newValue ?? "";
    });
  }
};

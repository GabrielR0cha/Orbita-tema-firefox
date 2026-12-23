// Central de ajustes, desenhada a partir dos campos declarados em core/settings.js
// e em cada funcionalidade.
import { SECTIONS, resetSettings, saveSetting } from "../../core/settings.js";
import { el } from "../../core/dom.js";

const $ = id => document.getElementById(id);

const renderers = {
  switch({ key, label, sub }) {
    const input = el("input", { type: "checkbox", name: key });
    input.addEventListener("change", () => saveSetting(key, input.checked));
    return el("label", { className: sub ? "switch sub" : "switch" }, el("span", {}, label), input);
  },
  choice({ key, label, options }) {
    return el("fieldset", { className: "seg" }, el("legend", {}, label), ...options.map(([value, text]) => {
      const input = el("input", { type: "radio", name: key, value });
      input.addEventListener("change", () => saveSetting(key, value));
      return el("label", {}, input, el("span", {}, text));
    }));
  },
  action({ label, action }, actions) {
    const button = el("button", { type: "button" }, label);
    button.addEventListener("click", actions[action]);
    return button;
  }
};

export function createSettingsPanel({ fields, defaults, mounted, actions }) {
  const dialog = $("settings");

  for (const { id, title } of SECTIONS) {
    const section = el("section", {}, el("h2", {}, title));
    section.append(...fields.filter(f => f.section === id).map(f => renderers[f.type](f, actions)));
    for (const { feature, instance } of mounted) {
      if (feature.settings?.[0]?.section === id) instance.renderSettings?.(section);
    }
    $("sections").append(section);
  }

  /** `focus` é um seletor opcional do campo que deve receber o cursor. */
  function open(focus) {
    if (!dialog.open) {
      document.body.classList.add("settings-open"); // a home encolhe para continuar visível
      dialog.showModal();
    }
    if (focus) dialog.querySelector(focus)?.focus();
  }

  $("open-settings").addEventListener("click", () => open());
  $("close-settings").addEventListener("click", () => dialog.close());
  $("reset").addEventListener("click", () => resetSettings(defaults));
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => document.body.classList.remove("settings-open"));

  return {
    open,
    update(settings) {
      for (const input of dialog.querySelectorAll("input[name]")) {
        const value = settings[input.name];
        input.checked = input.type === "checkbox" ? value : input.value === value;
      }
    }
  };
}

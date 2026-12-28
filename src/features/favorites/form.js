import { el } from "../../core/dom.js";
import { createBody } from "./body.js";
import { COLORS, SIZES, TYPES, normalizeUrl, siteName } from "./favorites.js";

/** Janela para criar ou editar um favorito. */
export function createForm({ onSave, onRemove }) {
  let current = null;
  const title = el("h2", { id: "favorite-title" });
  const preview = el("div", { className: "preview" });
  const url = el("input", { id: "favorite-url", placeholder: "exemplo.com", autocomplete: "off", spellcheck: false, inputMode: "url" });
  const name = el("input", { id: "favorite-name", placeholder: "Opcional", autocomplete: "off", maxLength: 40 });
  const message = el("p", { className: "hint", ariaLive: "polite" });
  const remove = el("button", { type: "button", className: "remove" });
  const cancel = el("button", { type: "button" }, "Cancelar");

  const choice = (key, label, options, draw) =>
    el("fieldset", { className: `pick ${key}` }, el("legend", {}, label), ...options.map(([value, text]) =>
      el("label", { title: text }, el("input", { type: "radio", name: key, value, ariaLabel: text }), draw(value, text))));

  const form = el("form", {},
    title, preview,
    el("label", { htmlFor: "favorite-url" }, "Endereço"), url, message,
    el("label", { htmlFor: "favorite-name" }, "Nome"), name,
    choice("type", "Tipo", TYPES, (type, text) =>
      el("span", {}, createBody({ type, color: "silver", size: "small" }), text)),
    choice("color", "Cor", COLORS, color => {
      const swatch = el("span", { className: "swatch" });
      swatch.dataset.color = color;
      return swatch;
    }),
    choice("size", "Tamanho", SIZES, (size, text) => el("span", {}, text)),
    el("div", { className: "actions" }, remove, cancel, el("button", { className: "save" }, "Salvar")));
  const dialog = el("dialog", { className: "favorite-dialog" }, form);
  dialog.setAttribute("aria-labelledby", title.id);

  const style = () => ({ type: form.elements.type.value, color: form.elements.color.value, size: form.elements.size.value });
  const draw = () => {
    const { type, color, size } = style();
    // Os tipos aparecem já na cor escolhida.
    for (const body of form.querySelectorAll(".pick.type .body")) body.dataset.color = color;
    preview.replaceChildren(createBody({ type, color, size }));
  };
  const askAgain = asking => {
    remove.dataset.asking = asking ? "yes" : "";
    remove.textContent = asking ? "Confirmar" : "Apagar";
  };

  form.addEventListener("change", draw);
  url.addEventListener("input", () => { message.textContent = ""; });
  form.addEventListener("submit", event => {
    event.preventDefault();
    const address = normalizeUrl(url.value);
    if (!address) {
      message.textContent = "Digite o endereço de um site, como exemplo.com.";
      url.focus();
      return;
    }
    onSave({ ...current, ...style(), url: address, name: name.value.trim() || siteName(address) });
    dialog.close();
  });
  cancel.addEventListener("click", () => dialog.close());
  remove.addEventListener("click", () => {
    if (!remove.dataset.asking) return askAgain(true);
    onRemove(current.id);
    dialog.close();
  });
  remove.addEventListener("blur", () => askAgain(false));

  return {
    dialog,
    /** Sem `id`, é um favorito novo. */
    open(favorite) {
      current = favorite;
      title.textContent = favorite.id ? "Editar favorito" : "Novo favorito";
      url.value = favorite.url ?? "";
      name.value = favorite.name ?? "";
      for (const key of ["type", "color", "size"]) form.elements[key].value = favorite[key];
      message.textContent = "";
      remove.hidden = !favorite.id;
      askAgain(false);
      draw();
      dialog.showModal();
      url.focus();
    }
  };
}

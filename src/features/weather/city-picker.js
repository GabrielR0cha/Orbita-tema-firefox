import { el } from "../../core/dom.js";
import { searchCities } from "./open-meteo.js";

/** Busca de cidade, mostrada nos ajustes. */
export function createCityPicker(onPick) {
  const input = el("input", { id: "city", autocomplete: "off" });
  const message = el("p", { className: "hint", ariaLive: "polite" });
  const results = el("div", { className: "results" });
  const form = el("form", { className: "city-form" },
    el("label", { htmlFor: "city" }, "Cidade"),
    el("div", { className: "line" }, input, el("button", {}, "Buscar")));

  function option(city) {
    const button = el("button", { type: "button" }, [city.name, city.admin1, city.country].filter(Boolean).join(", "));
    button.addEventListener("click", async () => {
      await onPick(city);
      results.replaceChildren();
      message.textContent = `Mostrando ${city.name}.`;
    });
    return button;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    results.replaceChildren();
    const name = input.value.trim();
    if (!name) { message.textContent = "Digite o nome da cidade."; return; }
    message.textContent = "Buscando…";
    try {
      const cities = await searchCities(name);
      message.textContent = cities.length ? "Escolha a sua:" : "Nenhuma cidade encontrada. Confira o nome.";
      results.replaceChildren(...cities.map(option));
    } catch {
      message.textContent = "Não consegui buscar agora. Verifique a internet e tente de novo.";
    }
  });
  return [form, message, results];
}

import { el, icon } from "../../core/dom.js";
import { createCityPicker } from "./city-picker.js";
import { describe } from "./conditions.js";
import { fetchForecast } from "./open-meteo.js";

const MINUTE = 60e3;
const REFRESH_AFTER = 30 * MINUTE;
const DISCARD_AFTER = 6 * 60 * MINUTE; // previsão velha demais não aparece
const degrees = value => `${Math.round(value)}°`;

export default {
  id: "weather",
  region: "bottom-left",
  enabledBy: "showWeather",
  settings: [
    { section: "weather", key: "showWeather", type: "switch", label: "Mostrar clima", default: true },
    { section: "weather", key: "showDays", type: "switch", label: "Previsão de 3 dias sempre visível", default: false, sub: true }
  ],

  mount({ root, openSettings }) {
    const store = browser.storage.local;
    const card = el("div", { className: "forecast", tabIndex: 0, ariaLabel: "Previsão do tempo", hidden: true });
    const ask = el("button", { type: "button", hidden: true }, "Definir cidade");
    let timer = 0;
    ask.addEventListener("click", () => openSettings("#city"));
    root.append(card, ask);

    function show(city, data) {
      ask.hidden = Boolean(city);
      card.hidden = !data;
      if (!data) return;
      const { temperature_2m: now, weather_code: code, is_day: isDay } = data.current;
      const [name, text] = describe(code);
      const { time, weather_code: codes, temperature_2m_min: min, temperature_2m_max: max } = data.daily;
      const days = time.slice(1, 4).map((day, k) => {
        const i = k + 1, weekday = new Date(`${day}T12:00`).toLocaleDateString("pt-BR", { weekday: "short" });
        return el("li", {}, weekday.replace(".", ""), icon(...describe(codes[i])), el("b", {}, degrees(max[i])), ` ${degrees(min[i])}`);
      });
      card.replaceChildren(
        el("div", { className: "now" },
          icon(name === "sun" && !isDay ? "moon" : name),
          el("div", {}, el("p", { className: "temperature" }, degrees(now)), el("p", { className: "text" }, `${text} em ${city.name}`))),
        el("ol", { className: "more" }, ...days));
    }

    async function refresh() {
      const { city, weather } = await store.get(["city", "weather"]);
      const age = Date.now() - (weather?.at ?? 0);
      show(city, age < DISCARD_AFTER ? weather.data : null);
      if (!city || age < REFRESH_AFTER) return;
      try {
        const data = await fetchForecast(city);
        await store.set({ weather: { at: Date.now(), data } });
        show(city, data);
      } catch (error) { console.warn("Clima indisponível:", error); }
    }
    browser.storage.onChanged.addListener(({ city }) => { if (city) refresh(); });

    // Duas casas dão cerca de 1 km de precisão: basta para a previsão.
    const pickCity = city => store.set({
      city: { name: city.name, latitude: Number(city.latitude.toFixed(2)), longitude: Number(city.longitude.toFixed(2)) },
      weather: null
    });

    return {
      update: settings => card.classList.toggle("pinned", settings.showDays),
      activate() { refresh(); timer = setInterval(refresh, 5 * MINUTE); },
      deactivate: () => clearInterval(timer),
      renderSettings: container => container.append(...createCityPicker(pickCity))
    };
  }
};

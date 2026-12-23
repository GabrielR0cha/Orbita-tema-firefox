import { el } from "../../core/dom.js";

export default {
  id: "clock",
  region: "center",
  settings: [
    { section: "home", key: "showDate", type: "switch", label: "Data", default: true },
    { section: "home", key: "showSeconds", type: "switch", label: "Segundos no relógio", default: false }
  ],

  mount({ root }) {
    const time = el("time"), date = el("p");
    let seconds = false, timer = 0;
    root.append(time, date);

    function tick() {
      clearTimeout(timer);
      const now = new Date(), step = seconds ? 1000 : 60000;
      time.textContent = now.toLocaleTimeString("pt-BR", {
        hour: "2-digit", minute: "2-digit", second: seconds ? "2-digit" : undefined
      });
      date.textContent = now.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
      timer = setTimeout(tick, step - now % step + 20); // acorda só na virada
    }

    return {
      update(settings) {
        seconds = settings.showSeconds;
        date.hidden = !settings.showDate;
        tick();
      },
      activate: tick,
      deactivate: () => clearTimeout(timer)
    };
  }
};

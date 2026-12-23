import { asset, svg } from "../../core/dom.js";

export default {
  id: "logo",
  region: "top-left",
  enabledBy: "showLogo",
  settings: [
    { section: "home", key: "showLogo", type: "switch", label: "Logo", default: true }
  ],

  mount({ root }) {
    const file = asset("logo/wordmark.svg");
    const logo = svg("0 0 1210 480", [
      { href: `${file}#orbit`, className: "orbit" },
      { href: `${file}#star`, className: "star" }
    ]);
    logo.setAttribute("role", "img");
    logo.setAttribute("aria-label", "Órbita");
    root.append(logo);
  }
};

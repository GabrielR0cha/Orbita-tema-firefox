import { FEATURES } from "../../features/index.js";
import { CORE_FIELDS, defaultsOf, saveSetting, watchSettings } from "../../core/settings.js";
import { applyLook, systemDark } from "../../core/look.js";
import { createSky } from "../../core/sky.js";
import { asset, icon } from "../../core/dom.js";
import { mountFeatures } from "./features.js";
import { createSettingsPanel } from "./settings-panel.js";

const fields = [...CORE_FIELDS, ...FEATURES.flatMap(feature => feature.settings ?? [])];
const defaults = defaultsOf(fields);
const sky = createSky(document.getElementById("sky"), { stars: 260, fps: 20 });
let settings = defaults;

const features = mountFeatures({ openSettings: focus => panel.open(focus) });
const panel = createSettingsPanel({
  fields, defaults, mounted: features.mounted,
  actions: {
    async fireMeteor() {
      if (!settings.moving) await saveSetting("moving", true);
      setTimeout(sky.fire, settings.moving ? 0 : 100);
    }
  }
});
document.getElementById("open-settings").prepend(icon("gear"));

function apply(next) {
  settings = next;
  const mode = applyLook(settings);
  document.querySelector("link[rel=icon]").href = asset(`logo/${mode}.svg`);
  sky.configure(settings, mode);
  panel.update(settings);
  features.update(settings);
}

watchSettings(defaults, apply);
systemDark().addEventListener("change", () => apply(settings));
if (location.hash === "#ajustes") panel.open();

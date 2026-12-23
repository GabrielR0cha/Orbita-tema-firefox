// Monta as funcionalidades na página e avisa quando mudam ou saem de cena.
import { FEATURES } from "../../features/index.js";
import { el } from "../../core/dom.js";

export function mountFeatures(context) {
  const mounted = [];
  for (const feature of FEATURES) {
    const root = el("div", { className: `feature-${feature.id}`, hidden: true });
    document.querySelector(`[data-region="${feature.region}"]`).append(root);
    // Um erro em uma funcionalidade não pode derrubar as outras.
    try { mounted.push({ feature, root, active: false, instance: feature.mount({ ...context, root }) ?? {} }); }
    catch (error) { console.error(`Funcionalidade "${feature.id}" falhou ao iniciar:`, error); }
  }

  let settings = null;
  function sync(settingsChanged) {
    for (const item of mounted) {
      const { feature, instance } = item;
      const enabled = !feature.enabledBy || settings[feature.enabledBy];
      const active = enabled && !document.hidden;
      try {
        item.root.hidden = !enabled;
        if (settingsChanged) instance.update?.(settings);
        if (active !== item.active) {
          item.active = active;
          if (active) instance.activate?.();
          else instance.deactivate?.();
        }
      } catch (error) { console.error(`Funcionalidade "${feature.id}" falhou:`, error); }
    }
  }
  document.addEventListener("visibilitychange", () => { if (settings) sync(false); });

  return {
    mounted,
    update(next) { settings = next; sync(true); }
  };
}

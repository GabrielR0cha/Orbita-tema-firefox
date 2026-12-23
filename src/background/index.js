import { CORE_DEFAULTS, watchSettings } from "../core/settings.js";
import { systemDark } from "../core/look.js";
import { goTo, listTabs } from "../core/tabs.js";
import { applyTheme, rememberSystem } from "./theme.js";

async function switchTab(step) {
  const tabs = await listTabs();
  const next = tabs[(tabs.findIndex(tab => tab.active) + step + tabs.length) % tabs.length];
  if (next) await goTo(next);
}

async function goToNumber(number) {
  const tab = (await listTabs())[number - 1];
  if (tab) await goTo(tab);
}

browser.commands.onCommand.addListener(command => {
  if (command === "previous-tab") return switchTab(-1);
  if (command === "next-tab") return switchTab(1);
  if (command.startsWith("tab-")) return goToNumber(Number(command.slice("tab-".length)));
});

browser.runtime.onMessage.addListener(async message => {
  if (typeof message?.systemDark !== "boolean") return;
  await rememberSystem(message.systemDark);
  await applyTheme();
});

browser.runtime.onStartup.addListener(applyTheme);
browser.runtime.onInstalled.addListener(applyTheme);
systemDark().addEventListener("change", applyTheme);
watchSettings(CORE_DEFAULTS, applyTheme);

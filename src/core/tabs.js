// Lista e movimenta as abas da janela atual. Usado pelo painel e pelos atalhos.

export async function listTabs() {
  return (await browser.tabs.query({ currentWindow: true }))
    .filter(tab => !tab.hidden)
    .sort((a, b) => a.index - b.index);
}

export const goTo = tab => browser.tabs.update(tab.id, { active: true });

/** Troca a aba de lugar com a vizinha. Fixadas e normais não se misturam. */
export async function moveTab(tabs, index, step) {
  const tab = tabs[index], neighbor = tabs[index + step];
  if (!tab || !neighbor || tab.pinned !== neighbor.pinned) return false;
  await browser.tabs.move(tab.id, { index: neighbor.index });
  return true;
}

export function hostOf(tab) {
  try {
    const url = new URL(tab.url);
    return url.protocol.startsWith("http") ? url.hostname.replace(/^www\./, "") : "Firefox";
  } catch { return "Firefox"; }
}

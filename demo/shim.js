// Faz o papel da API de extensões do Firefox dentro da demonstração, para as páginas
// de src/ rodarem sem alteração. As abas são as da janela simulada, em demo.js.
(() => {
  const STORE = "orbita-demo", GB = 1024 ** 3, demo = parent.orbitaDemo, listeners = [];
  const read = () => JSON.parse(localStorage.getItem(STORE) ?? "{}");

  function commit(next) {
    const before = read();
    localStorage.setItem(STORE, JSON.stringify(next));
    notify(before, next);
    demo.settingsChanged();
  }
  function notify(before, after) {
    const changes = {};
    for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) changes[key] = { oldValue: before[key], newValue: after[key] };
    }
    if (Object.keys(changes).length) listeners.forEach(listener => listener(changes, "local"));
  }
  addEventListener("storage", event => {
    if (event.key === STORE) notify(JSON.parse(event.oldValue ?? "{}"), JSON.parse(event.newValue ?? "{}"));
  });

  function fakeComputer() {
    let onMessage = () => {}, timer = 0;
    const send = () => onMessage({
      cpu: 12 + Math.random() * 14, memUsed: (8.6 + Math.random() * .8) * GB, memTotal: 16 * GB,
      diskFree: 212 * GB, diskTotal: 480 * GB, battery: 76, charging: false
    });
    setTimeout(() => { send(); timer = setInterval(send, 2000); }, 200);
    return {
      onMessage: { addListener(listener) { onMessage = listener; } },
      onDisconnect: { addListener() {} },
      disconnect() { onMessage = () => {}; clearInterval(timer); }
    };
  }

  window.browser = {
    storage: {
      local: {
        async get(keys) {
          const all = read();
          return Object.fromEntries([keys].flat().filter(key => key in all).map(key => [key, all[key]]));
        },
        async set(values) { commit({ ...read(), ...values }); },
        async remove(keys) {
          const next = read();
          for (const key of [keys].flat()) delete next[key];
          commit(next);
        }
      },
      onChanged: { addListener: listener => listeners.push(listener) }
    },
    runtime: {
      sendMessage: async () => {},
      connectNative: fakeComputer,
      getURL: path => path
    },
    search: { query: ({ text }) => demo.say(`No Firefox, isto pesquisaria "${text}" no seu buscador.`) },
    tabs: demo.tabsApi
  };

  // Os favoritos são links de verdade: aqui, abrir um tiraria a home da janela simulada.
  addEventListener("click", event => {
    const link = event.target.closest?.("a[href^=http]");
    if (!link || event.defaultPrevented) return;
    event.preventDefault();
    demo.say(`No Firefox, isto abriria ${link.hostname}.`);
  });

  // Atalhos e fechamento do painel passam para a janela simulada.
  addEventListener("keydown", event => demo.shortcut(event), true);
  if (window.name === "panel") window.close = () => demo.closePanel();
})();

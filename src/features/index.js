// Funcionalidades da home, na ordem em que aparecem na tela e nos ajustes.
// Para criar outra: npm run new-feature <nome>. Detalhes em docs/architecture.md.
import logo from "./logo/index.js";
import clock from "./clock/index.js";
import search from "./search/index.js";
import weather from "./weather/index.js";
import notes from "./notes/index.js";
import computer from "./computer/index.js";
import favorites from "./favorites/index.js";

export const FEATURES = [
  logo,
  clock,
  search,
  weather,
  notes,
  computer,
  favorites
];

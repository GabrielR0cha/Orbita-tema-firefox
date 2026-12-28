// Cria uma funcionalidade da home já registrada e com um liga/desliga nos ajustes.
// Uso: npm run new-feature <nome-em-minusculas> ["Título nos ajustes"]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [id, title = id] = process.argv.slice(2);
if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(id ?? "")) {
  console.error('Uso: npm run new-feature <nome-em-minusculas> ["Título nos ajustes"]');
  process.exit(1);
}
const features = new URL("../src/features/", import.meta.url), folder = new URL(`${id}/`, features);
if (existsSync(folder)) {
  console.error(`Já existe uma funcionalidade "${id}".`);
  process.exit(1);
}

const pascal = id.replace(/(^|-)(\w)/g, (_, dash, letter) => letter.toUpperCase());
const camel = pascal[0].toLowerCase() + pascal.slice(1);

mkdirSync(folder);
writeFileSync(new URL("index.js", folder), `import { el } from "../../core/dom.js";

export default {
  id: ${JSON.stringify(id)},
  region: "center", // "top-left", "center", "sky", "bottom-left" ou "bottom-right"
  enabledBy: "show${pascal}",
  settings: [
    { section: "home", key: "show${pascal}", type: "switch", label: ${JSON.stringify(title)}, default: true }
  ],

  mount({ root }) {
    root.append(el("p", {}, ${JSON.stringify(title)}));

    return {
      update() {},     // recebe os ajustes, no início e a cada mudança
      activate() {},   // ficou visível: ligue timers e conexões aqui
      deactivate() {}  // saiu de cena: desligue-os aqui
    };
  }
};
`);
writeFileSync(new URL("style.css", folder), `.feature-${id} { margin-top: 24px; }\n`);

const registry = new URL("index.js", features);
writeFileSync(registry, readFileSync(registry, "utf8")
  .replace("\n\nexport const FEATURES", `\nimport ${camel} from "./${id}/index.js";\n\nexport const FEATURES`)
  .replace("\n];", `,\n  ${camel}\n];`));
const styles = new URL("index.css", features);
writeFileSync(styles, `${readFileSync(styles, "utf8")}@import "./${id}/style.css";\n`);

console.log(`Criada em src/features/${id}/. Rode "npm start" para ver na home.`);

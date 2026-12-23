// Monta a demonstração em dist/demo, a partir de demo/ e do código real em src/.
// Uso: node tools/build-demo.js [--serve]
import { cpSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), output = join(root, "dist/demo");
rmSync(output, { recursive: true, force: true });
cpSync(join(root, "demo"), output, { recursive: true });
cpSync(join(root, "src"), join(output, "src"), { recursive: true });

// A API simulada precisa existir antes de qualquer script da extensão.
for (const page of ["home", "panel"]) {
  const file = join(output, `src/pages/${page}/${page}.html`);
  writeFileSync(file, readFileSync(file, "utf8").replace("<head>", '<head>\n<script src="../../../shim.js"></script>'));
}
console.log("Demonstração pronta em dist/demo.");

if (process.argv.includes("--serve")) {
  const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2" };
  const port = Number(process.env.PORT ?? 4173);
  createServer((request, response) => {
    const path = normalize(decodeURIComponent(new URL(request.url, "http://localhost").pathname));
    try {
      const body = readFileSync(join(output, path.endsWith("/") ? `${path}index.html` : path));
      response.writeHead(200, { "content-type": TYPES[extname(path)] ?? TYPES[".html"] }).end(body);
    } catch { response.writeHead(404).end("Não encontrado"); }
  }).listen(port, "127.0.0.1", () => console.log(`Abra http://localhost:${port}`));
}

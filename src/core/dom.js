const SVG = "http://www.w3.org/2000/svg";

/** Endereço de um arquivo de src/assets/. */
export const asset = path => new URL(`../assets/${path}`, import.meta.url).href;

/** Cria um elemento: el("p", { className: "hint" }, "texto", outroElemento). */
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/** Desenho de um arquivo SVG, com um <use> por parte. */
export function svg(viewBox, uses) {
  const node = document.createElementNS(SVG, "svg");
  node.setAttribute("viewBox", viewBox);
  for (const { href, className } of uses) {
    const use = document.createElementNS(SVG, "use");
    use.setAttribute("href", href);
    if (className) use.setAttribute("class", className);
    node.append(use);
  }
  return node;
}

/** Ícone de assets/icons.svg. Sem `label`, fica invisível para leitores de tela. */
export function icon(name, label) {
  const node = svg("0 0 24 24", [{ href: asset(`icons.svg#${name}`) }]);
  if (label) {
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", label);
  } else node.setAttribute("aria-hidden", "true");
  return node;
}

import { el } from "../../core/dom.js";

/** Desenho do favorito no céu. As formas e as cores estão em style.css. */
export function createBody({ type, color, size }) {
  const body = el("span", { className: "body", ariaHidden: "true" }, el("span", { className: "surface" }));
  Object.assign(body.dataset, { type, color, size });
  return body;
}

import js from "@eslint/js";
import globals from "globals";

export default [
  { ignores: ["dist/"] },
  js.configs.recommended,
  { files: ["src/**"], languageOptions: { globals: { ...globals.browser, ...globals.webextensions } } },
  { files: ["demo/**"], languageOptions: { globals: globals.browser } },
  { files: ["src/core/boot.js", "demo/shim.js"], languageOptions: { sourceType: "script" } },
  { files: ["tools/**", "tests/**"], languageOptions: { globals: globals.node } }
];

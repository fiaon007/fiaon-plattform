// Wie vite.config.ts, aber eine JS- und eine CSS-Datei: nur für die private Vorschau zum Hochladen.
import { mergeConfig } from "vite";
import basis from "./vite.config";
export default mergeConfig(basis, { build: { cssCodeSplit: false, modulePreload: false, rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: "a.js", assetFileNames: "a.[ext]" } } } });

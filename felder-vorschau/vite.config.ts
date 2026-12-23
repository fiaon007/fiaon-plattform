// Vorschau der Beratungsfelder für Justin (E-633): baut die echten Komponenten als eigenständige Seite. Nicht Teil des Produktionsbaus.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
const w = path.resolve(__dirname, "..");
export default defineConfig({ root: __dirname, base: "./", publicDir: process.env.NUR_CODE ? false : "public", plugins: [react()], resolve: { alias: { "@": path.join(w, "client/src"), "@shared": path.join(w, "shared") } }, css: { postcss: {} }, build: { outDir: "dist", emptyOutDir: true, target: "es2022", chunkSizeWarningLimit: 900 }, server: { port: 5199, strictPort: true, fs: { allow: [w, path.resolve(process.env.HOME!, "Developer/fiaon-plattform/node_modules")] } } });

// Vorschau des Klienten-Portals mit einer Beispiel-Akte (E-645): baut die echte Portal-Komponente als eigenständige Seite,
// mit denselben Grund-Stilen wie die App (Tailwind). Nicht Teil des Produktionsbaus. Bauen: vom Ordner der Arbeitskopie aus
//   node_modules/.bin/vite build --config portal-vorschau/vite.config.ts --outDir bau
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";
const w = path.resolve(__dirname, "..");
export default defineConfig({
  root: __dirname, base: "./", publicDir: false, plugins: [react()],
  resolve: { alias: { "@": path.join(w, "client/src"), "@shared": path.join(w, "shared") } },
  css: { postcss: { plugins: [tailwindcss({ config: path.join(w, "tailwind.config.ts") }), autoprefixer()] } },
  build: { outDir: "dist", emptyOutDir: true, target: "es2022", chunkSizeWarningLimit: 4000 },
});

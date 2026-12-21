// Prüfstand: Links mit einem Satzzeichen am Ende führen auf die richtige Seite (21.12.2026). npx tsx scripts/pruef-link-satzzeichen.ts
import fs from "node:fs";
import express from "express";
import { pfadOhneSatzzeichen as p } from "../shared/fiaon-link-satzzeichen";
let gut = 0, rot = 0; const ok = (b: boolean, t: string) => { b ? gut++ : rot++; if (!b) console.log("  ✗", t); };
const gleich = (a: unknown, b: unknown, t: string) => ok(a === b, `${t}: ${JSON.stringify(a)} statt ${JSON.stringify(b)}`);
gleich(p("/business/login)"), "/business/login", "Klammer");
gleich(p("/business/login%29"), "/business/login", "Klammer verschlüsselt");
gleich(p("/business/login)."), "/business/login", "Klammer und Punkt");
gleich(p("/business/login%E2%80%9C"), "/business/login", "Anführungszeichen");
gleich(p("/faq?"), "/faq", "Fragezeichen im Pfad");
for (const x of ["/business/login", "/", "/)", "/api/x)", "/assets/a.js)", "//fremd.de)", "/%2Ffremd.de)", "/%5Cfremd.de)", "https://fremd.de)", "/%E0%A4%A)", "", null]) gleich(p(x), null, `bleibt ${String(x)}`);
gleich(p("/business/angebot/FIAON-IA-X.179.ab12"), null, "Angebots-Link unverändert");
ok((p("/business/f%C3%BCr-dich)") ?? "") === "/business/f%C3%BCr-dich", "Umlaut bleibt verschlüsselt");
// Der echte Handler aus routes.ts: gleiche Zeilen, echter Server.
const q = fs.readFileSync(new URL("../server/routes.ts", import.meta.url), "utf8");
ok(/app\.use\(linkSatzzeichenUmleiten\)/.test(q) && q.indexOf("app.use(linkSatzzeichenUmleiten)") < q.indexOf("app.get(Object.keys(UMGEZOGEN)"), "routes.ts: Umleitung steht vor den übrigen Umleitungen");
const { linkSatzzeichenUmleiten } = await import("../server/lib/fiaon-link-umleitung");
const app = express(); app.use(linkSatzzeichenUmleiten); app.use((_q, r) => { r.status(200).send("seite"); });
const s = app.listen(0); const port = (s.address() as any).port; const h = (pfad: string, method = "GET") => fetch(`http://127.0.0.1:${port}${pfad}`, { redirect: "manual", method });
{ const r = await h("/business/login)"); gleich(r.status, 302, "Status"); gleich(r.headers.get("location"), "/business/login", "Ziel"); }
{ const r = await h("/business/login)?weiter=1"); gleich(r.headers.get("location"), "/business/login?weiter=1", "Ziel mit Zusatz"); }
gleich((await h("/business/login")).status, 200, "normale Seite unberührt"); gleich((await h("/api/x)", "POST")).status, 200, "POST unberührt"); gleich((await h("//fremd.de)")).status, 200, "keine fremde Adresse");
s.close(); console.log(`${rot ? "✗" : "✓"} ${gut} grün, ${rot} rot`); process.exit(rot ? 1 : 0);

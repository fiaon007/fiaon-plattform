import { StrictMode, lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import FeldSeite from "@/components/felder/FeldSeite";
import { FELD_SLUGS } from "@shared/fiaon-felder/pfade";
import { FeldWelt } from "@/components/felder/welt";
import { VorschauLeiste } from "./leiste";
import Start from "./start";
// Vorschau für Justin: #<kennung> deutsch, #en/<kennung> englisch, #leistungen die Übersicht, #banner der Banner der Startseite.
const seiten = import.meta.glob<{ default: Daten }>(["../shared/fiaon-felder/seiten/*.ts", "../shared/fiaon-felder/seiten/en/*.ts"]);
const Uebersicht = lazy(() => import("@/components/felder/Uebersicht"));
const Banner = lazy(() => import("./banner"));
const ort = () => location.hash.replace(/^#\/?/, "") || "";
const teile = (h: string) => { const en = h === "en" || h.startsWith("en/"); return { en, k: en ? h.slice(3) : h }; };
/** Nur diese Namen sind eigene Ansichten; alles andere (#werkzeug, #felder …) ist ein Sprung auf der Seite. */
const istOrt = (h: string) => { const { k } = teile(h); return k === "" || k === "leistungen" || /^banner(-1)?$/.test(k) || (FELD_SLUGS as readonly string[]).includes(k); };
function App() {
  const [h, setH] = useState(ort()); const [s, setS] = useState<Daten | null>(null); const { en, k } = teile(h); const vor = en ? "en/" : "";
  useEffect(() => { const f = () => { if (!istOrt(ort())) return; const los = () => { setH(ort()); scrollTo(0, 0); }; (document as any).startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches ? (document as any).startViewTransition(() => new Promise<void>((r) => { los(); setTimeout(r, 90); })) : los(); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { let weg = false; const l = seiten[`../shared/fiaon-felder/seiten/${vor}${k}.ts`]; if (l) l().then((m) => { if (!weg) { setS(m.default); document.title = m.default.seo.titel; } }); else { setS(null); document.title = "FIAON Leistungen: Vorschau"; } return () => { weg = true; }; }, [k, vor]);
  const istSeite = (FELD_SLUGS as readonly string[]).includes(k);
  return (
    <FeldWelt.Provider value={{ sprache: en ? "en" : "de", zu: (x) => `#${vor}${x}`, uebersicht: `#${vor}leistungen`, start: "#", gespraech: "https://www.fiaon.com/#gespraech", angebot: "https://www.fiaon.com/#konfigurator", schwester: `#${en ? "" : "en/"}${k}`, bilder: "./b", extern: true }}>
      <Suspense fallback={null}>{/^banner/.test(k) ? <Banner /> : k === "leistungen" ? <Uebersicht /> : s && s.slug === k && istSeite ? <FeldSeite key={h} s={s} /> : istSeite ? null : <Start />}</Suspense>
      {k !== "" && <VorschauLeiste ort={k} />}
    </FeldWelt.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);

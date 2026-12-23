import { StrictMode, lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { FeldSeite as Daten } from "@shared/fiaon-felder/typen";
import FeldSeite from "@/components/felder/FeldSeite";
import { FELDER as LEISTUNGEN, WEITERE } from "@shared/fiaon-felder/register";
import { FeldWelt } from "@/components/felder/welt";
import { VorschauLeiste } from "./leiste";
import Start from "./start";
const seiten = import.meta.glob<{ default: Daten }>("../shared/fiaon-felder/seiten/*.ts");
const Uebersicht = lazy(() => import("@/components/felder/Uebersicht"));
const Banner = lazy(() => import("./banner"));
const FELDER = [...LEISTUNGEN, ...WEITERE];
const ort = () => location.hash.replace(/^#\/?/, "") || "";
/** Nur diese Namen sind eigene Ansichten; alles andere (#werkzeug, #felder …) ist ein Sprung auf der Seite. */
const istOrt = (h: string) => h === "" || h === "leistungen" || /^banner-?[123]?$/.test(h) || FELDER.some((f) => f.slug === h);
function App() {
  const [h, setH] = useState(ort()); const [s, setS] = useState<Daten | null>(null); const [honorare, setHonorare] = useState(true);
  useEffect(() => { const f = () => { if (!istOrt(ort())) return; const los = () => { setH(ort()); scrollTo(0, 0); }; (document as any).startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches ? (document as any).startViewTransition(() => new Promise<void>((r) => { los(); setTimeout(r, 90); })) : los(); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  useEffect(() => { let weg = false; const l = seiten[`../shared/fiaon-felder/seiten/${h}.ts`]; if (l) l().then((m) => { if (!weg) { setS(m.default); document.title = m.default.seo.titel; } }); else { setS(null); document.title = "FIAON Leistungen: Vorschau"; } return () => { weg = true; }; }, [h]);
  const banner = h.match(/^banner-?([123])?$/);
  return (
    <FeldWelt.Provider value={{ zu: (x) => `#${x}`, uebersicht: "#leistungen", gespraech: "https://www.fiaon.com/#gespraech", angebot: "https://www.fiaon.com/#honorarrechner", bilder: "./b", honorare, extern: true }}>
      <Suspense fallback={null}>{banner ? <Banner nr={+(banner[1] ?? 1) as 1 | 2 | 3} /> : h === "leistungen" ? <Uebersicht /> : s && s.slug === h ? <FeldSeite key={h} s={s} /> : FELDER.some((f) => f.slug === h) ? null : <Start />}</Suspense>
      {h !== "" && <VorschauLeiste ort={h} honorare={honorare} setHonorare={setHonorare} />}
    </FeldWelt.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);

// E-700 (01.01.2027): „Weiterlesen“ am Ende jeder Privat-Seite, dieselben Ziele wie im fertigen HTML des Servers
// (shared/fiaon-seo-seiten.ts, `weiter`; der Browser liest den kleinen Auszug shared/fiaon-seo-browser/wege.ts). Was die Seite
// im Inhalt schon verlinkt, steht hier nicht noch einmal; bleibt weniger als zwei übrig, erscheint nichts.
import { useEffect, useState } from "react";
import { SEO_WEGE, SEO_WEG_NAMEN } from "@shared/fiaon-seo-browser/wege";
import { seoSprachpaar } from "@shared/fiaon-seo-browser/schwester";
import { satz } from "@/lib/feinstrich";

export default function Weiterlesen() {
  const pfad = typeof window === "undefined" ? "" : window.location.pathname.replace(/\/+$/, "");
  const seite = seoSprachpaar(pfad);
  const [da, setDa] = useState<Set<string> | null>(null);
  useEffect(() => {
    const lesen = () => setDa(new Set(Array.from(document.querySelectorAll<HTMLAnchorElement>("main a[href]")).map((a) => a.pathname.replace(/\/+$/, ""))));
    const t = window.setTimeout(lesen, 400);
    return () => window.clearTimeout(t);
  }, [pfad]);
  // Rechtstexte stehen nicht im Auszug: Sie haben ihr eigenes Inhaltsverzeichnis.
  const reihe = seite ? SEO_WEGE[seite.pfad] : undefined;
  if (!seite || !reihe || !da) return null;
  const ziele = reihe.split(" ").filter((z) => !da.has(z));
  if (ziele.length < 2) return null;
  const titel = seite.sprache === "en" ? "Read on" : "Weiterlesen";
  return (
    <nav className="wl-reihe" aria-label={titel}>
      <h2>{titel}</h2>
      <ul>{ziele.map((z) => <li key={z}><a href={z}>{satz(SEO_WEG_NAMEN[z])}</a></li>)}</ul>
    </nav>
  );
}

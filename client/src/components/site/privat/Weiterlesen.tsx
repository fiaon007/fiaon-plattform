// E-700 (01.01.2027): „Weiterlesen“ am Ende jeder Privat-Seite, dieselben Ziele wie im fertigen HTML des Servers
// (shared/fiaon-seo-seiten.ts, `weiter`). Was die Seite im Inhalt schon verlinkt, steht hier nicht noch einmal;
// bleibt weniger als zwei übrig, erscheint nichts.
import { useEffect, useState } from "react";
import { seoSeite, weiterNamen } from "@shared/fiaon-seo-seiten";
import { satz } from "@/lib/feinstrich";

export default function Weiterlesen() {
  const pfad = typeof window === "undefined" ? "" : window.location.pathname.replace(/\/+$/, "");
  const seite = seoSeite(pfad);
  const [da, setDa] = useState<Set<string> | null>(null);
  useEffect(() => {
    const lesen = () => setDa(new Set(Array.from(document.querySelectorAll<HTMLAnchorElement>("main a[href]")).map((a) => a.pathname.replace(/\/+$/, ""))));
    const t = window.setTimeout(lesen, 400);
    return () => window.clearTimeout(t);
  }, [pfad]);
  // Rechtstexte bleiben, wie sie sind; sie haben ihr eigenes Inhaltsverzeichnis.
  if (!seite || seite.art === "recht" || !da) return null;
  const ziele = weiterNamen(pfad).filter((z) => z.pfad !== pfad && !da.has(z.pfad));
  if (ziele.length < 2) return null;
  const titel = seite.sprache === "en" ? "Read on" : "Weiterlesen";
  return (
    <nav className="wl-reihe" aria-label={titel}>
      <h2>{titel}</h2>
      <ul>{ziele.map((z) => <li key={z.pfad}><a href={z.pfad}>{satz(z.name)}</a></li>)}</ul>
    </nav>
  );
}

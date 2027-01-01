// E-700 (01.01.2027): „Ratgeber zum Thema“ — jede Themen- und Werkzeugseite der Privat-Welt nennt die Ratgeber, die zu ihr gehören.
// Dieselbe Liste steht im fertigen HTML des Servers (server/lib/fiaon-ratgeber-liste.ts). Ohne Treffer zeichnet der Baustein nichts.
// Gestaltung: erbt Schrift und Farben der Seite (client/src/styles/passende-ratgeber.css), damit er in jede Fassung der Privat-Seiten passt.
import { useEffect, useState } from "react";
import "@/styles/passende-ratgeber.css";

interface Eintrag { slug: string; titel: string; teaser: string; lesezeit: number }

export default function PassendeRatgeber({ pfad }: { pfad?: string }) {
  const seite = (pfad ?? (typeof window === "undefined" ? "" : window.location.pathname)).replace(/\/+$/, "");
  const [liste, setListe] = useState<Eintrag[]>([]);
  useEffect(() => {
    let da = true; setListe([]);
    // Nur deutsche Seiten: Die Ratgeber gibt es auf Deutsch. Auf den Ratgebern selbst steht schon „Weiterlesen“.
    if (!seite || /^\/(en|ratgeber)(\/|$)/.test(seite)) return;
    fetch(`/api/fiaon/ratgeber?seite=${encodeURIComponent(seite)}`).then((r) => (r.ok ? r.json() : null)).then((j) => { if (da && j?.ok) setListe(j.artikel || []); }).catch(() => {});
    return () => { da = false; };
  }, [seite]);
  if (!liste.length) return null;
  return (
    <nav className="pr-kasten" aria-label="Ratgeber zum Thema">
      <h2>Ratgeber zum Thema</h2>
      <ul>{liste.map((a) => <li key={a.slug}><a href={`/ratgeber/${a.slug}`}><b>{a.titel}</b><span>{a.teaser}</span></a></li>)}</ul>
    </nav>
  );
}

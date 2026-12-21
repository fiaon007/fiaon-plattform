// ═══════════════════════════════════════════════════════════════════════════
// MELDUNGEN DER GEMEINSAMEN TEILE (E-567, 10.12.2026) — Telefon, Aufgaben-Karte, Termin-Erinnerung
//
// useMeldung() wirkt nur IM neuen Rahmen (sein Anbieter umschließt den Rahmen). Telefon, Aufgaben-Karte und
// Termin-Erinnerung hängen außerhalb davon (SoftphoneHost bzw. neben der Hülle) — dort tat useMeldung() nichts. Und weil
// jede Seite ihren Rahmen neu baut, verschwand eine Meldung vor einem Raumwechsel sofort (z. B. Ergebnis → Akte).
//
// Hier: die Ebene im body, die IMMER im Bild steht — am Rechner unten in der Mitte, am Handy oben —, über Telefon,
// Karten und Fenstern. Dieselbe Gestalt wie die Meldungen des Rahmens (.on-meldung). Der Speicher dahinter liegt auf
// Modulebene (GemeinsamMeldungSpeicher.tsx) und überlebt jeden Raumwechsel. Dazu ein Platz für Karten, die zu den
// Meldungen gehören („Daraus einen Termin machen?“): #r-gemeinsam-karten — so stapeln sich Karte und Meldungen.
// Eingebaut einmal in SoftphoneHost (nur im Office und in der Akte mit Office-Sitzung).
// ═══════════════════════════════════════════════════════════════════════════
import { useSyncExternalStore } from "react";
import { meldungsSpeicher, type GemeinsamArt } from "./GemeinsamMeldungSpeicher";
import "@/styles/office-raum-gemeinsam.css";

export { gemeinsamMelden } from "./GemeinsamMeldungSpeicher";

const Zeichen = ({ art }: { art: GemeinsamArt }) => (
  <span className="on-meldung-zeichen r-gemeinsam-meldung-zeichen" aria-hidden="true">
    {art === "gut"
      ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
      : art === "fehler"
        ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 7v6M12 17h.01" /></svg>
        : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 11v6M12 7h.01" /></svg>}
  </span>
);

export default function GemeinsamMeldungen() {
  const eintraege = useSyncExternalStore(meldungsSpeicher.abonnieren, meldungsSpeicher.lesen, meldungsSpeicher.lesen);
  return (
    <div className="r-gemeinsam-ebene" data-fiaon="gemeinsame-meldungen">
      {/* Karten, die zu den Meldungen gehören (z. B. „Daraus einen Termin machen?“), hängen sich hier ein. */}
      <div id="r-gemeinsam-karten" className="r-gemeinsam-karten" />
      <div className="r-gemeinsam-meldungen" role="status" aria-live="polite">
        {eintraege.map((m) => (
          <div key={m.id} className={`on-meldung r-gemeinsam-meldung${m.art === "fehler" ? " fehler" : m.art === "hinweis" ? " hinweis" : ""}${m.geht ? " geht" : ""}`}>
            <Zeichen art={m.art} />
            <span className="r-gemeinsam-meldung-text">{m.text}</span>
            <button type="button" aria-label="Meldung schließen" title="Meldung schließen" onClick={() => meldungsSpeicher.schliessen(m.id)}>×</button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// E-579 (17.12.2026): DER KOPF DER KUNDENAKTE — Angebot, nächster Rückruf, letztes Gespräch auf einen Blick
//
// Team-Treffen 14./16.12.2026: „In den Akten sind Angebote und Gesprächsdetails schwer auffindbar.“ Ganz oben in der Cockpit-Karte
// (Raum Firmen) stehen jetzt drei Zeilen — fertig vom Server (GET /agent/firmen/:id → kopf, server/lib/fiaon-akte-kopf.ts):
//   Angebot           Art: Stand · gültig bis … (+ Link „Zum Angebot“ bzw. „Akte öffnen“ — nur Leitung und zuständige Person)
//   Nächster Rückruf  Tag, Uhrzeit (wer) — dazu der nächste gebuchte Termin
//   Letztes Gespräch  Ergebnis · wann · wer — „Notiz“
// Nichts wird hier gerechnet oder erfunden; fehlt etwas, steht ein kurzer Satz da. Aussehen: client/src/styles/office-akte-kopf.css
// (dunkle Karte, kein Blau, Farbe nur als kleiner Punkt — E-567).
// ═══════════════════════════════════════════════════════════════════════════
import { Link } from "wouter";
import type { AkteKopf as AkteKopfDaten } from "@shared/fiaon-angebotsliste";
import "@/styles/office-akte-kopf.css";

/** Nur Wege im Office (der Server baut sie; hier noch einmal geprüft, bevor ein Link entsteht). */
const sicher = (l: string | null | undefined): string | null => (l && /^\/agent\/(global-angebote\?angebot=[A-Za-z0-9%-]+|global\/[A-Za-z0-9%-]+)$/.test(l) ? l : null);

export function AkteKopf({ kopf }: { kopf: AkteKopfDaten | null | undefined }) {
  if (!kopf) return null;
  const a = kopf.angebot;
  const link = sicher(a?.link);
  return (
    <section className="ak-kopf" aria-label="Auf einen Blick" data-fiaon="akte-kopf">
      <div className="ak-zeile" data-ak="angebot">
        <span className="ak-label">Angebot</span>
        <span className="ak-wert">
          {a ? (
            <>
              <span className={`ak-text ${a.ton}`}><i aria-hidden="true" />{a.zeile}</span>
              <span className="ak-neben">{a.ref}{kopf.weitereAngebote > 0 ? ` · +${kopf.weitereAngebote} weitere${kopf.weitereAngebote === 1 ? "s" : ""}` : ""}</span>
              {link && <Link href={link} className="ak-link">{a.linkText || "Öffnen"} →</Link>}
            </>
          ) : <span className="ak-leer">Kein Angebot</span>}
        </span>
      </div>
      <div className="ak-zeile" data-ak="rueckruf">
        <span className="ak-label">Nächster Rückruf</span>
        <span className="ak-wert">
          {kopf.rueckruf ? <span className={`ak-text ${kopf.rueckruf.ton}`}><i aria-hidden="true" />{kopf.rueckruf.zeile}</span> : <span className="ak-leer">Kein Rückruf vereinbart</span>}
          {kopf.termin && <span className={`ak-text ${kopf.termin.ton}`}><i aria-hidden="true" />{kopf.termin.zeile}</span>}
        </span>
      </div>
      <div className="ak-zeile" data-ak="gespraech">
        <span className="ak-label">Letztes Gespräch</span>
        <span className="ak-wert">
          {kopf.gespraech ? (
            <>
              <span className="ak-text still"><i aria-hidden="true" />{kopf.gespraech.zeile}</span>
              {kopf.gespraech.notiz && <q className="ak-notiz">{kopf.gespraech.notiz}</q>}
            </>
          ) : <span className="ak-leer">Noch kein Gespräch eingetragen</span>}
        </span>
      </div>
      {kopf.luecken.length > 0 && <p className="ak-luecke" role="status">Nicht alles ließ sich laden: {kopf.luecken.join(", ")}. Der Rest stimmt.</p>}
    </section>
  );
}

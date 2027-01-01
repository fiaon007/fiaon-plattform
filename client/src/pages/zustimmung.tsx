import { useCallback, useEffect, useState } from "react";
import { useRoute } from "wouter";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import { useDokument } from "@/components/site/privat/rollen";
import { feinstrich } from "@/lib/feinstrich";
// E-699 (01.01.2027): dasselbe ruhige Blatt wie AGB, Widerruf und „Vertrag bestätigen“.
import "@/styles/global-tokens.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-recht.css";
import { Bestelluebersicht } from "@/components/antrag/Bestelluebersicht";
import { KNOPF_ZAHLUNGSPFLICHTIG, paketKeyAusName, istUebersichtPaket, bestellUebersicht, euro, HAKEN_VERTRAG_TITEL, HAKEN_VERTRAG_TEXT } from "@/components/antrag/bestelluebersicht-daten";

// ═══════════════════════════════════════════════════════════════════════════
// /zustimmung/:token — der Kunde bestätigt SELBST
//
// ── WARUM ES DIESE SEITE GIBT (21.08.2026) ────────────────────────────────
// In der Kundenkarte stand bis heute „Fehlendes am Telefon ergänzen" — und
// unter „Fehlendes" liefen AGB-Zustimmung, SCHUFA-Einwilligung und
// Vertragsannahme mit. Das sind Willenserklärungen. Wer sie für einen anderen
// setzt, erzeugt keinen Nachweis, sondern eine Behauptung.
//
// Diese Seite ist der Ersatz: kein Login (der Kunde steht noch im Antrag und
// hat oft keinen Zugang), signiertes Token, 30 Tage gültig. Sie zeigt nur, was
// WIRKLICH fehlt — wer schon zugestimmt hat, sieht eine Bestätigung und kein
// Formular.
//
// ── MOBIL ZUERST ──────────────────────────────────────────────────────────
// Der Link kommt per Mail oder WhatsApp und wird auf dem Telefon geöffnet.
// Die Kästchen sind volle Zeilen mit 44 px Höhe, damit man sie mit dem Daumen
// trifft.
// ═══════════════════════════════════════════════════════════════════════════

interface Lage {
  ref: string;
  name: string;
  paket: string | null;
  /** Katalogschlüssel (pack_key) — liefert der Server, sobald E-244 dort nachgezogen ist; sonst aus `paket` gelesen. */
  packKey?: string | null;
  /**
   * Die AGB-Fassung, die der Server beim Setzen von consent_contract in `agb_stand` schreibt
   * (E-244: „2026-09-26"). FEHLT sie, ist der Server noch nicht nachgezogen — dann bietet die
   * Seite die Vertragsannahme NICHT an: Sonst sähe der Kunde zwölf Monate fest, während die
   * Zeile ohne agb_stand im System als alter Monatsvertrag weiterläuft (Kundenbereich, Mara).
   */
  vertragsFassung?: string | null;
  offen: string[];
  spalten: string[];
  fertig: boolean;
}

/**
 * Der Erklärtext je Erklärung — er steht HIER und nicht auf dem Server, weil er
 * zur Seite gehört. Die Namen kommen vom Server (`offen`), damit Seite und
 * Pflichtfeldliste nicht auseinanderlaufen.
 */
const ERLAEUTERUNG: Record<string, string> = {
  consent_agb: "Ich habe die AGB und die Datenschutzerklärung gelesen und die "
    + "vorvertraglichen Informationen erhalten.",
  consent_schufa: "Ich willige ein, dass meine Daten zur Prüfung meiner "
    + "Zahlungsfähigkeit übermittelt werden.",
  // E-244: Der Haken bestätigt das Prüfen — angenommen wird mit dem Knopf (AGB § 3 Abs. 3/4).
  consent_contract: HAKEN_VERTRAG_TEXT,
};

const TITEL: Record<string, string> = {
  consent_agb: "AGB und Datenschutz",
  consent_schufa: "Bonitätsprüfung",
  consent_contract: HAKEN_VERTRAG_TITEL,
};

export default function ZustimmungPage() {
  const [, params] = useRoute("/zustimmung/:token");
  const token = params?.token || "";
  useDokument(true);

  const [lage, setLage] = useState<Lage | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [gesetzt, setGesetzt] = useState<Record<string, boolean>>({});
  const [sendet, setSendet] = useState(false);
  const [fertig, setFertig] = useState(false);
  /** Nach dem Absenden: Wurde mit diesem Klick der Vertrag geschlossen? (Erfolgstext, E-244) */
  const [vertragGeschlossen, setVertragGeschlossen] = useState<string | null>(null);
  /** Nach dem Absenden: Blieb die Vertragsannahme offen, weil sie hier nicht möglich war? */
  const [vertragBleibtOffen, setVertragBleibtOffen] = useState(false);

  const laden = useCallback(async () => {
    setLaedt(true);
    const res = await fetch(`/api/fiaon/zustimmung/${encodeURIComponent(token)}`)
      .catch(() => null);
    const j = await res?.json().catch(() => null);
    setLaedt(false);
    if (!j?.ok) {
      setFehler(j?.error || "Wir konnten diesen Link nicht öffnen. Bitte melden Sie sich kurz bei uns.");
      return;
    }
    setFehler(null);
    setLage(j.lage as Lage);
    if ((j.lage as Lage).fertig) setFertig(true);
  }, [token]);

  useEffect(() => { void laden(); }, [laden]);
  // E-699: Der Dank steht oben, der Knopf unten — ohne den Sprung sah der Kunde am Telefon nach dem Klick nur den Fuß.
  useEffect(() => { if (fertig) window.scrollTo(0, 0); }, [fertig]);

  // ── E-244 (26.09.2026): HOLT DIESE SEITE DEN VERTRAG EIN, IST DER KLICK ZAHLUNGSPFLICHTIG ──
  // § 312j Abs. 3 BGB: Der Knopf heißt dann „Zahlungspflichtig annehmen", und darüber steht die
  // Bestellübersicht (Abs. 2) — dieselbe wie im Antrag. Fehlt nur AGB oder Bonitätsprüfung, bleibt
  // „Verbindlich bestätigen": Diese Erklärungen allein lösen keine Zahlung aus.
  //
  // NACHBESSERUNG: Die Vertragsannahme gibt es hier NUR, wenn (a) ein Privatpaket mit Rate erkannt
  // ist (sonst gäbe es keine wahre Übersicht) und (b) der Server die Fassung meldet, die er beim
  // Annehmen in agb_stand schreibt. Fehlt eins davon, fällt consent_contract aus dem Formular —
  // die übrigen Erklärungen (AGB, Bonitätsprüfung) lassen sich trotzdem geben, und der Kunde liest,
  // an wen er sich wenden kann (kein „wir melden uns": dafür entsteht hier keine Aufgabe — Wortwand). Nie „Zahlungspflichtig annehmen" ohne Übersicht.
  const vertragOffen = !!lage?.spalten.includes("consent_contract");
  const vertragsPaket = (() => {
    const k = lage?.packKey ?? paketKeyAusName(lage?.paket);
    return k && istUebersichtPaket(k) ? k : null;
  })();
  const vertragMoeglich = vertragOffen && !!vertragsPaket && !!lage?.vertragsFassung;
  const holtVertrag = vertragMoeglich;
  /** Die Spalten, die dieses Formular wirklich einholt. */
  const formSpalten = (lage?.spalten ?? []).filter((s) => s !== "consent_contract" || vertragMoeglich);
  const alleGesetzt = formSpalten.length > 0 && formSpalten.every((s) => gesetzt[s]);

  const bestaetigen = async () => {
    if (!lage || !alleGesetzt) return;
    const warVertrag = holtVertrag ? vertragsPaket : null;
    const bleibtOffen = vertragOffen && !vertragMoeglich;
    setSendet(true);
    setFehler(null);
    const res = await fetch(`/api/fiaon/zustimmung/${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spalten: formSpalten }),
    }).catch(() => null);
    const j = await res?.json().catch(() => null);
    setSendet(false);
    // ── JEDER AUSGANG IST SICHTBAR ────────────────────────────────────────
    // Auch der stille: Ohne Antwort steht hier ein Satz und nicht nichts.
    if (!j?.ok) {
      setFehler(j?.error
        || "Ihre Bestätigung ist nicht angekommen. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es noch einmal.");
      return;
    }
    setLage(j.lage as Lage);
    setVertragGeschlossen(warVertrag);
    setVertragBleibtOffen(bleibtOffen);
    setFertig(true);
  };

  const rahmen = (inhalt: React.ReactNode) => (
    <div className="rt">
      <GlassNav />
      <main className="rt-rahmen">{inhalt}</main>
      <PremiumFooter />
    </div>
  );
  const vorgang = lage?.paket ? <p className="rt-zusatz klein">Vorgang {lage.ref} · {lage.paket}</p> : null;

  if (laedt) {
    return rahmen(<p className="rt-zusatz" role="status">Einen Moment …</p>);
  }

  if (fehler && !lage) {
    return rahmen(
      <div className="rt-kopf">
        <h1>Das hat nicht geklappt</h1>
        <p className="rt-zusatz">{feinstrich(fehler)}</p>
      </div>,
    );
  }

  // E-244 NACHBESSERUNG: Nach „Zahlungspflichtig annehmen" nicht „Sie müssen nichts weiter tun" —
  // die erste Rate ist mit Vertragsschluss fällig (AGB § 5 Abs. 3). Die Zahlungsdaten gehen von hier
  // automatisch raus, wenn noch keine Rechnung lief und ein aktiver Betreuer da ist; ohne Betreuer
  // entsteht ein dringender Auftrag „Zahlungsdaten senden"; lief die Rechnung schon, hat der Kunde
  // sie bereits (server/routes/fiaon-zustimmung.ts, nachDerZustimmung). Genau das sagt der Text.
  if (fertig && vertragGeschlossen) {
    const u = bestellUebersicht(vertragGeschlossen);
    return rahmen(
      <div className="rt-kopf" role="status">
        <h1>Danke – Ihr Vertrag ist geschlossen</h1>
        <p className="rt-zusatz">
          Ihre Annahme ist gespeichert. Die erste Monatsrate{u ? ` (${euro(u.rateCents)})` : ""} ist mit
          dem Vertragsschluss fällig. Die Zahlungsdaten erhalten Sie per E-Mail von uns; liegen sie
          Ihnen schon vor, gelten diese.
        </p>
        {vorgang}
        <p className="rt-wege">
          <a href="/agb" target="_blank" rel="noopener noreferrer">AGB</a>
          <a href="/widerrufsbelehrung" target="_blank" rel="noopener noreferrer">Widerrufsbelehrung</a>
        </p>
      </div>,
    );
  }

  if (fertig) {
    return rahmen(
      <div className="rt-kopf" role="status">
        <h1>{vertragBleibtOffen ? "Danke – gespeichert" : "Danke – alles bestätigt"}</h1>
        {vertragBleibtOffen ? (
          <p className="rt-zusatz rt-text">
            Ihre Bestätigung ist gespeichert. Für die Annahme Ihres Vertrages wenden Sie sich bitte an
            Ihren Ansprechpartner oder an{" "}
            <a href="mailto:support@fiaon.com">support@fiaon.com</a>.
          </p>
        ) : (
          <p className="rt-zusatz">
            Ihre Bestätigung ist gespeichert. Sie müssen nichts weiter tun; Ihr
            Ansprechpartner meldet sich, wenn noch etwas offen ist.
          </p>
        )}
        {vorgang}
      </div>,
    );
  }

  return rahmen(
    <>
      <div className="rt-kopf">
        <h1>{lage?.name ? `Guten Tag ${lage.name},` : "Guten Tag,"}</h1>
        <p className="rt-zusatz">
          für Ihren Vertrag fehlt noch Ihre Bestätigung. Das dauert zwei Klicks –
          und niemand außer Ihnen darf sie geben.
        </p>
        {vorgang}
      </div>

      <section className="rt-formular">
        {formSpalten.map((s) => (
          <label key={s} className="rt-haken gross">
            <input type="checkbox" checked={!!gesetzt[s]} onChange={(e) => setGesetzt((v) => ({ ...v, [s]: e.target.checked }))} />
            <span>
              <b>{TITEL[s] ?? s}</b>
              {ERLAEUTERUNG[s] ?? "Ich stimme zu."}
            </span>
          </label>
        ))}

        {holtVertrag && vertragsPaket && <Bestelluebersicht packKey={vertragsPaket} />}

        {/* E-244: Vertrag offen, aber hier nicht annehmbar (kein erkanntes Paket / Server ohne Fassung). */}
        {vertragOffen && !vertragMoeglich && (
          <p data-vertrag-spaeter className="rt-vermerk rt-text">
            Die Annahme Ihres Vertrages ist über diesen Link gerade nicht möglich, weil Paket und Preis
            hier noch nicht feststehen. Bitte wenden Sie sich an Ihren Ansprechpartner oder an{" "}
            <a href="mailto:support@fiaon.com">support@fiaon.com</a>.
          </p>
        )}

        {/* Der Grund steht als TEXT am Knopf, nicht in einem Tooltip: Auf dem
            Telefon sieht einen Tooltip niemand. */}
        {fehler && <p role="alert" className="rt-fehler">{feinstrich(fehler)}</p>}

        {formSpalten.length > 0 && (
          <div>
            <button type="button" disabled={!alleGesetzt || sendet} onClick={() => void bestaetigen()} className="rt-knopf breit">
              {sendet ? "Wird gespeichert …" : holtVertrag ? KNOPF_ZAHLUNGSPFLICHTIG : "Verbindlich bestätigen"}
            </button>
            {!alleGesetzt && (
              <p className="klein">
                {holtVertrag ? "Bitte allen Punkten zustimmen – sonst kommt der Vertrag nicht zustande." : "Bitte allen Punkten zustimmen."}
              </p>
            )}
          </div>
        )}

        <p className="klein">
          Wir halten Zeitpunkt und Gerät fest, mit dem Sie bestätigt haben. Das ist
          der Nachweis, dass die Erklärung von Ihnen kommt – und nicht von uns.
        </p>
      </section>
    </>,
  );
}

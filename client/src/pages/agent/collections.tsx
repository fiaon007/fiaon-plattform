// ═══════════════════════════════════════════════════════════════════════════
// /agent/collections — Raum „Collections" (23.08.2026, Plan §4/§11)
//
// Forderungen & Zahlungen (Diana, Back-Office) – nativ auf der dunklen
// Office-Bühne, alle Funktionen von inkasso.tsx 1:1:
//   GET  /inkasso/liste?frist=        Arbeitsliste (eine Karte je Mensch), Kennzahlen,
//                                     Verdienst, Fristfenster, Ergebnis-Katalog
//   GET  /inkasso/zusage · POST       Zugangs-Zusage (ZusageTafel, unverändert)
//   GET  /inkasso/rate/:id            Akte (Bank, Kunde, Raten, Gespräche, Mails, Verlauf)
//   POST /inkasso/rate/:id/ergebnis   Ergebnis festhalten (Zusage-Datum, Notiz, Härtefall)
//   POST /inkasso/rate/:id/erinnerung Rechnung/Erinnerung jetzt schicken
//   GET/POST /inkasso/stunden · POST /inkasso/stunden/:id/entfernen  Meine Zeiten
// Die Reihenfolge macht der Server. Erlass, Stundung, Kürzung, Storno gibt es
// hier nicht – nur „Härtefall an den Vorgesetzten".
//
// ── 24.08.2026 (Justin), ZWEI ÄNDERUNGEN AN EINEM TAG ─────────────────────
// 1. VORHER trug jede Kundenkarte fünf gleichrangige Knöpfe (Anrufen · Akte ·
//    Senden · Ergebnis festhalten · Kundenakte) — eine Knopf-Wüste, dieselbe
//    wie in der Pipeline vor dem Umbau. NACHHER sagt die Karte nur noch, wer
//    dran ist und warum, und trägt EINEN Knopf „Starten". Hausregel dahinter:
//    Eine Handlung wohnt an genau EINER Stelle — gehandelt wird in der Akte.
// 2. VORHER öffnete dieser Raum eine EIGENE, ärmere Akte (nur Lesen: Bank,
//    Raten, Gespräche, Mails). Justin: „Wenn ich da die Akte öffne, hat die
//    plötzlich eine ganz andere Ansicht … was ist, wenn der Kunde im Call
//    sagt: ‚ah, meine Adresse hat sich geändert!'" — dann ging genau das
//    nicht. NACHHER öffnet „Starten" DIESELBE Akte wie die Pipeline
//    (`Akte` aus pipeline.tsx): Reiter, Situations-Kopf, „Kunde bearbeiten"
//    mit allen Feldern, Termin buchen, Ergebnis festhalten — in EINEM Raum.
//
// ── E-567 (21.12.2026): COLLECTIONS IM NEUEN OFFICE ─────────────────────────
// VORHER: dunkle Fläche, sechs Kacheln + vier Fristknöpfe übereinander, große Karten je Mensch, die Akte als dunkle Lade
//   über der Seite; „Lade …“ für immer bei einem Serverfehler; Meldungen der Zeiten oben, der Knopf unten.
// NACHHER (C oben, B darunter): ein Satz mit der Zahl als Titel, vier Kacheln = die vier Fristfenster (Zahl aus
//   daten.fenster), „Diesen Monat“ (alle bisherigen Kennzahlen + Verdienst) einen Klick weiter. Arbeitsplatz: links eine
//   Zeile je Mensch in der Reihenfolge des Servers, rechts der Fall (Hinweise, Raten) und DIESELBE Akte als Fläche.
//   „Starten“ heißt jetzt „Akte öffnen“ — es ist die Zeile selbst. Meine Zeiten: Formular und Liste, Rückmeldung am Knopf
//   UND im Bild, „Entfernen“ mit Rückfrage. Logik, Geldzahlen und Mahnwege unverändert (dieselben Aufrufe, ratenFelder).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { AgentShell, api } from "./shared";
import { akteFehlerAus } from "@/lib/akte-link";
import { ToastAnbieter } from "@/lib/fiaon-ui";
import { Akte, type Kunde } from "./pipeline";
import { ZusageTafel } from "./vertrieb-zusage";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl, Dialog } from "./office-neu/bausteine";
import { useAktePlatz, Flaeche, AkteBand, AkteHuelle, AkteLeer, AkteFehlt, Zeile, zeilenTasten, zurZeile } from "./akte-platz";
// Die gemeinsame Akte bringt ihr eigenes Kleid mit (office-pipeline.css + office-raum-kundenakte.css über pipeline.tsx).
import "@/styles/office-pipeline.css";
import "@/styles/office-raum-collections.css";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import "@/styles/office-rundgang.css";

// 24.08.2026 (Justin): Der Nenner ist die VERTRAGSLAUFZEIT (12 Raten), nicht
// die Zahl der bisher angelegten Ratenzeilen — die entstehen fortlaufend,
// immer nur die naechste faellige. Vorher stand bei einem Kunden im zweiten
// Monat „Rate 2 von 2", was wie ein Zweimonatsvertrag aussah.

interface Fall {
  rate_id: number; ref: string; rate_nr: number; betrag_cents: number; zahlungsreferenz: string; faellig_am: string;
  mahnstufe: number; erinnerungen: number; letzte_erinnerung_at: string | null; inkasso_wiedervorlage: string | null;
  inkasso_zusage_am: string | null; inkasso_versuche: number; eskaliert_am: string | null; person_id: number; name: string;
  email: string | null; phone: string | null; phone_country_code: string | null; paket: string | null;
  telefonAnzeige: string | null; telefonWaehlbar: string | null; telefonHinweis: string | null;
  ueberfaellig: boolean; tage_ueberfaellig: number; anruf_pflicht: boolean; zusage_gebrochen: boolean; zusage_offen?: boolean;
  raten_bezahlt: number; raten_gesamt: number; letzter_bearbeiter: string | null; letztes_ergebnis: string | null;
  // 24.08.2026: Der Stand der Rate steht in /inkasso/liste — die gemeinsame
  // Akte (RatenBlock) zeigt ihn je Rate an, deshalb hier im Typ nachgetragen.
  status?: string | null;
  // 19.09.2026 (E-194): Die Einzugsfelder liefert /inkasso/liste nicht mehr —
  // FIAON zieht keine Raten mehr ein, jede Rate kommt per Überweisung.
}
interface Mensch {
  personId: number | null; name: string; email: string | null; phone: string | null; phoneCountryCode: string | null;
  telefonAnzeige: string | null; telefonWaehlbar: string | null; telefonHinweis: string | null;
  raten: Fall[]; anzahl: number; summeCents: number; dringendste: Fall; bestellungen: number; zweitAbo: boolean; zyklusText?: string; anker?: string | null;
}
type Meldung = { art: "gut" | "schlecht"; text: string } | null;
type Frist = "ueberfaellig" | "heute" | "woche" | "alle" | "zusagen";

const eur = (c: unknown) => `${(Number(c ?? 0) / 100).toFixed(2).replace(".", ",")} €`;
const datum = (v: string | null | undefined) => v ? new Date(v).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "2-digit", timeZone: "Europe/Berlin" }) : "—";
// E-567: Farbe nur als Punkt (VORHER blaue und gelbe Schrift).
const STUFE: Record<number, [string, string]> = { 0: ["noch nicht gemahnt", "still"], 1: ["1. Mahnung", "still"], 2: ["2. Mahnung", "still"], 3: ["3. Mahnung", "warn"], 4: ["4. Mahnung", "warn"], 5: ["5. Mahnung – keine Mails mehr, nur noch Anruf", "rot"] };
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
const berlinHeute = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
/** „Rate 3 von 12“ — nach einer Verlängerung (Rate 13 …) ohne „von 12“. */
const rateText = (nr: number) => (Number(nr) > 12 ? `Rate ${nr}` : `Rate ${nr} von 12`);

// 24.08.2026 (Justin, Auftrag 2): VORHER stand hier nur die Hülle. NACHHER
// liegt ein ToastAnbieter darin — die gemeinsame Akte meldet über Toasts
// („Gespeichert", „Termin gebucht"). Ohne Anbieter liefe jede Rückmeldung
// der Akte in den leeren Standardwert und der Mitarbeiter sähe nichts.
export default function AgentCollectionsPage() {
  return <AgentShell><ToastAnbieter ton="dunkel"><CollectionsInnen /></ToastAnbieter></AgentShell>;
}

// ── Die Raten-Felder eines Menschen, wie die gemeinsame Akte sie erwartet ──
// Dieselbe Übersetzung wie in pipeline.tsx (dort aus /inkasso/liste in die
// Kundenkarte gemischt). Sie ist der Schlüssel dafür, dass die Akte den Zweig
// „Rate überfällig" kennt: Ohne `istRate`/`rateListe` fiele sie zurück auf
// „Lead" und die raten-spezifischen Ergebnisse (Zahlt Rate am … · 1 Monat
// ausgesetzt · Nicht erreicht · Kein Kontakt mehr möglich) verschwänden.
function ratenFelder(m: Mensch): Partial<Kunde> {
  const d = m.dringendste ?? m.raten?.[0];
  return {
    istRate: true,
    rateCents: d?.betrag_cents != null ? Number(d.betrag_cents) : null,
    rateNr: d?.rate_nr != null ? Number(d.rate_nr) : null,
    rateFaelligAm: d?.faellig_am ?? null,
    rateAnzahl: Number(m.anzahl || m.raten?.length || 1),
    rateSummeCents: Number(m.summeCents || 0),
    rateListe: (m.raten || []).map((x) => ({
      id: Number(x.rate_id), rateNr: Number(x.rate_nr),
      betragCents: Number(x.betrag_cents || 0), faelligAm: x.faellig_am ?? null,
      status: String(x.status || "offen"),
    })),
  };
}
/** Der Mensch hinter der Rate — die Akte hängt an der Person. */
const personVon = (m: Mensch): number | null => m.personId ?? (m.dringendste?.person_id != null ? Number(m.dringendste.person_id) : null);
const schluesselVon = (m: Mensch) => (m.personId != null ? `p:${m.personId}` : `ref:${m.dringendste?.ref}`);
const domId = (m: Mensch, i: number) => (personVon(m) ?? `ohne-${i}`);
/** Farbe nur als Punkt: rot = Anruf nötig, warn = Zusage gebrochen oder zwei Abos, grün = Zusage mit Datum. */
const punktVon = (m: Mensch) => { const f = m.dringendste; return f.anruf_pflicht ? "rot" : (f.zusage_gebrochen || m.zweitAbo) ? "warn" : f.zusage_offen ? "gruen" : "still"; };

function CollectionsInnen() {
  // E-567: im neuen Stil. VORHER dunkel(true) + titel("Collections").
  useNeueSeite("Collections");
  const melden = useMeldung();
  const [daten, setDaten] = useState<any>(null);
  const [laedt, setLaedt] = useState(true);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [zugang, setZugang] = useState<"pruefe" | "offen" | "kein" | "frei">("pruefe");
  const [reiter, setReiter] = useState<"liste" | "stunden">(() => (new URLSearchParams(window.location.search).get("tab") === "stunden" ? "stunden" : "liste"));
  // E-406 A (19.10.2026): „Heute dran“ springt mit ?person=<id> (und bei einer heute fälligen Rate &frist=heute) hierher —
  // die Akte dieses Kunden öffnet sich, sobald die Liste geladen ist. Nur beim Betreten der Seite.
  const [sprung] = useState<{ person: number | null; frist: Frist | null }>(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const n = Number(q.get("person"));
      const f = q.get("frist");
      return { person: Number.isInteger(n) && n > 0 ? n : null, frist: f === "heute" || f === "woche" || f === "zusagen" ? f : null };
    } catch { return { person: null, frist: null }; }
  });
  const [frist, setFrist] = useState<Frist>(() => sprung.frist ?? "ueberfaellig");
  // Die Erklärung wird einmal gelesen — E-567: als Fenster „So funktioniert’s“ statt als Aufklapper im Kopf.
  const [erklaerungAuf, setErklaerungAuf] = useState(false);
  const [aufgeklappt, setAufgeklappt] = useState<string[]>([]);
  const [meldung, setMeldung] = useState<Meldung>(null);
  // ── Die EINE Akte (Justin 24.08., Auftrag 2) ────────────────────────────
  // `offen` ist die personId, deren Akte gerade auf ist; `akteKunde` der
  // geladene Kunde, wie die gemeinsame Akte ihn braucht.
  const [offen, setOffen] = useState<number | null>(null);
  const [akteKunde, setAkteKunde] = useState<Kunde | null>(null);
  const [akteLaedt, setAkteLaedt] = useState(false);
  // E-IT-E (08.10.2026): Warum die Akte nicht aufging — vom Server, mit Grund.
  const [akteFehler, setAkteFehler] = useState<{ titel: string; text: string } | null>(null);
  const [akteRunde, setAkteRunde] = useState(0);
  // E-567: Eine Rate ohne hinterlegten Kunden lässt sich trotzdem ansehen (nur der Fall, ohne Akte).
  const [nurFall, setNurFall] = useState<string | null>(null);
  const [rueck, setRueck] = useState<string | null>(null);

  // P15 (01.09.2026): Kundensuche — 280 ms entprellt, gleiche Taktung wie in
  // der Kundenliste. Bei aktiver Suche hebt der Server die Wiedervorlage-
  // Ausblendung auf, damit auch Kunden mit offener Zusage findbar sind.
  const [suche, setSuche] = useState("");
  const laden = useCallback(async () => {
    setLaedt(true);
    const r = await fetch(`/api/fiaon/inkasso/liste?frist=${frist}${suche.trim() ? `&q=${encodeURIComponent(suche.trim())}` : ""}`, { credentials: "include" }).catch(() => null);
    if (r?.status === 404) { setZugang("kein"); setLaedt(false); return; }
    const j = await r?.json().catch(() => null);
    if (j?.zusageOffen) { setZugang("offen"); setLaedt(false); return; }
    if (j?.ok) { setDaten(j); setZugang("frei"); setLadeFehler(null); setMeldung(null); }
    else {
      // E-567: VORHER blieb die Seite bei einem Serverfehler für immer auf „Lade …“ (die Meldung kam nie ins Bild).
      const text = !r ? "Keine Verbindung." : (j?.error || "Die Liste ließ sich gerade nicht laden.");
      setLadeFehler(text);
      if (!r) setMeldung({ art: "schlecht", text: "Keine Verbindung." });
      setZugang((z) => (z === "pruefe" ? "frei" : z));
      melden(text, "fehler");
    }
    setLaedt(false);
  }, [frist, suche]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(() => void laden(), suche ? 280 : 0); return () => clearTimeout(t); }, [laden, suche]);

  // ── Akte öffnen/schließen ───────────────────────────────────────────────
  // E-567: Die Akte steht als Fläche neben der Liste — keine Scroll-Sperre mehr; ?person= steht in der Adresse.
  const oeffnen = (id: number | null) => {
    setOffen(id); setRueck(null);
    if (id == null) setAkteKunde(null); else setNurFall(null);
    try {
      const u = new URL(window.location.href);
      if (id) u.searchParams.set("person", String(id)); else u.searchParams.delete("person");
      window.history.replaceState(null, "", u.toString());
    } catch { /* ohne Adresse geht es auch */ }
  };
  const akteZu = () => { const id = offen ?? nurFall; oeffnen(null); setNurFall(null); zurZeile(id); };
  const { akteRef, flaecheRef } = useAktePlatz(offen ?? (nurFall ? -1 : null), akteZu);
  /** Der Mensch aus der Arbeitsliste zu einer personId. Die Liste führt die
   *  Kennung an zwei Stellen (Kopf und Rate) — beide gelten. */
  const menschZu = (id: number | null): Mensch | undefined => id == null ? undefined
    : ((daten?.personen ?? []) as Mensch[]).find((x) => (x.personId ?? x.dringendste?.person_id) === id);
  // Der Kunde für die gemeinsame Akte: Stammdaten aus dem CRM, die offenen
  // Raten aus der Liste, die dieser Raum ohnehin schon geladen hat.
  useEffect(() => {
    if (offen == null) { setAkteKunde(null); return; }
    let an = true;
    setAkteLaedt(true);
    setAkteFehler(null);
    void api(`/agent/crm/kunden/${offen}`).then((r) => {
      if (!an) return;
      setAkteLaedt(false);
      if (!r.ok || !r.json?.kunde) { setAkteKunde(null); setAkteFehler(akteFehlerAus(r)); return; }
      setAkteFehler(null);
      const m = menschZu(offen);
      setAkteKunde(m ? { ...r.json.kunde, ...ratenFelder(m) } : r.json.kunde);
    }).catch(() => { if (an) { setAkteLaedt(false); setAkteFehler(akteFehlerAus({ status: 0 })); } });
    return () => { an = false; };
  }, [offen, akteRunde]); // eslint-disable-line react-hooks/exhaustive-deps
  const [gesprungen, setGesprungen] = useState(false);
  useEffect(() => {
    if (gesprungen || sprung.person == null || !daten) return;
    setGesprungen(true);
    oeffnen(sprung.person);
  }, [daten]); // eslint-disable-line react-hooks/exhaustive-deps
  // Speichert die Akte etwas (z. B. die geänderte Adresse), lädt sie den
  // Kunden neu — die Raten-Felder müssen dabei erhalten bleiben, sonst
  // verschwindet der Zweig „Rate überfällig" mitten im Gespräch.
  const ersetzen = (neu: Kunde) => {
    const m = menschZu(neu.personId);
    setAkteKunde(m ? { ...neu, ...ratenFelder(m) } : neu);
  };
  const menschen: Mensch[] = daten?.personen ?? [];
  const mitPerson = menschen.map(personVon).filter((x): x is number => x != null);
  const pos = offen != null ? mitPerson.indexOf(offen) : -1;
  const waehle = (m: Mensch) => {
    const p = personVon(m);
    if (p != null) oeffnen(p); else { oeffnen(null); setNurFall(schluesselVon(m)); }
  };
  // Nach „erledigt“ in der Akte (onWeg): VORHER ging die Lade zu — NACHHER rückt der nächste Mensch nach.
  const nachWeg = (id: number) => {
    const i = mitPerson.indexOf(id);
    const naechste = i >= 0 ? (mitPerson[i + 1] ?? mitPerson[i - 1] ?? null) : null;
    void laden();
    if (naechste != null) { oeffnen(naechste); setRueck("Erledigt. Der Nächste in der Liste steht schon da."); }
    else { oeffnen(null); zurZeile(null); }
  };
  const tasten = (e: KeyboardEvent<HTMLElement>) => zeilenTasten(e, (el) => { const id = Number(el.id.replace("r-akteplatz-z-", "")); if (id) oeffnen(id); });

  if (zugang === "pruefe" || (laedt && !daten && !ladeFehler)) return <div className="r-collections"><Seite><div className="on-skelett r-collections-skelett" aria-busy="true" aria-label="Lädt die Liste" /></Seite></div>;
  if (zugang === "kein") return <div className="r-collections"><Seite><section className="on-karte r-collections-still"><b>Kein Zugang</b><p>Dieser Raum ist für Forderungen &amp; Zahlungen reserviert. Dein Konto hat hier keinen Zugang.</p></section></Seite></div>;
  if (zugang === "offen") return <div className="r-collections"><ZusageTafel basis="/inkasso/zusage" ton="dunkel" onAngenommen={() => void laden()} /></div>;
  if (!daten && ladeFehler) {
    return (
      <div className="r-collections"><Seite>
        <section className="on-karte r-collections-still" role="alert">
          <b>Die Liste ließ sich gerade nicht laden.</b>
          <p className="on-fehlertext">{ladeFehler}</p>
          <button type="button" className="on-knopf" onClick={() => void laden()} disabled={laedt}>{laedt ? "Lädt …" : "Nochmal laden"}</button>
        </section>
      </Seite></div>
    );
  }

  const liste: Fall[] = daten?.liste ?? [];
  // ── E-047/§18 Nr. 8: KEIN WIDERSPRUCH KOPF/LISTE ────────────────────────
  // VORHER kamen die Kopfzahlen immer aus den globalen Kennzahlen — für einen
  // Bonitätsmanager (Antwort `beschraenkt: true`, nur eigene Kunden) sagte der
  // Kopf „Nichts überfällig“, während die Liste 2 Überfällige zeigte.
  // NACHHER: Im beschränkten Zugriff werden die Kopfzahlen aus der EIGENEN
  // Liste gerechnet; Dianas globale Kennzahlen bleiben für die volle Sicht.
  const beschraenkt = !!daten?.beschraenkt;
  const eigene = {
    ueberfaellig_anzahl: liste.filter((f: any) => f.ueberfaellig).length,
    ueberfaellig_cents: liste.filter((f: any) => f.ueberfaellig).reduce((sum: number, f: any) => sum + Number(f.betrag_cents || 0), 0),
    heute_anzahl: liste.filter((f: any) => !f.ueberfaellig && String(f.faellig_am ?? "").slice(0, 10) === new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })).length,
    heute_cents: liste.filter((f: any) => !f.ueberfaellig && String(f.faellig_am ?? "").slice(0, 10) === new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" })).reduce((sum: number, f: any) => sum + Number(f.betrag_cents || 0), 0),
  };
  const z = beschraenkt ? { ...eigene } as any : (daten?.zahlen ?? {});
  const v = daten?.verdienst ?? {};
  // E-567: Im beschränkten Zugriff rechnet der Kopf aus der GERADE gezeigten Liste. Steht ein anderes Fenster oder eine
  // Suche, stimmt das nicht mehr für „überfällig“ — dann nennt der Kopf die Zahl des Fensters „Überfällig“ (vom Server), ohne Betrag.
  const kopfUnsicher = beschraenkt && (frist !== "ueberfaellig" || !!suche.trim());
  const nUeberFenster = Number(daten?.fenster?.ueberfaellig ?? 0);
  // P16 (01.09.2026): „Zusagen offen" als viertes Fenster — eine Zusage ist
  // eine Stufe (Zahlung ausstehend), kein Verschwinden aus dem Bereich.
  const FENSTER: [Frist, string, number, string, string][] = [
    ["ueberfaellig", "Überfällig", daten?.fenster?.ueberfaellig ?? 0, "rot", "Das Geld fehlt schon – hier fängst du an."],
    ["heute", "Heute fällig", daten?.fenster?.heute ?? 0, "warn", "Wird heute fällig."],
    ["woche", "Nächste 7 Tage", daten?.fenster?.woche ?? 0, "still", "Ein kurzer Anruf vorher hilft."],
    ["zusagen", "Zusagen offen", daten?.fenster?.zusagen ?? 0, "gruen", "Der Kunde hat ein Datum genannt."],
  ];
  // 24.08.2026 (Justin): „Alle drei" ist raus — drei Zeitfenster reichen; der
  // vierte Reiter war nur die Summe der anderen drei und stiftete Verwirrung.
  // Der Wert „alle" bleibt serverseitig gültig (Altlinks brechen nicht).
  // E-567: Ohne volle Sicht gibt es keine Zeiten — ?tab=stunden führt dann zur Liste (VORHER: nur ein Formular ohne Weg zurück).
  const reiterJetzt = beschraenkt ? "liste" : reiter;
  const offenerMensch = offen != null ? menschZu(offen) : nurFall ? menschen.find((m) => schluesselVon(m) === nurFall) : undefined;
  const kacheln = (beschraenkt ? [
    [kopfUnsicher ? "Überfällig (deine Kunden, in dieser Liste)" : "Überfällig (deine Kunden)", eur(z.ueberfaellig_cents), `${z.ueberfaellig_anzahl ?? 0} Raten`, "rot"],
  ] : [
    ["Heute fällig", eur(z.heute_cents), `${z.heute_anzahl ?? 0} Raten`, ""],
    ["Überfällig", eur(z.ueberfaellig_cents), `${z.ueberfaellig_anzahl ?? 0} Raten`, "rot"],
    ["Eingezogen (war überfällig)", eur(z.eingezogen_monat_cents), `${z.eingezogen_monat_anzahl ?? 0} ${(z.eingezogen_monat_anzahl ?? 0) === 1 ? "Rate" : "Raten"} · diesen Monat`, "gruen"],
    ["Pünktlich eingegangen", eur(z.puenktlich_monat_cents ?? 0), `${z.puenktlich_monat_anzahl ?? 0} Raten · ohne Nachfassen`, ""],
    ["Einzugsquote", z.quote != null ? `${z.quote} %` : "—", z.quote_nenner ? `von ${z.quote_nenner} fällig` : "keine Basis", ""],
    ["Aktive Zusagen", String(z.zusagen_aktiv ?? 0), `${z.zusagen_gebrochen ?? 0} gebrochen`, ""],
  ]) as [string, string, string, string][];

  const titel = kopfUnsicher
    ? (nUeberFenster > 0 ? <>{nUeberFenster} {nUeberFenster === 1 ? "Rate" : "Raten"} überfällig.</> : <>Nichts überfällig – gut gemacht.</>)
    : Number(z.ueberfaellig_anzahl) > 0 ? <>{z.ueberfaellig_anzahl} {Number(z.ueberfaellig_anzahl) === 1 ? "Rate" : "Raten"} überfällig – {eur(z.ueberfaellig_cents)}.</> : <>Nichts überfällig – gut gemacht.</>;

  return (
    <div className="r-collections">
      <Seite className="r-collections-seite">
        <Seitenkopf auge="Collections · Forderungen & Zahlungen" titel={titel}
          unter="Von oben nach unten – der dringendste Fall steht zuerst."
          tun={<>
            {!beschraenkt && (
              <div className="on-segment gross r-collections-schalter" role="group" aria-label="Bereich">
                <button type="button" aria-pressed={reiterJetzt === "liste"} onClick={() => setReiter("liste")}>Offene Raten ({liste.length})</button>
                <button type="button" aria-pressed={reiterJetzt === "stunden"} onClick={() => setReiter("stunden")}>Meine Zeiten</button>
              </div>
            )}
            <button type="button" className="on-leise-knopf" onClick={() => setErklaerungAuf((x) => !x)} aria-expanded={erklaerungAuf}>So funktioniert’s</button>
          </>} />

        {reiterJetzt === "stunden" && <Zeiten />}

        {reiterJetzt === "liste" && (
          <>
            {/* Die vier Fristfenster als Kacheln — antippen filtert die Liste. */}
            <section className="on-kennzahlen co-fenster r-collections-fenster" aria-label="Fristfenster">
              {FENSTER.map(([w, t, n, f, satz], i) => (
                <button key={w} type="button" className="on-kennzahl r-collections-kachel" style={{ ["--i" as any]: i }} aria-pressed={frist === w}
                        onClick={() => setFrist(w)} aria-label={`${t}: ${n} – Liste zeigen`}>
                  <span>{t} {Number(n) > 0 && <i className={`on-punkt-farbe ${f}`} aria-hidden="true" />}</span>
                  <b><Zahl n={Number(n) || 0} /></b>
                  <small>{satz}</small>
                </button>
              ))}
            </section>

            {/* Diesen Monat: alle Kennzahlen und der Verdienst — einen Klick weiter. */}
            <details className="on-karte r-collections-monat">
              <summary>
                <span className="r-collections-monat-titel">Diesen Monat</span>
                <span className="r-collections-monat-kurz">
                  {beschraenkt ? `${kacheln[0][0]}: ${kacheln[0][1]}`
                    : `Eingezogen ${eur(z.eingezogen_monat_cents)} · Quote ${z.quote != null ? `${z.quote} %` : "—"}${v && v.gesamtCents != null ? ` · dein Verdienst ${eur(v.gesamtCents)}` : ""}`}
                </span>
                <i aria-hidden="true">›</i>
              </summary>
              <div className="r-collections-monat-raster">
                {kacheln.map(([t, w, u, k]) => (
                  <div key={t} className="r-collections-zahl"><small>{k && <i className={`on-punkt-farbe ${k}`} aria-hidden="true" />}{t}</small><b>{w}</b><span>{u}</span></div>
                ))}
              </div>
              {/* E-047: VORHER stand hier für ALLE der Stundensatz-/Prämien-Block —
                  das ist Dianas Vergütungsmodell. NACHHER sehen Bonitätsmanager
                  (beschraenkt) ihn nicht (die 50 % gelten nur für den Altbestand, E-042a). */}
              {beschraenkt ? null : (
                <div className="r-collections-verdienst">
                  <small>Dein Verdienst diesen Monat</small>
                  <b>{eur(v.gesamtCents)}</b>
                  <span>{Math.floor(Number(v.bestaetigtMinuten ?? 0) / 60)} Std bestätigt ({eur(v.stundenCents)}) · {v.praemienAnzahl ?? 0} eingezogene {Number(v.praemienAnzahl) === 1 ? "Rate" : "Raten"} ({eur(v.praemienCents)})</span>
                  {Number(v.offeneMinuten) > 0 && <span>{Math.floor(Number(v.offeneMinuten) / 60)} Std {Number(v.offeneMinuten) % 60} Min warten noch auf die monatliche Bestätigung.</span>}
                  {!v.verguetungBestaetigt && <span className="warn">Stundensatz und Prämie sind noch nicht bestätigt. Bis dahin werden keine Prämien gebucht – deine Arbeit wird aber vollständig festgehalten.</span>}
                </div>
              )}
            </details>

            <Flaeche offen={offen != null || nurFall != null} flaecheRef={flaecheRef} akteRef={akteRef}
              liste={(
                <div className="r-collections-liste" onKeyDown={tasten}>
                  {/* P15: die Suche — Name, Telefon (formatfrei), E-Mail oder Referenz. */}
                  <label className="on-suchfeld r-akteplatz-suchfeld">
                    <Search size={16} strokeWidth={1.8} aria-hidden="true" />
                    <input type="search" className="co-suche" value={suche} onChange={(e) => setSuche(e.target.value)}
                           placeholder="Name, Telefon, E-Mail oder Referenz" aria-label="Kunden suchen" />
                    {suche && <button type="button" className="r-akteplatz-suche-weg" onClick={() => setSuche("")} aria-label="Suche leeren" title="Suche leeren"><X size={15} /></button>}
                  </label>
                  {meldung && (
                    <p className={`on-hinweis r-collections-meldung${meldung.art === "schlecht" ? " schlecht" : ""}`} role="status">
                      <i className={`on-punkt-farbe ${meldung.art === "schlecht" ? "rot" : "gruen"}`} aria-hidden="true" /><span>{meldung.text}</span>
                      <button type="button" className="on-text-knopf" onClick={() => setMeldung(null)}>ausblenden</button>
                    </p>
                  )}
                  {ladeFehler && daten && (
                    <p className="on-hinweis r-collections-meldung schlecht" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>Nicht aktualisiert – {ladeFehler}</span>
                      <button type="button" className="on-text-knopf" onClick={() => void laden()}>Nochmal</button></p>
                  )}
                  {/* 24.08.2026 (Justin: „Es darf niemanden geben, der niemandem gehört"). Hier steht nur die Menge;
                      die Erklärung wohnt in „So funktioniert’s“. */}
                  <p className="r-collections-zaehler">
                    {menschen.length} {menschen.length === 1 ? "Mensch" : "Menschen"} · {liste.length} {liste.length === 1 ? "offene Rate" : "offene Raten"}{laedt ? " · aktualisiere …" : ""}
                    {liste.length >= 60 ? " · die ersten 60 – such enger, um mehr zu sehen" : ""}
                  </p>
                  {liste.length === 0 && !laedt && (
                    <div className="r-akteplatz-liste-leer">
                      {suche.trim() ? `Niemand gefunden zu „${suche.trim()}“ in diesem Fenster.` : frist === "ueberfaellig" ? "Keine überfällige Rate. Das ist die beste Nachricht des Tages – schau in „Heute fällig“ oder „Nächste 7 Tage“, was ansteht." : frist === "heute" ? "Heute wird keine Rate fällig." : frist === "woche" ? "In den nächsten sieben Tagen wird keine Rate fällig." : frist === "zusagen" ? "Keine offene Zusage — niemand hat gerade ein Zahlungsdatum genannt, auf das gewartet wird." : "Nichts offen. Alle fälligen Raten sind bearbeitet oder haben eine Wiedervorlage in der Zukunft."}
                      {suche.trim() && <div><button type="button" className="on-leise-knopf" onClick={() => setSuche("")}>Suche leeren</button></div>}
                    </div>
                  )}
                  <ul className="r-akteplatz-zeilen" aria-label="Offene Raten – ein Mensch je Zeile">
                    {menschen.map((m, i) => {
                      const f = m.dringendste; const stufe = STUFE[Math.min(5, Number(f.mahnstufe))] ?? STUFE[0];
                      const p = personVon(m);
                      const an = p != null ? offen === p : nurFall === schluesselVon(m);
                      return (
                        <Zeile key={schluesselVon(m)} id={domId(m, i)} i={i} an={an} punkt={punktVon(m)} extraKlasse="co-karte"
                          onWaehlen={() => waehle(m)}
                          titel={m.name}
                          unter={<>{m.anzahl === 1 ? rateText(f.rate_nr) : `${m.anzahl} offene Raten`} · {f.paket || "—"} · {f.ueberfaellig ? `seit ${f.tage_ueberfaellig} ${Number(f.tage_ueberfaellig) === 1 ? "Tag" : "Tagen"} fällig` : `fällig ${datum(f.faellig_am)}`}</>}
                          meta={<>{f.anruf_pflicht ? "Anruf nötig" : f.zusage_gebrochen ? "Zusage gebrochen" : f.zusage_offen ? `zahlt am ${datum(f.inkasso_zusage_am)}` : stufe[0]}{m.zweitAbo ? " · zwei Abos" : ""}</>}
                          rechts={<>{eur(m.summeCents)}<small>{f.raten_bezahlt} bezahlt</small></>} />
                      );
                    })}
                  </ul>
                </div>
              )}
              akte={offen == null && nurFall == null ? (
                <AkteLeer titel="Wähle links einen Menschen." text="Rechts steht dann sein Fall und darunter seine Akte. Dort passiert alles – anrufen, Daten ändern, Termin, Ergebnis."
                  knopf={mitPerson.length > 0 ? <button type="button" className="on-knopf pi-starten" onClick={() => oeffnen(mitPerson[0])}>Mit dem Dringendsten starten</button>
                    : menschen.length > 0 ? <button type="button" className="on-knopf pi-starten" onClick={() => waehle(menschen[0])}>Mit dem Dringendsten starten</button> : undefined}
                  punkte={["Mit ↑ und ↓ blätterst du durch die Liste.", "Der Punkt: rot = Anruf nötig, gelb = Zusage gebrochen oder zwei Abos, grün = Zusage mit Datum.",
                    "Eine Zeile je Mensch – auch wenn mehrere Raten offen sind."]} />
              ) : (
                <div className="r-akteplatz-innen" key={offen ?? nurFall ?? "x"}>
                  <AkteBand zurueck="Liste" onZu={akteZu}
                    auge={pos >= 0 ? `Offene Raten · ${pos + 1} von ${mitPerson.length}` : "Akte"}
                    vorige={pos > 0 ? () => oeffnen(mitPerson[pos - 1]) : null} naechste={pos >= 0 && pos < mitPerson.length - 1 ? () => oeffnen(mitPerson[pos + 1]) : null} />
                  {rueck && <p className="on-gut" role="status"><span>{rueck}</span></p>}
                  {offenerMensch && (
                    <FallKarte m={offenerMensch} auf={aufgeklappt.includes(schluesselVon(offenerMensch))}
                      klapp={offenerMensch.anzahl > 1 ? (
                        <button type="button" className="on-text-knopf r-collections-klapp" aria-expanded={aufgeklappt.includes(schluesselVon(offenerMensch))}
                          onClick={() => setAufgeklappt((l) => { const s = schluesselVon(offenerMensch); return l.includes(s) ? l.filter((x) => x !== s) : [...l, s]; })}>
                          {aufgeklappt.includes(schluesselVon(offenerMensch)) ? "Raten zuklappen" : `Alle ${offenerMensch.anzahl} Raten zeigen (${eur(offenerMensch.summeCents)})`}
                        </button>) : null} />
                  )}
                  {offen == null ? (
                    <p className="on-hinweis r-akteplatz-vorspann"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>Zu dieser Rate ist kein Kunde hinterlegt – darum gibt es keine Akte. Melde den Fall deinem Vorgesetzten.</span></p>
                  ) : akteKunde ? (
                    <AkteHuelle>
                      <Akte key={akteKunde.personId} k={akteKunde} alsSeite onZu={akteZu}
                            onWeg={() => nachWeg(akteKunde.personId)}
                            onNeu={ersetzen}
                            onErledigt={() => {}}
                            onZaehler={() => void laden()} />
                    </AkteHuelle>
                  ) : (
                    <AkteFehlt laedt={akteLaedt || !akteFehler} titel={akteFehler?.titel}
                      text={akteFehler?.text ?? "Diese Akte lässt sich mit deinem Zugang nicht öffnen. Melde dich beim Vorgesetzten – wir schauen uns den Fall gemeinsam an."}
                      onZu={akteZu} nochmal={akteFehler ? () => setAkteRunde((n) => n + 1) : undefined} />
                  )}
                </div>
              )} />
          </>
        )}
      </Seite>

      <Dialog offen={erklaerungAuf} zu={() => setErklaerungAuf(false)} titel="So funktioniert die Liste"
        fuss={<button type="button" className="on-knopf" onClick={() => setErklaerungAuf(false)}>Verstanden</button>}>
        {/* 24.08.2026 (Justin, Auftrag 1): Der Satz beschreibt den Weg, den es wirklich gibt: eine Zeile je Mensch, die Akte. */}
        <div className="r-collections-erklaerung">
          <p>Von oben nach unten. Die Reihenfolge macht das System – der dringendste Fall steht zuerst. Eine Zeile je Mensch: Antippen öffnet den Fall und die Akte, und dort passiert alles – anrufen, Daten ändern, Termin, Ergebnis.</p>
          <p>Zahlungen bestätigt der Admin von Hand – bis dahin gilt eine Rate als offen.</p>
          {beschraenkt
            ? <p>Du siehst ausschließlich die offenen Raten <b>deiner eigenen Kunden</b>.</p>
            : <p>Ganz oben stehen die Raten, die dir zugeteilt sind. Darunter die, für die noch keine Inkasso-Zuteilung besteht – einen Betreuer haben diese Kunden trotzdem.</p>}
          <p>Mahnung = eine automatische Erinnerungs-Mail. Nach der 5. Mahnung schickt das System keine Mails mehr – dann hilft nur noch ein Anruf.</p>
        </div>
      </Dialog>

      {/* 24.08.2026: Rundgang je Raum (E-063). */}
      <Rundgang raum="collections" titel={RUNDGAENGE.collections.titel} schritte={RUNDGAENGE.collections.schritte} />
    </div>
  );
}

/** Der Fall über der Akte: Hinweise als ganze Sätze, Fakten, Zyklus und — bei mehreren — alle offenen Raten. */
function FallKarte({ m, auf, klapp }: { m: Mensch; auf: boolean; klapp: ReactNode }) {
  const f = m.dringendste; const stufe = STUFE[Math.min(5, Number(f.mahnstufe))] ?? STUFE[0];
  return (
    <section className="r-collections-fall r-akteplatz-vorspann" aria-label={`Fall ${m.name}`}>
      <div className="r-collections-fall-kopf">
        <div>
          <span className="r-collections-fall-auge">{m.anzahl === 1 ? `${rateText(f.rate_nr)} · ${f.paket || "—"} · ${f.raten_bezahlt} bezahlt` : `${m.anzahl} offene Raten · ${f.paket || "—"} · ${f.raten_bezahlt} bezahlt`}</span>
          <b className="r-collections-fall-summe">{eur(m.summeCents)}</b>
          <small>{f.ueberfaellig ? `seit ${f.tage_ueberfaellig} ${Number(f.tage_ueberfaellig) === 1 ? "Tag" : "Tagen"} fällig` : `fällig ${datum(f.faellig_am)}`}</small>
        </div>
      </div>
      {(f.anruf_pflicht || f.zusage_gebrochen) && <p className="r-collections-band"><i className={`on-punkt-farbe ${f.anruf_pflicht ? "rot" : "warn"}`} aria-hidden="true" />{f.anruf_pflicht ? "Anruf nötig: Das System schickt keine Mahnungen mehr – jetzt hilft nur noch ein Anruf." : `Zusage gebrochen: Zugesagt war der ${datum(f.inkasso_zusage_am)}.`}</p>}
      {/* P16: Zusage offen — der Kunde hat ein Datum genannt, das noch vor uns liegt. */}
      {f.zusage_offen && !f.zusage_gebrochen && <p className="r-collections-band"><i className="on-punkt-farbe gruen" aria-hidden="true" />{`Zusage: Er zahlt am ${datum(f.inkasso_zusage_am)}. Die Zahlung steht noch aus.`}</p>}
      {/* 19.09.2026 (E-194): Die drei Einzugs-Bänder sind entfernt — FIAON zieht keine Raten mehr ein. */}
      {m.zweitAbo && <p className="r-collections-band"><i className="on-punkt-farbe warn" aria-hidden="true" />Zweites Abo: {m.bestellungen} Bestellungen laufen parallel. Vor dem Mahnen klären.</p>}
      <div className="r-collections-fakten">
        <span className="on-marke-chip"><i className={`on-punkt-farbe ${stufe[1]}`} aria-hidden="true" />{stufe[0]}</span>
        <span className="on-marke-chip">{f.erinnerungen} {f.erinnerungen === 1 ? "Erinnerung" : "Erinnerungen"}{f.letzte_erinnerung_at && `, letzte ${datum(f.letzte_erinnerung_at)}`}</span>
        <span className="on-marke-chip co-mono" title="Verwendungszweck">{f.zahlungsreferenz}</span>
        {f.inkasso_versuche > 0 && <span className="on-marke-chip">{f.inkasso_versuche} Anrufversuche</span>}
        {f.letzter_bearbeiter && <span className="on-marke-chip">zuletzt: {f.letzter_bearbeiter}</span>}
      </div>
      {m.zyklusText && <p className="r-collections-zyklus">{m.zyklusText}</p>}
      {m.anzahl > 1 && (
        <>
          {klapp}
          {auf && (
            <div className="on-tabelle-huelle r-collections-raten">
              <table className="on-tabelle">
                <thead><tr><th>Rate</th><th>Betrag</th><th>Stand</th><th>Verwendungszweck</th></tr></thead>
                <tbody>
                  {m.raten.map((r) => (
                    <tr key={r.rate_id} className={r.rate_id === f.rate_id ? "jetzt" : undefined}>
                      <td>Rate {r.rate_nr}</td><td>{eur(r.betrag_cents)}</td>
                      <td>{r.ueberfaellig ? `seit ${r.tage_ueberfaellig} ${Number(r.tage_ueberfaellig) === 1 ? "Tag" : "Tagen"} offen` : `fällig ${datum(r.faellig_am)}`}</td>
                      {/* 24.08.2026 (Justin): Die Liste ist reine Auskunft — gebucht wird jede einzelne Rate in der Akte. */}
                      <td className="co-mono">{r.zahlungsreferenz}{m.zweitAbo && <><br />{r.ref}</>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
      <p className="r-collections-fall-fuss">Darunter die Akte: anrufen, Schritt erledigen, Ergebnis festhalten.</p>
    </section>
  );
}

// ── Meine Zeiten — erfassen, warten, bestätigt ─────────────────────────────
// E-567: Rückmeldung direkt unter „Eintragen“ UND im Bild (VORHER oben auf der Seite); „entfernen“ fragt vorher und sagt,
// was passiert ist; der Tag ist der heutige in Berliner Zeit (VORHER UTC — kurz nach Mitternacht stand gestern im Feld).
function Zeiten() {
  const melden = useMeldung();
  const [daten, setDaten] = useState<any>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [form, setForm] = useState({ tag: berlinHeute(), von: "", bis: "", notiz: "" });
  const [busy, setBusy] = useState(false);
  const [antwort, setAntwort] = useState<Meldung>(null);
  const [weg, setWeg] = useState<any | null>(null);
  const [wegLaeuft, setWegLaeuft] = useState(false);
  const [wegFehler, setWegFehler] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement | null>(null);
  const laden = useCallback(async () => {
    const r = await fetch("/api/fiaon/inkasso/stunden", { credentials: "include" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) { setDaten(j); setLadeFehler(null); }
    else setLadeFehler(!r ? "Keine Verbindung." : (j?.error || "Die Zeiten ließen sich nicht laden."));
  }, []);
  useEffect(() => { void laden(); }, [laden]);
  const speichern = async () => {
    setBusy(true);
    const r = await fetch("/api/fiaon/inkasso/stunden", { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) }).catch(() => null);
    const j = await r?.json().catch(() => null); setBusy(false);
    const m: Meldung = { art: j?.ok ? "gut" : "schlecht", text: j?.meldung || j?.error || (r ? "Fehler." : NETZ_FEHLER) };
    setAntwort(m);
    melden(m!.text, j?.ok ? "gut" : "fehler");
    if (j?.ok) { setForm((f) => ({ ...f, von: "", bis: "", notiz: "" })); void laden(); }
  };
  const entfernen = (id: number) => { setWegFehler(null); setWeg((daten?.stunden ?? []).find((s: any) => s.id === id) ?? null); };
  const entfernenBestaetigt = async () => {
    if (!weg) return;
    setWegLaeuft(true); setWegFehler(null);
    const r = await fetch(`/api/fiaon/inkasso/stunden/${weg.id}/entfernen`, { method: "POST", credentials: "include" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setWegLaeuft(false);
    if (!r || (r && !r.ok) || (j && j.ok === false)) { setWegFehler(j?.error || (r ? "Nicht entfernt – der Server hat abgelehnt." : NETZ_FEHLER)); return; }
    setWeg(null);
    melden("Eintrag entfernt.");
    void laden();
  };
  const stunden: any[] = daten?.stunden ?? [];
  const fehlt = !form.von || !form.bis;
  return (
    <div className="r-collections-zeiten">
      <section className="on-karte r-collections-zeit-form" ref={formRef}>
        <div className="on-karte-kopf"><div><h2>Arbeitszeit eintragen</h2><p>Tag, von wann bis wann – und woran du gearbeitet hast.</p></div></div>
        <div className="on-formular-raster">
          <label className="on-feld"><span>Tag</span><input type="date" className="on-eingabe" value={form.tag} onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))} aria-label="Tag" /></label>
          <label className="on-feld"><span>Von</span><input type="time" className="on-eingabe" value={form.von} onChange={(e) => setForm((f) => ({ ...f, von: e.target.value }))} aria-label="von" /></label>
          <label className="on-feld"><span>Bis</span><input type="time" className="on-eingabe" value={form.bis} onChange={(e) => setForm((f) => ({ ...f, bis: e.target.value }))} aria-label="bis" /></label>
        </div>
        <label className="on-feld r-collections-notiz"><span>Notiz (freiwillig)</span>
          <input className="on-eingabe" value={form.notiz} onChange={(e) => setForm((f) => ({ ...f, notiz: e.target.value }))} placeholder="Woran hast du gearbeitet?" />
        </label>
        <div className="on-formular-fuss">
          <button type="button" className="on-knopf" disabled={busy || fehlt} onClick={() => void speichern()}>{busy ? "Trägt ein …" : "Eintragen"}</button>
          {fehlt && !antwort && <small className="r-collections-leise">Erst „Von“ und „Bis“ ausfüllen.</small>}
        </div>
        {antwort && (antwort.art === "gut"
          ? <p className="on-gut" role="status">{antwort.text}</p>
          : <p className="on-fehlertext" role="alert">{antwort.text}</p>)}
        <p className="r-collections-leise">Der Vorgesetzte bestätigt einmal im Monat. Bestätigte Zeiten lassen sich danach nicht mehr ändern – auch nicht von ihm. Das schützt deine Abrechnung.</p>
      </section>
      <section className="on-karte r-collections-zeit-liste">
        <div className="on-karte-kopf"><div><h2>Deine Einträge</h2><p>Grün = bestätigt, gelb = wartet auf die Bestätigung.</p></div></div>
        {ladeFehler && <p className="on-fehlertext" role="alert">{ladeFehler} <button type="button" className="on-text-knopf" onClick={() => void laden()}>Nochmal laden</button></p>}
        {daten && stunden.length === 0 && <p className="r-collections-leise">Noch keine Zeiten erfasst.</p>}
        <ul className="r-collections-zeit-zeilen">
          {stunden.map((s) => (
            <li key={s.id}>
              <b>{datum(s.tag)}</b><span>{String(s.von).slice(0, 5)}–{String(s.bis).slice(0, 5)}</span><b>{Math.floor(s.minuten / 60)}:{String(s.minuten % 60).padStart(2, "0")} Std</b>
              {s.notiz && <span className="notiz">{s.notiz}</span>}
              <span className="stand"><i className={`on-punkt-farbe ${s.bestaetigt_am ? "gruen" : "warn"}`} aria-hidden="true" />{s.bestaetigt_am ? "bestätigt" : "wartet"}</span>
              {!s.bestaetigt_am && <button type="button" className="on-text-knopf" onClick={() => entfernen(s.id)}>Entfernen</button>}
            </li>
          ))}
        </ul>
      </section>
      <Dialog offen={!!weg} zu={() => { if (!wegLaeuft) setWeg(null); }} titel="Diesen Eintrag entfernen?"
        unter={weg ? `${datum(weg.tag)} · ${String(weg.von).slice(0, 5)}–${String(weg.bis).slice(0, 5)}` : undefined}
        fuss={<>
          <button type="button" className="on-leise-knopf" disabled={wegLaeuft} onClick={() => setWeg(null)}>Abbrechen</button>
          <button type="button" className="on-knopf" disabled={wegLaeuft} onClick={() => void entfernenBestaetigt()}>{wegLaeuft ? "Entfernt …" : "Ja, entfernen"}</button>
        </>}>
        <p className="r-collections-leise">Der Eintrag ist danach weg. Du kannst ihn jederzeit neu eintragen.</p>
        {wegFehler && <p className="on-fehlertext" role="alert">{wegFehler}</p>}
      </Dialog>
    </div>
  );
}


// ── 24.08.2026 (Justin, Auftrag 2): HIER STAND EINE ZWEITE AKTE ───────────
// VORHER lebten an dieser Stelle drei Bausteine, die es nur in Collections
// gab: `Dialog` (Glas-Dialog), `ErgebnisDialog` (Ergebnis festhalten) und
// eine eigene, ärmere `Akte` (Bank, Raten, Gespräche, Mails — alles nur zum
// Lesen). Justin: „Wenn ich da die Akte öffne, hat die plötzlich eine ganz
// andere Ansicht — die Akte selbst soll bitte einheitlich sein.“ Eine
// Adressänderung im Gespräch war hier nicht möglich.
// NACHHER: ersatzlos entfernt. Collections öffnet die gemeinsame `Akte` aus
// pipeline.tsx (oben importiert) — dieselbe Ansicht wie Pipeline und
// Bestand, mit „Kunde bearbeiten“, Termin, Ergebnis. Die raten-eigenen
// Ergebnisse gehen dabei nicht verloren: Die Akte kennt den Zweig
// `sitArt === "rate_ueberfaellig"` und bekommt über `ratenFelder` die
// offenen Raten mitgeliefert.

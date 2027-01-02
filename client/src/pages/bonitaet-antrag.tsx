// ═══════════════════════════════════════════════════════════════════════════
// /bonitaet-antrag — DIE BONITÄTSAUSKUNFT, ÖFFENTLICH EINZELN KAUFBAR
// (neu aufgebaut 24.09.2026, E-240)
//
// ── WARUM NEU ─────────────────────────────────────────────────────────────
// Die alte Seite sprach per Du, spielte vier bis zehn Sekunden lang eine
// „Prüfung" vor (Zufallswarten), versprach „Express", „noch heute" und „am
// selben Werktag", nannte Österreichern „CRIF Bürgel", kannte keine Schweiz,
// zeigte weder AGB noch Widerrufsbelehrung noch Vollmacht — und der Knopf hieß
// „Jetzt bezahlen & Auskunft erhalten (74 €)". Seit E-240 kostet die Auskunft
// einzeln 149 € (Unternehmen 349 €), mit laufendem Paket 74 € (199 €).
//
// ── WAS DIE SEITE JETZT TUT ───────────────────────────────────────────────
// Privat oder Unternehmen, Land DE/AT/CH, Pflichtangaben, dann EIN Block
// „Bestellung prüfen" mit allem, was § 312j Abs. 2 BGB unmittelbar vor dem
// Knopf verlangt (Leistung, Endpreis, Laufzeit), den vorvertraglichen
// Informationen (Art. 246a EGBGB), der Muster-Widerrufsbelehrung (seit
// 25.09.2026 aus shared/fiaon-auskunft-widerruf.ts, wörtlich — dieselbe Fassung
// geht mit der Zahlungsdaten-Mail als Vertragsbestätigung hinaus), den Pflicht-Häkchen (§ 356 Abs. 4
// BGB; seit 25.09.2026 (E-241) der Beschaffungsauftrag statt der Vollmacht zur
// Übermittlung — die deckte den Kauf der Auskunft nicht) und dem Hinweis nach § 7 Abs. 3 UWG. Der Knopf heißt
// „Zahlungspflichtig bestellen" (§ 312j Abs. 3 BGB) — und NUR er bestellt:
// Die Eingabetaste in einem Feld schickt nichts ab.
//
// Absenden: POST /api/fiaon/payment-order {kind:"schufa", art, …, zustimmungen,
// messung} → /zahlung/<paymentReference>. Den PREIS entscheidet der Server
// (auskunftPreis/auskunftBestellen, server/lib/fiaon-auskunft.ts) — die Seite
// zeigt ihn nur an. Jede Zustimmung reist mit Textfassung und Zeitstempel mit
// (Texte und Fassung: client/src/i18n/bonitaet-antrag.ts).
//
// ── ANGEMELDETE KUNDEN ────────────────────────────────────────────────────
// Kommt ein Kunde mit Sitzung (Kunden-Cookie, /kunde/me), bestellt die Seite
// für IHN: Der Server nimmt die Stammdaten aus seiner Akte und den Kundenpreis
// (74 €), wenn sein Paket läuft. Ist die Auskunft schon bezahlt oder offen
// bestellt, gibt es keine zweite Bestellung — nur den Weg zur Zahlungsseite bzw.
// in den Bereich. Gekündigt (E-213) heißt: keine neue Leistung.
//
// Gegenlesen 24.09.2026: NUR die Kundensitzung zählt, nicht ?ref= oder die im
// Browser gemerkte Referenz. /kunde/:ref/bereich lässt auch die Als-Kunde-
// Ansicht der Leitung lesen (requireKunde, nur GET) — der Server erkennt
// `kundeRef` beim Bestellen aber ausschließlich am Kunden-Cookie. Ohne diese
// Wand hätte die Seite „Angemeldet als …" gezeigt und eine Bestellung ohne
// Namen und E-Mail angelegt.
//
// 25.09.2026 (E-241): Die Seite gehört optisch zur Seitenfamilie
// /bonitaetsauskunft — oben der Rückweg dorthin und der Weg in vier Schritten
// (Schritt 1 „Bestellen" ist hier), unten Verweise auf Fragen, Ablauf und
// Handlungsplan. NUR Optik: Prüfung, Bestellung, Zustimmungen und Preislogik
// sind unverändert. E-699 (01.01.2027): dieselbe Hülle wie die Familie (Dunkel,
// Licht): dunkler Kopf mit dem Kontoauszug im Licht, darunter das Formular offen
// unter Haarlinien und rechts der Bestellzettel. Vorher: Verlaufs-Schrift, zwei
// Nebel, sieben Kästen, eine Navy-Tafel. Wortlaut, Felder und Ablauf unverändert.
// Was beim Bestellen als Zustimmung mitreist, steht Zeichen für Zeichen aus T da;
// alles andere zeigt W (derselbe Text mit kurzem Gedankenstrich).
//
// ── E-365 (14.10.2026): PRIVAT DIE BONITÄTSAUSWERTUNG ─────────────────────
// Privat bestellt der Mensch die FIAON-Bonitätsauswertung (aus Ausweis und
// Kontoauszügen, die er NACH der Bestellung per Link hochlädt) — der Kopf sagt
// das sichtbar (T.unterlagen), die Bestellkarte nennt die Unterlagen statt
// Auskunfteien und trägt die ehrliche Abgrenzung (T.keineAuskunft). Kopf, Ablauf
// und Fragen sprechen je Art; die Firmen-Auskunft ist unverändert.
//
// ── DIE FRAGE NACH DEM PAKET (26.09.2026, E-243) ──────────────────────────
// Justin: „Wie stellen wir sicher, dass FIAON-Kunden den Preis bekommen …? Wo
// wird da gefragt?" Jetzt ganz oben, für jeden ohne Kunden-Sitzung: „Sind Sie
// schon FIAON-Kunde mit laufendem Paket?"
//   · Ja → E-Mail-Feld „Kundenpreis-Link anfordern" (POST
//     /api/fiaon/auskunft/kundenpreis). Die Antwort ist für jede Adresse
//     dieselbe; hinter ihr schickt der Server der PERSON mit laufendem Paket
//     ihren signierten Kauflink (Stammdaten aus der Akte, Preis vom Server).
//     Das Bestellformular bleibt in diesem Zweig zu — ein Kunde soll hier
//     nicht 149 € bestellen.
//   · Nein (Vorgabe) → Einzelkauf wie bisher, dazu der ehrliche Vergleich
//     „Nur die Auskunft" gegen „Mit FIAON-Paket" (Link in den Antrag).
//   · ?kunde=1 (Übersicht, Bestellkarte der Familie) öffnet den Ja-Zweig.
//   · Die 409 „anmelden" der Bestellung ist keine Sackgasse mehr: Die Seite
//     wechselt in den Ja-Zweig, die getippte Adresse steht schon im Feld.
// Den Preis entscheidet auch hier NICHT die Seite: „Ja" ist kein Kundenpreis,
// sondern der Weg, ihn nachzuweisen.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Dunkel, Licht } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import { EmailVorschlaege } from "@/components/EmailVorschlaege";
import { GeburtsdatumFeld } from "@/components/GeburtsdatumFeld";
import { geburtsdatumAnzeige, geburtsdatumLesen, geburtTeileAusText, geburtTextAusTeile } from "@shared/fiaon-geburtsdatum";
import { landErkennen } from "@/lib/land-erkennen";
import { appViewport } from "@/lib/app-viewport";
import { messungsDaten } from "@/lib/werbung";
import { feinstrich, feinstrichIn } from "@/lib/feinstrich";
import { seoKopf } from "@shared/fiaon-seo-browser/kopf";
// 25.09.2026 (E-240): die Belehrung der Auskunft statt der von FIAON Global — Anbieter wie im
// Impressum; Seite und Zahlungsdaten-Mail lesen dieselbe Quelle.
import { AUSKUNFT_WIDERRUF } from "@shared/fiaon-auskunft-widerruf";
import {
  AUSKUNFT_PREISE_CENTS, auskunftLeistung, auskunfteienFuer, auskunfteienText, auskunftLand, auskunftPreisCents, euroText,
  type AuskunftArt, type AuskunftLand,
} from "@shared/fiaon-auskunft";
import {
  T, BESTELL_FASSUNG, BESTELL_KNOPF, PREIS_STEUER, LANDNAMEN, VORWAHLEN, RECHTSFORMEN, REGISTER_BEISPIEL, PAKET_MIT_AUSKUNFT_PFAD,
} from "@/i18n/bonitaet-antrag";
import { BX, BX_PFAD, BX_SCHRITTE } from "@/i18n/bonitaetsauskunft-familie";
import "@/styles/bonitaetsauskunft.css";
import "@/styles/bonitaet-antrag.css";

const LAENDER: AuskunftLand[] = ["DE", "AT", "CH"];
/** Derselbe Wortlaut, wie die Website ihn setzt. Zustimmungen, Belehrung und Rechtshinweise bleiben bei T. */
const W = feinstrichIn(T);
// Dunkel kennt „bonitaetsauskunft" nicht in seiner Seitenliste; der Wert geht unverändert an die Kopfleiste (wie in bausteine.tsx).
const SEITE_IM_MENUE = "bonitaetsauskunft" as unknown as "ratgeber";
/** Überschriften enden ohne Punkt. */
const ohnePunkt = (s: string) => s.trim().replace(/\.$/, "");
const PLZ_STELLEN: Record<AuskunftLand, number> = { DE: 5, AT: 4, CH: 4 };

type Haken = "beginn" | "auftrag" | "unternehmer";
type Daten = {
  vorname: string; nachname: string; geburt: string;
  strasse: string; plz: string; ort: string;
  email: string; telefon: string;
  firma: string; rechtsform: string; register: string;
};
const LEER: Daten = { vorname: "", nachname: "", geburt: "", strasse: "", plz: "", ort: "", email: "", telefon: "", firma: "", rechtsform: "", register: "" };

/** Ein angemeldeter Kunde — so, wie ihn /kunde/:ref/bereich liefert. */
interface Kunde {
  ref: string;
  name: string;
  zeilen: [string, string][];
  land: AuskunftLand;
  /** Laufendes, bezahltes Paket → Kundenpreis. Beim Bestellen entscheidet der Server es noch einmal. */
  mitAbo: boolean;
  /** Paket bestellt, erste Rate offen — dann gilt (noch) der Einzelpreis. */
  paketOffen: boolean;
  /** „vorhanden": Der Bereich sieht schon eine Auskunft (Kaufkarte dort zu). „gesperrt": gekündigt. */
  stufe: "bezahlt" | "offen" | "dokument" | "vorhanden" | "gesperrt" | "nichts";
  offen: { zahlungsseite: string | null; betragText: string; gemeldet: boolean } | null;
}

// ── Kleine Helfer ─────────────────────────────────────────────────────────
const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
/** Ein Betrag, der nie zwischen Zahl und „€" umbricht (Kacheln der Kundenfrage, E-243). */
const euroNb = (cents: number) => euroText(cents).replace(/ €$/, "\u00a0€");

/** Die Nummer als +49…/+43…/+41… — ohne führende 0 ergänzt die Vorwahl des gewählten Landes. */
function telefonE164(roh: string, land: AuskunftLand): string | null {
  let p = String(roh || "").trim().replace(/[\s\-()./]/g, "");
  if (!p || /[^\d+]/.test(p)) return null;
  if (p.startsWith("00")) p = `+${p.slice(2)}`;
  else if (p.startsWith("0")) p = `${VORWAHLEN[land]}${p.slice(1)}`;
  else if (!p.startsWith("+")) p = `${VORWAHLEN[land]}${p}`;
  p = p.replace(/^\+(49|43|41)0/, "+$1"); // „+49 0176 …" — die 0 gehört nicht hinter die Vorwahl
  if (!/^\+\d{7,15}$/.test(p) || /^\+(\d)\1+$/.test(p)) return null;
  return p;
}
function telefonFehler(roh: string, land: AuskunftLand): string | null {
  const p = telefonE164(roh, land);
  if (!p) return T.f.telefon;
  if (!/^\+(49|43|41)\d/.test(p)) return T.f.telefonDach;
  if (p.startsWith("+41") && !/^\+41\d{9}$/.test(p)) return T.f.telefon;
  if (p.startsWith("+49") && !/^\+49\d{6,13}$/.test(p)) return T.f.telefon;
  if (p.startsWith("+43") && !/^\+43\d{4,13}$/.test(p)) return T.f.telefon;
  return null;
}

// ── E-IT-G (08.10.2026): DAS GEBURTSDATUM ÜBER DAS GEMEINSAME BAUTEIL ────────
// Vorher eine Textmaske mit eigenen Helfern (datumTippen/datumIso/alterAm/
// datumAnzeige) — die vierte Fassung derselben Regel. Jetzt drei Felder
// (GeburtsdatumFeld) und der eine Leser (shared/fiaon-geburtsdatum.ts).
// `d.geburt` bleibt Text (JJJJ-MM-TT oder halb getippt „14.03.“), damit ein
// gespeicherter Entwurf „TT.MM.JJJJ“ weiter passt.
const geburtTeile = geburtTeileAusText;
/** Das Geburtsdatum aus der Akte (Text, meist JJJJ-MM-TT) für die Anzeige. */
function datumAnzeige(v: unknown): string {
  return geburtsdatumAnzeige(v) || "—";
}

/** Ein Vorgabewert aus der Adresse (?art=firma, ?land=AT) — nur aus der erlaubten Liste. */
function ausAdresse<W extends string>(schluessel: string, erlaubt: readonly W[], sonst: W): W {
  try {
    const w = String(new URLSearchParams(window.location.search).get(schluessel) || "").toUpperCase();
    return erlaubt.find((e) => e.toUpperCase() === w) ?? sonst;
  } catch { return sonst; }
}

/** Aus der Antwort von /kunde/:ref/bereich — der Auskunft-Block (E-240), sonst die älteren Felder. */
function kundeAus(j: any): Kunde {
  const k = j.kunde || {};
  const b = j.bonitaet || {};
  const block = j.auskunft && typeof j.auskunft === "object" ? j.auskunft : null;
  const zStatus = String(b.zahlungsstatus || "");
  const roh: Kunde["stufe"] = block?.stufe
    ?? (b.bezahlt ? "bezahlt" : (zStatus === "pending_payment" || zStatus === "claimed_paid") ? "offen" : b.hatDokument ? "dokument" : "nichts");
  // Dieselbe Wand wie die Kaufkarte im Bereich (fiaon-kunde-bereich.ts, AuskunftKauf):
  // gekündigt → nichts Neues; „nichts" ohne Kaufrecht und ohne Sperre → der Bereich sieht
  // schon eine Auskunft (alter Kauf über die E-Mail, Dokument an einer Schwester-Zeile).
  const stufe: Kunde["stufe"] = block?.sperre === "gekuendigt" && roh !== "bezahlt" && roh !== "offen" ? "gesperrt"
    : block && roh === "nichts" && block.darfKaufen === false && !block.sperre ? "vorhanden"
    : roh;
  const offen: Kunde["offen"] = block
    ? (block.offen ?? null)
    : stufe === "offen" && b.zahlungsreferenz
      ? { zahlungsseite: `/zahlung/${encodeURIComponent(String(b.zahlungsreferenz))}`, betragText: b.preisEuro ? euroText(Math.round(Number(b.preisEuro) * 100)) : "", gemeldet: zStatus === "claimed_paid" }
      : null;
  const mitAbo = typeof block?.mitAbo === "boolean"
    ? block.mitAbo
    : j.paket?.abo !== false && j.stufe?.bezahlt === true && !j.vertrag?.beendet;
  const name = [k.vorname, k.nachname].filter(Boolean).join(" ").trim();
  return {
    ref: String(k.ref), name: name || "Ihr Konto",
    zeilen: [
      ["Name", name || "—"],
      ["Geburtsdatum", datumAnzeige(k.geburtsdatum)],
      ["Anschrift", [k.strasse, [k.plz, k.ort].filter(Boolean).join(" ")].filter(Boolean).join(", ") || "—"],
      ["E-Mail", k.email || "—"],
      ["Telefon", k.telefon || "—"],
    ],
    land: auskunftLand(k.land),
    mitAbo, paketOffen: block?.sperre === "paket_offen", stufe, offen,
  };
}

// ── Kleine Bausteine ──────────────────────────────────────────────────────
function Haken16() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}
function Haken12() {
  return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

function Feld({ id, label, pflicht, fehler, hinweis, voll, children }: {
  id: string; label: string; pflicht?: boolean; fehler?: string; hinweis?: string; voll?: boolean; children: ReactNode;
}) {
  return (
    <div className={`ba-feld${voll ? " voll" : ""}${fehler ? " fehlt" : ""}`} id={`ba-f-${id}`}>
      <label htmlFor={`ba-e-${id}`}>{label}{pflicht && <span className="pflicht" aria-hidden="true">*</span>}</label>
      {children}
      {fehler ? <p className="ba-fehler" role="alert">{feinstrich(fehler)}</p> : hinweis ? <p className="ba-hinweis">{hinweis}</p> : null}
    </div>
  );
}

function KarteKopf({ nr, titel, text }: { nr: number; titel: string; text?: string }) {
  return (
    <div className="ba-karte-kopf">
      <span className="ba-nr" aria-hidden="true">{nr}</span>
      <div><h2>{titel}</h2>{text && <p>{text}</p>}</div>
    </div>
  );
}

/** Der Bestellzettel: Preis, Unterlagen (privat) bzw. Auskunfteien (Unternehmen), Leistung. */
function Bestellkarte({ art, land, preisCents, mitAbo, angemeldet, paketOffen, kundenZweig, onKunde }: {
  art: AuskunftArt; land: AuskunftLand; preisCents: number; mitAbo: boolean; angemeldet: boolean; paketOffen: boolean;
  /** 26.09.2026 (E-243): Der Kunden-Zweig ist offen — die Karte zeigt den Kundenpreis, bestellt wird über den Link. */
  kundenZweig: boolean; onKunde: () => void;
}) {
  const bei = auskunfteienFuer(land);
  // Im Kunden-Zweig steht der Kundenpreis groß — er gilt aber erst über den Link (der Server prüft die Person).
  const betrag = kundenZweig && !angemeldet ? auskunftPreisCents(art, true) : preisCents;
  return (
    <aside className="bx-karte ba-zettel" aria-label="Ihre Bestellung">
      <span className="tag">{art === "firma" ? W.karteTagFirma : W.karteTag}</span>
      <p className="fuer">{art === "firma" ? W.artFirma : W.artPrivat} · {LANDNAMEN[land]}</p>
      <div className="betrag"><b className="zahl">{euroNb(betrag)}</b><span>{W.karteEinmal}</span></div>
      <p className="steuer">{PREIS_STEUER}</p>
      {mitAbo ? (
        <p className="kundenpreis">{W.karteKundenpreis}</p>
      ) : !angemeldet && kundenZweig ? (
        <p className="kundenpreis">{W.karteKundenZweig}</p>
      ) : !angemeldet ? (
        <p className="kundenpreis">
          {W.kartePaket(euroNb(AUSKUNFT_PREISE_CENTS.privat.mitAbo), euroNb(AUSKUNFT_PREISE_CENTS.firma.mitAbo))}
          {/* E-243: öffnet den Kunden-Zweig oben (ohne Skript: dieselbe Seite mit ?kunde=1). */}
          <br /><a href={`/bonitaet-antrag?kunde=1${art === "firma" ? "&art=firma" : ""}`} onClick={(e) => { e.preventDefault(); onKunde(); }}>{W.kartePaketLink}</a>
        </p>
      ) : (
        <p className="kundenpreis">
          {W.karteKundeOhnePaket(euroNb(AUSKUNFT_PREISE_CENTS[art].mitAbo))}
          {paketOffen && <><br />{W.karteKundePaketOffen}</>}
        </p>
      )}
      {art === "firma" ? (<>
        <h3>{W.karteFirmaBei}</h3>
        <p className="ba-reihe"><span>Creditreform</span><span>CRIF</span></p>
        <h3>{W.kartePersoenlichBei}</h3>
        <p className="ba-reihe">{bei.map((a) => <span key={a.key}>{a.kurz}</span>)}</p>
      </>) : (<>
        {/* E-365: privat fragt FIAON bei keiner Auskunftei an — die Karte nennt die Unterlagen. */}
        <h3>{W.karteAus}</h3>
        <p className="ba-reihe">{W.karteUnterlagen.map((u) => <span key={u}>{u}</span>)}</p>
      </>)}
      <h3>{W.karteLeistung}</h3>
      <ul>
        {auskunftLeistung(art, land).map((s) => <li key={s}><Haken16 /><span>{feinstrich(s)}</span></li>)}
      </ul>
      {art === "privat" && <p className="steuer grenze">{W.keineAuskunft}</p>}
    </aside>
  );
}

function Pflichthaken({ an, fehlt, onWechsel, children }: { an: boolean; fehlt: boolean; onWechsel: (an: boolean) => void; children: ReactNode }) {
  return (
    <label className={`${an ? "an" : ""}${fehlt && !an ? " fehlt" : ""}`}>
      <input type="checkbox" checked={an} onChange={(e) => onWechsel(e.target.checked)} required />
      <span className="kasten" aria-hidden="true">{an && <Haken12 />}</span>
      <span className="satz">{children}<em aria-label="Pflichtangabe">*</em></span>
    </label>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
export default function BonitaetAntragPage() {
  const [art, setArt] = useState<AuskunftArt>(() => ausAdresse<AuskunftArt>("art", ["privat", "firma"], "privat"));
  const [land, setLand] = useState<AuskunftLand>(() => ausAdresse<AuskunftLand>("land", LAENDER, "DE"));
  const [d, setD] = useState<Daten>(LEER);
  /** Wann welches Häkchen gesetzt wurde (ISO) — reist mit der Bestellung; null = nicht gesetzt. */
  const [haken, setHaken] = useState<Record<Haken, string | null>>({ beginn: null, auftrag: null, unternehmer: null });
  const [fehler, setFehler] = useState<Record<string, string>>({});
  const [senden, setSenden] = useState<"bereit" | "laeuft" | "weiter">("bereit");
  const [meldung, setMeldung] = useState<{ ton: "rot" | "blau"; text: string; link?: { href: string; text: string } } | null>(null);
  const [kunde, setKunde] = useState<Kunde | null>(null);
  const [trotzdem, setTrotzdem] = useState(false);
  const beruehrt = useRef(false);
  const meldungRef = useRef<HTMLDivElement>(null);
  // 26.09.2026 (E-243): die Frage nach dem Paket — ?kunde=1 öffnet den Kunden-Zweig.
  const [kundeFrage, setKundeFrage] = useState<"ja" | "nein">(() => (ausAdresse<"1" | "0">("kunde", ["1", "0"], "0") === "1" ? "ja" : "nein"));
  const [kp, setKp] = useState<{ email: string; status: "bereit" | "laeuft" | "gesendet"; text: string | null; fehler: string | null; nach409: boolean }>(
    { email: "", status: "bereit", text: null, fehler: null, nach409: false },
  );
  const kfRef = useRef<HTMLElement>(null);

  useEffect(() => appViewport(), []);
  // ── Wer ist da? Kunde mit Sitzung → Bestellung für ihn; sonst Land vorschlagen ──
  useEffect(() => {
    let weg = false;
    const url = new URLSearchParams(window.location.search);
    void (async () => {
      // Nur die Kundensitzung (Cookie) — siehe Kopf „ANGEMELDETE KUNDEN".
      const me = await fetch("/api/fiaon/kunde/me", { credentials: "include" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      const ref = me?.eingeloggt && me.ref ? String(me.ref) : null;
      if (ref) {
        const r = await fetch(`/api/fiaon/kunde/${encodeURIComponent(ref)}/bereich`, { credentials: "include" }).catch(() => null);
        const j = r?.ok ? await r.json().catch(() => null) : null;
        if (!weg && j?.ok && j.kunde?.ref) {
          const k = kundeAus(j);
          setKunde(k);
          setLand(k.land);
          return;
        }
      }
      if (url.get("land")) return;
      const l = await landErkennen();
      if (!weg && l && !beruehrt.current) setLand(auskunftLand(l));
    })();
    return () => { weg = true; };
  }, []);

  // Ändern sich Art oder Land, ändert sich der Text des Auftrags bzw. die Auskunfteien darüber —
  // eine Zustimmung gilt nur für den Text, den der Mensch beim Ankreuzen gesehen hat.
  const vorherArtLand = useRef(`${art}|${land}`);
  useEffect(() => {
    const jetzt = `${art}|${land}`;
    if (vorherArtLand.current === jetzt) return;
    vorherArtLand.current = jetzt;
    setHaken({ beginn: null, auftrag: null, unternehmer: null });
  }, [art, land]);

  const mitAbo = !!kunde?.mitAbo;
  const preisCents = auskunftPreisCents(art, mitAbo);
  const bei = auskunfteienText(land);
  const firma = art === "firma";
  const privat = !firma;
  const widerruf = AUSKUNFT_WIDERRUF;
  // 25.09.2026 (E-241): der Beschaffungsauftrag (ein Haken) statt der Vollmacht zur Übermittlung.
  const auftragText = T.hakenAuftrag(art);

  // Angemeldet und schon bestellt oder bezahlt: keine zweite Bestellung. Gekündigt: keine neue Leistung.
  const gesperrt = !!kunde && (kunde.stufe === "bezahlt" || kunde.stufe === "offen" || kunde.stufe === "gesperrt");
  const dokumentFrage = !!kunde && (kunde.stufe === "dokument" || kunde.stufe === "vorhanden") && !trotzdem;
  const bestellbar = !gesperrt && !dokumentFrage;

  const setze = (feld: keyof Daten, wert: string) => {
    beruehrt.current = true;
    setD((v) => ({ ...v, [feld]: wert }));
    if (fehler[feld]) setFehler((f) => ({ ...f, [feld]: "" }));
  };
  const hakenSetzen = (h: Haken, an: boolean) => {
    beruehrt.current = true;
    setHaken((v) => ({ ...v, [h]: an ? new Date().toISOString() : null }));
    if (fehler[`haken_${h}`]) setFehler((f) => ({ ...f, [`haken_${h}`]: "" }));
  };

  function pruefen(): Record<string, string> {
    const f: Record<string, string> = {};
    if (!kunde) {
      if (!d.vorname.trim()) f.vorname = T.f.vorname;
      if (!d.nachname.trim()) f.nachname = T.f.nachname;
      const geb = geburtsdatumLesen(geburtTeile(d.geburt), "vertrag");
      if (privat) {
        if (geb.stand === "leer" || geb.stand === "unvollstaendig") f.geburt = T.f.geburtsdatum;
        else if (geb.stand === "zu_jung") f.geburt = T.f.geburtsdatumAlter;
        else if (geb.stand !== "ok") f.geburt = geb.meldung;
      } else if (geb.stand !== "leer" && geb.stand !== "ok") f.geburt = T.f.geburtsdatumFirma;
      if (!d.strasse.trim()) f.strasse = T.f.strasse;
      else if (!/\d/.test(d.strasse)) f.strasse = T.f.hausnummer;
      if (!new RegExp(`^\\d{${PLZ_STELLEN[land]}}$`).test(d.plz.trim())) f.plz = T.f.plz(PLZ_STELLEN[land]);
      if (!d.ort.trim()) f.ort = T.f.ort;
      if (!emailOk(d.email)) f.email = T.f.email;
      const tf = telefonFehler(d.telefon, land);
      if (tf) f.telefon = tf;
    }
    if (firma) {
      if (!d.firma.trim()) f.firma = T.f.firma;
      if (!d.rechtsform) f.rechtsform = T.f.rechtsform;
    }
    if (privat && !haken.beginn) f.haken_beginn = T.f.haken;
    if (firma && !haken.unternehmer) f.haken_unternehmer = T.f.haken;
    if (!haken.auftrag) f.haken_auftrag = T.f.haken;
    return f;
  }

  /** In den Kunden-Zweig wechseln (Bestellkarte, 409 der Bestellung) — mit der Adresse, wenn es eine gibt. */
  function zumKundenZweig(opts: { email?: string; nach409?: boolean } = {}) {
    beruehrt.current = true;
    setKundeFrage("ja");
    setMeldung(null);
    setKp((v) => ({ ...v, email: opts.email ?? v.email, nach409: !!opts.nach409, status: "bereit", text: null, fehler: null }));
    window.setTimeout(() => kfRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  /** „Kundenpreis-Link anfordern" — die Antwort ist für jede Adresse dieselbe (Server). */
  async function kundenpreisAnfordern() {
    if (kp.status === "laeuft") return;
    const email = kp.email.trim().toLowerCase();
    if (!emailOk(email)) { setKp((v) => ({ ...v, fehler: T.kf.emailFehler })); return; }
    setKp((v) => ({ ...v, email, status: "laeuft", text: null, fehler: null }));
    try {
      const r = await fetch("/api/fiaon/auskunft/kundenpreis", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, art }),
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { setKp((v) => ({ ...v, status: "gesendet", text: String(j.text || T.kf.antwort) })); return; }
      setKp((v) => ({ ...v, status: "bereit", fehler: T.kf.fehler }));
    } catch {
      setKp((v) => ({ ...v, status: "bereit", fehler: T.kf.fehler }));
    }
  }

  async function bestellen() {
    if (senden !== "bereit" || !bestellbar) return;
    setMeldung(null);
    const f = pruefen();
    if (Object.values(f).some(Boolean)) {
      setFehler(f);
      const erstes = Object.keys(f).find((k) => f[k]);
      const ziel = erstes ? document.getElementById(erstes.startsWith("haken_") ? "ba-haken" : `ba-f-${erstes}`) : null;
      ziel?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSenden("laeuft");
    const gebGelesen = geburtsdatumLesen(geburtTeile(d.geburt), "vertrag");
    const geburtIso = gebGelesen.stand === "ok" ? gebGelesen.iso : null;
    // Was der Mensch gesehen und angekreuzt hat — Wortlaut, Fassung, Zeitpunkte.
    const zustimmungen = {
      fassung: BESTELL_FASSUNG,
      seite: "/bonitaet-antrag",
      knopf: BESTELL_KNOPF,
      bestelltAm: new Date().toISOString(),
      art, land,
      verbraucher: privat,
      preis: { cents: preisCents, text: euroText(preisCents), mitAbo, steuer: PREIS_STEUER },
      punkte: [
        ...(privat ? [{ schluessel: "vorzeitiger_beginn", text: T.hakenBeginn, zugestimmt: true, am: haken.beginn }] : []),
        ...(firma ? [{ schluessel: "unternehmer", text: T.hakenUnternehmer, zugestimmt: true, am: haken.unternehmer }] : []),
        { schluessel: "beschaffungsauftrag", text: auftragText, zugestimmt: true, am: haken.auftrag },
        { schluessel: "agb_datenschutz", text: `${T.agbA}${T.agbLink} (/agb)${T.agbB}${T.dsLink} (/datenschutz)${T.agbC}`, angezeigt: true },
        privat
          ? { schluessel: "widerrufsbelehrung", text: T.widerrufAngezeigt, angezeigt: true }
          : { schluessel: "kein_widerrufsrecht", text: T.firmaKeinWiderruf, angezeigt: true },
        { schluessel: "uwg_hinweis", text: T.uwg, angezeigt: true },
      ],
    };
    const firmaDaten = firma ? { firma: d.firma.trim(), rechtsform: d.rechtsform, registernummer: d.register.trim() || null } : {};
    const body = kunde
      ? { kind: "schufa", art, kundeRef: kunde.ref, ...firmaDaten, zustimmungen, messung: messungsDaten() }
      : {
          kind: "schufa", art,
          firstName: d.vorname.trim(), lastName: d.nachname.trim(),
          email: d.email.trim().toLowerCase(), phone: telefonE164(d.telefon, land),
          ...(geburtIso ? { birthDate: geburtIso } : {}),
          street: d.strasse.trim(), plz: d.plz.trim(), city: d.ort.trim(), country: land,
          ...firmaDaten, zustimmungen, messung: messungsDaten(),
        };
    try {
      const r = await fetch("/api/fiaon/payment-order", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok && j.paymentReference) {
        setSenden("weiter");
        window.location.href = `/zahlung/${encodeURIComponent(String(j.paymentReference))}`;
        return;
      }
      if (r.ok && j?.ok && j.alreadyPaid) setMeldung({ ton: "blau", text: T.f.bezahlt, link: { href: "/mein-bereich", text: T.kundeZumBereich } });
      // Gegenlesen 24.09.2026: Der Server weist zahlende Paketkunden ohne Anmeldung mit 409
      // {anmelden:true} ab (sie zahlen 74 € statt 149 €). Vorher stand hier
      // „ließ sich gerade nicht anlegen … versuchen Sie es noch einmal" — eine Schleife.
      // 26.09.2026 (E-243): Auch „Zur Anmeldung" war eine Hürde — jetzt wechselt die Seite in den
      // Kunden-Zweig, die getippte Adresse steht schon im Feld; ein Klick schickt den Kundenpreis-Link.
      else if (r.status === 409 && j?.anmelden) {
        setSenden("bereit");
        zumKundenZweig({ email: d.email.trim().toLowerCase(), nach409: true });
        return;
      }
      // Gegenlesen 25.09.2026 (E-241): Der Server legt ohne den Haken des Auftrags nichts an.
      else if (r.status === 400 && j?.grund === "auftrag_fehlt") setMeldung({ ton: "rot", text: String(j.error || T.f.haken) });
      else setMeldung({ ton: "rot", text: T.f.senden });
    } catch {
      setMeldung({ ton: "rot", text: T.f.senden });
    }
    setSenden("bereit");
    window.setTimeout(() => meldungRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  const fe = (k: string) => fehler[k] || undefined;
  // Angemeldete sehen weniger Schritte — die Nummern bleiben lückenlos.
  const nr = { daten: 2, kontakt: 3, pruefen: kunde ? (firma ? 3 : 2) : 4 };

  const kopf = firma ? W.firmaKopf : W;
  const eintrag = seoKopf("/bonitaet-antrag");

  return (
    /* E-241: im Menü ist „Bonitätsauskunft" hervorgehoben, nicht „Startseite". */
    <Dunkel seite={SEITE_IM_MENUE} titel={eintrag?.titel ?? "Bonitätsauswertung bestellen"} beschreibung={eintrag?.beschreibung ?? ""}>
      <section className="dk-hero bx-hero ba-hero">
        {/* E-365: privat aus den eigenen Kontoauszügen, für Unternehmen aus den Auskünften. */}
        <LichtBild motiv={firma ? "auskunft-klar" : "auszug"} key={art} />
        <div className="dk-rahmen">
          <nav className="bx-krumen" aria-label="Brotkrumen"><a href={BX_PFAD.hub}>{feinstrich(BX.antragZurueck)}</a><i aria-hidden="true">/</i><span aria-current="page">{BX_SCHRITTE[0].kurz}</span></nav>
          <h1 className="dk-h1">{ohnePunkt(kopf.h1a)}<span className="dk-verlauf">{ohnePunkt(kopf.h1b)}</span></h1>
          <p className="dk-lead">{kopf.lead}</p>
          <ul className="dk-merkmale">{[kopf.pille.split(" · ").pop()!, ...kopf.fakten].map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      </section>

      <Licht>
      <div className="bx-rahmen ba">
        {/* E-241: der Weg in vier Schritten. */}
        <ol className="bx-fortschritt" aria-label={BX.antragWegAria}>
          {BX_SCHRITTE.map((s, i) => (
            <li key={s.kurz} aria-current={i === 0 ? "step" : undefined}><span className="n" aria-hidden="true">{i + 1}</span><span className="t">{s.kurz}</span></li>
          ))}
        </ol>
        {/* E-365: sichtbar, was nach der Bestellung zu tun ist — Ausweis und Kontoauszüge hochladen. */}
        {privat && <p className="ba-danach"><b>{W.unterlagenTitel}</b> {W.unterlagen}</p>}
        <div className="ba-raster">
          <form
            className="ba-spalte" noValidate
            onSubmit={(e) => { e.preventDefault(); void bestellen(); }}
            // Nur der Knopf bestellt (§ 312j Abs. 3 BGB) — die Eingabetaste in einem Feld nicht.
            onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") e.preventDefault(); }}
          >
            {/* ── Angemeldet ── */}
            {kunde && (
              <section className="ba-karte ba-konto" aria-label="Ihr Konto">
                <h2>{W.kundeTitel(kunde.name)}</h2>
                <p className="ba-vor">{W.kundeText}</p>
                <dl>{kunde.zeilen.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                <div className="ba-textknoepfe">
                  <a className="ba-textknopf" href="/mein-bereich">{W.kundeAendern}</a>
                  <button type="button" className="ba-textknopf" onClick={() => { setKunde(null); setTrotzdem(false); setMeldung(null); setFehler({}); }}>{W.kundeAndere}</button>
                </div>
                {kunde.stufe === "bezahlt" && (
                  <div className="ba-mitteilung">{W.kundeBezahlt}<br /><a className="dk-knopf still" href="/mein-bereich">{W.kundeZumBereich}</a></div>
                )}
                {kunde.stufe === "offen" && (
                  <div className="ba-mitteilung">
                    {kunde.offen?.gemeldet ? W.kundeOffenGemeldet : W.kundeOffen(kunde.offen?.betragText || "")}<br />
                    {kunde.offen?.zahlungsseite
                      ? <a className="dk-knopf" href={kunde.offen.zahlungsseite}>{W.kundeZurZahlung}</a>
                      : <a className="dk-knopf still" href="/mein-bereich">{W.kundeZumBereich}</a>}
                  </div>
                )}
                {kunde.stufe === "gesperrt" && (
                  <div className="ba-mitteilung">{W.kundeGekuendigt}<br /><a className="dk-knopf still" href="/mein-bereich">{W.kundeZumBereich}</a></div>
                )}
                {(kunde.stufe === "dokument" || kunde.stufe === "vorhanden") && !trotzdem && (
                  <div className="ba-mitteilung">
                    {kunde.stufe === "dokument" ? W.kundeDokument : W.kundeVorhanden}<br />
                    <button type="button" className="dk-knopf still" onClick={() => setTrotzdem(true)}>{W.kundeTrotzdem}</button>
                  </div>
                )}
              </section>
            )}

            {/* ── Die Frage nach dem Paket (26.09.2026, E-243) — nur ohne Kunden-Sitzung ── */}
            {!kunde && (
              <section className="ba-karte" id="ba-kundenfrage" ref={kfRef} aria-label={W.kf.aria}>
                <h2>{W.kf.titel}</h2>
                <p className="ba-vor">{W.kf.sub}</p>
                <div className="ba-wahl" role="radiogroup" aria-label={W.kf.aria}>
                  {([
                    ["ja", W.kf.ja, W.kf.jaZeilen(euroNb(AUSKUNFT_PREISE_CENTS.privat.mitAbo), euroNb(AUSKUNFT_PREISE_CENTS.firma.mitAbo))],
                    ["nein", W.kf.nein, W.kf.neinZeilen(euroNb(AUSKUNFT_PREISE_CENTS.privat.einzeln), euroNb(AUSKUNFT_PREISE_CENTS.firma.einzeln))],
                  ] as const).map(([k, titel, zeilen]) => (
                    <button key={k} type="button" role="radio" aria-checked={kundeFrage === k} className="ba-kachel"
                            onClick={() => { beruehrt.current = true; setKundeFrage(k); setMeldung(null); }}>
                      <span><b>{titel}</b><small>{zeilen[0]}<br />{zeilen[1]}</small></span>
                    </button>
                  ))}
                </div>

                {kundeFrage === "ja" ? (
                  <div className="ba-zweig">
                    {kp.nach409 && <div className="ba-mitteilung oben" role="status">{W.kf.nach409}</div>}
                    <div className="ba-felder">
                      <Feld id="kp-email" label={W.kf.emailLabel} pflicht fehler={kp.fehler ?? undefined} hinweis={W.kf.emailHinweis} voll>
                        <input id="ba-e-kp-email" className="ba-eingabe" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                               value={kp.email} placeholder={W.emailPlatz[land]}
                               // Gegenlesen 26.09.2026: Eine neue Adresse nimmt die alte Antwort weg — sonst stünde „haben wir … geschickt" unter einer nie angeforderten Adresse.
                               onChange={(e) => { const v = e.target.value.trim(); setKp((s) => ({ ...s, email: v, fehler: null, ...(s.status === "gesendet" && v !== s.email ? { status: "bereit" as const, text: null } : {}) })); }}
                               // Die Eingabetaste fordert den Link an — sie bestellt nie (§ 312j Abs. 3 BGB: nur der Bestellknopf).
                               onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void kundenpreisAnfordern(); } }} />
                      </Feld>
                    </div>
                    <button type="button" className="dk-knopf ba-breit" disabled={kp.status === "laeuft"} onClick={() => void kundenpreisAnfordern()}>
                      {kp.status === "laeuft" ? <><span className="dreht" aria-hidden="true" />{W.kf.knopfLaeuft}</> : W.kf.knopf}
                    </button>
                    <p className="ba-unterknopf">{W.kf.unterKnopf}</p>
                    {kp.status === "gesendet" && kp.text && (
                      <div className="ba-mitteilung" role="status">
                        {feinstrich(kp.text)}<br /><span>{W.kf.spam}</span>
                      </div>
                    )}
                    <div className="ba-textknoepfe">
                      <a className="ba-textknopf" href="/login">{W.kf.anmelden}</a>
                      <button type="button" className="ba-textknopf" onClick={() => { setKundeFrage("nein"); setKp((s) => ({ ...s, nach409: false })); }}>{W.kf.doch}</button>
                    </div>
                  </div>
                ) : (
                  // Der ehrliche Vergleich: einzeln oder mit Paket — beide Preise nebeneinander, kein Streichpreis.
                  <div className="ba-zweig">
                    <p className="ba-unter">{W.vg.titel}</p>
                    <dl className="ba-zf">
                      <div className="preis">
                        <dt>{art === "firma" ? W.vg.nurTitelFirma : W.vg.nurTitel}</dt>
                        <dd><b>{euroNb(AUSKUNFT_PREISE_CENTS[art].einzeln)}</b><small>{W.vg.nurText}</small></dd>
                      </div>
                      <div className="preis">
                        <dt>{W.vg.paketTitel}</dt>
                        <dd>
                          {/* Gegenlesen 26.09.2026: Firma ohne Paketweg (das Bündel im Antrag liefert privat) — dort der Kunden-Zweig. */}
                          {/* E-365: privat ist die Bonitätsauswertung für neue Paketkunden im Paket enthalten. */}
                          <b>{art === "firma" ? euroNb(AUSKUNFT_PREISE_CENTS.firma.mitAbo) : W.vg.paketEnthalten}</b><small>{art === "firma" ? W.vg.paketTextFirma : W.vg.paketText}</small>
                          <p className="ba-verweis">
                            {art === "firma"
                              ? <button type="button" className="ba-textknopf" onClick={() => zumKundenZweig()}>{W.kartePaketLink}</button>
                              : <a href={PAKET_MIT_AUSKUNFT_PFAD}>{W.vg.paketLink}</a>}
                          </p>
                        </dd>
                      </div>
                    </dl>
                    <p className="ba-hinweis">{PREIS_STEUER}</p>
                  </div>
                )}
              </section>
            )}

            {bestellbar && (!!kunde || kundeFrage === "nein") && (<>
              {/* ── 1 · Für wen ── */}
              <section className="ba-karte" aria-label={W.s1}>
                <KarteKopf nr={1} titel={W.s1} />
                <div className="ba-wahl" role="radiogroup" aria-label={W.s1}>
                  {([["privat", W.artPrivat, W.artPrivatSub], ["firma", W.artFirma, W.artFirmaSub]] as const).map(([k, titel, sub]) => (
                    <button key={k} type="button" role="radio" aria-checked={art === k} className="ba-kachel"
                            onClick={() => { beruehrt.current = true; setArt(k); }}>
                      <span><b>{titel}</b><small>{sub}</small></span>
                    </button>
                  ))}
                </div>
                <p className="ba-unter">{firma ? W.landTitelFirma : W.landTitel}</p>
                <div className="ba-wahl drei" role="radiogroup" aria-label={firma ? W.landTitelFirma : W.landTitel}>
                  {LAENDER.map((l) => (
                    <button key={l} type="button" role="radio" aria-checked={land === l} className="ba-kachel"
                            disabled={!!kunde && kunde.land !== l}
                            onClick={() => { beruehrt.current = true; setLand(l); if (fehler.plz) setFehler((f) => ({ ...f, plz: "" })); }}>
                      {/* E-365: „Anfrage bei …" nur für Unternehmen — privat fragt FIAON nirgends an. */}
                      <span><b>{LANDNAMEN[l]}</b>{firma && <small>{W.landSub(auskunfteienText(l))}</small>}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* ── 2 · Angaben (Angemeldete nur für eine Firma) ── */}
              {(!kunde || firma) && (
                <section className="ba-karte" aria-label={firma ? W.s2Firma : W.s2}>
                  <KarteKopf nr={nr.daten} titel={firma ? W.s2Firma : W.s2} text={firma ? W.s2SubFirma : W.s2Sub} />
                  {firma && (
                    <div className="ba-felder">
                      <Feld id="firma" label={W.firma} pflicht fehler={fe("firma")} voll>
                        <input id="ba-e-firma" className="ba-eingabe" value={d.firma} onChange={(e) => setze("firma", e.target.value)} autoComplete="organization" placeholder="Muster GmbH" />
                      </Feld>
                      <Feld id="rechtsform" label={W.rechtsform} pflicht fehler={fe("rechtsform")}>
                        <select id="ba-e-rechtsform" className="ba-eingabe" value={d.rechtsform} onChange={(e) => setze("rechtsform", e.target.value)}>
                          <option value="">{W.rechtsformWaehlen}</option>
                          {RECHTSFORMEN[land].map((r) => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </Feld>
                      <Feld id="register" label={W.register}>
                        <input id="ba-e-register" className="ba-eingabe" value={d.register} onChange={(e) => setze("register", e.target.value)} placeholder={REGISTER_BEISPIEL[land]} />
                      </Feld>
                    </div>
                  )}
                  {!kunde && (<>
                    {firma && <p className="ba-unter">{W.ansprechperson}</p>}
                    <div className="ba-felder">
                      <Feld id="vorname" label={W.vorname} pflicht fehler={fe("vorname")}>
                        <input id="ba-e-vorname" className="ba-eingabe" value={d.vorname} onChange={(e) => setze("vorname", e.target.value)} autoComplete="given-name" autoCapitalize="words" />
                      </Feld>
                      <Feld id="nachname" label={W.nachname} pflicht fehler={fe("nachname")}>
                        <input id="ba-e-nachname" className="ba-eingabe" value={d.nachname} onChange={(e) => setze("nachname", e.target.value)} autoComplete="family-name" autoCapitalize="words" />
                      </Feld>
                      <Feld id="geburt" label={firma ? W.geburtsdatumFirma : W.geburtsdatum} pflicht={privat} fehler={fe("geburt")} hinweis={firma ? W.geburtsdatumFirmaHinweis : undefined} voll={firma}>
                        <GeburtsdatumFeld variante="kunde" kontext="vertrag" klasseEingabe="ba-eingabe" ids={{ tag: "ba-e-geburt" }}
                          teile={geburtTeile(d.geburt)} onTeile={(t) => setze("geburt", geburtTextAusTeile(t))} />
                      </Feld>
                    </div>
                    <p className="ba-unter">{firma ? W.anschriftFirma : W.anschrift}</p>
                    <div className="ba-felder">
                      <Feld id="strasse" label={W.strasse} pflicht fehler={fe("strasse")} voll>
                        <input id="ba-e-strasse" className="ba-eingabe" value={d.strasse} onChange={(e) => setze("strasse", e.target.value)} autoComplete="street-address" placeholder="Musterstraße 12" />
                      </Feld>
                    </div>
                    <div className="ba-felder plz">
                      <Feld id="plz" label={W.plz} pflicht fehler={fe("plz")}>
                        <input id="ba-e-plz" className="ba-eingabe" value={d.plz} inputMode="numeric" autoComplete="postal-code" maxLength={PLZ_STELLEN[land]}
                               placeholder={land === "DE" ? "12345" : "1234"} onChange={(e) => setze("plz", e.target.value.replace(/\D/g, ""))} />
                      </Feld>
                      <Feld id="ort" label={W.ort} pflicht fehler={fe("ort")}>
                        <input id="ba-e-ort" className="ba-eingabe" value={d.ort} onChange={(e) => setze("ort", e.target.value)} autoComplete="address-level2" />
                      </Feld>
                    </div>
                  </>)}
                </section>
              )}

              {/* ── 3 · Kontakt ── */}
              {!kunde && (
                <section className="ba-karte" aria-label={W.s3}>
                  <KarteKopf nr={nr.kontakt} titel={W.s3} text={firma ? W.s3SubFirma : W.s3Sub} />
                  <div className="ba-felder">
                    <Feld id="email" label={W.email} pflicht fehler={fe("email")} voll>
                      <input id="ba-e-email" className="ba-eingabe" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                             value={d.email} onChange={(e) => setze("email", e.target.value.trim())} placeholder={W.emailPlatz[land]} />
                      <EmailVorschlaege wert={d.email} land={land} onWahl={(v) => setze("email", v)} />
                    </Feld>
                    <Feld id="telefon" label={W.telefon} pflicht fehler={fe("telefon")} hinweis={W.telefonHinweis} voll>
                      <div className="ba-vorwahl">
                        <span aria-hidden="true">{VORWAHLEN[land]}</span>
                        <input id="ba-e-telefon" className="ba-eingabe" type="tel" inputMode="tel" autoComplete="tel-national"
                               value={d.telefon} onChange={(e) => setze("telefon", e.target.value)} placeholder={W.telefonPlatz[land]} />
                      </div>
                    </Feld>
                  </div>
                </section>
              )}

              {/* ── Prüfen und bestellen (§ 312j Abs. 2 BGB: alles Wesentliche direkt über dem Knopf) ── */}
              <section className="ba-karte" aria-label={W.s4}>
                <KarteKopf nr={nr.pruefen} titel={W.s4} text={W.s4Sub} />
                <dl className="ba-zf">
                  <div><dt>{W.zfLeistung}</dt><dd>{W.leistungName(art, land, bei)}</dd></div>
                  <div className="preis"><dt>{W.zfPreis}</dt><dd><b>{euroNb(preisCents)}</b><small>{PREIS_STEUER}{mitAbo ? ` · ${W.karteKundenpreis}` : ""}</small></dd></div>
                  <div><dt>{W.zfLaufzeit}</dt><dd>{W.laufzeit}</dd></div>
                  <div><dt>{W.zfZahlung}</dt><dd>{W.zahlung}</dd></div>
                  <div><dt>{W.zfZeit}</dt><dd>{W.leistungszeit(art)}</dd></div>
                </dl>

                <div className="ba-recht">
                  <details className="ba-auf">
                    <summary>{T.infoTitel}</summary>
                    <div className="ba-auf-inhalt">
                      <dl>{T.infoZeilen.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                    </div>
                  </details>
                  {privat ? (
                    <details className="ba-auf">
                      <summary>{T.widerrufTitel}</summary>
                      <div className="ba-auf-inhalt">
                        <p>{T.widerrufGilt}</p>
                        {widerruf.abschnitte.map((a) => (
                          <div key={a.h}><h4>{a.h}</h4>{a.absaetze.map((p) => <p key={p.slice(0, 48)}>{p}</p>)}</div>
                        ))}
                        <h4>{T.erloeschenTitel}</h4>
                        <p>{T.erloeschen}</p>
                        <div className="ba-formular">
                          <h4>{widerruf.formular.titel}</h4>
                          <p>{widerruf.formular.hinweis}</p>
                          <p>{widerruf.formular.an}</p>
                          {widerruf.formular.zeilen.map((z) => <p key={z}>— {z}</p>)}
                          <p>{widerruf.formular.fuss}</p>
                        </div>
                      </div>
                    </details>
                  ) : (
                    <p className="ba-verweis">{T.firmaKeinWiderruf}</p>
                  )}
                  <p className="ba-verweis">
                    {T.agbA}<a href="/agb" target="_blank" rel="noopener">{T.agbLink}</a>{T.agbB}<a href="/datenschutz" target="_blank" rel="noopener">{T.dsLink}</a>{T.agbC}
                  </p>
                </div>

                <div className="ba-haken" id="ba-haken">
                  {privat && (
                    <Pflichthaken an={!!haken.beginn} fehlt={!!fehler.haken_beginn} onWechsel={(an) => hakenSetzen("beginn", an)}>{T.hakenBeginn}</Pflichthaken>
                  )}
                  {firma && (
                    <Pflichthaken an={!!haken.unternehmer} fehlt={!!fehler.haken_unternehmer} onWechsel={(an) => hakenSetzen("unternehmer", an)}>{T.hakenUnternehmer}</Pflichthaken>
                  )}
                  <Pflichthaken an={!!haken.auftrag} fehlt={!!fehler.haken_auftrag} onWechsel={(an) => hakenSetzen("auftrag", an)}>{auftragText}</Pflichthaken>
                  {(fehler.haken_beginn || fehler.haken_auftrag || fehler.haken_unternehmer) && <p className="ba-fehler" role="alert">{W.f.haken}</p>}
                </div>
                <p className="ba-uwg">{T.uwg}</p>

                {meldung && (
                  <div ref={meldungRef} className={`ba-mitteilung${meldung.ton === "rot" ? " rot" : ""}`} role="status">
                    {feinstrich(meldung.text)}
                    {meldung.link && <><br /><a className="dk-knopf still" href={meldung.link.href}>{meldung.link.text}</a></>}
                  </div>
                )}
                {Object.values(fehler).some(Boolean) && !meldung && <p className="ba-fehler">{W.f.oben}</p>}

                <div className="ba-endzeile">
                  <span>{W.endzeile(art, land)}<small>{PREIS_STEUER}</small></span>
                  <b>{euroNb(preisCents)}</b>
                </div>
                <button type="submit" className="dk-knopf ba-breit" disabled={senden !== "bereit"}>
                  {senden === "bereit" ? BESTELL_KNOPF : <><span className="dreht" aria-hidden="true" />{W.knopfLaeuft}</>}
                </button>
                <p className="ba-unterknopf">{W.unterKnopf}</p>
              </section>
            </>)}
          </form>

          <div className="ba-seite">
            <Bestellkarte art={art} land={land} preisCents={preisCents} mitAbo={mitAbo} angemeldet={!!kunde} paketOffen={!!kunde?.paketOffen}
                          kundenZweig={!kunde && kundeFrage === "ja"} onKunde={() => zumKundenZweig()} />
          </div>
        </div>

        <section className="ba-block" aria-labelledby="ba-ablauf">
          <h2 id="ba-ablauf">{W.ablaufTitel}</h2>
          <ol className="ba-schritte">{(firma ? W.ablaufFirma : W.ablauf).map((s, i) => <li key={s.t}><span className="n" aria-hidden="true">{i + 1}</span><b>{s.t}</b><p>{s.x}</p></li>)}</ol>
        </section>

        <section className="ba-block ba-fragen" aria-labelledby="ba-fragen">
          <h2 id="ba-fragen">{W.fragenTitel}</h2>
          <div>
            {(firma ? W.fragenFirma : W.fragen).map((q) => <details key={q.f}><summary>{q.f}</summary><p>{q.a}</p></details>)}
            <p className="bx-antrag-mehr">
              {BX.antragMehr.map((l) => <a key={l.href} href={l.href}>{l.t}</a>)}
            </p>
          </div>
        </section>
      </div>
      </Licht>
    </Dunkel>
  );
}

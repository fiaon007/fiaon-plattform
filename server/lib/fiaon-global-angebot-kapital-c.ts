// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DAS KAPITAL-ANGEBOT, FASSUNG C (PRIVATPERSONEN): ABLAUF (Register E-432, 27.10.2026)
//
// Texte, Vertrag, Rechner und Regeln: shared/fiaon-global-angebot-kapital-c.ts. Eingehängt wie Fassung A/B: Jede Stelle in
// server/lib/fiaon-global-angebot-kapital.ts verzweigt VOR kapitalDatenAus hierher —
//   if (istKapitalCFassung(z.fassung)) return (await import("./fiaon-global-angebot-kapital-c")).kapitalC…(…)
// Grund: Fassung A/B lesen kunde.firma/vertretung — eine Privatperson hat keine Firma.
//
// ── DER WEG ───────────────────────────────────────────────────────────────
//   Anlegen NUR per Skript (scripts/angebot-kapital-anlegen.ts mit kunde.art „privat“) → Teil 1 (Gründung + Fast-Track) steht
//   sofort → signierter Link → Seite /business/angebot/:token (Rechner, Name, Unterschrift) → Annahme mit Laufzeit, LLC-Namen,
//   „gelesen“, ausdrücklichem Sofortbeginn (Pflicht für den Fast-Track), Unterschrift und Prüfsumme → Vertrags-PDF mit
//   Annahmevermerk und Widerrufsbelehrung → kapitalCFertigstellen: Bestellzeile global_individuell OHNE Firma (Privatperson,
//   Endpreis, keine Umsatzsteuer-Umkehr), Akte (firma.art „privat“ — „Mein Auftrag“ zeigt das Widerrufsrecht; kapitalangebot +
//   kapitalPrivat), Rechnung → Vertragsbestätigung an den Kunden (§ 312f BGB, automatisch: Vertrag + Rechnung als PDF, welcome@;
//   Marke fiaon_global_auftraege.auftrag_mail_am) → Aufgabe + Mail an Justin.
//   Die Vertragsbestätigung ist die bewusste Ausnahme zu E-301 („keine automatische Mail an Firmenkunden“): Fassung C schließt mit
//   einem Verbraucher, ohne Bestätigung auf einem dauerhaften Datenträger darf FIAON nicht beginnen. Ging sie nicht raus, sagt die
//   Start-Aufgabe nach der Zahlung „ERST Vertragsbestätigung senden“ (Nachprüfung 27.10.2026).
//   Teil 2 (Erfolgshonorar) per Chefbüro-Knopf „Gesellschaft eingetragen“ (Route …/kapital/buergschaft — dieselbe Route wie
//   Teil 2 der Fassung B, hier mit den Texten der Fassung C). Teil 3 gibt es nicht.
//
// ── RUNDE 2 (27.10.2026) ──────────────────────────────────────────────────
//   · ZUSTELLUNG: „raus“ heißt nur „Brevo hat angenommen“. kapitalCZustellungLauf (stündlich aus kapitalFristLauf) liest den
//     Zustellstand der Vertragsbestätigung (Mailprotokoll + Brevo-Ereignisse): gebounct/blockiert/spam → Marke zurück auf NULL,
//     Fehler „nicht zugestellt: …“ und eine dringende Aufgabe; nach zwei Stunden ohne Zustellung → Aufgabe „bitte prüfen“.
//     Beim Zahlungseingang beginnt FIAON nur mit ZUGESTELLTER Bestätigung — sonst sagt die Start-Aufgabe „ERST …“.
//   · Der Browser bekommt nur einen geheimen Fingerabdruck der Prüfsumme (HMAC) — die SHA-256 über den Vertrag mit den vollen
//     Ausweisnummern bleibt im Server und im PDF des angenommenen Vertrags. Das Entwurfs-PDF trägt nur die Kennung.
//   · Ändern nur bei Fassung C; „Finanzierung ausgezahlt“ erst, wenn die Frist läuft; Fertig-Ansicht mit Ansprechpartner des Angebots.
//
// ── E-487 (09.11.2026): DIE TEMPO-FASSUNG „VORRANG“ ───────────────────────
//   · kapitalCDatenAus setzt parameter.tempoFassung beim Lesen (kapitalCTempoFassungAus): Jedes nicht angenommene Angebot liest den
//     heutigen Wortlaut (Fast-Track = Vorrang in allen Schritten, keine „72 Stunden“) — ohne Schreiben in der Datenbank. Die Annahme
//     hält die Fassung in schalter.tempoFassung fest (kapitalCSchalterBeiAnnahme). Angenommene Verträge ohne diesen Vermerk (vor E-487)
//     lesen sich wortgleich wie bei der Annahme: Prüfsumme = gespeicherte Prüfsumme, Vertragsbestätigung („Auftragsmail nachholen“)
//     und Start-Aufgabe unverändert.
//   · Nachbesserung (Gutachten, 09.11.2026): Ein angenommener Vertrag liest seine Tempo-Fassung NUR aus dem Annahmevermerk (nie aus den
//     gespeicherten Parametern); die Vertragsbestätigung baut kapitalCBestaetigungAbsaetze (rein, Prüfstand); mit Angaben vom Kunden
//     zählt für die Frist der spätere Eingang (Zahlung oder Reisepass) — kommt der Pass erst nach der Zahlung, legt
//     kapitalCReisepassEingang die Aufgabe „Reisepass da“ mit dem Datum an (gerufen aus globalKundenDokument, also für Angebotsseite
//     und „Mein Auftrag“).
// ═══════════════════════════════════════════════════════════════════════════
import { ohneWiderruf, ohneWiderrufTausch } from "../../shared/fiaon-kapital-ohne-widerruf";
import { kapitalAnnahmeMail } from "../../shared/fiaon-kapital-annahme-mail";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { kapitalRuhenLage } from "@shared/fiaon-global-angebot-kapital-ruhen";
import { garantieAufgehobenAus, GARANTIE_AUFGEHOBEN_TEXTE } from "@shared/fiaon-global-angebot-folge";
import { PRUEF_DATEN_SCHLUESSEL, pruefDatenAus, pruefDatenZeilen } from "@shared/fiaon-pruef-phasen";
import { telefonText } from "@shared/fiaon-angaben-aendern";
import { sqlPool } from "./db-pool";
import { verlaufFuerChef } from "@shared/fiaon-global-backoffice";
import { berlinToday } from "./fiaon-time";
import { absoluteUrl } from "../fiaon-base-url";
import { wrapFiaonDocument, htmlZuPdfMitFusszeile, docHash } from "./fiaon-html-pdf";
import { GLOBAL_VERTRAG_CSS } from "./fiaon-global-vertrag";
import { ANGEBOT_VERTRAG_CSS } from "./fiaon-global-angebot-vertrag";
import {
  ensureAngebotTabellen, angebotLesen, angebotTokenErzeugen, angebotKundenPfad, angebotStatusAus, verlaufAngebot, angebotGeheimFingerabdruck,
  angebotTokenPruefen, angebotLinkAbgelaufen,
  ANGEBOT_PAKET_KEY, type AngebotZeile, type AnnahmeKontext,
} from "./fiaon-global-angebot";
import { portraitUrl, portraitMitKi, portraitAlt, KI_PORTRAIT_HINWEIS } from "@shared/fiaon-portraits";
import { firmaUnterschriftPruefen } from "./fiaon-global-angebot-firma";
import { globalAkteLesen, globalBestellungLesen, globalMeinAuftragUrl, globalVerlauf, globalVertragPdfLesen, globalRechnungPdf } from "./fiaon-global-auftrag";
import { GLOBAL_ROLLEN } from "@shared/fiaon-global";
import { kapitalBuerginAus } from "./fiaon-global-angebot-kapital";
import { globalChefMandatPfad, globalOfficeAuftragPfad } from "@shared/fiaon-global-wege";
import { zahlwort, plusTageIso } from "@shared/fiaon-global-angebot-firma";
import { llcWahlPruefen } from "@shared/fiaon-global-angebot-begleit";
import type { FirmaKunde } from "@shared/fiaon-global-angebot-firma-typen";
import { KAPITAL_C_FASSUNGEN, istKapitalCFassung, kapitalEur, kapitalTag, type KapitalUnterschriftVermerk } from "@shared/fiaon-global-angebot-kapital";
import { staatRegisterIntern } from "@shared/fiaon-global-bundesstaaten";
import {
  KAPITAL_C_FASSUNG, KAPITAL_C_GUELTIG_TAGE, KAPITAL_C_TEIL1_TITEL, KAPITAL_C_TEIL2, KAPITAL_C_AUSZAHLUNG, KAPITAL_C_ANNAHME, KAPITAL_C_MARKE, KAPITAL_C_BESTAETIGUNG, kapitalCAuszahlungPruefen,
  kapitalCParameterAus, kapitalCParameterFehler, kapitalCKundePruefen, kapitalCBuerginFehler, kapitalCPflichtFehlen,
  kapitalCSeite, kapitalCBestellUebersicht, kapitalCAnnahmeTexte, kapitalCAnsprechpartner, kapitalCAnrede, kapitalCGruss, kapitalCName,
  kapitalCVertragTitel, kapitalCVertragUnterzeile, kapitalCRumpfHtml, kapitalCHashEingabe, kapitalCHeuteCents, kapitalCLaufzeitGueltig,
  kapitalCLaufzeitSatz, kapitalCPlan, kapitalCEurCent, kapitalCEur, kapitalCTeil2Pruefen, kapitalCMeinAuftrag, kapitalCStartAufgabe, kapitalCFristAufgabe,
  kapitalCVertragsstand, kapitalCZahlbar, kapitalCErfolgZielTage,
  kapitalCKundeStrenge, kapitalCAngabenPruefen, kapitalCAngabenFehlen, kapitalCNameFrage, kapitalCMitFastTrack, kapitalCTeil1Titel, KAPITAL_C_ANGABEN, KAPITAL_C_REISEPASS,
  KAPITAL_C_TEMPO_FASSUNG, kapitalCTempoFassungAus, kapitalCRuhenErweitert, kapitalCItinEigen, kapitalCNeuesAngebotParameter, kapitalCBestaetigungAbsaetze, kapitalCReisepassAufgabe,
  kapitalCRahmenGueltig, kapitalCRahmenAnwenden, kapitalCUsd,
  kapitalCTeil1TitelFuer, kapitalCTeil2Fuer, kapitalCBestandStamm, kapitalCHonorarBeiAuszahlung, kapitalCHonorarBeiBuergschaft,
  // E-540: Prüfvorbehalt
  KAPITAL_C_PRUEFUNG, KAPITAL_C_DUE_DILIGENCE, KAPITAL_C_PRUEF_FASSUNG, kapitalCPruefungAus, kapitalCBindungBis, kapitalCBindungRest, kapitalCEntscheidungPruefen, kapitalCEingangSicht,
  kapitalCEingangMail, kapitalCAblehnungMail, kapitalCVerfallMail, kapitalCAngabenTexte, kapitalCBerlinMinuten, kapitalCBerlinDatum, kapitalCBerlinZeit, kapitalCBerlinStempel, kapitalCBerlinTag,
  kapitalCTagLang, kapitalCRahmenUsd, kapitalCPruefKundenStand,
  type KapitalCDaten, type KapitalCKunde, type KapitalCWahl, type KapitalCAnnahmeVermerk, type KapitalCKundenSicht, type KapitalCParameter, type KapitalCPlan,
  type KapitalCPruefung,
  kapitalCKnopf,
} from "@shared/fiaon-global-angebot-kapital-c";
// E-550 (Justin 07.12.2026): Prüfung vor dem Auftrag — die reinen Teile (Ablauf: ./fiaon-global-angebot-kapital-c-anfrage.ts).
import {
  KAPITAL_C_ANFRAGE, kapitalCAnfrageAus, kapitalCAnfrageSichtErgaenzen, kapitalCAnfrageListe, kapitalCAnfrageAnnahmeSperre, kapitalCAnfrageVerloren,
  kapitalCAnfrageMarkeImVerlauf, kapitalCAnfrageAenderSperre, kapitalCAnfrageSchlussSicht,
} from "@shared/fiaon-global-angebot-kapital-c-anfrage";
import { NAME_TEXTE, vertragsNamePruefen } from "@shared/fiaon-namen-titel";

function json<T>(v: unknown, leer: T): T {
  if (v && typeof v === "object" && !Buffer.isBuffer(v)) return v as T;
  try { const x = JSON.parse(String(v ?? "")); return (typeof x === "string" ? JSON.parse(x) : x) as T; } catch { return leer; }
}
const jsonb = (v: unknown) => sqlPool.json(v as any);
const isoTag = (v: unknown): string | null => {
  if (!v) return null;
  if (v instanceof Date) return berlinToday(v);
  const s = String(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : null;
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;
type Ergebnis<T = Record<string, unknown>> = ({ ok: true } & T) | { ok: false; status: number; error: string };
const nein = (error: string, status = 400) => ({ ok: false as const, status, error });
const CHEF_LINK = "/chef/s/global-auftraege?reiter=angebote";
const STAAT_KURZ: Record<string, string> = { Florida: "FL", Wyoming: "WY", Delaware: "DE", "New Mexico": "NM" };
const RECHNUNG_STEHT = ["pending_payment", "claimed_paid", "paid"];

// ═══════════════════════════════════════════════════════════════════════════
// LESEN
// ═══════════════════════════════════════════════════════════════════════════
export function kapitalCDatenAus(z: AngebotZeile): KapitalCDaten {
  const roh = json<any>(z.kunde, {});
  const parameter = kapitalCParameterAus(json<Partial<KapitalCParameter>>(z.parameter, {}));
  // E-487: die Tempo-Fassung beim Lesen — nicht angenommen → die aktuelle (kein Schreiben nötig); angenommen → die der Annahme
  // (schalter.tempoFassung), fehlt sie → leer = vor E-487 angenommen, Wortlaut wie damals. „Angenommen“ zählt auch, wenn ein
  // angenommener Vertrag später einen anderen Stand bekommt (angenommen_am bleibt). Nachbesserung (Gutachten): parameter.tempoFassung
  // aus der Datenbank zählt dabei nie — nur der Annahmevermerk sagt, welchen Wortlaut der Kunde angenommen hat.
  const sch = json<Record<string, unknown>>(z.schalter, {});
  // E-540: „eingefroren“ = unterschrieben (eingereicht, auch danach abgelehnt oder verfallen) oder angenommen — dann zählt NUR der
  // Vermerk: Tempo-Fassung und Prüfvorbehalt aus schalter, nie aus den Parametern (Lehre aus E-487). Bestand: wie bisher.
  const pruefung = kapitalCPruefungAus(sch);
  const eingefroren = String(z.status) === "angenommen" || String(z.status) === "eingereicht" || !!z.angenommen_am || (String(z.status) === "zurueckgezogen" && !!pruefung);
  parameter.tempoFassung = kapitalCTempoFassungAus({ angenommen: eingefroren, schalter: sch });
  if (eingefroren) { if (pruefung) parameter.pruefVorbehalt = true; else delete parameter.pruefVorbehalt; }
  // E-550 (Justin 07.12.2026): Liegt eine Anfrage vor (schalter.pruefAnfrage), ist es ein Angebot mit Prüfung vor dem Auftrag — auch wenn
  // ein älterer Skriptstand den Schalter aus den Parametern verloren hat (sonst ließe sich ohne Freigabe unterschreiben). Ohne Anfrage: wie bisher.
  if (!parameter.pruefAnfrage && !parameter.pruefVorbehalt && kapitalCAnfrageAus(sch)) parameter.pruefAnfrage = true;
  // E-474: mit datenVomKunden gehört kein Ausweis zum Vertrag (der Reisepass kommt nach der Annahme) — sonst streng wie bisher.
  const k = kapitalCKundePruefen(roh, kapitalCKundeStrenge(parameter));
  return {
    ref: String(z.angebot_ref),
    // Ein OFFENES Angebot zeigt immer den aktuellen Wortlaut der Fassung C; ein angenommenes behält seine.
    fassung: String(z.status) === "offen" ? KAPITAL_C_FASSUNG : String(z.fassung),
    kunde: k.ok ? k.kunde : ({ art: "privat", anrede: "", vorname: "", nachname: "", geburtsdatum: "", geburtsort: "", staatsangehoerigkeit: "", strasse: "", plz: "", ort: "", land: "DE", email: "", telefon: "", ausweise: [], ...roh } as KapitalCKunde),
    buergin: kapitalBuerginAus(json<any>(z.buergin, {})),
    parameter,
    gueltigBis: isoTag(z.gueltig_bis) ?? berlinToday(),
  };
}
export function kapitalCWahlAus(z: AngebotZeile): (KapitalCWahl & { unterschrift: KapitalUnterschriftVermerk | null }) | null {
  const s = json<Record<string, any>>(z.schalter, {});
  if (!s.llc || typeof s.llc !== "object") return null;
  return {
    llc: { wunsch: String(s.llc.wunsch ?? ""), alternative1: String(s.llc.alternative1 ?? ""), alternative2: String(s.llc.alternative2 ?? "") },
    laufzeitJahre: Number(s.laufzeitJahre) || 0,
    // E-474: Bestand trägt immer „sofort“; mit fastTrackWahl steht die Wahl in schalter.fastTrack (ohne Fast-Track kein Sofortbeginn).
    sofortBeginn: s.sofortBeginn !== false,
    ...(typeof s.fastTrack === "boolean" ? { fastTrack: s.fastTrack } : {}),
    unterschrift: s.unterschrift && typeof s.unterschrift === "object" ? (s.unterschrift as KapitalUnterschriftVermerk) : null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// PRÜFSUMME, HTML, PDF
// ═══════════════════════════════════════════════════════════════════════════
/** Die Prüfsumme läuft über den VOLLSTÄNDIGEN Rumpf (so steht er im angenommenen Vertrag) — die gekürzte Darstellung ändert sie nicht. */
export function kapitalCTextHash(d: KapitalCDaten): string { return docHash(kapitalCHashEingabe(d, kapitalCRumpfHtml(d, null))); }
/**
 * Was der Browser als „textHash“ bekommt und bei der Annahme zurückschickt: ein GEHEIMER Fingerabdruck der Prüfsumme (HMAC, Runde 2).
 * Die echte SHA-256 läuft über den Vertrag mit den VOLLSTÄNDIGEN Ausweisnummern — aus ihr ließen sich die gekürzten Nummern der
 * Seite durch Probieren zurückrechnen. Im angenommenen Vertrag (PDF, Annahmevermerk, Datenbank) steht weiter die echte SHA-256.
 */
export function kapitalCSichtHash(d: KapitalCDaten): string { return angebotGeheimFingerabdruck("kapital-c-text", kapitalCTextHash(d)); }
function gleich(a: string, b: string): boolean {
  const x = Buffer.from(String(a)); const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}
/** Was über den Link erreichbar ist, solange das Angebot offen ist (Seite, Entwurfs-PDF): Ausweisnummern gekürzt (§ 20 PAuswG). */
const UEBER_DEN_LINK = { ausweiseGekuerzt: true } as const;
const BILDSCHIRM_CSS = `${GLOBAL_VERTRAG_CSS}${ANGEBOT_VERTRAG_CSS}`;
function escape(s: string): string { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
export function kapitalCVorschauHtml(d: KapitalCDaten): string {
  return `<style>${BILDSCHIRM_CSS}</style>
<div class="gv" lang="de"><h1 class="gv-titel">${escape(kapitalCVertragTitel())}</h1><p class="gv-unterzeile">${escape(kapitalCVertragUnterzeile(d))}</p></div>
${kapitalCRumpfHtml(d, null, UEBER_DEN_LINK)}`;
}
const PDF_CSS = `
  body { font-weight: 400; color: #0f2044; }
  .wordmark { font-weight: 300; letter-spacing: .18em; color: #0f2044; font-size: 17pt; }
  header.doc { border-bottom: 1px solid #0f2044; }
  h1.doc-title { font-weight: 300; font-size: 15pt; line-height: 1.25; color: #0f2044; letter-spacing: -.01em; }
  .doc-subtitle { color: #64748b; text-align: left; }
  footer.doc { display: none; }
  ${BILDSCHIRM_CSS}
  .gv-anlage { break-before: page; page-break-before: always; }
`;
const MARKENZEILE = "FIAON LTD · Company No. 17318250 · 128 City Road, London, EC1V 2NX, United Kingdom";
const RAND = { oben: "18mm", unten: "20mm", links: "16mm", rechts: "16mm" };
export async function kapitalCVertragPdf(d: KapitalCDaten, annahme: KapitalCAnnahmeVermerk | null): Promise<Buffer> {
  const titel = kapitalCVertragTitel();
  const html = wrapFiaonDocument({
    // Angenommen: der vollständige Vertrag (Kunde und Akte). Entwurf: über den Link erreichbar — Ausweisnummern gekürzt.
    documentTitle: titel, subtitle: kapitalCVertragUnterzeile(d), bodyHtml: kapitalCRumpfHtml(d, annahme, annahme ? {} : UEBER_DEN_LINK),
    watermark: annahme ? null : "Angebot — nicht angenommen", markenzeile: MARKENZEILE, zusatzCss: PDF_CSS,
  });
  // Runde 2: „Vertragsstand“ statt der internen Kennung; der Entwurf trägt nur die geheime Kennung (keine Teile der echten SHA-256).
  // E-487 (Gutachten): mit der Tempo-Fassung — die Vorrang-Fassung trägt ihren Stand (leer: wie bisher).
  const stand = kapitalCVertragsstand(d.fassung, d.parameter.tempoFassung);
  // E-540 (Gegenlese D5): mit Prüfvorbehalt der eigene Stand der Prüf-Fassung — ohne Schalter derselbe Wert wie bisher.
  const standFuss = d.parameter.pruefVorbehalt === true ? kapitalCVertragsstand(d.fassung, d.parameter.tempoFassung, true) : stand;
  // E-540: der unterschriebene Auftrag vor unserer Annahme trägt „Annahme durch FIAON ausstehend“ auch im Fuß (ohne Schalter wortgleich).
  const pruefFuss = d.parameter.pruefVorbehalt && annahme && !annahme.fiaon ? KAPITAL_C_PRUEFUNG.vermerk.pdfFuss : "";
  return htmlZuPdfMitFusszeile({ html, titel, fusszeile: `FIAON LTD · Company No. 17318250${standFuss ? ` · Vertragsstand ${standFuss}` : ""} · Angebot ${d.ref}${annahme ? "" : ` · Entwurf · Kennung ${kapitalCSichtHash(d).slice(0, 12)}`}${pruefFuss}`, rand: RAND, keinNotbehelf: !!annahme });
}
export async function kapitalCPdfErzeugen(z: AngebotZeile, art: "vertrag" | "pruefbericht" | "anlage1"): Promise<{ status: number; pdf?: Buffer; dateiname?: string; error?: string }> {
  const d = kapitalCDatenAus(z);
  if (art !== "vertrag") return { status: 404, error: "Dieses Dokument gibt es zu diesem Angebot nicht." };
  if (String(z.status) === "angenommen") {
    const [r] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${z.id} LIMIT 1`) as any[];
    if (r?.vertrag_pdf) return { status: 200, pdf: Buffer.from(r.vertrag_pdf), dateiname: `FIAON_Global_Vertrag_${d.ref}.pdf` };
  }
  // E-540: eingereicht (und danach abgelehnt oder verfallen — nur die Chefbüro-Route, der Kundenlink antwortet dort 410) = der
  // unterschriebene Auftrag, genau so gespeichert — nie ein frischer Entwurf.
  if (String(z.status) === "eingereicht" || (String(z.status) === "zurueckgezogen" && kapitalCPruefungAus(json(z.schalter, {})))) {
    const [r] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${z.id} LIMIT 1`) as any[];
    if (r?.vertrag_pdf) return { status: 200, pdf: Buffer.from(r.vertrag_pdf), dateiname: KAPITAL_C_PRUEFUNG.eingangMail.anhang(d.ref) };
    return { status: 404, error: "Der unterschriebene Auftrag liegt nicht als PDF vor." };
  }
  return { status: 200, pdf: await kapitalCVertragPdf(d, null), dateiname: `FIAON_Global_Angebot_${d.ref}_Entwurf.pdf` };
}

// ═══════════════════════════════════════════════════════════════════════════
// ANLEGEN UND ÄNDERN (nur Skript)
// ═══════════════════════════════════════════════════════════════════════════
/** Die Kundenzeile in der Datenbank — Anrede/Name/E-Mail oben (Aufruf-Meldungen, Konto-Suche und Startgespräch lesen dort). */
function kundeFuerDb(k: KapitalCKunde): Record<string, unknown> { return { ...k }; }
export async function kapitalCAnlegen(ein: any, wer: string): Promise<Ergebnis<{ id: number; ref: string; link: string }>> {
  await ensureAngebotTabellen();
  // E-465: neue Angebote mit Staaten-Wahl (ohne Angabe Delaware) und den ehrlichen Zeiten; Bestand läuft nie hier durch.
  // E-487: dazu die aktuelle Tempo-Fassung (Fast-Track = Vorrang, keine „72 Stunden“) — dieselbe Quelle wie die Vorschau im Skript.
  const parameter = kapitalCNeuesAngebotParameter(ein?.parameter);
  // E-550 (Justin 07.12.2026): Mit Prüfung vor dem Auftrag öffnet erst „Freigeben“ im Chefbüro die Unterschrift — unterschriftFrei aus der
  // Datei zählt dann nicht (ein einziger Skriptlauf genügt: Stufe 1 lässt keinen Abschluss zu).
  if (parameter.pruefAnfrage) parameter.unterschriftFrei = false;
  // E-474: mit datenVomKunden genügen Anrede, Name und E-Mail — Geburtsdatum und Anschrift trägt der Kunde auf seiner Seite ein.
  const k = kapitalCKundePruefen(ein?.kunde, parameter.datenVomKunden ? { nurKontakt: true } : {});
  if (!k.ok) return nein(`Auftraggeber: ${k.error}`);
  // E-682: letzter Riegel für jeden Weg — kein Angebot, dessen Vor- oder Nachname nur ein Titel ist.
  if (vertragsNamePruefen(k.kunde).nurTitel) return nein(NAME_TEXTE.internNurTitel);
  // E-580 (17.12.2026): „Nicht mehr kontaktieren“ zu dieser Adresse/Nummer/Person — kein Angebot (erst die Leitung hebt auf, mit Grund).
  const ks = await (await import("./fiaon-kontakt-sperre")).angebotAnlageSperre(k.kunde as any, ein?.personId);
  if (ks) return nein(ks, 409);
  const pf = kapitalCParameterFehler(parameter);
  if (pf) return nein(pf);
  const buergin = kapitalBuerginAus(ein?.buergin);
  const bf = kapitalCBuerginFehler(buergin);
  if (bf) return nein(`Fehlt: ${bf}`);
  const heute = berlinToday();
  const gueltigBis = ISO.test(String(ein?.gueltigBis ?? "")) ? String(ein.gueltigBis) : new Date(Date.parse(`${heute}T12:00:00Z`) + KAPITAL_C_GUELTIG_TAGE * 864e5).toISOString().slice(0, 10);
  if (gueltigBis < heute) return nein("Das Datum „gültig bis“ liegt in der Vergangenheit.");
  const personId = Number(ein?.personId);
  const ref = `FIAON-IA-C${randomBytes(4).toString("hex").toUpperCase().slice(0, 6)}`;
  const am0 = new Date().toISOString();
  // E-540 (Kritik #1): mit Prüfvorbehalt gleich die Marke „an“ im Verlauf (kapitalCPruefVorbehaltVerloren) — ohne Schalter wie bisher.
  const verlauf0 = [{ am: am0, wer, was: "Kapital-Angebot (Fassung C, Privatperson) angelegt" }, ...(parameter.pruefVorbehalt ? [{ am: am0, wer, was: KAPITAL_C_PRUEFUNG.intern.markeAn, pruefVorbehalt: true }] : []),
    // E-550: dieselbe Marke für die Prüfung vor dem Auftrag (ein älterer Skriptstand, der den Schalter verliert, sperrt dann die Unterschrift).
    ...(parameter.pruefAnfrage ? [{ am: am0, wer, was: KAPITAL_C_ANFRAGE.intern.markeAn, pruefAnfrage: true }] : [])];
  const [neu] = (await sqlPool`
    INSERT INTO fiaon_global_angebote (angebot_ref, person_id, fassung, kunde, parameter, buergin, pruefbericht, status, gueltig_bis, erstellt_von, verlauf)
    VALUES (${ref}, ${Number.isInteger(personId) && personId > 0 ? personId : null}, ${KAPITAL_C_FASSUNG}, ${jsonb(kundeFuerDb(k.kunde))}, ${jsonb(parameter)}, ${jsonb(buergin)},
            ${null}, 'offen', ${gueltigBis}::date, ${wer}, ${jsonb(verlauf0)})
    RETURNING id`) as any[];
  const id = Number(neu.id);
  await sqlPool`
    INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage)
    VALUES (${id}, 1, ${kapitalCTeil1TitelFuer(parameter, true)}, ${kapitalCHeuteCents(parameter)}, 'sofort', ${parameter.zahlungszielTage})
    ON CONFLICT (angebot_id, nr) DO NOTHING`;
  return { ok: true, id, ref, link: absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(ref, gueltigBis))) };
}
export async function kapitalCAendern(id: number, ein: any, wer: string): Promise<Ergebnis<{ fehlt: string[] }>> {
  const z = await angebotLesen({ id });
  if (!z) return nein("Dieses Angebot gibt es nicht.", 404);
  // Runde 2 (Technik): Ein offenes Firmen-Kapital-Angebot (Fassung A/B) derselben Adresse darf hier nie überschrieben werden.
  if (!istKapitalCFassung(z.fassung)) return nein("Kein Kapital-Angebot der Fassung C — ändern hier nur für Privatpersonen.", 409);
  if (String(z.status) !== "offen") return nein(`Das Angebot ist ${String(z.status)} — ändern geht nur, solange es offen ist.`, 409);
  // E-550 (Justin 07.12.2026): Hat der Kunde zur Prüfung eingereicht, entscheidet das Chefbüro — ein zweiter Lauf (oder eine Änderung der
  // Leitung) verschöbe sonst, was der Kunde eingereicht und Justin geprüft hat (Preise, Rahmen, Schalter, Unterschrift). Nur „gültig bis“
  // allein bleibt änderbar (etwa mehr Zeit für die Unterschrift nach der Freigabe).
  const anfrageAlt = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  // Nachbesserung (Gegenprüfung Recht, § 312i Abs. 1 Nr. 1 BGB): Eine reine KORREKTUR der Angaben (ein Tippfehler im Geburtsdatum) bleibt
  // möglich — nur mit ein.angabenBerichtigen (Skript --angaben-berichtigen), nur der Kunde, vollständig, vor der Annahme. Rahmen, Auswahl,
  // Parameter und Bürgin bleiben gesperrt. So stimmt der Satz an der Seite „schreiben Sie uns bitte kurz“.
  if (anfrageAlt && ein?.angabenBerichtigen === true) return kapitalCAngabenBerichtigen(z, anfrageAlt, ein?.kunde, wer);
  if (anfrageAlt && (ein?.parameter || ein?.kunde || ein?.buergin)) return nein(`Der Kunde hat am ${kapitalCBerlinZeit(anfrageAlt.am)} zur Prüfung eingereicht${anfrageAlt.freigegeben ? " und das Chefbüro hat freigegeben" : ""} — ändern geht nicht mehr, nur „gültig bis“ oder eine Korrektur der Angaben (Skript mit --angaben-berichtigen); sonst Chefbüro › Individualangebote: „Freigeben“ oder „Ablehnen“.`, 409);
  const alt = kapitalCDatenAus(z); const altHash = kapitalCTextHash(alt);
  const neu: KapitalCDaten = { ...alt }; const geaendert: string[] = [];
  // E-465: Staaten-Fassung nur beim Anlegen, nie nachträglich. E-487: ein offenes Angebot trägt immer die aktuelle Tempo-Fassung.
  if (ein?.parameter) { const par = { ...kapitalCParameterAus(ein.parameter, alt.parameter), staatenFassung: alt.parameter.staatenFassung, tempoFassung: KAPITAL_C_TEMPO_FASSUNG }; const f = kapitalCParameterFehler(par); if (f) return nein(f); neu.parameter = par; geaendert.push("Parameter");
    // E-583: Ein Wechsel der Honorar-Staffel steht ausdrücklich im Verlauf (er ändert das Erfolgshonorar im Vertrag).
    const sa = alt.parameter.rahmenWahl?.staffel; const sn = par.rahmenWahl?.staffel; if (sa && sn && sa !== sn) geaendert.push(`Staffel ${sa} → ${sn}`); }
  if (ein?.kunde) {
    // E-474: Bei datenVomKunden kommt aus der privaten Datei nur der Kontakt — was der Kunde schon selbst eingetragen hat (Geburtsdatum,
    // Anschrift, …), überschreibt ein zweiter Skriptlauf nie. Trägt die Datei die Angaben vollständig, gelten sie (wie bisher).
    const k = neu.parameter.datenVomKunden ? kapitalCKundePruefen(ein.kunde, { nurKontakt: true }) : kapitalCKundePruefen(ein.kunde);
    if (!k.ok) return nein(`Auftraggeber: ${k.error}`);
    const voll = neu.parameter.datenVomKunden && kapitalCKundePruefen(k.kunde, { ohneAusweis: true }).ok;
    neu.kunde = !neu.parameter.datenVomKunden || voll ? k.kunde
      : { ...alt.kunde, anrede: k.kunde.anrede, vorname: alt.kunde.geburtsdatum ? alt.kunde.vorname : k.kunde.vorname, nachname: alt.kunde.geburtsdatum ? alt.kunde.nachname : k.kunde.nachname, email: k.kunde.email, telefon: k.kunde.telefon || alt.kunde.telefon };
    geaendert.push("Kunde");
  }
  if (ein?.buergin) { const b = kapitalBuerginAus(ein.buergin); const f = kapitalCBuerginFehler(b); if (f) return nein(`Fehlt: ${f}`); neu.buergin = b; geaendert.push("Bürgin"); }
  if (ein?.gueltigBis !== undefined) { const g = String(ein.gueltigBis); if (!ISO.test(g) || g < berlinToday()) return nein("„Gültig bis“: ein Datum ab heute."); neu.gueltigBis = g; geaendert.push("Gültigkeit"); }
  if (!geaendert.length) return nein("Es wurde nichts geändert.");
  // E-550: Mit Prüfung vor dem Auftrag öffnet nur „Freigeben“ die Unterschrift — unterschriftFrei aus der Datei zählt hier nicht (eine schon
  // freigegebene Anfrage behält die offene Unterschrift).
  if (neu.parameter.pruefAnfrage && neu.parameter.unterschriftFrei && !anfrageAlt?.freigegeben) neu.parameter = { ...neu.parameter, unterschriftFrei: false };
  await sqlPool`
    UPDATE fiaon_global_angebote SET kunde = ${jsonb(kundeFuerDb(neu.kunde))}, parameter = ${jsonb(neu.parameter)}, buergin = ${jsonb(neu.buergin)},
           gueltig_bis = ${neu.gueltigBis}::date, fassung = ${KAPITAL_C_FASSUNG}, updated_at = NOW()
     WHERE id = ${id} AND status = 'offen'`;
  await sqlPool`UPDATE fiaon_global_angebot_teile SET betrag_cents = ${kapitalCHeuteCents(neu.parameter)}, zahlungsziel_tage = ${neu.parameter.zahlungszielTage}, titel = ${kapitalCTeil1TitelFuer(neu.parameter, true)}
                 WHERE angebot_id = ${id} AND nr = 1 AND bestell_ref IS NULL`;
  await verlaufAngebot(id, wer, `geändert: ${geaendert.join(", ")}`, { alterHash: altHash });
  // E-540 (Kritik #1): Jede Änderung des Prüfvorbehalts steht als Marke im Verlauf. Ein älterer Arbeitsstand, der den Schalter still
  // verliert, schreibt keine — dann sperrt kapitalCPruefVorbehaltVerloren die Unterschrift. „Aus“ nur, wenn die Datei ihn ausdrücklich
  // wegnimmt: Ein Lauf ohne den Schlüssel hebt die Sperre nie auf.
  const markeAlt = kapitalCPruefMarkeImVerlauf(z);
  const pvNeu = neu.parameter.pruefVorbehalt === true;
  const ausdruecklichAus = !!ein?.parameter && Object.prototype.hasOwnProperty.call(ein.parameter, "pruefVorbehalt") && ein.parameter.pruefVorbehalt !== true;
  const markeVorher = markeAlt ?? alt.parameter.pruefVorbehalt === true;
  let markeNachher = markeAlt;
  if (pvNeu && markeVorher !== true) { await verlaufAngebot(id, wer, KAPITAL_C_PRUEFUNG.intern.markeAn, { pruefVorbehalt: true }); markeNachher = true; }
  else if (!pvNeu && markeVorher === true && ausdruecklichAus) { await verlaufAngebot(id, wer, KAPITAL_C_PRUEFUNG.intern.markeAus, { pruefVorbehalt: false }); markeNachher = false; }
  const verlorenNachher = !pvNeu && markeNachher === true;
  // War er verloren und ist jetzt entschieden (neu gesetzt oder ausdrücklich entfernt): die Aufgabe dazu erledigen.
  if (markeAlt === true && !alt.parameter.pruefVorbehalt && !verlorenNachher) {
    await sqlPool`
      UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, ${KAPITAL_C_PRUEFUNG.intern.verlorenErledigt(pvNeu)}), updated_at = NOW()
       WHERE schluessel = ${`global:${String(z.angebot_ref)}:kapital-pruefvorbehalt-verloren`} AND status <> 'erledigt'`
      .catch((e) => console.error(`[FIAON-KAPITAL-C] ${String(z.angebot_ref)}: Aufgabe „Prüfvorbehalt verloren“ nicht erledigt:`, e));
  }
  // E-550 (Justin 07.12.2026): dieselbe Marke für die Prüfung vor dem Auftrag — „aus“ nur, wenn die Datei sie ausdrücklich wegnimmt.
  const markeAnfrageAlt = kapitalCAnfrageMarkeImVerlauf(z.verlauf);
  const paNeu = neu.parameter.pruefAnfrage === true;
  const paAusdruecklichAus = !!ein?.parameter && Object.prototype.hasOwnProperty.call(ein.parameter, "pruefAnfrage") && ein.parameter.pruefAnfrage !== true;
  const paVorher = markeAnfrageAlt ?? alt.parameter.pruefAnfrage === true;
  let paMarkeNachher = markeAnfrageAlt;
  if (paNeu && paVorher !== true) { await verlaufAngebot(id, wer, KAPITAL_C_ANFRAGE.intern.markeAn, { pruefAnfrage: true }); paMarkeNachher = true; }
  else if (!paNeu && paVorher === true && paAusdruecklichAus) { await verlaufAngebot(id, wer, KAPITAL_C_ANFRAGE.intern.markeAus, { pruefAnfrage: false }); paMarkeNachher = false; }
  const paVerlorenNachher = !paNeu && paMarkeNachher === true;
  if (markeAnfrageAlt === true && !alt.parameter.pruefAnfrage && !paVerlorenNachher) {
    await sqlPool`
      UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, ${paNeu ? "Prüfung vor dem Auftrag neu gesetzt — Sperre aufgehoben." : "Prüfung vor dem Auftrag ausdrücklich entfernt — Sperre aufgehoben."}), updated_at = NOW()
       WHERE schluessel = ${`global:${String(z.angebot_ref)}:kapital-anfrage-verloren`} AND status <> 'erledigt'`
      .catch((e) => console.error(`[FIAON-KAPITAL-C] ${String(z.angebot_ref)}: Aufgabe „Prüfung vor dem Auftrag verloren“ nicht erledigt:`, e));
  }
  const fehltNachher = verlorenNachher ? [...kapitalCPflichtFehlen(neu), KAPITAL_C_PRUEFUNG.intern.verlorenFehlt] : kapitalCPflichtFehlen(neu);
  // E-550: mit Prüfung vor dem Auftrag gibt nicht die Datei die Unterschrift frei, sondern „Freigeben“ — so steht es dann auch hier.
  const fehltE550 = paNeu ? fehltNachher.map((x) => (x.startsWith("Freigabe zur Unterschrift") ? KAPITAL_C_ANFRAGE.intern.pflichtFreigabe : x)) : fehltNachher;
  return { ok: true, fehlt: paVerlorenNachher ? [...fehltE550, KAPITAL_C_ANFRAGE.intern.verlorenFehlt] : fehltE550 };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SEITE (offen) und die Antwort nach der Annahme
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCKundenSicht(token: string, z: AngebotZeile, opts: { leitung?: boolean; phasen?: boolean } = {}): Promise<{ status: number; body: Record<string, unknown> }> {
  const d = kapitalCDatenAus(z);
  const k = d.kunde; const par = d.parameter;
  // E-540 (Kritik #1): Ging der Prüfvorbehalt verloren (Verlauf „an“, Parameter ohne), ist die Unterschrift gesperrt wie bei einem
  // unvollständigen Angebot — nie ein Sofort-Vertrag ohne eure Prüfung. Ohne Marke im Verlauf bleibt alles wie bisher.
  const verloren = kapitalCPruefVorbehaltVerloren(z, par);
  const fehlt0 = verloren ? [...kapitalCPflichtFehlen(d), KAPITAL_C_PRUEFUNG.intern.verlorenFehlt] : kapitalCPflichtFehlen(d);
  if (verloren && !opts.leitung) void kapitalCPruefVerlorenMelden(z);
  // E-550 (Justin 07.12.2026): dasselbe für die Prüfung vor dem Auftrag — ging sie verloren, ist die Unterschrift gesperrt (ohne Marke wie bisher).
  const anfrageVerloren = kapitalCAnfrageVerloren(z, par);
  const fehlt = anfrageVerloren ? [...fehlt0, KAPITAL_C_ANFRAGE.intern.verlorenFehlt] : fehlt0;
  if (anfrageVerloren && !opts.leitung) void import("./fiaon-global-angebot-kapital-c-anfrage").then((m) => m.kapitalCAnfrageVerlorenMelden(z)).catch(() => {});
  const annahme = kapitalCAnnahmeTexte(d);
  const t = encodeURIComponent(token);
  // E-474: Fehlen NUR die Angaben, die der Kunde selbst einträgt, sagt die Seite genau das (nicht „wird gerade vervollständigt“).
  const angabenFehlen = kapitalCAngabenFehlen(d);
  const nurAngaben = angabenFehlen && fehlt.length === 1 && fehlt[0].startsWith("Auftraggeber:");
  const body: KapitalCKundenSicht = {
    ok: true, status: "offen", art: "kapital", variante: "privat", ref: d.ref, fassung: d.fassung, gueltigBis: d.gueltigBis,
    kunde: { anrede: k.anrede, vorname: k.vorname, nachname: k.nachname, email: k.email },
    kundeAnrede: kapitalCAnrede(k),
    // Mit dem Link: Teamfotos am Angebot gehen nur hinter ihm raus (wie Fassung A/B). Die Prüfsumme liest das Team nie.
    seite: kapitalCSeite(d, token),
    konditionen: {
      betragCents: par.betragCents, ratenfreiMonate: par.ratenfreiMonate, zinsfreiMonate: par.zinsfreiMonate, zinsStartBp: par.zinsStartBp,
      zinsSchrittBp: par.zinsSchrittBp, laufzeitMinJahre: par.laufzeitMinJahre, laufzeitMaxJahre: par.laufzeitMaxJahre, kursUsdJeEur: par.kursUsdJeEur,
      laufzeitVorschlagJahre: par.laufzeitVorschlagJahre,
      // E-575: der Seiten-Ton „Zusage“ — die Übersicht auf der Seite rechnet die Laufzeit-Zeile im Browser neu.
      ...(par.tonZusage ? { tonZusage: true } : {}),
    },
    ansprechpartner: kapitalCAnsprechpartnerSicht(par),
    uebersicht: kapitalCBestellUebersicht(d, par.laufzeitVorschlagJahre),
    annahme,
    annahmeBereit: fehlt.length === 0 && !opts.leitung,
    gesperrtGrund: fehlt.length ? (nurAngaben ? KAPITAL_C_ANNAHME.angabenFehlen : annahme.gesperrt) : null,
    uebersichtJe: par.fastTrackWahl ? { mit: kapitalCBestellUebersicht(d, par.laufzeitVorschlagJahre, true), ohne: kapitalCBestellUebersicht(d, par.laufzeitVorschlagJahre, false) } : null,
    // Nie ein Ausweis in dieser Antwort: Vor der Unterschrift gibt es keinen (E-474), und der Link kann weitergeleitet werden.
    angaben: par.datenVomKunden ? {
      fehlen: angabenFehlen, texte: kapitalCAngabenTexte(par),
      werte: { vorname: k.vorname, nachname: k.nachname, geburtsdatum: k.geburtsdatum, geburtsort: k.geburtsort, staatsangehoerigkeit: k.staatsangehoerigkeit, strasse: k.strasse, plz: k.plz, ort: k.ort, land: k.land },
      speichern: `/api/fiaon/global/angebot/${t}/kapital-angaben`,
      // E-682: nur wenn der Name eine Rolle spielt — sonst bleibt die Antwort byte-gleich.
      ...(kapitalCNameFrage(k) ? { nameFrage: true as const } : k.nameWiePass === kapitalCName(k) ? { nameBestaetigt: true as const } : {}),
    } : null,
    ...(opts.leitung ? { vorschauLeitung: true, fehlt } : {}),
    // E-491: der Namensvorschlag aus dem Gespräch füllt die Namensfelder vor (nur wenn gesetzt — Bestand ohne Schlüssel).
    ...(par.bestand ? { llcVorschlag: { wunsch: kapitalCBestandStamm(par.bestand), alternative1: "", alternative2: "" } } : par.llcVorschlag ? { llcVorschlag: par.llcVorschlag } : {}),
    // E-505: der Regler „Ihr Kapitalrahmen“ (nur mit rahmenWahl — Bestand ohne Schlüssel). Die Preise dazu, damit die Seite beim
    // Schieben mit denselben Funktionen rechnet wie der Server.
    ...(par.rahmenWahl ? { rahmen: { ...par.rahmenWahl, speichern: `/api/fiaon/global/angebot/${t}/kapital-rahmen`, gruendungCents: par.gruendungCents, fastTrackCents: par.fastTrackCents } } : {}),
    html: kapitalCVorschauHtml(d),
    textHash: kapitalCSichtHash(d),
    vertragPdf: `/api/fiaon/global/angebot/${t}/vertrag.pdf`,
  };
  // E-662 (29.12.2026): die geführte Prüfung in Phasen — nur mit dem Schalter pruefung_phasen_an (Vorgabe aus: Antwort byte-gleich).
  {
    const { pruefPhasenFuer, pruefPhasenPasst, phasenDatenSicht } = await import("./fiaon-pruef-phasen"); const { mailMaske } = await import("@shared/fiaon-angaben-aendern");
    if (pruefPhasenPasst(par, z.parameter) && (opts.phasen || (await pruefPhasenFuer(z.id)))) body.phasen = {
      // E-665: Handynummer (maskiert) und die eigenen Antworten — damit der Kunde weitermacht, wo er war.
      mail: mailMaske(k.email), staat: par.bundesstaat, honorarTage: par.erfolgZahlungszielTage ?? null, ...phasenDatenSicht(k.telefon, k.land, pruefDatenAus(json<Record<string, unknown>>(z.schalter, {}))), selbstBestand: !par.bestand || !!json<Record<string, unknown>>((z as any).parameter, {}).vorBestand, bestand: par.bestand ? { name: par.bestand.name, bundesstaat: par.bestand.bundesstaat } : null };
  }
  // E-672 (30.12.2026): genau dort weitermachen — der gespeicherte Stand, für beide Seitenarten. Nicht im Zwei-Stufen-Weg (E-550).
  if (par.datenVomKunden && par.pruefVorbehalt && !par.pruefAnfrage) body.stand = await (await import("./fiaon-pruef-stand")).standFuerSicht(z, { phasen: opts.phasen });
  // E-550 (Justin 07.12.2026): Prüfung vor dem Auftrag — die fertige Sicht bekommt Stand, Texte und Vorbelegung (Nachbearbeitung, rein;
  // shared/fiaon-global-angebot-kapital-c-anfrage.ts). Ohne den Schalter bleibt die Antwort byte-gleich.
  if (par.pruefAnfrage) {
    const ergaenzt = kapitalCAnfrageSichtErgaenzen(body, { d, anfrage: kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {})), token, leitung: !!opts.leitung, fehlt });
    return { status: 200, body: ergaenzt as unknown as Record<string, unknown> };
  }
  return { status: 200, body: body as unknown as Record<string, unknown> };
}
/** Die Ansprechpartner des Angebots für Seite und Fertig-Ansicht — Porträt mit Stand (?v=), Alt-Text und KI-Hinweis (E-288). */
export function kapitalCAnsprechpartnerSicht(par: KapitalCParameter) {
  return kapitalCAnsprechpartner(par).map((p) => ({
    ...p, portrait: portraitUrl(p.kuerzel), alt: portraitAlt(p.kuerzel, p.name), kiHinweis: portraitMitKi(p.kuerzel) ? KI_PORTRAIT_HINWEIS.de : null,
  }));
}
// ═══════════════════════════════════════════════════════════════════════════
// E-474 (Justin 02.11.2026): DER KUNDE TRÄGT SEINE ANGABEN SELBST EIN — und lädt den Reisepass NACH der Unterschrift hoch
//   POST /global/angebot/:token/kapital-angaben — Name (korrigierbar), Geburtsdatum, Anschrift, Geburtsort/Staatsangehörigkeit
//     freiwillig. Nur mit gültigem Link, nur Fassung C mit datenVomKunden, nur solange offen, gebremst (je Anschluss und je Angebot),
//     Honigtopf wie die Annahme, nie aus der Vorschau der Leitung. Geprüft mit kapitalCAngabenPruefen (darin kapitalCKundePruefen);
//     gespeichert im Kunden des Angebots — Prüfsumme und Fingerabdruck folgen dem neuen Vertragstext, die Antwort ist die neue
//     Kundensicht (die Seite tauscht sie ohne Neuladen). Vermerk im Verlauf (ohne die Werte), beim ersten Mal eine Aufgabe an Justin.
//   POST /global/angebot/:token/reisepass — nach der Annahme, eine Datei (PDF/JPG/PNG, 15 MB), über den bestehenden Weg des
//     Global-Bereichs (globalKundenDokument, Art „reisepass“) in die Akte; dort meldet der Eingang sich wie jeder Kunden-Upload.
// ═══════════════════════════════════════════════════════════════════════════
const bremsen = new Map<string, number[]>();
/** Gleitendes Fenster je Schlüssel (Arbeitsspeicher der Instanz, wie jede Drossel im Haus). */
export function gebremst(schluessel: string, max: number, fensterMs: number): boolean {
  const jetzt = Date.now();
  const liste = (bremsen.get(schluessel) ?? []).filter((t) => jetzt - t < fensterMs);
  if (liste.length >= max) { bremsen.set(schluessel, liste); return true; }
  liste.push(jetzt); bremsen.set(schluessel, liste);
  if (bremsen.size > 5000) { const erster = bremsen.keys().next().value; if (erster) bremsen.delete(erster); }
  return false;
}
export const ZU_VIEL = "Von Ihrem Anschluss kamen gerade mehrere Versuche. Bitte versuchen Sie es in einigen Minuten noch einmal.";
export type Antwort = { status: number; body: Record<string, unknown> };
const antwortFehler = (status: number, error: string, extra: Record<string, unknown> = {}): Antwort => ({ status, body: { ok: false, error, ...extra } });
/** Link und Angebot wie bei Seite und Annahme: Signatur, Ablauf, Fassung C. */
export async function kapitalCZeileFuerToken(token: string): Promise<{ z: AngebotZeile } | { fehler: Antwort }> {
  const t = angebotTokenPruefen(token);
  if (!t) return { fehler: antwortFehler(403, "Dieser Link ist ungültig. Bitte öffnen Sie den Link aus unserer Nachricht.") };
  if (t.urteil === "abgelaufen") return { fehler: antwortFehler(410, "Dieser Link ist abgelaufen. Schreiben Sie uns bitte an support@fiaon.com.") };
  const z = await angebotLesen({ ref: t.ref });
  if (!z || !istKapitalCFassung(z.fassung)) return { fehler: antwortFehler(404, "Zu diesem Link finden wir kein Angebot.") };
  if (angebotLinkAbgelaufen(z)) return { fehler: antwortFehler(410, "Dieser Link ist abgelaufen. Schreiben Sie uns bitte an support@fiaon.com.") };
  return { z };
}

export async function kapitalCAngabenSpeichern(token: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const t = angebotTokenPruefen(token);
  if (t && (gebremst(`angaben-ip:${kontext.ip}`, 12, 15 * 60_000) || gebremst(`angaben-ref:${t.ref}`, 20, 60 * 60_000))) return antwortFehler(429, ZU_VIEL);
  const l = await kapitalCZeileFuerToken(token);
  if ("fehler" in l) return l.fehler;
  const z = l.z;
  const status = angebotStatusAus(z);
  if (status !== "offen") {
    return antwortFehler(409, status === "angenommen"
      ? "Ihr Vertrag ist schon angenommen — Ihre Angaben lassen sich hier nicht mehr ändern. Hat sich etwas geändert, schreiben Sie uns bitte kurz."
      // E-540: eingereicht (Prüfvorbehalt) bzw. danach abgelehnt oder verfallen — eigene Sätze, der Code bleibt.
      : status === "eingereicht" ? KAPITAL_C_PRUEFUNG.meldung.angaben
      : kapitalCSchlussMeldung(z) ?? "Dieses Angebot gilt nicht mehr. Bei Fragen erreichen Sie uns unter support@fiaon.com.", { code: "NICHT_OFFEN" });
  }
  if (kontext.leitung) return antwortFehler(403, "Vorschau der Leitung — die Angaben trägt nur der Kunde ein.", { code: "VORSCHAU" });
  if (String(body?.falle ?? "").trim()) return antwortFehler(400, "Ihre Angaben konnten nicht verarbeitet werden. Bitte laden Sie die Seite neu.");
  const d = kapitalCDatenAus(z);
  if (!d.parameter.datenVomKunden) return antwortFehler(409, "Ihre Angaben stehen schon in Ihrem Vertrag.", { code: "NICHT_VORGESEHEN" });
  // E-550 (Justin 07.12.2026): Nach dem Einreichen (und nach der Freigabe) gelten die geprüften Angaben — ein ruhiger Satz statt Speichern.
  const sperre550 = d.parameter.pruefAnfrage ? kapitalCAnfrageAenderSperre(d.parameter, kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {})), "angaben") : null;
  if (sperre550) return antwortFehler(409, sperre550, { code: "ANFRAGE" });
  const heute = berlinToday();
  const p = kapitalCAngabenPruefen(d.kunde, body, heute);
  if (!p.ok) return antwortFehler(400, p.error, { code: "ANGABEN", feld: p.feld });
  const erstmals = kapitalCAngabenFehlen(d);
  // E-550: und genau so in der Datenbank — reicht der Kunde in einem zweiten Fenster gerade ein, gewinnt die Anfrage (nur mit dem Schalter).
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote SET kunde = ${jsonb(kundeFuerDb(p.kunde))}, updated_at = NOW()
     WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${heute}::date
       ${d.parameter.pruefAnfrage ? sqlPool`AND (${schalterSql()})->'pruefAnfrage' IS NULL` : sqlPool``}
     RETURNING id`) as any[];
  if (!frei) return antwortFehler(409, "Das Angebot lässt sich gerade nicht ändern. Bitte laden Sie die Seite neu.", { code: "GEAENDERT" });
  const name = kapitalCName(p.kunde);
  const korrigiert = name !== kapitalCName(d.kunde);
  // Im Verlauf nur, WAS eingetragen wurde — die Werte stehen im Kunden des Angebots (und nach der Annahme im Vertrag).
  await verlaufAngebot(Number(z.id), "Kunde (Angebotsseite)", `${erstmals ? "Angaben für den Vertrag eingetragen" : "Angaben für den Vertrag geändert"}: Geburtsdatum, Anschrift${p.kunde.geburtsort ? ", Geburtsort" : ""}${p.kunde.staatsangehoerigkeit ? ", Staatsangehörigkeit" : ""}${korrigiert ? "; Name korrigiert" : ""}`, { ip: kontext.ip });
  if (erstmals) {
    const frei2 = kapitalCPflichtFehlen({ ...d, kunde: p.kunde }).length === 0;
    void import("../routes/fiaon-betreiber-todo").then(({ auftragFuerKunden }) => auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null,
      // E-550 (Nachbesserung): mit Prüfung vor dem Auftrag neutral und mit dem richtigen Weg — die Unterschrift öffnet „Freigeben“, nicht der
      // Parameter unterschriftFrei. Ohne den Schalter Wort für Wort wie bisher.
      titel: d.parameter.pruefAnfrage ? `Kapital-Angebot ${d.ref}: ${name} hat die Angaben eingetragen` : `Kapital-Angebot ${d.ref}: ${name} hat seine Angaben eingetragen`,
      text: [
        `${name} hat auf der Angebotsseite Geburtsdatum und Anschrift für den Vertrag eingetragen${korrigiert ? " (und den Namen korrigiert)" : ""}.`,
        d.parameter.pruefAnfrage ? "Die Unterschrift öffnet „Freigeben“ im Chefbüro, sobald der Kunde zur Prüfung eingereicht hat (Prüfung vor dem Auftrag, E-550)."
          : frei2 ? "Die Unterschrift ist damit frei." : "Die Unterschrift wartet noch auf die Freigabe (Parameter unterschriftFrei).",
        "Den Reisepass lädt der Kunde nach der Annahme hoch — dann die Angaben mit dem Pass abgleichen.",
      ].join("\n"),
      anBetreiber: true, schluessel: `global:${d.ref}:kapital-angaben`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
    })).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe „Angaben eingetragen“:`, e));
  }
  const neu = await angebotLesen({ id: Number(z.id) });
  if (!neu) return antwortFehler(500, KAPITAL_C_ANGABEN.fehler);
  const sicht = await kapitalCKundenSicht(token, neu);
  return { status: 200, body: { ...sicht.body, gespeichert: true } };
}

/**
 * E-550 (Nachbesserung, Gegenprüfung Recht): die Angaben eines schon eingereichten Angebots berichtigen — nur der Kunde (Anrede, Name,
 * Geburtsdatum und -ort, Staatsangehörigkeit, Anschrift, E-Mail, Telefon), vollständig und gültig wie auf der Seite, solange das Angebot
 * offen ist. Rahmen, Auswahl, Parameter und Bürgin bleiben, wie eingereicht und geprüft. Neuer Fingerabdruck (der Vertragstext trägt die
 * Angaben); im Verlauf nur, WELCHE Felder sich geändert haben.
 */
async function kapitalCAngabenBerichtigen(z: AngebotZeile, a: NonNullable<ReturnType<typeof kapitalCAnfrageAus>>, kundeRoh: unknown, wer: string): Promise<Ergebnis<{ fehlt: string[] }>> {
  const alt = kapitalCDatenAus(z);
  const k = kapitalCKundePruefen(kundeRoh, { ohneAusweis: true });
  if (!k.ok) return nein(`Auftraggeber (Korrektur der Angaben — bitte vollständig): ${k.error}`);
  const neuK: KapitalCKunde = { ...alt.kunde, ...k.kunde, ausweise: alt.kunde.ausweise };
  const felder = (["anrede", "vorname", "nachname", "geburtsdatum", "geburtsort", "staatsangehoerigkeit", "strasse", "plz", "ort", "land", "email", "telefon"] as const)
    .filter((f) => String((alt.kunde as any)[f] ?? "") !== String((neuK as any)[f] ?? ""));
  if (!felder.length) return nein("Es wurde nichts geändert — die Angaben stehen schon so am Angebot.");
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote SET kunde = ${jsonb(kundeFuerDb(neuK))}, updated_at = NOW()
     WHERE id = ${z.id} AND status = 'offen' AND updated_at::text = ${String(z.updated_at_txt)}
     RETURNING id`) as any[];
  if (!frei) return nein("Das Angebot hat sich gerade geändert — bitte noch einmal starten.", 409);
  await verlaufAngebot(Number(z.id), wer, KAPITAL_C_ANFRAGE.intern.berichtigt(felder.join(", ")));
  const neu: KapitalCDaten = { ...alt, kunde: neuK };
  return { ok: true, fehlt: kapitalCPflichtFehlen(neu).map((x) => (x.startsWith("Freigabe zur Unterschrift") && !a.freigegeben ? KAPITAL_C_ANFRAGE.intern.pflichtFreigabe : x)) };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-505 (Justin 12.11.2026): DER KUNDE WÄHLT SEINEN KAPITALRAHMEN SELBST — Regler auf der Angebotsseite
//   POST /global/angebot/:token/kapital-rahmen { usd } — nur mit gültigem Link, nur Fassung C mit rahmenWahl, nur solange offen,
//     gebremst, Honigtopf, nie aus der Vorschau der Leitung. Der Wert muss auf dem Regler liegen (kapitalCRahmenGueltig). Gespeichert
//     in den Parametern des Angebots: Betrag in Euro und Erfolgshonorar nach Staffel folgen der Wahl (kapitalCRahmenAnwenden) —
//     Vertrag, Prüfsumme und Fingerabdruck folgen dem neuen Text; die Antwort ist die neue Kundensicht (die Seite tauscht sie ohne
//     Neuladen). Nimmt der Kunde mit einem älteren Fingerabdruck an, antwortet die Annahme wie immer „geändert“. Teil 1 (Gründung,
//     Fast-Track) hängt nicht am Rahmen. Vermerk im Verlauf.
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCRahmenSpeichern(token: string, body: any, kontext: AnnahmeKontext): Promise<Antwort> {
  const t = angebotTokenPruefen(token);
  if (t && (gebremst(`rahmen-ip:${kontext.ip}`, 60, 15 * 60_000) || gebremst(`rahmen-ref:${t.ref}`, 120, 60 * 60_000))) return antwortFehler(429, ZU_VIEL);
  const l = await kapitalCZeileFuerToken(token);
  if ("fehler" in l) return l.fehler;
  const z = l.z;
  const status = angebotStatusAus(z);
  if (status !== "offen") {
    return antwortFehler(409, status === "angenommen"
      ? "Ihr Vertrag ist schon angenommen — der Rahmen lässt sich hier nicht mehr ändern. Schreiben Sie uns bitte kurz, wenn Sie ihn anpassen möchten."
      // E-540: eingereicht (Prüfvorbehalt) bzw. danach abgelehnt oder verfallen — eigene Sätze, der Code bleibt.
      : status === "eingereicht" ? KAPITAL_C_PRUEFUNG.meldung.rahmen
      : kapitalCSchlussMeldung(z) ?? "Dieses Angebot gilt nicht mehr. Bei Fragen erreichen Sie uns unter support@fiaon.com.", { code: "NICHT_OFFEN" });
  }
  if (kontext.leitung) return antwortFehler(403, "Vorschau der Leitung — den Rahmen wählt nur der Kunde.", { code: "VORSCHAU" });
  if (String(body?.falle ?? "").trim()) return antwortFehler(400, "Ihre Wahl konnte nicht verarbeitet werden. Bitte laden Sie die Seite neu.");
  const d = kapitalCDatenAus(z);
  const w = d.parameter.rahmenWahl;
  if (!w) return antwortFehler(409, "Der Rahmen steht in Ihrem Angebot schon fest.", { code: "NICHT_VORGESEHEN" });
  // E-550 (Justin 07.12.2026): Nach dem Einreichen liegt der Rahmen zur Prüfung vor, nach der Freigabe gilt genau der freigegebene Wert.
  const sperre550 = d.parameter.pruefAnfrage ? kapitalCAnfrageAenderSperre(d.parameter, kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {})), "rahmen") : null;
  if (sperre550) return antwortFehler(409, sperre550, { code: "ANFRAGE" });
  const usd = typeof body?.usd === "number" ? body.usd : Number.NaN;
  if (!kapitalCRahmenGueltig(w, usd)) return antwortFehler(400, `Bitte wählen Sie einen Rahmen zwischen ${kapitalCUsd(w.minUsd)} und ${kapitalCUsd(w.maxUsd)}.`, { code: "RAHMEN" });
  if (usd !== w.gewaehltUsd) {
    const neuPar = kapitalCRahmenAnwenden(d.parameter, usd);
    const heute = berlinToday();
    // Gespeichert wird, was in der Zeile steht (roh, nicht die beim Lesen abgeleiteten Werte wie die Tempo-Fassung), mit genau den
    // drei Werten der Wahl. Über `json` gelesen: verträgt auch eine Zeile, deren Parameter als Text im jsonb-Feld liegen (E-238).
    const gespeichert = { ...json<Record<string, unknown>>(z.parameter, {}), betragCents: neuPar.betragCents, erfolgCents: neuPar.erfolgCents, rahmenWahl: neuPar.rahmenWahl };
    // E-550: und genau so in der Datenbank — reicht der Kunde in einem zweiten Fenster gerade ein, gewinnt die Anfrage (nur mit dem Schalter).
    const [frei] = (await sqlPool`
      UPDATE fiaon_global_angebote SET parameter = ${jsonb(gespeichert)}, updated_at = NOW()
       WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${heute}::date
         ${d.parameter.pruefAnfrage ? sqlPool`AND (${schalterSql()})->'pruefAnfrage' IS NULL` : sqlPool``}
       RETURNING id`) as any[];
    if (!frei) return antwortFehler(409, "Das Angebot lässt sich gerade nicht ändern. Bitte laden Sie die Seite neu.", { code: "GEAENDERT" });
    await verlaufAngebot(Number(z.id), "Kunde (Angebotsseite)", `Kapitalrahmen gewählt: ${kapitalCUsd(usd)} (vorher ${kapitalCUsd(w.gewaehltUsd)}) — Erfolgshonorar nach Staffel ${kapitalCEur(neuPar.erfolgCents)}`, { ip: kontext.ip });
  }
  const neu = await angebotLesen({ id: Number(z.id) });
  if (!neu) return antwortFehler(500, "Ihre Wahl konnte gerade nicht übernommen werden. Bitte versuchen Sie es noch einmal.");
  const sicht = await kapitalCKundenSicht(token, neu);
  return { status: 200, body: { ...sicht.body, gespeichert: true } };
}

/** E-474: Liegt in der Akte schon ein Reisepass vom Kunden? */
export async function kapitalCReisepassDa(ref: string): Promise<boolean> {
  const [r] = (await sqlPool`SELECT 1 AS da FROM fiaon_global_dokumente WHERE ref = ${ref} AND art = 'reisepass' AND geloescht_am IS NULL LIMIT 1`.catch(() => [])) as any[];
  return !!r;
}
/**
 * E-487 (09.11.2026, Gutachten): Seit welchem Berliner Tag liegt der Reisepass in der Akte (ohne gelöschte und abgelehnte, wie
 * Fassung A/B)? null = keiner. Für die Frist der Anmeldung zählt der spätere Eingang — Zahlung oder Reisepass (kapitalCStartAufgabe).
 */
export async function kapitalCReisepassAm(ref: string): Promise<string | null> {
  const [r] = (await sqlPool`SELECT created_at FROM fiaon_global_dokumente WHERE ref = ${ref} AND art = 'reisepass' AND geloescht_am IS NULL AND abgelehnt_am IS NULL ORDER BY created_at LIMIT 1`.catch(() => [])) as any[];
  return r?.created_at ? berlinToday(new Date(r.created_at)) : null;
}
/**
 * E-487 (09.11.2026, Gutachten): Der Kunde hat seinen Reisepass hochgeladen — gerufen aus globalKundenDokument (fiaon-global-bereich.ts),
 * also für die Angebotsseite UND „Mein Auftrag“. Nur Kapital-Angebote der Fassung C mit Angaben vom Kunden, angenommen, Teil 1 bezahlt:
 * Dann beginnt erst jetzt die Frist für die Anmeldung (Ziffer 2 Absatz 3) — die Start-Aufgabe nannte noch kein Datum, die Aufgabe
 * „Reisepass da“ nennt es und ist an dem Tag fällig (kapitalCReisepassAufgabe). Vor der Zahlung: nichts — die Start-Aufgabe rechnet
 * dann schon mit dem Pass. Eigener Schlüssel je Auftrag: Ein zweiter Upload am selben Tag legt nichts doppelt an; ein neuer Pass an
 * einem späteren Tag hängt das neue Datum an dieselbe Aufgabe (und öffnet sie wieder, falls sie erledigt war). Kein Kundenkontakt.
 */
export async function kapitalCReisepassEingang(ref1: string, angebotId: number): Promise<{ angelegt: boolean; grund?: string }> {
  const z = await angebotLesen({ id: angebotId });
  if (!z || !istKapitalCFassung(z.fassung) || String(z.auftrag_ref ?? "") !== ref1) return { angelegt: false, grund: "kein Kapital-Angebot der Fassung C zu diesem Auftrag" };
  const d = kapitalCDatenAus(z);
  if (!d.parameter.datenVomKunden || angebotStatusAus(z) !== "angenommen") return { angelegt: false, grund: "ohne Angaben vom Kunden oder nicht angenommen" };
  const teil1 = (((z as any).teile as any[] | undefined) ?? []).find((t) => Number(t.nr) === 1);
  const bezahltAm = teil1?.bezahlt_am ? berlinToday(new Date(teil1.bezahlt_am)) : null;
  if (!bezahltAm) return { angelegt: false, grund: "Teil 1 noch nicht bezahlt — die Start-Aufgabe rechnet mit dem Reisepass" };
  const w = kapitalCWahlAus(z);
  const auf = kapitalCReisepassAufgabe({
    angebotRef: d.ref, name: kapitalCName(d.kunde) || d.ref, parameter: d.parameter, bezahltAm, reisepassAm: berlinToday(), llc: w?.llc.wunsch || null,
    ...(d.parameter.fastTrackWahl ? { fastTrack: kapitalCMitFastTrack(d.parameter, w) } : {}),
  });
  const b = await globalBestellungLesen(ref1).catch(() => null);
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: b?.person_id != null ? Number(b.person_id) : null, ref: ref1, titel: auf.titel, text: auf.text, faelligAm: auf.faelligAm,
    dringend: true, anBetreiber: true, schluessel: `global:${ref1}:kapital-reisepass-da`, bereich: "konten", quelle: "global", autorName: "FIAON Global",
    link: CHEF_LINK, anlageText: "Reisepass nach der Zahlung eingegangen — Kapital-Angebot (Fassung C): die Frist für die Anmeldung beginnt.",
  });
  await verlaufAngebot(angebotId, "System", `Reisepass nach der Zahlung eingegangen — Anmeldung bis ${kapitalTag(auf.faelligAm)} (Aufgabe „Reisepass da“).`).catch(() => {});
  return { angelegt: true };
}
/** Die Art am Dateikopf (die Endung kann lügen) — hier NUR PDF, PNG, JPEG (die Akte nimmt sonst auch HEIC). */
function passArt(daten: Buffer): boolean {
  if (daten.length >= 5 && daten.subarray(0, 5).toString("latin1") === "%PDF-") return true;
  if (daten.length >= 8 && daten.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return true;
  return daten.length >= 3 && daten[0] === 0xff && daten[1] === 0xd8 && daten[2] === 0xff;
}
export const KAPITAL_C_PASS_MAX_BYTES = 15 * 1024 * 1024;
/** Vor dem Lesen des Körpers: Link, Angebot, Zustand, Bremse — die Route ruft das, BEVOR multer die Datei annimmt. */
export async function kapitalCReisepassZutritt(token: string, kontext: AnnahmeKontext): Promise<{ ok: true; ref: string; angebotId: number } | { ok: false; antwort: Antwort }> {
  const t = angebotTokenPruefen(token);
  if (t && (gebremst(`pass-ip:${kontext.ip}`, 10, 10 * 60_000) || gebremst(`pass-ref:${t.ref}`, 10, 10 * 60_000))) return { ok: false, antwort: antwortFehler(429, ZU_VIEL) };
  const l = await kapitalCZeileFuerToken(token);
  if ("fehler" in l) return { ok: false, antwort: l.fehler };
  let z = l.z;
  if (kontext.leitung) return { ok: false, antwort: antwortFehler(403, "Vorschau der Leitung — hochladen kann hier nur der Kunde.", { code: "VORSCHAU" }) };
  // E-540: eingereicht (Prüfvorbehalt) — der Reisepass kommt erst nach unserer Annahme (Variante a), der Code bleibt.
  if (angebotStatusAus(z) !== "angenommen") return { ok: false, antwort: antwortFehler(409, angebotStatusAus(z) === "eingereicht" ? KAPITAL_C_PRUEFUNG.meldung.reisepass : "Ihren Reisepass laden Sie nach der Unterschrift hoch.", { code: "NICHT_ANGENOMMEN" }) };
  // E-540 (Gegenlese M2/M3): Ein angenommener Prüf-Auftrag gilt für den Kunden erst mit unserer Auftragsbestätigung — davor wie
  // „eingereicht“, nach dem Ende der Bindung ohne sie der ruhige Satz (kein Vertrag). Ohne Prüfvermerk wie bisher (ohne Datenbank).
  const pk = await kapitalCPruefKundenStandLesen(z);
  if (pk && pk.stand !== "frei") return { ok: false, antwort: antwortFehler(409, pk.stand === "zuSpaet" ? KAPITAL_C_PRUEFUNG.meldung.zuSpaet : KAPITAL_C_PRUEFUNG.meldung.reisepass, { code: "NICHT_ANGENOMMEN" }) };
  if (!kapitalCDatenAus(z).parameter.datenVomKunden) return { ok: false, antwort: antwortFehler(404, "Bitte laden Sie Unterlagen in „Mein Auftrag“ hoch.") };
  if (!z.auftrag_ref) {
    await kapitalCFertigstellen(Number(z.id)).catch(() => null);
    z = (await angebotLesen({ id: Number(z.id) })) ?? z;
  }
  if (!z.auftrag_ref) return { ok: false, antwort: antwortFehler(409, "Ihr Auftrag wird gerade angelegt — bitte versuchen Sie es in einer Minute noch einmal.") };
  return { ok: true, ref: String(z.auftrag_ref), angebotId: Number(z.id) };
}
export async function kapitalCReisepassHochladen(zutritt: { ref: string; angebotId: number }, datei: { buffer: Buffer; originalname: string } | null): Promise<Antwort> {
  if (!datei?.buffer?.length) return antwortFehler(400, "Es ist keine Datei angekommen. Bitte versuchen Sie es noch einmal.");
  if (datei.buffer.length > KAPITAL_C_PASS_MAX_BYTES) return antwortFehler(400, KAPITAL_C_REISEPASS.zuGross);
  if (!passArt(datei.buffer)) return antwortFehler(400, KAPITAL_C_REISEPASS.falscherTyp);
  // Der bestehende Weg des Global-Bereichs: Typ am Inhalt, Name bereinigt, Doppel erkannt, Verlauf und Eingangsmeldung an das Team.
  const { globalKundenDokument } = await import("./fiaon-global-bereich");
  const erg = await globalKundenDokument(zutritt.ref, { art: "reisepass", datei });
  if (!erg.ok) return antwortFehler(erg.status, erg.error);
  await verlaufAngebot(zutritt.angebotId, "Kunde (Angebotsseite)", "Reisepass hochgeladen — liegt in der Akte (Tresor).");
  const dok = erg.dokument as { name?: string; am?: string };
  return { status: 200, body: { ok: true, da: true, dokument: { name: dok.name ?? null, am: dok.am ?? null } } };
}

/**
 * E-540 (Gegenlese M2/M3): der Stand eines ANGENOMMENEN Prüf-Auftrags für die Kundenseite (kapitalCPruefKundenStand) — null ohne
 * Prüfvermerk (dann wie bisher, ohne Datenbank). Liest auftrag_mail_am der Akte: die Marke der Auftragsbestätigung, die mit
 * Prüfvorbehalt unsere Annahme ist (Ziffer 9 Absatz 1). Hakt das Lesen, gilt „noch nicht raus“ (nie Zahlung ohne Vertrag).
 */
async function kapitalCPruefKundenStandLesen(z: AngebotZeile): Promise<{ stand: "frei" | "wartet" | "zuSpaet"; pr: KapitalCPruefung } | null> {
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!pr) return null;
  const ref1 = z.auftrag_ref ? String(z.auftrag_ref) : null;
  const [g] = ref1 ? ((await sqlPool`SELECT auftrag_mail_am FROM fiaon_global_auftraege WHERE ref = ${ref1} LIMIT 1`.catch(() => [])) as any[]) : [];
  return { stand: kapitalCPruefKundenStand({ pruefung: pr, heute: berlinToday(), auftragMailAm: g?.auftrag_mail_am ? new Date(g.auftrag_mail_am).toISOString() : null }), pr };
}
/**
 * E-540 (Gegenlese 2): Vertrags-PDF über den Kundenlink — bei einem Prüf-Auftrag, dessen Auftragsbestätigung noch nicht raus ist
 * („wartet“) oder zu spät kam, gesperrt (vertrag_pdf trägt dann schon den Annahmevermerk). null = frei; ohne Prüfvermerk immer null.
 */
export async function kapitalCKundenPdfSperre(z: AngebotZeile): Promise<string | null> {
  if (String(z.status) !== "angenommen" || !istKapitalCFassung(z.fassung)) return null;
  const pk = await kapitalCPruefKundenStandLesen(z);
  if (!pk || pk.stand === "frei") return null;
  return pk.stand === "zuSpaet" ? KAPITAL_C_PRUEFUNG.meldung.zuSpaet : KAPITAL_C_PRUEFUNG.meldung.vertragFolgt;
}
/**
 * E-540 (Gegenlese M2): angenommen, aber die Auftragsbestätigung kam nicht bis zum Ende der Bindung beim Kunden an — kein Vertrag.
 * Die ruhige Fertig-Ansicht ohne Zahlung, Rechnung, Vertrags-PDF, „Mein Auftrag“ und Reisepass: nur der Satz und der Ansprechpartner.
 */
function kapitalCZuSpaetAntwort(z: AngebotZeile): Record<string, unknown> {
  const d = kapitalCDatenAus(z);
  const w = kapitalCWahlAus(z);
  const ansprech = kapitalCAnsprechpartnerSicht(d.parameter);
  const M = KAPITAL_C_PRUEFUNG.meldung;
  return {
    art: "kapital", variante: "privat", zuSpaet: true, startgespraech: null,
    privat: {
      auge: KAPITAL_C_ANNAHME.fertigAuge, zweck: null, knopf: "", meinAuftragKnopf: "",
      dateien: { vertrag: "", rechnung: "" },
      ansprechTitel: KAPITAL_C_ANNAHME.fertigAnsprech, ansprechpartner: ansprech,
      marke: KAPITAL_C_MARKE,
      reisepass: null, eingang: null,
    },
    ref: d.ref, auftragRef: null, email: d.kunde.email, sofortBeginn: true,
    angenommenAm: null,
    betragCents: kapitalCHeuteCents(d.parameter, kapitalCMitFastTrack(d.parameter, w)),
    zahlungsseite: null, meinAuftrag: null, rechnungUrl: null, vertragUrl: null,
    fertigTitel: M.zuSpaetTitel(kapitalCGruss(d.kunde)),
    fertigText: M.zuSpaet,
    teil1Bezahlt: false,
    fertigZahlung: "",
    fertigFuss: ansprech[0] ? KAPITAL_C_ANNAHME.fertigFussMit(ansprech[0]) : KAPITAL_C_ANNAHME.fertigFuss,
    llc: null,
  };
}
export async function kapitalCAngenommenAntwort(z: AngebotZeile): Promise<Record<string, unknown>> {
  // E-540 (Gegenlese M3): Mit Prüfvorbehalt erfährt der Kunde die Annahme erst mit unserer Auftragsbestätigung (Ziffer 9 Absatz 1) —
  // bis sie raus ist, weiter die Eingangsansicht (keine Zahlungsseite, keine Rechnung, kein Vertrags-PDF mit Vermerk). M2: Kam sie bis
  // zum Ende der Bindung nicht an, der ruhige Satz (kein Vertrag). Ohne Prüfvermerk unverändert.
  const pk = await kapitalCPruefKundenStandLesen(z);
  if (pk?.stand === "wartet") return { ...(await kapitalCEingereichtAntwort(z)), vertragUrl: null };
  if (pk?.stand === "zuSpaet") return kapitalCZuSpaetAntwort(z);
  const d = kapitalCDatenAus(z);
  const w = kapitalCWahlAus(z);
  const llc = w?.llc.wunsch || "Ihre Gesellschaft";
  const laufzeit = w && kapitalCLaufzeitGueltig(w.laufzeitJahre, d.parameter) ? `${zahlwort(w.laufzeitJahre)} Jahre` : "wie gewählt";
  const token = angebotTokenErzeugen(d.ref, d.gueltigBis);
  const ref1 = z.auftrag_ref ? String(z.auftrag_ref) : null;
  const b = ref1 ? await globalBestellungLesen(ref1).catch(() => null) : null;
  const zweck = b?.payment_reference ? String(b.payment_reference) : null;
  const bezahlt = String(b?.payment_status ?? "") === "paid";
  const ansprech = kapitalCAnsprechpartnerSicht(d.parameter);
  // E-474: der Betrag nach der Wahl des Kunden (ohne fastTrackWahl immer mit Fast-Track, wie bisher).
  const ft = kapitalCMitFastTrack(d.parameter, w);
  const heute = kapitalCEur(kapitalCHeuteCents(d.parameter, ft));
  const { signInvoiceUrl } = await import("../fiaon-invoice");
  // E-474: datenVomKunden — direkt nach der Annahme der Reisepass, über die Angebotsseite in die Akte (kapitalCReisepassHochladen).
  const reisepass = d.parameter.datenVomKunden && ref1
    ? { texte: KAPITAL_C_REISEPASS, hochladen: `/api/fiaon/global/angebot/${encodeURIComponent(token)}/reisepass`, da: await kapitalCReisepassDa(ref1) }
    : null;
  return {
    art: "kapital", variante: "privat", startgespraech: null,
    // Runde 2 (Gestaltung + Kundensicht): die ruhige Fertig-Ansicht der Fassung C — ohne Website-Menü, nur der Ansprechpartner
    // des Angebots, „Zu „Mein Auftrag““, Verwendungszweck, Dateien mit klaren Namen.
    privat: {
      auge: KAPITAL_C_ANNAHME.fertigAuge, zweck: zweck ? KAPITAL_C_ANNAHME.fertigZweck(zweck) : null,
      knopf: KAPITAL_C_ANNAHME.fertigKnopf, meinAuftragKnopf: KAPITAL_C_ANNAHME.fertigMeinAuftrag,
      dateien: { vertrag: ohneWiderruf(d.parameter) ? ohneWiderrufTausch(KAPITAL_C_ANNAHME.fertigDateien.vertrag) : KAPITAL_C_ANNAHME.fertigDateien.vertrag, rechnung: KAPITAL_C_ANNAHME.fertigDateien.rechnung(heute) },
      ansprechTitel: KAPITAL_C_ANNAHME.fertigAnsprech, ansprechpartner: ansprech,
      marke: KAPITAL_C_MARKE,
      reisepass,
    },
    ref: d.ref, auftragRef: ref1, email: d.kunde.email, sofortBeginn: true,
    angenommenAm: z.angenommen_am ? new Date(z.angenommen_am).toISOString() : null,
    betragCents: kapitalCHeuteCents(d.parameter, ft),
    zahlungsseite: zweck ? `/zahlung/${encodeURIComponent(zweck)}?bereich=business` : null,
    meinAuftrag: ref1 && (await globalAkteLesen(ref1).catch(() => null)) ? globalMeinAuftragUrl(ref1) : null,
    // Die Rechnung über den signierten Link (wie die Zahlungsseite), 30 Tage gültig.
    rechnungUrl: zweck ? signInvoiceUrl(zweck, 30 * 24 * 3600_000) : null,
    vertragUrl: `/api/fiaon/global/angebot/${encodeURIComponent(token)}/vertrag.pdf`,
    fertigTitel: KAPITAL_C_ANNAHME.fertigTitel(kapitalCGruss(d.kunde)),
    fertigText: KAPITAL_C_ANNAHME.fertigText(d.kunde.email, llc, laufzeit),
    teil1Bezahlt: bezahlt,
    // E-540: mit Prüfvorbehalt ist der Betrag mit unserer Auftragsbestätigung fällig (ohne Schalter wortgleich).
    fertigZahlung: d.parameter.pruefVorbehalt
      ? KAPITAL_C_ANNAHME.fertigZahlung(heute, ft, !!d.parameter.bestand).split(KAPITAL_C_PRUEFUNG.seite.faelligAlt).join(KAPITAL_C_PRUEFUNG.seite.faelligNeu)
      : KAPITAL_C_ANNAHME.fertigZahlung(heute, ft, !!d.parameter.bestand),
    fertigFuss: ansprech[0] ? KAPITAL_C_ANNAHME.fertigFussMit(ansprech[0]) : KAPITAL_C_ANNAHME.fertigFuss,
    llc: w?.llc ?? null,
  };
}
/**
 * E-540: die Antwort für einen EINGEREICHTEN Auftrag (Prüfvorbehalt) — dieselbe Form wie kapitalCAngenommenAntwort, damit die Seite
 * sie in KapitalCFertig zeigt (privat.eingang mit Daten und „So geht es weiter“). Keine Zahlungsseite, keine Rechnung, kein
 * „Mein Auftrag“, kein Reisepass — der Vertrag ist noch nicht geschlossen. vertragUrl = der unterschriebene Auftrag (PDF).
 */
export async function kapitalCEingereichtAntwort(z: AngebotZeile): Promise<Record<string, unknown>> {
  const d = kapitalCDatenAus(z);
  const w = kapitalCWahlAus(z);
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  const E = KAPITAL_C_PRUEFUNG.eingang;
  const ansprech = kapitalCAnsprechpartnerSicht(d.parameter);
  const token = angebotTokenErzeugen(d.ref, d.gueltigBis);
  const ft = kapitalCMitFastTrack(d.parameter, w);
  const eingereichtAm = pr?.eingereichtAm ?? (w?.unterschrift?.am ? String(w.unterschrift.am) : null);
  const bindungBis = pr?.bindungBis ?? (eingereichtAm ? kapitalCBindungBis(eingereichtAm) : null);
  return {
    art: "kapital", variante: "privat", eingereicht: true, startgespraech: null,
    privat: {
      auge: KAPITAL_C_ANNAHME.fertigAuge, zweck: null, knopf: "", meinAuftragKnopf: "",
      dateien: { vertrag: E.datei, rechnung: "" },
      ansprechTitel: KAPITAL_C_ANNAHME.fertigAnsprech, ansprechpartner: ansprech,
      marke: KAPITAL_C_MARKE,
      reisepass: null,
      eingang: kapitalCEingangSicht({ parameter: d.parameter, wahl: w, eingereichtAm, bindungBis }),
    },
    ref: d.ref, auftragRef: null, email: d.kunde.email, sofortBeginn: true,
    angenommenAm: null, eingereichtAm, bindungBis,
    betragCents: kapitalCHeuteCents(d.parameter, ft),
    zahlungsseite: null, meinAuftrag: null, rechnungUrl: null,
    vertragUrl: `/api/fiaon/global/angebot/${encodeURIComponent(token)}/vertrag.pdf`,
    fertigTitel: E.titel(kapitalCGruss(d.kunde)),
    // E-660: mit parameter.dueDiligence „Due Diligence … ein bis drei Werktage“ statt „wenige Stunden“.
    fertigText: (d.parameter.dueDiligence ? KAPITAL_C_DUE_DILIGENCE : E).text(bindungBis ? kapitalCTagLang(bindungBis) : "—", d.kunde.email),
    // E-665: Wer durch die geführte Prüfung kam, sieht ihre ruhige Eingangsansicht mit der Wahl der Rückrufzeit (PruefEingang).
    ...(await kapitalCPhasenEingang(z, d, token)),
    teil1Bezahlt: false,
    fertigZahlung: E.zahlung,
    fertigFuss: ansprech[0] ? KAPITAL_C_ANNAHME.fertigFussMit(ansprech[0]) : KAPITAL_C_ANNAHME.fertigFuss,
    llc: w?.llc ?? null,
  };
}
async function kapitalCPhasenEingang(z: AngebotZeile, d: KapitalCDaten, token: string): Promise<Record<string, unknown>> {
  const p = pruefDatenAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!p) return {};
  const { rueckrufAuswahl } = await import("./fiaon-pruef-phasen");
  return { phasenEingang: { token, land: d.kunde.land, zeiten: rueckrufAuswahl(d.kunde.land), rueckruf: p.rueckruf?.text ?? null } };
}
/**
 * E-540: der ruhige Satz für einen abgelehnten oder verfallenen Auftrag (Kundenlink 410, Routen 409) — null, wenn die Zeile keinen
 * Prüfvermerk mit Ergebnis trägt (dann gilt der bisherige Satz „Dieses Angebot gilt nicht mehr …“).
 */
export function kapitalCSchlussMeldung(z: AngebotZeile): string | null {
  if (String(z.status) !== "zurueckgezogen") return null;
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  const satz = pr?.ergebnis === "abgelehnt" ? KAPITAL_C_PRUEFUNG.meldung.abgelehnt : pr?.ergebnis === "verfallen" ? KAPITAL_C_PRUEFUNG.meldung.verfallen : null;
  if (satz) return satz;
  // E-550 (Justin 07.12.2026): nach der Ablehnung einer Anfrage (Prüfung vor dem Auftrag) der eigene ruhige Satz — sonst wie bisher.
  return kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}))?.abgelehnt ? KAPITAL_C_ANFRAGE.meldung.abgelehnt : null;
}
/**
 * E-550 (Etappe 2): Nach der Ablehnung einer Anfrage zeigt der Link eine ruhige Seite (Titel, Text) statt „lässt sich nicht öffnen“ —
 * nur dann (GET /global/angebot/:token, 410 mit code ANFRAGE_ABGELEHNT); sonst null, und die Antwort bleibt wie bisher.
 */
export function kapitalCAnfrageSchluss(z: AngebotZeile): ReturnType<typeof kapitalCAnfrageSchlussSicht> | null {
  return kapitalCSchlussMeldung(z) === KAPITAL_C_ANFRAGE.meldung.abgelehnt ? kapitalCAnfrageSchlussSicht(String(z.angebot_ref)) : null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE ANNAHME (gerufen aus kapitalAnnehmen: Token, Status, Leitung und Honigtopf sind im Individualangebot geprüft)
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Was die Annahme in fiaon_global_angebote.schalter festhält — rein (Prüfstand). E-487 (09.11.2026): mit der Tempo-Fassung des Vertrags,
 * den der Kunde gerade angenommen hat (tempoFassung) — so liest sich der angenommene Vertrag auch nach jeder künftigen Änderung am
 * Wortlaut genau so wie bei der Annahme (kapitalCTempoFassungAus).
 */
export function kapitalCSchalterBeiAnnahme(d: Pick<KapitalCDaten, "parameter">, wahl: KapitalCWahl, plan: Pick<KapitalCPlan, "monatsrateCents" | "zinsenCents" | "rueckzahlungCents" | "usd">, unterschrift: KapitalUnterschriftVermerk) {
  return {
    ...wahl, rate: { monatsrateCents: plan.monatsrateCents, zinsenCents: plan.zinsenCents, rueckzahlungCents: plan.rueckzahlungCents, usdMonatsrate: plan.usd.monatsrate },
    gelesen: true, verbraucher: true, unterschrift, tempoFassung: d.parameter.tempoFassung,
    // E-540: mit Prüfvorbehalt der Prüfvermerk (Eingang = Unterschrift, Bindung bis Eingangstag + sieben) — ohne Schalter fehlt der Schlüssel.
    ...(d.parameter.pruefVorbehalt ? (() => { const am = unterschrift.am || new Date().toISOString(); return { pruefung: { fassung: KAPITAL_C_PRUEF_FASSUNG, eingereichtAm: am, bindungBis: kapitalCBindungBis(am) } }; })() : {}),
  };
}
export async function kapitalCAnnehmen(z: AngebotZeile, body: any, kontext: AnnahmeKontext, helfer: { zuViel: (ip: string) => boolean }): Promise<{ status: number; body: Record<string, unknown> }> {
  const fehler = (status: number, error: string, extra: Record<string, unknown> = {}) => ({ status, body: { ok: false, error, ...extra } });
  const d = kapitalCDatenAus(z);
  const texte = kapitalCAnnahmeTexte(d);
  if (kapitalCPflichtFehlen(d).length) return fehler(409, texte.gesperrt, { code: "PFLICHTFELDER" });
  // E-540 (Kritik #1): Prüfvorbehalt verloren (Verlauf „an“, Parameter ohne) — der Klick schließt NICHT sofort einen Vertrag.
  if (kapitalCPruefVorbehaltVerloren(z, d.parameter)) { void kapitalCPruefVerlorenMelden(z); return fehler(409, texte.gesperrt, { code: "PFLICHTFELDER" }); }
  // E-550 (Justin 07.12.2026): Prüfung vor dem Auftrag — den Auftrag erteilt der Kunde erst nach unserer Freigabe (Stufe 2), und nur mit dem
  // freigegebenen Rahmen. Ging der Schalter verloren (Verlauf „an“, Parameter ohne), schließt der Klick nie ohne Prüfung einen Vertrag.
  const anfrageRoh = d.parameter.pruefAnfrage ? json<Record<string, any>>(z.schalter, {}).pruefAnfrage ?? null : null;
  if (kapitalCAnfrageVerloren(z, d.parameter)) { void import("./fiaon-global-angebot-kapital-c-anfrage").then((m) => m.kapitalCAnfrageVerlorenMelden(z)).catch(() => {}); return fehler(409, texte.gesperrt, { code: "PFLICHTFELDER" }); }
  if (d.parameter.pruefAnfrage) {
    const sperre = kapitalCAnfrageAnnahmeSperre(d.parameter, kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {})));
    if (sperre === "rahmen") return fehler(409, KAPITAL_C_ANNAHME.neuLaden, { code: "GEAENDERT" });
    if (sperre) return fehler(409, texte.gesperrt, { code: "PFLICHTFELDER" });
  }
  if (helfer.zuViel(kontext.ip)) return fehler(429, "Von Ihrem Anschluss kamen gerade mehrere Versuche. Bitte versuchen Sie es in einigen Minuten noch einmal.");
  const { istRoboterUnterschrift } = await import("./fiaon-vertrieb-zusage");
  if (istRoboterUnterschrift(kontext.ip, kontext.userAgent).roboter) {
    return fehler(403, "Diese Annahme können wir nicht entgegennehmen. Bitte öffnen Sie die Seite in Ihrem Browser und nehmen Sie dort an.");
  }
  const jahre = Number(body?.laufzeitJahre);
  if (!kapitalCLaufzeitGueltig(jahre, d.parameter)) return fehler(400, KAPITAL_C_ANNAHME.fehltLaufzeit, { code: "LAUFZEIT" });
  // E-506: Bei einer bestehenden Gesellschaft wählt der Kunde keinen Namen — er steht im Angebot (und so im Annahmevermerk),
  // gleich was der Browser schickt. Ohne die Namensregeln der Neugründung: Der Name ist beim Bundesstaat längst eingetragen.
  const llc: ReturnType<typeof llcWahlPruefen> = d.parameter.bestand
    ? { ok: true, wahl: { wunsch: d.parameter.bestand.name, alternative1: "", alternative2: "" } }
    : llcWahlPruefen(body?.llc);
  if (!llc.ok) return fehler(400, llc.error, { code: "LLC", feld: llc.feld });
  if (body?.gelesen !== true) return fehler(400, KAPITAL_C_ANNAHME.fehltGelesen, { code: "HAEKCHEN", fehlt: ["gelesen"] });
  // E-474: Mit fastTrackWahl wählt der Kunde (true/false, nie vorbelegt — ein Aufpreis braucht seine ausdrückliche Wahl).
  // E-475 (Justin 02.11.2026): FIAON beginnt in BEIDEN Fällen sofort — der Haken „sofort beginnen“ ist immer Pflicht.
  const ft: unknown = d.parameter.fastTrackWahl ? body?.fastTrack : true;
  if (ft !== true && ft !== false) return fehler(400, KAPITAL_C_ANNAHME.fehltFastTrack, { code: "FASTTRACK" });
  // E-540: mit Prüfvorbehalt „den Auftrag nicht erteilen“ statt „das Angebot nicht annehmen“.
  if (body?.sofortBeginn !== true && !ohneWiderruf(d.parameter)) return fehler(400, d.parameter.fastTrackWahl || d.parameter.bestand ? (d.parameter.pruefVorbehalt ? KAPITAL_C_PRUEFUNG.annahme.fehltSofortWahl : KAPITAL_C_ANNAHME.fehltSofortWahl) : KAPITAL_C_ANNAHME.fehltSofort, { code: "HAEKCHEN", fehlt: ["sofort"] });
  const u = firmaUnterschriftPruefen(body?.unterschrift, { vertretung: { nachname: d.kunde.nachname } } as unknown as FirmaKunde);
  if (!u.ok) return fehler(400, u.error, { code: u.code });
  const hash = kapitalCTextHash(d);
  if (!gleich(String(body?.textHash ?? ""), kapitalCSichtHash(d))) return fehler(409, KAPITAL_C_ANNAHME.neuLaden, { code: "GEAENDERT" });

  const jetzt = new Date();
  const wahl: KapitalCWahl = { llc: llc.wahl, laufzeitJahre: jahre, sofortBeginn: true, ...(d.parameter.fastTrackWahl ? { fastTrack: ft } : {}) };
  const unterschrift: KapitalUnterschriftVermerk = { ...u.vermerk, am: jetzt.toISOString(), ip: kontext.ip };
  let pdf: Buffer;
  try {
    pdf = await kapitalCVertragPdf(d, { am: jetzt, ip: kontext.ip, userAgent: kontext.userAgent, hash, wahl, unterschrift });
    if (!pdf || pdf.length < 1000) throw new Error("PDF leer");
  } catch (e) {
    console.error(`[FIAON-KAPITAL-C] ${d.ref}: Vertrags-PDF:`, e);
    return fehler(500, d.parameter.pruefVorbehalt ? KAPITAL_C_PRUEFUNG.annahme.pdfFehler : "Ihr Vertrag konnte gerade nicht ausgefertigt werden — bitte versuchen Sie es in einer Minute noch einmal. Es wurde nichts gespeichert.");
  }
  const plan = kapitalCPlan(d.parameter, jahre);
  // E-550: Die Anfrage (Eingang, Prüfung, Freigabe) bleibt am angenommenen Vertrag stehen — sie steht nicht im Vertrag und nicht in der Prüfsumme.
  // E-665: ebenso die Angaben aus der geführten Prüfung (Handynummer, Vorhaben, Zahlen).
  const pruefdaten = pruefDatenAus(json<Record<string, unknown>>(z.schalter, {}));
  const schalter = { ...kapitalCSchalterBeiAnnahme(d, wahl, plan, unterschrift), ...(anfrageRoh ? { pruefAnfrage: anfrageRoh } : {}), ...(pruefdaten ? { [PRUEF_DATEN_SCHLUESSEL]: pruefdaten } : {}) };
  // E-540: mit Prüfvorbehalt schließt der Klick den Vertrag NICHT — der Auftrag ist eingereicht, FIAON entscheidet im Chefbüro.
  if (d.parameter.pruefVorbehalt) return kapitalCEinreichen(z, d, { hash, wahl, unterschrift, pdf, plan, schalter, kontext, jahre });
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'angenommen', angenommen_am = ${jetzt}, ip = ${kontext.ip}, user_agent = ${String(kontext.userAgent || "").slice(0, 500)},
           text_hash = ${hash}, schalter = ${jsonb(schalter)}, vertrag_pdf = ${pdf}, fassung = ${d.fassung}, updated_at = NOW()
     WHERE id = ${z.id} AND status = 'offen' AND gueltig_bis >= ${berlinToday()}::date AND updated_at::text = ${String(z.updated_at_txt)}
     RETURNING id`) as any[];
  if (!frei) {
    const neu = await angebotLesen({ id: Number(z.id) });
    if (neu && String(neu.status) === "angenommen") return { status: 200, body: { ok: true, schon: true, ...(await kapitalCAngenommenAntwort(neu)) } };
    if (neu && String(neu.status) === "offen") return fehler(409, KAPITAL_C_ANNAHME.neuLaden, { code: "GEAENDERT" });
    return fehler(409, "Das Angebot lässt sich gerade nicht annehmen. Bitte laden Sie die Seite neu.");
  }
  await verlaufAngebot(Number(z.id), kapitalCName(d.kunde), `angenommen (${kapitalCKnopf(d.parameter)}) — Prüfsumme ${hash.slice(0, 12)}…, Laufzeit ${jahre} Jahre (Rate ${kapitalCEurCent(plan.monatsrateCents)}), LLC „${wahl.llc.wunsch}“${wahl.llc.alternative1 ? ` (Ausweich: ${[wahl.llc.alternative1, wahl.llc.alternative2].filter(Boolean).join(", ")})` : ""}, ${!d.parameter.fastTrackWahl ? "Sofortbeginn ausdrücklich verlangt" : ft ? `Fast-Track gewählt (${kapitalCEur(kapitalCHeuteCents(d.parameter, true))}), Sofortbeginn ausdrücklich verlangt` : `OHNE Fast-Track (${kapitalCEur(kapitalCHeuteCents(d.parameter, false))}), Sofortbeginn ausdrücklich verlangt`}, Unterschrift ${unterschrift.art}`);
  void import("./fiaon-global-angebot-aufrufe").then((m) => m.aufrufeAnnahmeVermerken(Number(z.id)))
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Annahme in der Aufruf-Aufgabe:`, e));
  await kapitalCFertigstellen(Number(z.id)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Fertigstellen:`, e));
  void kapitalCNacharbeit(Number(z.id)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Nacharbeit abgebrochen:`, e));
  return { status: 200, body: { ok: true, ...(await kapitalCAngenommenAntwort((await angebotLesen({ id: Number(z.id) }))!)) } };
}
/**
 * E-540: Der Kunde erteilt den Auftrag mit Prüfvorbehalt — dieselbe Spaltenbelegung wie die Annahme (IP, Prüfsumme, Vermerk mit Wahl,
 * Unterschrift und Prüfvermerk, PDF, Fassung), aber Status „eingereicht“; angenommen_am bleibt NULL. Danach nur Verlauf und die
 * Nacharbeit des Eingangs (Eingangsbestätigung, Aufgabe, Mail „Zur Prüfung“) — KEIN Fertigstellen, keine Rechnung, keine Akte.
 */
async function kapitalCEinreichen(z: AngebotZeile, d: KapitalCDaten, e: { hash: string; wahl: KapitalCWahl; unterschrift: KapitalUnterschriftVermerk; pdf: Buffer; plan: KapitalCPlan; schalter: Record<string, unknown>; kontext: AnnahmeKontext; jahre: number }): Promise<{ status: number; body: Record<string, unknown> }> {
  const fehler = (status: number, error: string, extra: Record<string, unknown> = {}) => ({ status, body: { ok: false, error, ...extra } });
  const id = Number(z.id);
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'eingereicht', ip = ${e.kontext.ip}, user_agent = ${String(e.kontext.userAgent || "").slice(0, 500)},
           text_hash = ${e.hash}, schalter = ${jsonb(e.schalter)}, vertrag_pdf = ${e.pdf}, fassung = ${d.fassung}, updated_at = NOW()
     WHERE id = ${id} AND status = 'offen' AND gueltig_bis >= ${berlinToday()}::date AND updated_at::text = ${String(z.updated_at_txt)}
     RETURNING id`) as any[];
  if (!frei) {
    // Doppelklick, zweiter Tab: Der Auftrag ist schon da — dieselbe Antwort, nichts doppelt.
    const neu = await angebotLesen({ id });
    if (neu && String(neu.status) === "eingereicht") return { status: 200, body: { ok: true, schon: true, status: "eingereicht", ...(await kapitalCEingereichtAntwort(neu)) } };
    if (neu && String(neu.status) === "angenommen") return { status: 200, body: { ok: true, schon: true, ...(await kapitalCAngenommenAntwort(neu)) } };
    if (neu && String(neu.status) === "offen") return fehler(409, KAPITAL_C_ANNAHME.neuLaden, { code: "GEAENDERT" });
    return fehler(409, KAPITAL_C_PRUEFUNG.annahme.nichtMoeglich);
  }
  const par = d.parameter; const ft = kapitalCMitFastTrack(par, e.wahl);
  const pr = kapitalCPruefungAus(e.schalter);
  await verlaufAngebot(id, kapitalCName(d.kunde), `Auftrag erteilt (${kapitalCKnopf(d.parameter)}) — Prüfvorbehalt: wartet auf die Annahme durch FIAON, bindend bis ${pr ? kapitalTag(pr.bindungBis) : "—"}; Prüfsumme ${e.hash.slice(0, 12)}…, Laufzeit ${e.jahre} Jahre (Rate ${kapitalCEurCent(e.plan.monatsrateCents)}), LLC „${e.wahl.llc.wunsch}“${e.wahl.llc.alternative1 ? ` (Ausweich: ${[e.wahl.llc.alternative1, e.wahl.llc.alternative2].filter(Boolean).join(", ")})` : ""}, ${!par.fastTrackWahl ? "Sofortbeginn ausdrücklich verlangt" : ft ? `Fast-Track gewählt (${kapitalCEur(kapitalCHeuteCents(par, true))}), Sofortbeginn ausdrücklich verlangt` : `OHNE Fast-Track (${kapitalCEur(kapitalCHeuteCents(par, false))}), Sofortbeginn ausdrücklich verlangt`}, Unterschrift ${e.unterschrift.art}`);
  void kapitalCEingangNacharbeit(id).catch((err) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Nacharbeit des Eingangs:`, err));
  return { status: 200, body: { ok: true, status: "eingereicht", ...(await kapitalCEingereichtAntwort((await angebotLesen({ id }))!)) } };
}

/** Bestellzeile für eine Privatperson — derselbe Weg wie das Individualangebot (Loopback auf POST /api/fiaon/application), ohne Firma. */
async function bestellzeilePrivat(ref: string, k: KapitalCKunde, packName: string, kontext: { ip: string; userAgent: string }): Promise<boolean> {
  const port = process.env.PORT || 5000;
  const [jahr, monat, tag] = String(k.geburtsdatum || "").split("-");
  const antwort = await fetch(`http://127.0.0.1:${port}/api/fiaon/application`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": kontext.ip || "", "user-agent": kontext.userAgent || "fiaon-global-kapital-c" },
    body: JSON.stringify({
      ref, type: "business", status: "submitted", currentStep: 6,
      packKey: ANGEBOT_PAKET_KEY, packName,
      // Privatperson: KEIN Firmenname — die Rechnung nennt die Person (wie das Individualangebot E-268).
      companyName: null, legalForm: null, taxId: null,
      firstName: k.vorname, lastName: k.nachname, birthDay: tag, birthMonth: monat, birthYear: jahr,
      contactFirstName: k.vorname, contactLastName: k.nachname,
      contactEmail: k.email, email: k.email, billingEmail: k.email, contactPhone: k.telefon || null,
      street: k.strasse, zip: k.plz, city: k.ort, country: k.land,
      // Der Vertrag selbst ist die Vereinbarung (Ziffer 14: weitere AGB gelten nicht) — keine AGB-Zustimmung, keine Bonitätsabfrage.
      ag1: false, ag2: false, ag3: true,
      webMessungAus: true, messungAus: true,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  if (!antwort.ok) {
    console.error(`[FIAON-KAPITAL-C] ${ref}: application ${antwort.status}:`, (await antwort.text().catch(() => "")).slice(0, 200));
    return false;
  }
  await sqlPool`UPDATE fiaon_applications SET rechnung_ust_modus = 'none', tax_id = NULL WHERE ref = ${ref}`;
  return true;
}

/** Nach der Annahme: Bestellzeile (Teil 1), Akte, Rechnung — wiederholbar, jede Stufe prüft, ob es sie schon gibt. */
export async function kapitalCFertigstellen(id: number): Promise<{ ok: boolean; grund?: string }> {
  const z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen") return { ok: false, grund: "nicht angenommen" };
  const d = kapitalCDatenAus(z); const k = d.kunde;
  const w = kapitalCWahlAus(z);
  const sch = json<Record<string, any>>(z.schalter, {});
  // E-540 (Gegenlese M2): Prüf-Auftrag, die Bindung ist vorbei und unsere Auftragsbestätigung (= die Annahme) ging nie raus — dann
  // ist KEIN Vertrag geschlossen: keine Bestellung, keine Rechnung mehr, sondern EINMAL die Aufgabe „Annahme kam nicht rechtzeitig an“.
  // Stundenlauf „haengend“, Kundenlink, „Nachholen“ und Reisepass bekommen ok:false mit dem Grund. Ohne Prüfvermerk wie bisher.
  const prF = kapitalCPruefungAus(sch);
  if (prF && (prF.zuSpaetAm || berlinToday() > prF.bindungBis)) {
    const a0 = z.auftrag_ref ? await globalAkteLesen(String(z.auftrag_ref)).catch(() => null) : null;
    if (kapitalCPruefKundenStand({ pruefung: prF, heute: berlinToday(), auftragMailAm: a0?.auftrag_mail_am ? new Date(a0.auftrag_mail_am).toISOString() : null }) === "zuSpaet") {
      const grund = KAPITAL_C_PRUEFUNG.intern.zuSpaetGrund(kapitalTag(prF.bindungBis));
      await kapitalCZuSpaetMelden(z, prF, z.auftrag_ref ? String(z.auftrag_ref) : null, grund).catch((e) => { console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Aufgabe „Annahme zu spät“:`, e); return false; });
      return { ok: false, grund };
    }
  }
  const teil1 = ((z as any).teile as any[] | undefined)?.find((x) => Number(x.nr) === 1);
  if (!teil1) return { ok: false, grund: "Teil 1 fehlt" };
  // E-474: Teil 1 nach der Wahl des Kunden (ohne Fast-Track nur die Gründung) — BEVOR Bestellzeile und Rechnung entstehen
  // (angebotTeilZurBestellung liest Betrag und Titel aus dieser Zeile). Nur solange noch keine Bestellung daran hängt.
  const ft = kapitalCMitFastTrack(d.parameter, w);
  // E-662: ebenso bei einer bestehenden Gesellschaft, die der Kunde selbst gewählt hat — die Rechnung folgt immer dem unterschriebenen Vertrag.
  if (d.parameter.fastTrackWahl || d.parameter.bestand) {
    await sqlPool`UPDATE fiaon_global_angebot_teile SET betrag_cents = ${kapitalCHeuteCents(d.parameter, ft)}, titel = ${kapitalCTeil1TitelFuer(d.parameter, ft)}
                   WHERE angebot_id = ${id} AND nr = 1 AND bestell_ref IS NULL AND (betrag_cents <> ${kapitalCHeuteCents(d.parameter, ft)} OR titel <> ${kapitalCTeil1TitelFuer(d.parameter, ft)})`;
  }
  try {
    let ref1 = teil1.bestell_ref ? String(teil1.bestell_ref) : (z.auftrag_ref ? String(z.auftrag_ref) : null);
    if (!ref1) {
      ref1 = `FIAON-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").slice(0, 4).toUpperCase()}`;
      await sqlPool`UPDATE fiaon_global_angebote SET auftrag_ref = ${ref1}, updated_at = NOW() WHERE id = ${id} AND auftrag_ref IS NULL`;
      const [r] = (await sqlPool`SELECT auftrag_ref FROM fiaon_global_angebote WHERE id = ${id}`) as any[];
      ref1 = String(r.auftrag_ref);
    }
    const [da] = (await sqlPool`SELECT ref FROM fiaon_applications WHERE ref = ${ref1} LIMIT 1`) as any[];
    if (!da) {
      const ok = await bestellzeilePrivat(ref1, k, `${KAPITAL_C_MARKE} — ${kapitalCTeil1TitelFuer(d.parameter, ft)}`, { ip: String(z.ip || ""), userAgent: String(z.user_agent || "") });
      if (!ok) throw new Error("Bestellzeile ließ sich nicht anlegen");
    }
    await sqlPool`UPDATE fiaon_global_angebot_teile SET bestell_ref = ${ref1} WHERE angebot_id = ${id} AND nr = 1 AND bestell_ref IS NULL`;
    // ── Die Akte — Privatperson (firma.art „privat“: „Mein Auftrag“ zeigt das Widerrufsrecht), Kapital-Angebot der Fassung C ──
    if (!(await globalAkteLesen(ref1))) {
      const [pdfZeile] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${id}`) as any[];
      const firma = { art: "privat", land: k.land, name: kapitalCName(k), rechtsform: "Privatperson", registergericht: null, registernummer: null, strasse: k.strasse, plz: k.plz, ort: k.ort, ustId: null, website: null, quelleRegister: null };
      const ansprechpartner = { anrede: k.anrede, vorname: k.vorname, nachname: k.nachname, funktion: "Privatperson", email: k.email, telefon: k.telefon };
      const bestaetigungen = { annahme: kapitalCKnopf(d.parameter), sofortBeginn: w?.sofortBeginn ?? true, ...(d.parameter.fastTrackWahl ? { fastTrack: ft } : {}), gelesen: true, am: new Date(z.angenommen_am).toISOString(), kapitalangebot: true, kapitalPrivat: true,
        // E-506: bestehende Gesellschaft — „Mein Auftrag“ nennt Etappe 1 dann „Ihre Gesellschaft in Ordnung“ (etappeTextFuerAkte).
        ...(d.parameter.bestand ? { kapitalBestand: true } : {}),
        // E-662: Geschäft unter Unternehmern ohne Widerrufsrecht — „Mein Auftrag“ und das Team zeigen dann keine Widerrufsfrist.
        ...(ohneWiderruf(d.parameter) ? { ohneWiderruf: true } : {}),
        laufzeitJahre: w?.laufzeitJahre ?? null,
        ...(sch.unterschrift ? { unterschrift: { art: sch.unterschrift.art, name: sch.unterschrift.name ?? null, am: sch.unterschrift.am ?? null } } : {}),
        // E-540: mit Prüfvorbehalt der Tag des Auftrags — unterschrieben_am bleibt der Vertragsschluss (daraus die Widerrufsfrist).
        ...(() => { const pr = kapitalCPruefungAus(sch); return pr ? { pruefVorbehalt: true, eingereichtAm: pr.eingereichtAm } : {}; })() };
      const pngM = String(sch.unterschrift?.png ?? "").match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
      await sqlPool`
        INSERT INTO fiaon_global_auftraege
          (ref, paket_key, land, firma, ansprechpartner, ust_id, bestaetigungen, unterschrift_png, vertrag_pdf, vertrag_version, vertrag_sprache,
           unterschrieben_am, ip, user_agent, quelle, status, doc_hash, firma_name, email, rechnung_ust_modus, ust_hinweis,
           jahresbetreuung, jahresbetreuung_preis_cents, angebot_id)
        VALUES
          (${ref1}, ${ANGEBOT_PAKET_KEY}, ${k.land}, ${jsonb(firma)}, ${jsonb(ansprechpartner)}, ${null},
           ${jsonb(bestaetigungen)}, ${pngM ? Buffer.from(pngM[1], "base64") : null}, ${pdfZeile?.vertrag_pdf ?? null}, ${d.fassung}, 'de',
           ${new Date(z.angenommen_am)}, ${z.ip}, ${z.user_agent}, 'individualangebot', 'offen', ${z.text_hash}, ${firma.name}, ${k.email},
           'none', ${null}, TRUE, ${d.parameter.jahresCents}, ${id})
        ON CONFLICT (ref) DO NOTHING`;
    }
    // Der gewählte Name steht in der Akte — „vorgemerkt“ (geprueft: false), bis jemand ihn im Register geprüft hat.
    if (w?.llc.wunsch) {
      await sqlPool`UPDATE fiaon_global_auftraege SET gesellschaft = ${jsonb({ name: w.llc.wunsch, bundesstaat: STAAT_KURZ[d.parameter.bundesstaat] ?? d.parameter.bundesstaat, geprueft: false })}
                     WHERE ref = ${ref1} AND (gesellschaft IS NULL OR gesellschaft::text IN ('null', '{}'))`.catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Gesellschaft in der Akte:`, e));
    }
    const b = await globalBestellungLesen(ref1);
    if (!b?.payment_reference || !RECHNUNG_STEHT.includes(String(b.payment_status))) {
      const { bestellungFuerAntrag } = await import("../routes/fiaon-antrag");
      const erg = await bestellungFuerAntrag(ref1, { globalMailFolgt: true });
      if (erg.status !== 200) throw new Error(`Bestellung: ${erg.status} ${JSON.stringify(erg.body).slice(0, 160)}`);
    }
    await sqlPool`UPDATE fiaon_applications SET rechnung_ust_modus = 'none', tax_id = NULL WHERE ref = ${ref1}`;
    await sqlPool`UPDATE fiaon_global_angebot_teile SET rechnung_am = COALESCE(rechnung_am, NOW()) WHERE angebot_id = ${id} AND nr = 1`;
    let [person] = (await sqlPool`SELECT person_id FROM fiaon_applications WHERE ref = ${ref1}`) as any[];
    if (!person?.person_id) {
      const { bindePersonAnAntrag } = await import("../fiaon-person-model");
      await bindePersonAnAntrag(ref1).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Person an der Bestellzeile:`, e));
      [person] = (await sqlPool`SELECT person_id FROM fiaon_applications WHERE ref = ${ref1}`) as any[];
    }
    if (person?.person_id) await sqlPool`UPDATE fiaon_global_angebote SET person_id = COALESCE(person_id, ${Number(person.person_id)}) WHERE id = ${id}`;
    // E-432 (28.10.2026): die Person auch an die Akte — sonst stand person_id dort bis zum nächsten Neustart leer (der Nachtrag in
    // ensureGlobalMandat läuft nur einmal je Prozess), und Chefbüro und Abgleiche sahen keine Person.
    if (person?.person_id) await sqlPool`UPDATE fiaon_global_auftraege SET person_id = ${Number(person.person_id)}, updated_at = NOW() WHERE ref = ${ref1} AND person_id IS NULL`;
    await sqlPool`UPDATE fiaon_global_angebote SET nacharbeit_fehler = NULL, updated_at = NOW() WHERE id = ${id} AND nacharbeit_fehler IS NOT NULL`;
    return { ok: true };
  } catch (e) {
    const grund = e instanceof Error ? e.message : String(e);
    console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Fertigstellen:`, e);
    await sqlPool`UPDATE fiaon_global_angebote SET nacharbeit_fehler = ${grund.slice(0, 500)}, updated_at = NOW() WHERE id = ${id}`.catch(() => {});
    return { ok: false, grund };
  }
}

/** Nach der Annahme: Aufgabe an Justin (wiederholbar über den Schlüssel) und genau einmal eine Mail an js@. */
export async function kapitalCNacharbeit(id: number): Promise<void> {
  await kapitalCNacharbeitLauf(id);
}
/**
 * E-540: derselbe Weg mit Ergebnis — die Annahme im Chefbüro (kapitalCAuftragAnnehmen) wartet darauf und meldet ehrlich, ob die
 * Auftragsbestätigung raus ist (Kritik: nur EIN Versuch, keine zweite Fehlerzeile). `ausgeloestVon` steht im Mailprotokoll.
 */
async function kapitalCNacharbeitLauf(id: number, opt: { ausgeloestVon?: string; einladungImAufrufer?: boolean } = {}): Promise<{ bestaetigung: { ok: boolean; grund: string | null; schon?: true } } | null> {
  const z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen") return null;
  if (!z.auftrag_ref || z.nacharbeit_fehler) await kapitalCFertigstellen(id).catch(() => null);
  // Die Vertragsbestätigung an den Kunden (§ 312f BGB) — vor allem anderen; höchstens einmal, nachholbar.
  // E-540 (Gegenlese M3): einladungImAufrufer — die Annahme im Chefbüro plant die Zugangs-Einladung selbst (nie doppelt).
  const best = await kapitalCVertragsbestaetigung(id, opt.ausgeloestVon, { einladungImAufrufer: opt.einladungImAufrufer === true }).catch((e) => ({ ok: false, grund: e instanceof Error ? e.message : String(e) } as { ok: boolean; grund: string | null }));
  const z2 = (await angebotLesen({ id }))!;
  const d = kapitalCDatenAus(z2); const w = kapitalCWahlAus(z2); const par = d.parameter;
  // E-540: mit Prüfvorbehalt angenommen (Annahme im Chefbüro) — eigene Sätze in Aufgabe und Mail; ohne Vermerk wortgleich wie bisher.
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z2.schalter, {}));
  const PI = KAPITAL_C_PRUEFUNG.intern;
  const name = kapitalCName(d.kunde);
  const ft = kapitalCMitFastTrack(par, w);
  const b = z2.auftrag_ref ? await globalBestellungLesen(String(z2.auftrag_ref)).catch(() => null) : null;
  const namen = w ? [w.llc.wunsch, w.llc.alternative1, w.llc.alternative2].filter(Boolean) : [];
  const zeilen = [
    `GESELLSCHAFT: ${namen[0] ?? "—"}${namen.length > 1 ? ` · Ausweichnamen: ${namen.slice(1).join(" · ")}` : ""} — vor der Anmeldung ${staatRegisterIntern(par.bundesstaat)} prüfen.`,
    `LAUFZEIT: ${w && kapitalCLaufzeitGueltig(w.laufzeitJahre, par) ? kapitalCLaufzeitSatz(par, w.laufzeitJahre) : "—"}.`,
    `RECHNUNG: ${kapitalEur(kapitalCHeuteCents(par, ft))} Endpreis (${ft ? `Gründung ${kapitalEur(par.gruendungCents)} + Fast-Track ${kapitalEur(par.fastTrackCents)}` : `Gründung ${kapitalEur(par.gruendungCents)}, OHNE Fast-Track — Sofortbeginn verlangt, ${kapitalCItinEigen(par) && !par.bestand ? "Gesellschaft und EIN" : "Gesellschaft, EIN und ITIN"} in drei bis fünf Wochen`})${b?.payment_reference ? ` · Zweck ${b.payment_reference} · Zahlungsseite ${absoluteUrl(`/zahlung/${b.payment_reference}?bereich=business`)}` : " — Bestellung hängt, Stundenlauf holt nach"}.`,
    best.ok
      ? `VERTRAGSBESTÄTIGUNG (§ 312f BGB): an ${d.kunde.email} abgeschickt (welcome@, Vertrag mit Annahmevermerk, Widerrufsbelehrung und Formular plus Rechnung als PDF) — Zustellung noch offen: Das System prüft stündlich bei Brevo und meldet sich, wenn sie nicht ankommt.${pr ? ` ${PI.nacharbeitBestaetigung(kapitalTag(pr.bindungBis))}` : ""}`
      : `VERTRAGSBESTÄTIGUNG (§ 312f BGB) ging NICHT raus (${best.grund ?? "unbekannt"}): Bitte Adresse prüfen und im Office „Auftragsmail nachholen“ drücken — das schickt Vertrag und Rechnung genau einmal. Nicht zusätzlich von Hand schicken (beim Zahlungseingang versucht das System es sonst noch einmal, und der Kunde bekäme sie doppelt). Erst wenn auch das Nachholen scheitert, von Hand — vor Beginn der Ausführung (Sofortbeginn ist verlangt).${pr ? ` ${PI.nacharbeitBestaetigung(kapitalTag(pr.bindungBis))}` : ""}`,
    `BÜRGSCHAFT: Bedingungen Ziffer 5 — u. a. Bürgin im Register AKTIV${par.buerginAktiv ? "" : " (im Angebot als inaktiv offengelegt — erst nach dem Reinstatement)"}. ERFOLGSHONORAR ${kapitalEur(par.erfolgCents)} per Knopf ${kapitalCHonorarBeiAuszahlung(par) ? `„${kapitalCTeil2Fuer(par).knopf}“ erst, wenn die Finanzierung auf dem Geschäftskonto eingegangen ist (für diesen Kunden so vereinbart) — NICHT schon mit der Eintragung.` : kapitalCHonorarBeiBuergschaft(par) ? `„${kapitalCTeil2Fuer(par).knopf}“ erst, wenn die Bürgschaft ausgestellt ist (Ziffer 6 Absatz 2) — NICHT schon mit der Eintragung.` : `„${KAPITAL_C_TEIL2.knopf}“, sobald die LLC eingetragen ist.`}`,
    // E-432 (28.10.2026): Vor dem Zahlungseingang nimmt nur der Tresor im Chefbüro Dokumente an (das Office antwortet 409) —
    // oder in einem Zug mit Metadaten-Bereinigung: scripts/global-auftrag-pflegen.ts --tresor <ordner>.
    ...(par.datenVomKunden ? ["REISEPASS: lädt der Kunde nach der Annahme hoch (Angebotsseite oder „Mein Auftrag“) — vorher nicht anmelden (Ziffer 7). Geburtsdatum und Anschrift hat er selbst eingetragen: bitte mit dem Pass abgleichen."] : []),
    `UNTERLAGEN: ${par.unterlagen.map((u) => u.titel).join(", ") || "—"} — liegen vor; bitte in den Tresor legen: Chefbüro › Global-Mandat › Tresor${z2.auftrag_ref ? ` (${absoluteUrl(globalChefMandatPfad(String(z2.auftrag_ref)))})` : ""}, falls noch nicht geschehen.`,
    `JAHRESBETREUUNG: ${kapitalEur(par.jahresCents)} je Jahr ab dem zweiten Jahr (verlängert sich nicht von selbst).`,
    pr ? PI.nacharbeitVertrag(CHEF_LINK) : `Vertrag (PDF mit Annahmevermerk) im Chefbüro: ${CHEF_LINK}.`,
  ];
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: z2.person_id != null ? Number(z2.person_id) : null, ref: null,
    titel: pr ? PI.nacharbeitTitel({ name, llc: namen[0] ?? "?" }) : `Kapital-Angebot angenommen: ${name} (privat) — LLC „${namen[0] ?? "?"}“`,
    text: [pr ? PI.nacharbeitErste({ name, am: kapitalCBerlinZeit(new Date(z2.angenommen_am)), von: pr.von || "FIAON", eingang: kapitalCBerlinZeit(pr.eingereichtAm) })
      : `${name} hat das Kapital-Angebot ${d.ref} angenommen (${new Date(z2.angenommen_am).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}).`, ...zeilen].join("\n"),
    anBetreiber: true, dringend: true, schluessel: `global:${d.ref}:kapital-justin`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
    anlageText: `Kapital-Angebot ${d.ref} angenommen.`,
  }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe an Justin:`, e));
  const [marke] = (await sqlPool`
    UPDATE fiaon_global_angebote SET bestaetigung_mail_am = NOW(), updated_at = NOW()
     WHERE id = ${id} AND bestaetigung_mail_am IS NULL RETURNING id`) as any[];
  if (!marke) return { bestaetigung: best };
  if (pr) {
    // E-540: Justin hat selbst angenommen — die Mail sagt „angenommen durch …“ (nicht „soeben angenommen“ durch den Kunden).
    const wer = pr.von || "FIAON";
    // Wie annahmeMelden: am Ende „SO HAT ER GELESEN“ (Plan 4.7, Stufe „angenommen“).
    const v = await kapitalCJustinMail(PI.mailAngenommenBetreff({ wer, name, ref: d.ref }), [PI.mailAngenommenSatz({ wer, name, ref: d.ref, betrag: kapitalCErwartet(par, ft) }), ...zeilen, ...(await kapitalCLeseweg(d.ref))], d.ref);
    console.log(`[FIAON-KAPITAL-C] ${d.ref}: Annahme durch FIAON — Mail an js@ ${v.ok ? "gesendet" : `nicht gesendet (${v.grund})`}`);
    return { bestaetigung: best };
  }
  await import("./fiaon-global-angebot-aufrufe")
    .then((A) => A.annahmeMelden({ ref: d.ref, name: `${name} (privat)`, art: "Kapital-Angebot", betrag: `${kapitalEur(kapitalCHeuteCents(par, ft))} Endpreis${par.fastTrackWahl ? (ft ? " mit Fast-Track" : " ohne Fast-Track") : ""} (Rechnung mit der Annahme, zahlbar ${kapitalCZahlbar(par.zahlungszielTage)}${par.zahlungszielTage > 0 && b?.payment_due_date ? ` bis ${kapitalTag(berlinToday(new Date(b.payment_due_date)))}` : ""}), ${kapitalEur(par.erfolgCents)} ${kapitalCHonorarBeiAuszahlung(par) ? "nach Auszahlung" : kapitalCHonorarBeiBuergschaft(par) ? "mit der Bürgschaft" : "bei Eintragung"}, ab Jahr 2 ${kapitalEur(par.jahresCents)} je Jahr`, zeilen }))
    .then((s) => console.log(`[FIAON-KAPITAL-C] ${d.ref}: Annahme — ${s}`))
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Annahme-Mail an Justin:`, e));
  return { bestaetigung: best };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE VERTRAGSBESTÄTIGUNG (§ 312f Abs. 2, § 312i Abs. 1 Nr. 3 BGB) — automatisch nach der Annahme, höchstens einmal, nachholbar
// Vertrag (angenommenes PDF aus der Akte) + Rechnung als Anhang, Texte aus KAPITAL_C_BESTAETIGUNG, Absender welcome@.
// Marke: fiaon_global_auftraege.auftrag_mail_am (wie die Auftragsmail von /business/start) — bei einem Fehler wieder leer, der Grund
// steht in auftrag_mail_fehler und in der Aufgabe an Justin. Ohne BREVO_API_KEY (Prüfstand) geht nichts raus.
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCVertragsbestaetigung(id: number, ausgeloestVon = "System (FIAON Global, Fassung C)", opt: { einladungImAufrufer?: boolean } = {}): Promise<{ ok: boolean; grund: string | null; schon?: true }> {
  const z = await angebotLesen({ id });
  if (!z || String(z.status) !== "angenommen") return { ok: false, grund: "Das Angebot ist nicht angenommen." };
  const ref1 = z.auftrag_ref ? String(z.auftrag_ref) : null;
  if (!ref1) return { ok: false, grund: "Bestellung und Akte fehlen noch (Nachholen)." };
  // E-540: mit Prüfvorbehalt IST diese Mail unsere Annahme. Nach dem Ende der Bindung geht sie nie mehr automatisch raus — sie wäre
  // nur ein neues Angebot (§ 150 Abs. 1 BGB); stattdessen eine dringende Aufgabe (Kritik).
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (pr && berlinToday() > pr.bindungBis) {
    const [a0] = (await sqlPool`SELECT auftrag_mail_am FROM fiaon_global_auftraege WHERE ref = ${ref1} LIMIT 1`) as any[];
    if (a0?.auftrag_mail_am) return { ok: true, grund: null, schon: true };
    const grund = KAPITAL_C_PRUEFUNG.intern.zuSpaetGrund(kapitalTag(pr.bindungBis));
    await kapitalCZuSpaetMelden(z, pr, ref1, grund).catch((e) => console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Aufgabe „Annahme zu spät“:`, e));
    return { ok: false, grund };
  }
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_auftraege SET auftrag_mail_am = NOW(), auftrag_mail_fehler = NULL, updated_at = NOW()
     WHERE ref = ${ref1} AND auftrag_mail_am IS NULL RETURNING ref`) as any[];
  if (!frei) {
    const [a] = (await sqlPool`SELECT auftrag_mail_am FROM fiaon_global_auftraege WHERE ref = ${ref1} LIMIT 1`) as any[];
    return a?.auftrag_mail_am ? { ok: true, grund: null, schon: true } : { ok: false, grund: "Die Akte fehlt noch (Nachholen)." };
  }
  const d = kapitalCDatenAus(z); const w = kapitalCWahlAus(z); const k = d.kunde; const par = d.parameter;
  const T = KAPITAL_C_BESTAETIGUNG;
  const b = await globalBestellungLesen(ref1).catch(() => null);
  let erg: { ok: boolean; grund: string | null; messageId: string | null };
  try {
    const vertrag = await globalVertragPdfLesen(ref1);
    if (!vertrag) throw new Error("der angenommene Vertrag liegt nicht als PDF in der Akte");
    const rechnung = await globalRechnungPdf(ref1);
    if (!rechnung) throw new Error("die Rechnung ließ sich nicht erzeugen");
    const am = new Date(z.angenommen_am);
    const angenommen = `${am.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Europe/Berlin" })} um ${am.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" })} Uhr`;
    const llc = w?.llc.wunsch || "Ihre Gesellschaft";
    const plan = w && kapitalCLaufzeitGueltig(w.laufzeitJahre, par) ? kapitalCPlan(par, w.laufzeitJahre) : null;
    const laufzeit = plan ? `${zahlwort(plan.jahre)} Jahre · Monatsrate ${kapitalCEurCent(plan.monatsrateCents)} (Rechenbeispiel)` : "wie gewählt";
    const zweck = b?.payment_reference ? String(b.payment_reference) : null;
    const zahlungsseite = zweck ? absoluteUrl(`/zahlung/${encodeURIComponent(zweck)}?bereich=business`) : null;
    const meinAuftrag = globalMeinAuftragUrl(ref1);
    const ft = kapitalCMitFastTrack(par, w);
    // E-487: tempoFassung des angenommenen Vertrags — leer (vor E-487 angenommen) → die Bestätigung bleibt wortgleich wie damals.
    // Nachbesserung (Gutachten): EINE reine Funktion baut die Absätze (Prüfstand 12d mit einer nach E-487 angenommenen Zeile).
    // E-540: mit Prüfvorbehalt Absatz 1 = unsere Annahme des Auftrags vom … (Rückfall: der Anhang ist der unterschriebene Auftrag).
    const passFehlt = par.datenVomKunden ? !(await kapitalCReisepassDa(ref1)) : false;
    const absaetze = kapitalCBestaetigungAbsaetze(d, { wahl: w, angenommen, llc, reisepassFehlt: passFehlt, ...(pr ? { pruefEingegangen: kapitalCBerlinDatum(pr.eingereichtAm), ...(pr.rueckfall ? { pruefRueckfall: true } : {}) } : {}) });
    // E-432 (28.10.2026): Zahlungsziel null Tage → „Zahlbar: sofort“; sonst der Tag aus der Bestellung (bei sieben Tagen wie bisher).
    const datenRoh = T.daten({ ref: d.ref, llc, laufzeit, heute: kapitalCEur(kapitalCHeuteCents(par, ft)), zweck, sofort: par.zahlungszielTage <= 0, faellig: b?.payment_due_date ? kapitalTag(berlinToday(new Date(b.payment_due_date))) : null });
    const PB = KAPITAL_C_PRUEFUNG.bestaetigung;
    const daten = pr ? datenRoh.map((x) => (x.label === PB.faelligLabelAlt ? { ...x, label: PB.faelligLabel } : x)) : datenRoh;
    // E-677 (Justin 31.12.2026): mit Prüfvorbehalt kommt die Annahme als Glückwunsch — Finanzierungsanfrage angenommen, Rechnung als erster Schritt,
    // fünf kurze Schritte (E-680: Bild, Karte und wer anruft); ein vereinbartes Widerrufsrecht steht wortgleich unter der Mail. Ohne Prüfvorbehalt bleibt jede Zeile wie bisher.
    const anrufer = pr ? await import("./fiaon-annahme-anruf").then((m) => m.annahmeAnrufer()).catch(() => null) : null;
    const G = pr ? kapitalAnnahmeMail(d, { absaetze, llc, fastTrack: ft, reisepassFehlt: passFehlt, eingegangen: kapitalCBerlinDatum(pr.eingereichtAm), zweck, anrufer }) : null;
    const betreff = G ? G.betreff : T.betreff(d.ref);
    // Runde 2: Brevo verwirft Mails an gesperrte Adressen still (auch Abmelder, auch Service-Mails). Die Vertragsbestätigung ist
    // Pflicht (§ 312f BGB) und vom Kunden eben ausgelöst — die Sperre wird vorher aufgehoben (204 = war gesperrt, 404 = war frei).
    if (process.env.BREVO_API_KEY) {
      const { brevoSperreAufhebenBefund } = await import("./fiaon-brevo");
      const sperre = await brevoSperreAufhebenBefund(k.email).catch(() => null);
      if (sperre?.ergebnis === "aufgehoben" && sperre.status !== 404) {
        await verlaufAngebot(id, ausgeloestVon, "Brevo-Sperre der Kundenadresse vor der Vertragsbestätigung aufgehoben (§ 312f BGB).").catch(() => {});
      }
    }
    // Ohne Signaturkarte: Das Gerüst setzt sie direkt hinter die Absätze — mitten in eine Bestätigung gehört sie nicht.
    const { freitextSenden } = await import("../mail/motor");
    const r = await freitextSenden({
      an: k.email, betreff, absender: "welcome",
      text: [...absaetze, daten.map((x) => `${x.label}: ${x.wert}`).join("\n"), T.fussnote].join("\n\n"),
      anhaenge: [{ name: `FIAON_Global_Vertrag_${d.ref}.pdf`, inhalt: vertrag }, { name: rechnung.dateiname, inhalt: rechnung.pdf }],
      baustein: {
        betreff, preheader: G ? G.preheader : T.preheader, titel: G ? G.titel : T.titel, persoenlich: true,
        bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: G ? G.absaetze : absaetze.map(escape), daten: daten.map((x) => ({ label: escape(x.label), wert: escape(x.wert) })), ...(G ? { feier: G.feier } : {}),
        ...(zahlungsseite ? { knopf: { text: G ? G.knopf : T.knopf, url: zahlungsseite } } : {}),
        // Ohne Zahlungsseite (kein Verwendungszweck) keine hohe Schrittliste — das Gerüst setzt sie nur zusammen mit dem Knopf.
        ...(G && zahlungsseite ? { knopfNach: G.knopfNach, knopfZeile: G.knopfZeile, punkte: G.punkte } : {}),
        ...(G?.anhang ? { anhang: G.anhang } : {}),
        knopf2: { text: T.knopf2, url: meinAuftrag },
        fussnote: escape(T.fussnote),
      },
    });
    erg = { ok: r.ok, grund: r.ok ? null : (r.grund ?? "unbekannt"), messageId: r.messageId ?? null };
  } catch (e) { erg = { ok: false, grund: e instanceof Error ? e.message : String(e), messageId: null }; }
  if (erg.ok) {
    await sqlPool`UPDATE fiaon_applications SET welcome_sent_at = COALESCE(welcome_sent_at, NOW()) WHERE ref = ${ref1}`.catch(() => {});
    await globalVerlauf(ref1, `FIAON Global: Vertragsbestätigung (§ 312f BGB) an ${k.email} — Vertrag mit Annahmevermerk${ohneWiderruf(par) ? "" : " und Widerrufsbelehrung"} plus Rechnung als PDF.`).catch(() => {});
    await verlaufAngebot(id, ausgeloestVon, `Vertragsbestätigung an ${k.email} (Vertrag + Rechnung als PDF)`).catch(() => {});
    // E-540 (Gegenlese M3): mit Prüfvorbehalt ist diese Mail unsere Annahme — erst jetzt Vertragsschluss (Widerruf ab Zugang) und Zugang.
    if (pr) await kapitalCNachAuftragsbestaetigung(id, ref1, { einladung: !opt.einladungImAufrufer });
  } else {
    await sqlPool`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NULL, auftrag_mail_fehler = ${String(erg.grund).slice(0, 500)}, updated_at = NOW() WHERE ref = ${ref1}`.catch(() => {});
    await globalVerlauf(ref1, `FIAON Global: Die Vertragsbestätigung ging NICHT raus (${erg.grund}). Bitte Vertrag und Rechnung von Hand schicken, bevor wir beginnen.`).catch(() => {});
  }
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_kapital_c_vertrag", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: k.email || null,
      status: erg.ok ? "versandt" : "fehlgeschlagen", grund: erg.grund, payload: { angebot: d.ref, auftrag: ref1, anhaenge: ["Vertrag (PDF)", "Rechnung (PDF)"] },
      ausgeloestVon, brevoMessageId: erg.messageId,
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Mailprotokoll Vertragsbestätigung:`, e); }
  return { ok: erg.ok, grund: erg.grund };
}
/**
 * E-540 (Gegenlese M3): nach einer ERFOLGREICHEN Auftragsbestätigung eines Prüf-Auftrags — auch beim späteren Nachholen (Office
 * „Auftragsmail nachholen“, „Nachholen“ im Chefbüro, Stundenlauf, Zahlungseingang). Erst mit ihrem Zugang ist der Vertrag geschlossen
 * (Ziffer 9 Absatz 1): unterschrieben_am der Akte = jetzt — daraus rechnet „Mein Auftrag“ die Widerrufsfrist (ab Zugang, nicht ab dem
 * Klick im Chefbüro). Danach die Einladung zum persönlichen Zugang, außer die Annahme im Chefbüro plant sie selbst (eine Minute
 * später) — so nie doppelt; globalKontoNachAnnahme lädt zudem höchstens einmal je 24 Stunden ein. Wirft nie.
 */
export async function kapitalCNachAuftragsbestaetigung(id: number, ref1: string, opt: { einladung: boolean }): Promise<{ unterschrieben: boolean; einladung: "eingeladen" | "verknuepft" | "keine_adresse" | "fehler" | "aufrufer" }> {
  const [u] = (await sqlPool`UPDATE fiaon_global_auftraege SET unterschrieben_am = NOW(), updated_at = NOW() WHERE ref = ${ref1} RETURNING ref`
    .catch((e) => { console.error(`[FIAON-KAPITAL-C] ${ref1}: Vertragsschluss (unterschrieben_am) nicht gesetzt:`, e); return []; })) as any[];
  // E-680: Die Annahme ist beim Kunden — jetzt läuft die Zwei-Stunden-Frist für den Glückwunsch-Anruf (der Wächter holt nach, was hier scheitert).
  await import("./fiaon-annahme-anruf").then((m) => m.annahmeAnrufAnlegen(ref1)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${ref1}: Auftrag Glückwunsch-Anruf:`, e));
  if (!opt.einladung) return { unterschrieben: !!u, einladung: "aufrufer" };
  const [a] = (await sqlPool`SELECT angebot_ref FROM fiaon_global_angebote WHERE id = ${id} LIMIT 1`.catch(() => [])) as any[];
  if (!a?.angebot_ref) return { unterschrieben: !!u, einladung: "keine_adresse" };
  const x = await import("./fiaon-global-konto").then((K) => K.globalKontoNachAnnahme({ angebotRef: String(a.angebot_ref) }))
    .catch((e) => ({ ergebnis: "fehler" as const, grund: e instanceof Error ? e.message : String(e) }));
  if (x.ergebnis === "fehler") console.error(`[FIAON-KAPITAL-C] ${String(a.angebot_ref)}: Einladung zum persönlichen Zugang nach der Auftragsbestätigung nicht versandt: ${x.grund ?? "unbekannt"}`);
  return { unterschrieben: !!u, einladung: x.ergebnis };
}

// ═══════════════════════════════════════════════════════════════════════════
// ZUSTELLUNG DER VERTRAGSBESTÄTIGUNG (Runde 2, § 312f BGB) — „raus“ heißt nur „Brevo hat angenommen“ (HTTP 201)
// ═══════════════════════════════════════════════════════════════════════════
/** Präfix in fiaon_global_auftraege.auftrag_mail_fehler: Die Bestätigung kam nachweislich NICHT an — kein automatischer neuer Versuch. */
const NICHT_ZUGESTELLT = "nicht zugestellt:";
const ANGEKOMMEN = ["zugestellt", "geoeffnet", "geklickt"];
const GESCHEITERT = ["gebounct", "blockiert", "spam", "fehler"];
/**
 * Der Zustellstand der Vertragsbestätigung eines Angebots seit `seit`. Mit Brevo-Schlüssel fragt er Brevo direkt und zählt NUR die
 * Ereignisse DIESER Mail (gleiche messageId oder Betreff mit der Angebotsnummer — die Zugangs-Einladung geht zur selben Zeit an
 * dieselbe Adresse und darf nicht als Zustellung zählen); das Ergebnis trägt er ins Mailprotokoll ein. Ohne Schlüssel oder wenn
 * Brevo nicht antwortet: der Stand im Mailprotokoll. Angekommen schlägt Fehler (ein „soft bounce“ mit späterer Zustellung ist da).
 * Schickt NIE eine Mail.
 */
export async function kapitalCZustellStand(angebotRef: string, seit: Date): Promise<{ stand: "zugestellt" | "gescheitert" | "offen"; satz: string; zustellung: string | null; grund: string | null }> {
  return zustellStandFuer("global_kapital_c_vertrag", /Vertrag/, angebotRef, seit);
}
/**
 * E-540 (Kritik): derselbe Weg für die Eingangsbestätigung (Event global_kapital_c_eingang, Betreff „… eingegangen …“) — mit
 * Prüfvorbehalt muss auch die Annahme an diese Adresse, ein Bounce dort ist ein Alarm. Schickt NIE eine Mail.
 */
export async function kapitalCEingangZustellStand(angebotRef: string, seit: Date): Promise<{ stand: "zugestellt" | "gescheitert" | "offen"; satz: string; zustellung: string | null; grund: string | null }> {
  return zustellStandFuer("global_kapital_c_eingang", /eingegangen/, angebotRef, seit);
}
async function zustellStandFuer(event: string, betreffMuster: RegExp, angebotRef: string, seit: Date): Promise<{ stand: "zugestellt" | "gescheitert" | "offen"; satz: string; zustellung: string | null; grund: string | null }> {
  const [m] = (await sqlPool`
    SELECT id, created_at, empfaenger, brevo_message_id, zustellung, zustellung_grund FROM fiaon_mail_log
     -- E-460 (29.10.2026): Das Protokoll speichert payload als JSON-TEXT in der jsonb-Spalte (doppelt verpackt) — payload->>'angebot'
     -- war immer NULL, jede Vertragsbestätigung galt als „nicht im Mailprotokoll“ (Aufgaben „Zustellung nicht bestätigt“ und
     -- „ERST Vertragsbestätigung senden“, obwohl sie zugestellt war). Die Suche im Text trifft beide Formen.
     WHERE event = ${event} AND status = 'versandt' AND strpos(payload::text, ${angebotRef}) > 0
       AND created_at >= ${new Date(seit.getTime() - 10 * 60_000)}
     ORDER BY created_at DESC LIMIT 1`) as any[];
  if (!m) return { stand: "offen", satz: "kein Versand im Mailprotokoll — Zustellung nicht bestätigt", zustellung: null, grund: null };
  let namen: string[] = m.zustellung ? [String(m.zustellung)] : [];
  let grund: string | null = m.zustellung_grund ? String(m.zustellung_grund) : null;
  if (process.env.BREVO_API_KEY && m.empfaenger) {
    const { ereignisseFuer } = await import("./fiaon-brevo");
    const gesendet = new Date(m.created_at).getTime();
    const r = await ereignisseFuer(String(m.empfaenger), new Date(gesendet - 3600_000)).catch(() => null);
    if (r?.ok) {
      const id = m.brevo_message_id ? String(m.brevo_message_id) : "";
      const passend = r.ereignisse.filter((e) => (id && e.messageId === id) || (!!e.betreff && e.betreff.includes(angebotRef) && betreffMuster.test(e.betreff)));
      namen = passend.map((e) => e.ereignis);
      grund = passend.find((e) => GESCHEITERT.includes(e.ereignis))?.grund ?? null;
      const zustand = namen.find((n) => ANGEKOMMEN.includes(n)) ?? namen.find((n) => GESCHEITERT.includes(n)) ?? null;
      const am = passend.find((e) => e.ereignis === zustand)?.am ?? null;
      if (zustand) await sqlPool`UPDATE fiaon_mail_log SET zustellung = ${zustand}, zustellung_am = ${am ? new Date(am) : null}, zustellung_grund = ${grund}, abgeglichen_am = NOW() WHERE id = ${m.id}`.catch(() => {});
    }
  }
  const angekommen = namen.find((n) => ANGEKOMMEN.includes(n));
  if (angekommen) return { stand: "zugestellt", satz: `zugestellt (${angekommen})`, zustellung: angekommen, grund: null };
  const fehler = namen.find((n) => GESCHEITERT.includes(n));
  if (fehler) return { stand: "gescheitert", satz: `${NICHT_ZUGESTELLT} ${fehler}${grund ? ` — ${grund}` : ""}`, zustellung: fehler, grund };
  return { stand: "offen", satz: "Zustellung bei Brevo nicht bestätigt", zustellung: namen[0] ?? null, grund: null };
}
/**
 * Stündlich (aus kapitalFristLauf): Kam die Vertragsbestätigung an? Nur Fassung C, zwei Stunden bis sieben Tage nach dem Versand,
 * nur mit Brevo-Schlüssel. Nachweislich NICHT angekommen → Marke zurück (auftrag_mail_am NULL, Fehler „nicht zugestellt: …“, damit
 * „Auftragsmail nachholen“ neu schickt und der Start wartet) und EINE dringende Aufgabe. Ohne jede Zustellung → EINE Aufgabe „bitte
 * prüfen“; die Marke bleibt (kein doppelter Versand, falls Brevo nur spät meldet). Je Versand genau eine Aufgabe (Schlüssel mit Zeit).
 * Schickt NIE selbst eine Mail.
 */
export async function kapitalCZustellungLauf(jetzt: Date = new Date()): Promise<{ geprueft: number; gescheitert: number; offen: number }> {
  if (!process.env.BREVO_API_KEY) return { geprueft: 0, gescheitert: 0, offen: 0 };
  const zeilen = (await sqlPool`
    SELECT a.id, a.angebot_ref, a.fassung, a.person_id, a.kunde, a.schalter, g.ref AS akte_ref, g.auftrag_mail_am
      FROM fiaon_global_angebote a JOIN fiaon_global_auftraege g ON g.ref = a.auftrag_ref
     WHERE a.status = 'angenommen' AND a.fassung LIKE 'IA-KAPITAL-%-C' AND g.auftrag_mail_am IS NOT NULL
       AND g.auftrag_mail_am < ${new Date(jetzt.getTime() - 2 * 3600_000)} AND g.auftrag_mail_am > ${new Date(jetzt.getTime() - 7 * 864e5)}
       AND COALESCE(g.status, '') <> 'storniert'
     LIMIT 50`) as any[];
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  let geprueft = 0; let gescheitert = 0; let offen = 0;
  for (const z of zeilen) {
    if (!istKapitalCFassung(z.fassung)) continue;
    const st = await kapitalCZustellStand(String(z.angebot_ref), new Date(z.auftrag_mail_am)).catch((e) => { console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Zustellstand:`, e); return null; });
    geprueft++;
    if (!st || st.stand === "zugestellt") continue;
    const kunde = json<any>(z.kunde, {}); const name = kapitalCName(kunde) || String(z.angebot_ref); const email = String(kunde.email ?? "");
    const ref1 = String(z.akte_ref); const mal = new Date(z.auftrag_mail_am).getTime();
    // E-540: mit Prüfvorbehalt ist diese Mail die Annahme — der Satz dazu steht in beiden Aufgaben (ohne Vermerk: kein Satz).
    const prZ = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
    const pruefSatz = prZ ? [KAPITAL_C_PRUEFUNG.intern.zustellungSatz(kapitalTag(prZ.bindungBis))] : [];
    if (st.stand === "gescheitert") {
      const [zurueck] = (await sqlPool`UPDATE fiaon_global_auftraege SET auftrag_mail_am = NULL, auftrag_mail_fehler = ${st.satz.slice(0, 500)}, updated_at = NOW()
                                       WHERE ref = ${ref1} AND auftrag_mail_am = ${z.auftrag_mail_am} RETURNING ref`) as any[];
      if (!zurueck) continue;
      gescheitert++;
      await verlaufAngebot(Number(z.id), "System", `Vertragsbestätigung NICHT zugestellt (${st.satz}) — Marke zurückgenommen, Aufgabe an Justin.`).catch(() => {});
      await globalVerlauf(ref1, `FIAON Global: Die Vertragsbestätigung kam laut Brevo nicht an (${st.satz}). Vor dem Beginn neu schicken („Auftragsmail nachholen“).`).catch(() => {});
      await auftragFuerKunden({
        personId: z.person_id != null ? Number(z.person_id) : null, ref: ref1,
        titel: `Vertragsbestätigung NICHT zugestellt — ${name} (Kapital-Angebot ${z.angebot_ref})`,
        text: [
          `Die Vertragsbestätigung (§ 312f BGB) an ${email} ist laut Brevo nicht angekommen: ${st.satz}.`,
          "Ohne Bestätigung auf einem dauerhaften Datenträger beginnen wir nicht (Sofortbeginn ist verlangt).",
          "1. Adresse mit dem Kunden klären (Tippfehler, volles Postfach?). 2. Im Office „Auftragsmail nachholen“ drücken — das schickt Vertrag und Rechnung genau einmal neu und hebt vorher eine Brevo-Sperre der Adresse auf.",
          ...pruefSatz,
          "Das System hat KEINE Mail neu geschickt.",
        ].join("\n"),
        dringend: true, anBetreiber: true, schluessel: `global:${ref1}:vertrag-zustellung:${mal}`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
      }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Aufgabe Zustellung:`, e));
    } else {
      offen++;
      await auftragFuerKunden({
        personId: z.person_id != null ? Number(z.person_id) : null, ref: ref1,
        titel: `Vertragsbestätigung: Zustellung nicht bestätigt — ${name} (Kapital-Angebot ${z.angebot_ref})`,
        text: [
          `Die Vertragsbestätigung (§ 312f BGB) an ${email} ging vor über zwei Stunden raus, Brevo meldet aber keine Zustellung (${st.satz}).`,
          "Bitte im Brevo-Protokoll oder beim Kunden nachsehen. Kam sie an, ist nichts zu tun.",
          "Kam sie nicht an: Adresse prüfen, dann Vertrag (PDF aus dem Chefbüro) und Rechnung von Hand schicken — vor dem Beginn (Sofortbeginn ist verlangt).",
          ...pruefSatz,
          "Das System hat KEINE Mail neu geschickt.",
        ].join("\n"),
        dringend: true, anBetreiber: true, schluessel: `global:${ref1}:vertrag-zustellung-offen:${mal}`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
      }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Aufgabe Zustellung offen:`, e));
    }
  }
  return { geprueft, gescheitert, offen };
}

// ═══════════════════════════════════════════════════════════════════════════
// TEIL 2 — ERFOLGSHONORAR (Knopf „Gesellschaft eingetragen“; die Route ist …/kapital/buergschaft wie Teil 2 der Fassung B)
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCGebuehrBerechnen(id: number, artRoh: unknown, ein: any, wer: string): Promise<Ergebnis<{ ref: string; rechnungsnummer: string | null; betragCents: number; zahlungsseite: string | null; meldung: string; schon?: true }>> {
  if (artRoh === "auszahlung") return kapitalCAuszahlungEintragen(id, ein, wer);
  if (artRoh !== "buergschaft" && artRoh !== "eintragung") return nein("Diese Rechnung gibt es nicht.", 404);
  const z = await angebotLesen({ id });
  if (!z) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  const d = kapitalCDatenAus(z);
  // E-506: bei einer bestehenden Gesellschaft hängt Teil 2 an „übernommen und bankfertig“ (Titel, Ereignis, Knopf).
  const g = kapitalCTeil2Fuer(d.parameter);
  const teile = ((z as any).teile as any[] | undefined) ?? [];
  const t1 = teile.find((x) => Number(x.nr) === 1);
  const vorher = teile.find((x) => Number(x.nr) === g.nr);
  const b1 = t1?.bestell_ref ? await globalBestellungLesen(String(t1.bestell_ref)) : null;
  const bVorher = vorher?.bestell_ref ? await globalBestellungLesen(String(vorher.bestell_ref)) : null;
  const p = kapitalCTeil2Pruefen({
    status: String(z.status), parameter: d.parameter, angenommenAm: isoTag(z.angenommen_am), heute: berlinToday(),
    teil1Bezahlt: String(b1?.payment_status) === "paid", vorhanden: vorher ? { rechnungSteht: !!bVorher && RECHNUNG_STEHT.includes(String(bVorher.payment_status)) } : null,
    ausgezahltAm: isoTag(z.garantie_erfuellt_am),
  }, ein);
  // E-651: Hängt das Honorar an der Auszahlung, ist der Tag kein Eintragungstag — eingetragen_am bleibt leer, die Art sagt „auszahlung“.
  const beiAuszahlung = kapitalCHonorarBeiAuszahlung(d.parameter);
  const beiBuergschaft = kapitalCHonorarBeiBuergschaft(d.parameter); // E-663: Anlass „buergschaft“, ebenfalls kein Eintragungstag
  if (!p.ok) {
    if (p.schon && vorher) {
      return { ok: true, schon: true, ref: String(vorher.bestell_ref), rechnungsnummer: bVorher?.invoice_number ?? null, betragCents: Number(vorher.betrag_cents),
        zahlungsseite: bVorher?.payment_reference ? absoluteUrl(`/zahlung/${bVorher.payment_reference}?bereich=business`) : null,
        meldung: `${g.titel} ist schon berechnet (${bVorher?.invoice_number ?? vorher.bestell_ref}) — nichts Neues angelegt.` };
    }
    return nein(p.error, 409);
  }
  const ref1 = z.auftrag_ref ? String(z.auftrag_ref) : null;
  if (!ref1 || !(await globalAkteLesen(ref1))) return nein("Bestellung und Akte von Teil 1 fehlen noch — bitte erst „Nachholen“.", 409);
  await sqlPool`
    INSERT INTO fiaon_global_angebot_teile (angebot_id, nr, titel, betrag_cents, faelligkeit, zahlungsziel_tage, meilenstein_am, meilenstein_art, meilenstein_beleg, meilenstein_von, eingetragen_am)
    VALUES (${id}, ${g.nr}, ${g.titel}, ${p.daten.betragCents}, 'meilenstein', ${kapitalCErfolgZielTage(d.parameter)}, ${p.daten.datum}::date, ${beiAuszahlung ? "auszahlung" : beiBuergschaft ? "buergschaft" : "eintragung"}, ${p.daten.beleg || null}, ${wer}, ${beiAuszahlung || beiBuergschaft ? null : p.daten.datum}::date)
    ON CONFLICT (angebot_id, nr) DO NOTHING`;
  await sqlPool`UPDATE fiaon_global_angebot_teile SET meilenstein_am = ${p.daten.datum}::date, eingetragen_am = ${beiAuszahlung || beiBuergschaft ? null : p.daten.datum}::date, meilenstein_beleg = ${p.daten.beleg || null}, meilenstein_von = ${wer}
                 WHERE angebot_id = ${id} AND nr = ${g.nr} AND bestell_ref IS NULL`;
  const [teil] = (await sqlPool`SELECT * FROM fiaon_global_angebot_teile WHERE angebot_id = ${id} AND nr = ${g.nr}`) as any[];
  if (!teil) return nein("Teil 2 ließ sich nicht anlegen — bitte noch einmal.", 502);
  if (teil.entfallen_am) return nein(`Teil 2 ist entfallen (${teil.entfallen_grund ?? "ohne Grund"}) — keine Rechnung.`, 409);
  let ref = teil.bestell_ref ? String(teil.bestell_ref) : null;
  if (!ref) {
    const neu = `FIAON-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString("hex").slice(0, 4).toUpperCase()}`;
    const ok = await bestellzeilePrivat(neu, d.kunde, `${KAPITAL_C_MARKE} — ${g.titel}`, { ip: String(z.ip || ""), userAgent: String(z.user_agent || "") });
    if (!ok) return nein(`Die Bestellzeile für das ${g.titel} ließ sich nicht anlegen — bitte noch einmal.`, 502);
    const [gebunden] = (await sqlPool`UPDATE fiaon_global_angebot_teile SET bestell_ref = ${neu} WHERE id = ${teil.id} AND bestell_ref IS NULL AND entfallen_am IS NULL RETURNING id`) as any[];
    if (!gebunden) {
      await sqlPool`UPDATE fiaon_applications SET payment_status = 'cancelled', cancelled_at = NOW(), updated_at = NOW() WHERE ref = ${neu} AND payment_status IN ('pending', 'pending_payment')`.catch(() => {});
      const [jetzt] = (await sqlPool`SELECT bestell_ref FROM fiaon_global_angebot_teile WHERE id = ${teil.id}`) as any[];
      if (!jetzt?.bestell_ref) return nein("Teil 2 ist inzwischen entfallen — keine Rechnung.", 409);
      ref = String(jetzt.bestell_ref);
    } else ref = neu;
  }
  const b0 = await globalBestellungLesen(ref);
  if (!b0?.payment_reference || !RECHNUNG_STEHT.includes(String(b0.payment_status))) {
    const { bestellungFuerAntrag } = await import("../routes/fiaon-antrag");
    const erg = await bestellungFuerAntrag(ref, { globalMailFolgt: true });
    if (erg.status !== 200) return nein(`Die Rechnung über das ${g.titel} ließ sich nicht anlegen: ${String((erg.body as any)?.error || erg.status)} — ein weiterer Klick macht hier weiter.`, 502);
  }
  await sqlPool`UPDATE fiaon_applications SET rechnung_ust_modus = 'none', tax_id = NULL WHERE ref = ${ref}`;
  const [person] = (await sqlPool`SELECT person_id FROM fiaon_applications WHERE ref = ${ref}`) as any[];
  if (!person?.person_id) {
    const { bindePersonAnAntrag } = await import("../fiaon-person-model");
    await bindePersonAnAntrag(ref).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Person an Teil 2:`, e));
  }
  const [erst] = (await sqlPool`UPDATE fiaon_global_angebot_teile SET rechnung_am = NOW() WHERE id = ${teil.id} AND rechnung_am IS NULL RETURNING id`) as any[];
  const b = await globalBestellungLesen(ref);
  const betrag = kapitalEur(Number(teil.betrag_cents));
  const tag = kapitalTag(isoTag(teil.meilenstein_am) ?? p.daten.datum);
  const zahlungsseite = b?.payment_reference ? absoluteUrl(`/zahlung/${b.payment_reference}?bereich=business`) : null;
  const satz = `${g.ereignis} am ${tag} — Rechnung ${g.titel} ${betrag} Endpreis (${b?.invoice_number ?? ref})`;
  const name = kapitalCName(d.kunde);
  if (erst) {
    await verlaufAngebot(id, wer, satz, { teil: g.nr, bestellRef: ref, ...(teil.meilenstein_beleg ? { beleg: String(teil.meilenstein_beleg) } : {}) });
    await globalVerlauf(ref1, `FIAON Global: ${satz}, ${g.ziffer} des Kapital-Angebots ${d.ref}, zahlbar ${kapitalCZahlbar(Number(teil.zahlungsziel_tage))} (eingetragen von ${wer}).`)
      .catch((e: unknown) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Verlauf der Akte:`, e));
  }
  const zeilen = [
    `${name} (privat) · ${satz}.`,
    `Zahlbar ${kapitalCZahlbar(Number(teil.zahlungsziel_tage))}${b?.payment_due_date ? ` (bis ${kapitalTag(berlinToday(new Date(b.payment_due_date)))})` : ""}${b?.payment_reference ? ` · Verwendungszweck ${b.payment_reference}` : ""}${zahlungsseite ? ` · Zahlungsseite ${zahlungsseite}` : ""}.`,
    `Keine automatische Kundenmail — Rechnung und Zahlungsseite bitte persönlich an ${d.kunde.email} schicken.`,
    ...(teil.meilenstein_beleg ? [`Beleg (intern): ${String(teil.meilenstein_beleg)}`] : []),
    `Chefbüro: ${absoluteUrl(CHEF_LINK)}`,
  ];
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: null,
    titel: `Kapital-Angebot ${d.ref}: ${g.titel} ${betrag} an ${name} schicken`,
    text: zeilen.join("\n"), anBetreiber: true, dringend: true, schluessel: `global:${d.ref}:kapital-teil2`, bereich: "konten", quelle: "global",
    autorName: "FIAON Global", link: CHEF_LINK, anlageText: `${g.knopf} im Chefbüro eingetragen (${wer}).`,
  }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe ${g.titel}:`, e));
  let mailSatz = "";
  if (erst) {
    try {
      const { eigeneMailSenden } = await import("./fiaon-brevo");
      const v = await eigeneMailSenden({
        an: "js@fiaon.com", name: "Justin", betreff: `${g.titel} berechnet: ${name} — ${betrag} (${d.ref})`, text: zeilen.join("\n\n"),
        knoepfe: [...(zahlungsseite ? [{ text: "Zahlungsseite öffnen", url: zahlungsseite }] : []), { text: "Im Chefbüro ansehen", url: absoluteUrl(CHEF_LINK), leise: true }],
      });
      mailSatz = v.ok ? " Mail an Justin ist raus." : ` Mail an Justin ging nicht raus (${String(v.grund || "unbekannt").slice(0, 120)}) — die Aufgabe steht.`;
    } catch (e) { mailSatz = ` Mail an Justin ging nicht raus (${e instanceof Error ? e.message : String(e)}) — die Aufgabe steht.`; }
  }
  return {
    ok: true, ref, rechnungsnummer: b?.invoice_number ?? null, betragCents: Number(teil.betrag_cents), zahlungsseite,
    meldung: `Rechnung ${b?.invoice_number ?? ref} über das ${g.titel} (${betrag} Endpreis) steht, zahlbar ${kapitalCZahlbar(Number(teil.zahlungsziel_tage))}. Keine Kundenmail — Aufgabe mit Zahlungslink liegt bei Justin.${mailSatz}`,
  };
}

/** Knopf „Finanzierung ausgezahlt“ (Fassung C): hält die Auszahlung fest — Garantie erfüllt, keine Rechnung, keine Kundenmail. */
async function kapitalCAuszahlungEintragen(id: number, ein: any, wer: string): Promise<Ergebnis<{ ref: string; rechnungsnummer: string | null; betragCents: number; zahlungsseite: string | null; meldung: string; schon?: true }>> {
  const z = await angebotLesen({ id });
  if (!z) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  const aufgehoben = garantieAufgehobenAus(z.schalter);
  if (aufgehoben) return nein(`${GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben)} — die Finanzierung läuft über die neue Gesellschaft.`, 409); // E-646
  const d = kapitalCDatenAus(z);
  const p = kapitalCAuszahlungPruefen({ status: String(z.status), angenommenAm: isoTag(z.angenommen_am), heute: berlinToday(), garantieErfuelltAm: isoTag(z.garantie_erfuellt_am), erstattungAusgeloest: !!z.erstattung_ausgeloest_am, fristBeginn: isoTag(z.frist_beginn) }, ein);
  const ref1 = String(z.auftrag_ref || d.ref);
  if (!p.ok) return p.schon ? { ok: true, schon: true, ref: ref1, rechnungsnummer: null, betragCents: 0, zahlungsseite: null, meldung: p.error } : nein(p.error, 409);
  const [frei] = (await sqlPool`UPDATE fiaon_global_angebote SET garantie_erfuellt_am = ${p.daten.datum}::date, updated_at = NOW() WHERE id = ${id} AND garantie_erfuellt_am IS NULL RETURNING id`) as any[];
  if (!frei) return { ok: true, schon: true, ref: ref1, rechnungsnummer: null, betragCents: 0, zahlungsseite: null, meldung: "Die Auszahlung ist schon eingetragen." };
  const satz = `Finanzierung über ${kapitalEur(d.parameter.betragCents)} ausgezahlt am ${kapitalTag(p.daten.datum)} — Garantie (Ziffer 4) erfüllt`;
  await verlaufAngebot(id, wer, satz, p.daten.beleg ? { beleg: p.daten.beleg } : {});
  if (z.auftrag_ref) await globalVerlauf(ref1, `FIAON Global: ${satz} (Kapital-Angebot ${d.ref}, eingetragen von ${wer}).`).catch((e: unknown) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Verlauf der Akte:`, e));
  return { ok: true, ref: ref1, rechnungsnummer: null, betragCents: 0, zahlungsseite: null, meldung: kapitalCHonorarBeiAuszahlung(d.parameter) && d.parameter.erfolgCents > 0
    ? `${satz}. Die Fristwarnungen enden. JETZT ist das Erfolgshonorar fällig (${kapitalEur(d.parameter.erfolgCents)}, Ziffer 6 Absatz 2): bitte den Knopf „${kapitalCTeil2Fuer(d.parameter).knopf}“ drücken — er stellt die Rechnung.`
    : `${satz}. Keine Rechnung, keine Kundenmail — die Fristwarnungen enden.` };
}

// ═══════════════════════════════════════════════════════════════════════════
// ZAHLUNG — aus kapitalNachZahlung (alle Buchungswege gehen durch onCustomerPaid)
// ═══════════════════════════════════════════════════════════════════════════
export async function kapitalCNachZahlung(ref: string, t: any, z: AngebotZeile): Promise<{ gestartet: boolean; grund?: string }> {
  const d = kapitalCDatenAus(z);
  const b = await globalBestellungLesen(ref);
  if (!b || String(b.payment_status) !== "paid") return { gestartet: false, grund: "nicht bezahlt" };
  const [erstmals] = (await sqlPool`UPDATE fiaon_global_angebot_teile SET bezahlt_am = ${b.completed_at ?? new Date()} WHERE id = ${t.id} AND bezahlt_am IS NULL RETURNING id`) as any[];
  const ref1 = String(z.auftrag_ref || ref);
  const nr = Number(t.nr);
  const name = kapitalCName(d.kunde);
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  if (nr !== 1) {
    if (!erstmals) return { gestartet: false, grund: `${String(t.titel)} schon als bezahlt vermerkt` };
    const nachGarantiefall = !!(z.erstattung_ausgeloest_am || t.entfallen_am);
    const satz = `${String(t.titel)} des Kapital-Angebots ${d.ref} bezahlt (${kapitalEur(Number(t.betrag_cents))}${b.payment_reference ? `, ${b.payment_reference}` : ""}).`
      + (nachGarantiefall ? " ACHTUNG: Der Garantiefall ist vorgemerkt — dieser Betrag ist zu erstatten." : isoTag(z.frist_ende) ? ` Die Garantiefrist (Ziffer 4) bleibt beim ${kapitalTag(isoTag(z.frist_ende))}.` : "");
    await verlaufAngebot(Number(z.id), "System", satz, { teil: nr, bestellRef: ref });
    await globalVerlauf(ref1, `FIAON Global: ${satz}`).catch((e: unknown) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Verlauf der Akte:`, e));
    if (nachGarantiefall) {
      await auftragFuerKunden({
        personId: b.person_id != null ? Number(b.person_id) : null, ref: ref1,
        titel: `Kapital-Angebot ${d.ref}: ${String(t.titel)} nach dem Garantiefall bezahlt — ${kapitalEur(Number(t.betrag_cents))} erstatten`,
        text: `${satz} Das System hat KEIN Geld bewegt.`, dringend: true, anBetreiber: true, schluessel: `global:${d.ref}:kapital-teil${nr}-nach-garantiefall`,
        bereich: "konten", quelle: "global", autorName: "FIAON Global", link: CHEF_LINK,
      }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe Teil ${nr} nach Garantiefall:`, e));
    }
    return { gestartet: false, grund: `${String(t.titel)} bezahlt — keine neue Frist` };
  }
  await sqlPool`UPDATE fiaon_global_auftraege SET status = 'bezahlt', bezahlt_am = COALESCE(bezahlt_am, ${b.completed_at ?? new Date()}), updated_at = NOW() WHERE ref = ${ref1} AND status = 'offen'`;
  const akte = await globalAkteLesen(ref1);
  if (!akte) return { gestartet: false, grund: "Akte fehlt" };
  const bezahltAm = berlinToday(new Date(b.completed_at ?? new Date()));
  const angenommen = isoTag(z.angenommen_am);
  const beginn = angenommen && angenommen > bezahltAm ? angenommen : bezahltAm;
  const ende = (() => { const x = new Date(`${beginn}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + d.parameter.garantieWochen * 7); return x.toISOString().slice(0, 10); })();
  await sqlPool`UPDATE fiaon_global_angebote SET frist_beginn = ${beginn}::date, frist_ende = ${ende}::date, updated_at = NOW() WHERE id = ${z.id} AND frist_beginn IS NULL`;
  if (String(akte.status) === "gestartet") return { gestartet: false, grund: "schon gestartet" };
  const z2 = (await angebotLesen({ id: Number(z.id) }))!;
  const frist = { beginn: isoTag(z2.frist_beginn) ?? beginn, ende: isoTag(z2.frist_ende) ?? ende };
  const w = kapitalCWahlAus(z2);
  // § 312f BGB: Ohne Vertragsbestätigung auf einem dauerhaften Datenträger beginnt FIAON nicht. Runde 2: „raus“ reicht nicht — die
  // Bestätigung muss ZUGESTELLT sein (Brevo). Ging sie nie raus, noch ein automatischer Versuch; kam sie nachweislich nicht an
  // (gebounct/blockiert), KEIN neuer Versuch an dieselbe Adresse — die Start-Aufgabe sagt dann zuerst „ERST Vertragsbestätigung …“.
  const best: { ok: boolean; grund: string | null } = akte.auftrag_mail_am
    ? await kapitalCZustellStand(d.ref, new Date(akte.auftrag_mail_am)).then((st) => (st.stand === "zugestellt" ? { ok: true, grund: null } : { ok: false, grund: st.satz }))
      .catch((e) => ({ ok: false, grund: `Zustellung nicht prüfbar (${e instanceof Error ? e.message : String(e)})` }))
    : String(akte.auftrag_mail_fehler ?? "").startsWith(NICHT_ZUGESTELLT)
      ? { ok: false, grund: String(akte.auftrag_mail_fehler) }
      : await kapitalCVertragsbestaetigung(Number(z.id)).catch((e) => ({ ok: false, grund: e instanceof Error ? e.message : String(e) }));
  // E-474/E-475: die Wahl zum Fast-Track (beide beginnen sofort, sie ändert das Tempo); mit datenVomKunden der Stand des Reisepasses.
  const ft = kapitalCMitFastTrack(d.parameter, w);
  const reisepassDa = d.parameter.datenVomKunden ? await kapitalCReisepassDa(ref1) : null;
  // E-487 (Gutachten): der Tag des Reisepasses — für die Frist zählt der spätere Eingang (Zahlung oder Pass, Ziffer 2 Absatz 3).
  const reisepassAm = reisepassDa ? await kapitalCReisepassAm(ref1) : null;
  const auf = kapitalCStartAufgabe({ angebotRef: d.ref, name, parameter: d.parameter, bezahltAm, zweck: b.payment_reference ?? null, frist, llc: w?.llc.wunsch ?? null, laufzeitJahre: w?.laufzeitJahre ?? null, bestaetigung: { da: best.ok, grund: best.grund ?? null },
    ...(d.parameter.fastTrackWahl ? { fastTrack: ft } : {}), ...(reisepassDa != null ? { reisepassDa } : {}), ...(reisepassAm ? { reisepassAm } : {}) });
  let aufgabeId: number | null = null;
  try {
    const erg = await auftragFuerKunden({
      personId: b.person_id != null ? Number(b.person_id) : null, ref: ref1, titel: auf.titel, text: auf.text,
      dringend: true, anBetreiber: true, schluessel: `global:${ref1}:start`, bereich: "konten", quelle: "global", autorName: "FIAON Global",
      link: CHEF_LINK, anlageText: "Zahlungseingang Teil 1 — Kapital-Angebot (Fassung C) startet.",
    });
    aufgabeId = erg.id;
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe „Gründung bezahlt“:`, e); }
  if (!aufgabeId) return { gestartet: false, grund: "Aufgabe nicht angelegt" };
  await sqlPool`UPDATE fiaon_global_auftraege SET status = 'gestartet', gestartet_am = COALESCE(gestartet_am, NOW()), updated_at = NOW() WHERE ref = ${ref1} AND status IN ('offen', 'bezahlt')`;
  await import("./fiaon-global-bereich").then((m) => m.globalStartVermerken(ref1)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${ref1}: Etappe 1:`, e));
  await verlaufAngebot(Number(z.id), "System", `${ft ? "Gründung und Fast-Track" : "Gründung (ohne Fast-Track)"} bezahlt (${b.payment_reference ?? ref}) — Auftrag gestartet, Garantie (Ziffer 4) bis ${kapitalTag(frist.ende)}`);
  await globalVerlauf(ref1, `FIAON Global: ${ft ? "Gründung und Fast-Track" : "Gründung"} des Kapital-Angebots ${d.ref} bezahlt, Auftrag gestartet — Garantie (Ziffer 4) bis ${kapitalTag(frist.ende)}.`).catch((e: unknown) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Verlauf der Akte:`, e));
  return { gestartet: true };
}

/** Die Fristwarnung einer Zeile der Fassung C (aus kapitalFristLauf). */
export function kapitalCFristAufgabeFuer(z: any, s: { schritt: "warnung14" | "warnung3" | "abgelaufen"; tageBis: number }): { titel: string; text: string; dringend: boolean } {
  const d = kapitalCDatenAus(z as AngebotZeile);
  return kapitalCFristAufgabe({ ...s, angebotRef: d.ref, name: kapitalCName(d.kunde) || d.ref, fristBeginn: isoTag(z.frist_beginn), fristEnde: isoTag(z.frist_ende)!, parameter: d.parameter });
}

/** „Mein Auftrag“ und Office — Teile mit Stand und Rechnung, Garantie aus Ziffer 4. Nur lesen. */
export async function kapitalCSichtZurAkte(z: AngebotZeile): Promise<Record<string, unknown>> {
  const d = kapitalCDatenAus(z);
  const roh = await Promise.all((((z as any).teile as any[] | undefined) ?? []).map(async (x) => {
    const b = x.bestell_ref ? await globalBestellungLesen(String(x.bestell_ref)) : null;
    const ps = String(b?.payment_status ?? "");
    const stand = z.erstattung_ausgeloest_am && x.bezahlt_am ? "erstattet" : x.entfallen_am ? "entfallen"
      : b ? (ps === "paid" ? "bezahlt" : ["cancelled", "superseded", "refunded"].includes(ps) ? "storniert" : "offen") : "noch nicht fällig";
    return {
      nr: Number(x.nr), titel: String(x.titel), betragCents: Number(x.betrag_cents), stand, rechnungsnummer: b?.invoice_number ?? null,
      bestellRef: x.bestell_ref ?? null, ereignisAm: isoTag(x.meilenstein_am),
      bezahltAm: isoTag(x.bezahlt_am) ?? (ps === "paid" && b?.completed_at ? isoTag(new Date(b.completed_at)) : null),
    };
  }));
  const w = kapitalCWahlAus(z);
  const aufgehoben = garantieAufgehobenAus(z.schalter);
  const sicht = kapitalCMeinAuftrag({
    parameter: d.parameter, angenommenAm: isoTag(z.angenommen_am), teile: roh,
    garantieErfuelltAm: isoTag(z.garantie_erfuellt_am), erstattungAusgeloest: !!z.erstattung_ausgeloest_am,
    gespeichert: { beginn: isoTag(z.frist_beginn), ende: isoTag(z.frist_ende) }, laufzeitJahre: w?.laufzeitJahre ?? null,
    ...(d.parameter.fastTrackWahl ? { fastTrack: kapitalCMitFastTrack(d.parameter, w) } : {}),
  });
  return {
    art: "kapital", variante: "privat", ref: d.ref, buergin: d.buergin.name, erstattungAusgeloest: !!z.erstattung_ausgeloest_am,
    garantieErfuelltAm: isoTag(z.garantie_erfuellt_am), erstattungCents: z.erstattung_cents != null ? Number(z.erstattung_cents) : null,
    startgespraech: null,
    ...sicht,
    // E-646: Ein Folgevertrag hat die Garantie aufgehoben (Vermerk erst nach dessen Unterschrift) — Portal und Büro sagen genau das.
    ...(aufgehoben ? { garantieAufgehoben: GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben), garantieSatz: GARANTIE_AUFGEHOBEN_TEXTE.kunde(aufgehoben), garantieZiel: GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben), seiteHinweis: GARANTIE_AUFGEHOBEN_TEXTE.kunde(aufgehoben), fristEnde: null } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE LISTE DER LEITUNG (Reiter „Individualangebote“) — dieselben Schlüssel wie Fassung B, Texte der Fassung C
// ═══════════════════════════════════════════════════════════════════════════
export function kapitalCListenEintrag(z: AngebotZeile, ext: { heute: string; aufrufe: unknown; teile?: any[]; akteMail?: { am: string | null; fehler: string | null } | null }): Record<string, unknown> {
  const d = kapitalCDatenAus(z); const par = d.parameter;
  const status = angebotStatusAus(z, ext.heute);
  // E-540 (Kritik #1): Ging der Prüfvorbehalt verloren, steht es unter „Fehlt für die Annahme“ (und „annahmeBereit“ ist false).
  // E-682: Der Hinweis auf den Namen gilt nur, solange der Kunde ihn noch ändern kann — die Zeilen unterschriebener Verträge bleiben, wie sie sind.
  const nochOffen = String(z.status) === "offen";
  const pflicht = kapitalCPflichtFehlen(d).filter((x) => nochOffen || (x !== NAME_TEXTE.intern && x !== NAME_TEXTE.internNurTitel));
  const angabenOffen = nochOffen ? kapitalCAngabenFehlen(d) : !kapitalCKundePruefen(d.kunde, { ohneAusweis: true }).ok;
  const fehlt = kapitalCPruefVorbehaltVerloren(z, par) ? [...pflicht, KAPITAL_C_PRUEFUNG.intern.verlorenFehlt] : pflicht;
  // E-550 (Justin 07.12.2026): Prüfung vor dem Auftrag — die Unterschrift gibt „Freigeben“ frei (nicht die Datei), und ein verlorener
  // Schalter steht unter „Fehlt“. Ohne Schalter und ohne Marke ist fehltListe genau fehlt (die Liste bleibt byte-gleich).
  const anfrage550 = kapitalCAnfrageAus(json<Record<string, unknown>>(z.schalter, {}));
  const fehlt550 = par.pruefAnfrage && !anfrage550?.freigegeben ? fehlt.map((x) => (x.startsWith("Freigabe zur Unterschrift") ? KAPITAL_C_ANFRAGE.intern.pflichtFreigabe : x)) : fehlt;
  const fehltListe = kapitalCAnfrageVerloren(z, par) ? [...fehlt550, KAPITAL_C_ANFRAGE.intern.verlorenFehlt] : fehlt550;
  const w = kapitalCWahlAus(z);
  const teile = ext.teile ?? [];
  const t1 = teile.find((t) => Number(t.nr) === 1);
  const t2 = teile.find((t) => Number(t.nr) === 2);
  const p2 = kapitalCTeil2Pruefen({
    status: String(z.status), parameter: par, angenommenAm: isoTag(z.angenommen_am), heute: ext.heute, teil1Bezahlt: String(t1?.payment_status) === "paid",
    vorhanden: t2 ? { rechnungSteht: RECHNUNG_STEHT.includes(String(t2.payment_status ?? "")) } : null, ausgezahltAm: isoTag(z.garantie_erfuellt_am),
  }, { datum: ext.heute });
  const pa = kapitalCAuszahlungPruefen({ status: String(z.status), angenommenAm: isoTag(z.angenommen_am), heute: ext.heute, garantieErfuelltAm: isoTag(z.garantie_erfuellt_am), erstattungAusgeloest: !!z.erstattung_ausgeloest_am, fristBeginn: isoTag(z.frist_beginn) }, { datum: ext.heute });
  const name = kapitalCName(d.kunde);
  // E-646: Hat ein Folgevertrag die Garantie aufgehoben, sagt die Zeile das, und Frist und Auszahlung sind hier gesperrt.
  const aufgehoben = garantieAufgehobenAus(z.schalter);
  // E-474: Betrag nach der Wahl (offen und ohne fastTrackWahl: mit Fast-Track wie bisher) — die Leitung sieht die Wahl in der Zeile.
  const ftL = kapitalCMitFastTrack(par, w);
  const ftZeile = par.fastTrackWahl ? (w ? (ftL ? " · mit Fast-Track" : " · OHNE Fast-Track") : " · Fast-Track nach Wahl des Kunden") : "";
  const laufzeit = w && kapitalCLaufzeitGueltig(w.laufzeitJahre, par) ? ` · Laufzeit ${w.laufzeitJahre} J. (Rate ${kapitalCEurCent(kapitalCPlan(par, w.laufzeitJahre).monatsrateCents)})` : "";
  // E-540: Prüfvorbehalt — der Block „Eingereicht — bitte prüfen“ (Zeile, Knöpfe, Vorschau der Ablehnungs-Mail) bzw. nach der
  // Entscheidung die Zeile „Abgelehnt …“ / „Nicht rechtzeitig angenommen …“. Ohne Prüfvermerk fehlen die Schlüssel (Liste wie bisher).
  // Gegenlese M1: dazu der echte Stand der Kundenmail (auftrag_mail_am/-fehler der Akte) — nur im Prüfblock.
  const pruef = kapitalCPruefListe(z, d, w, ext.heute, ext.akteMail ?? null);
  // E-550: der Block „Prüfung vor dem Auftrag“ (Anfrage, Fristen, Auswahl, Angaben, Freigeben/Ablehnen) — ohne Schalter null (Liste wie bisher).
  // Nachbesserung (Gegenprüfung Code): mit dem Status, wie Kunde und Liste ihn sehen (abgelaufen auch vor dem Stundenlauf).
  const anf = kapitalCAnfrageListe({ d, anfrage: anfrage550, status, heute: ext.heute,
    link: anfrage550?.freigegeben ? absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis))) : null });
  // Nachbesserung (Gegenprüfung Aussehen): Solange der Block „Prüfung vor dem Auftrag“ wartet oder entscheiden lässt, steht die Freigabe
  // dort — nicht noch einmal rot unter „Fehlt für die Annahme“ (annahmeBereit rechnet weiter mit der ganzen Liste).
  const anfStand = anf ? String(anf.anfrage.stand) : null;
  const fehltAnzeige = anfStand === "offen" || anfStand === "eingereicht" ? fehltListe.filter((x) => x !== KAPITAL_C_ANFRAGE.intern.pflichtFreigabe) : fehltListe;
  return {
    art: "kapital", variante: "privat",
    id: Number(z.id), ref: d.ref, status, fassung: d.fassung, personId: z.person_id ?? null,
    kunde: d.kunde, kundeName: `${name} (privat)`, parameter: par, gesamtCents: kapitalCHeuteCents(par, ftL),
    fehlt: fehltAnzeige, annahmeBereit: fehltListe.length === 0 && status === "offen", versandSperre: null,
    gueltigBis: d.gueltigBis, erstelltAm: new Date(z.created_at).toISOString(), erstelltVon: z.erstellt_von ?? null,
    link: status === "offen" || status === "angenommen" || status === "eingereicht" ? absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis))) : null,
    vertragUrl: `/api/fiaon/admin/global/angebote/${z.id}/vertrag.pdf`,
    pruefberichtUrl: null, anlage1Url: null, pruefbericht: null, buergin: d.buergin,
    angenommenAm: z.angenommen_am ? new Date(z.angenommen_am).toISOString() : null, ip: z.ip ?? null, textHash: z.text_hash ?? null,
    schalter: null,
    kapital: { llc: w?.llc ?? null, zeile: `LLC in ${par.bundesstaat} · ${kapitalEur(kapitalCHeuteCents(par, ftL))} heute + ${kapitalEur(par.erfolgCents)} ${kapitalCHonorarBeiAuszahlung(par) ? "nach Auszahlung" : kapitalCHonorarBeiBuergschaft(par) ? "mit der Bürgschaft" : "bei Eintragung"} + ${kapitalEur(par.jahresCents)}/Jahr ab Jahr 2 (Endpreise) · Finanzierung ${kapitalEur(par.betragCents)} in USD${laufzeit}${ftZeile}${par.datenVomKunden ? (angabenOffen ? " · Angaben trägt der Kunde ein (noch offen)" : " · Angaben vom Kunden eingetragen") : ""} · Privatperson (Fassung C)` },
    auftragRef: z.auftrag_ref ?? null, officeLink: z.auftrag_ref ? globalOfficeAuftragPfad(String(z.auftrag_ref)) : null,
    teile: [...teile].sort((a, b) => Number(a.nr) - Number(b.nr)).map((t) => ({
      nr: Number(t.nr), titel: String(t.titel), betragCents: Number(t.betrag_cents), bestellRef: t.bestell_ref ?? null,
      verwendungszweck: t.payment_reference ?? null, rechnungsnummer: t.invoice_number ?? null, zahlungsstatus: t.payment_status ?? null,
      zahlbarBis: t.payment_due_date ? berlinToday(new Date(t.payment_due_date)) : null,
      bezahltAm: t.bezahlt_am ? new Date(t.bezahlt_am).toISOString() : (String(t.payment_status) === "paid" && t.completed_at ? new Date(t.completed_at).toISOString() : null),
      ereignisAm: isoTag(t.meilenstein_am), entfallenAm: t.entfallen_am ? new Date(t.entfallen_am).toISOString() : null,
      rechnungUrl: t.bestell_ref && RECHNUNG_STEHT.includes(String(t.payment_status ?? "")) ? `/api/fiaon/admin/global/auftraege/${encodeURIComponent(String(t.bestell_ref))}/rechnung.pdf` : null,
      zahlungsseite: t.payment_reference ? `/zahlung/${t.payment_reference}?bereich=business` : null,
    })),
    nacharbeitFehler: z.nacharbeit_fehler ?? null,
    // Der erste Knopf ist hier „Gesellschaft eingetragen“ (Teil 2 = Erfolgshonorar); einen Teil 3 gibt es nicht.
    gebuehren: { buergschaftCents: par.erfolgCents, auszahlungCents: 0, vereinbart: true, garantieWochen: par.garantieWochen },
    knopfTexte: {
      buergschaft: par.bestand
        ? { knopf: kapitalCTeil2Fuer(par).knopf, datum: kapitalCTeil2Fuer(par).datumLabel, hinweis: par.bestand.erfolgBei === "buergschaft" ? `${KAPITAL_C_TEIL2.ziffer}: Erfolgshonorar erst, wenn die bestehende Gesellschaft (${par.bestand.name}) übernommen ist UND die Bürgschaft steht — vorher nicht drücken.` : `${KAPITAL_C_TEIL2.ziffer}: Erfolgshonorar, sobald die bestehende Gesellschaft (${par.bestand.name}) übernommen und bankfertig ist — Berichtigungen eingereicht, Operating Agreement unterschrieben.`, ereignis: par.bestand.erfolgBei === "buergschaft" ? "übernommen, Bürgschaft steht" : "übernommen" }
        : kapitalCHonorarBeiAuszahlung(par) ? { knopf: kapitalCTeil2Fuer(par).knopf, datum: `${kapitalCTeil2Fuer(par).datumLabel} (Geschäftskonto)`, hinweis: `${KAPITAL_C_TEIL2.ziffer}: Erfolgshonorar erst, wenn die Finanzierung auf dem Geschäftskonto eingegangen ist — für diesen Kunden so vereinbart. Mit der Eintragung keine Rechnung.`, ereignis: "eingegangen" }
        : kapitalCHonorarBeiBuergschaft(par) ? { knopf: kapitalCTeil2Fuer(par).knopf, datum: kapitalCTeil2Fuer(par).datumLabel, hinweis: `${KAPITAL_C_TEIL2.ziffer}: Erfolgshonorar erst, wenn die Bürgschaft ausgestellt ist. Mit der Eintragung keine Rechnung.`, ereignis: "ausgestellt" }
        : { knopf: KAPITAL_C_TEIL2.knopf, datum: `${KAPITAL_C_TEIL2.datumLabel} (Bundesstaat)`, hinweis: `${KAPITAL_C_TEIL2.ziffer}: Erfolgshonorar mit der Eintragung der Gesellschaft.`, ereignis: "eingetragen" },
      auszahlung: { knopf: KAPITAL_C_AUSZAHLUNG.knopf, datum: KAPITAL_C_AUSZAHLUNG.datumLabel, hinweis: KAPITAL_C_AUSZAHLUNG.hinweis, ereignis: "ausgezahlt", ohneRechnung: true },
    },
    garantieErfuelltAm: isoTag(z.garantie_erfuellt_am),
    // E-512: Ruhetage der Garantiefrist — Gründe nach dem Wortlaut, den der Kunde angenommen hat (tempoFassung aus dem Annahmevermerk).
    ruhen: kapitalRuhenLage({ fassungC: true, ruhenErweitert: kapitalCRuhenErweitert(par), datenVomKunden: !!par.datenVomKunden, status: String(z.status),
      fristBeginn: isoTag(z.frist_beginn), fristEnde: isoTag(z.frist_ende), hemmungTage: Number(z.frist_hemmung_tage || 0),
      garantieErfuellt: !!z.garantie_erfuellt_am, erstattung: !!z.erstattung_ausgeloest_am, verlauf: json<any[]>(z.verlauf, []), ...(aufgehoben ? { aufgehoben: GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben) } : {}) }),
    ...(aufgehoben ? { garantieAufgehoben: GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben) } : {}),
    knoepfe: {
      buergschaft: p2.ok ? null : p2.error, auszahlung: aufgehoben ? `${GARANTIE_AUFGEHOBEN_TEXTE.buero(aufgehoben)} — die Finanzierung läuft über die neue Gesellschaft.` : pa.ok ? null : pa.error,
      meilenstein: kapitalCHonorarBeiAuszahlung(par) ? `Kapital-Angebot (Fassung C): Knöpfe „${KAPITAL_C_AUSZAHLUNG.knopf}“ und „${kapitalCTeil2Fuer(par).knopf}“ im Block des Angebots.` : kapitalCHonorarBeiBuergschaft(par) ? `Kapital-Angebot (Fassung C): Knöpfe „${kapitalCTeil2Fuer(par).knopf}“ und „${KAPITAL_C_AUSZAHLUNG.knopf}“ im Block des Angebots.` : "Kapital-Angebot (Fassung C): Knöpfe „Gesellschaft eingetragen“ und „Finanzierung ausgezahlt“ im Block des Angebots.", erstattung: "Kapital-Angebot: die Garantie (Ziffer 4) klärt die Leitung.", garantie: "Kapital-Angebot: die Garantie (Ziffer 4) klärt die Leitung.", hemmung: "Kapital-Angebot: Ruhezeiten bitte im Verlauf festhalten.",
      aendern: String(z.status) === "offen" ? "Ändern per Skript (scripts/angebot-kapital-anlegen.ts)" : "Nur solange das Angebot offen ist.",
      ...(pruef ? pruef.knoepfe : {}),
      ...(anf ? anf.knoepfe : {}),
    },
    ...(pruef ? { pruefung: pruef.pruefung } : {}),
    ...(anf ? { anfrage: anf.anfrage } : {}),
    verlauf: verlaufFuerChef(json<any[]>(z.verlauf, [])), // E-554: Kontakt-Ergebnisse verdrängen keine Vertragsereignisse
    aufrufe: ext.aufrufe ?? null,
    startgespraech: null,
    zurueckgezogenAm: z.zurueckgezogen_am ? new Date(z.zurueckgezogen_am).toISOString() : null, zurueckgezogenGrund: z.zurueckgezogen_grund ?? null,
    bestaetigungMailAm: z.bestaetigung_mail_am ? new Date(z.bestaetigung_mail_am).toISOString() : null,
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-540 (Justin 01.12.2026): DER PRÜFVORBEHALT — Eingang, Annahme und Ablehnung im Chefbüro, der Stundenlauf
//   Der Kunde erteilt den Auftrag (kapitalCEinreichen, Status „eingereicht“). Danach: Eingangsbestätigung (§ 312i BGB), Aufgabe und
//   Mail „Zur Prüfung“ an Justin (kapitalCEingangNacharbeit). Im Chefbüro: „Auftrag annehmen“ (kapitalCAuftragAnnehmen — erst jetzt
//   gilt der Vertrag, danach der bestehende Weg: Akte, Rechnung, Auftragsbestätigung, Zugang) oder „Ablehnen“ (kapitalCAuftragAblehnen).
//   Stündlich (kapitalCPruefLauf): Nachholen, Zustellung, Erinnerungen, Verfall nach sieben Tagen — dem Kunden schreibt der Lauf nur
//   die Pflicht-Eingangsbestätigung (Nachholen) und beim Verfall die kurze Mitteilung (Justin 01.12.2026), sonst nie.
//   Marken in schalter.pruefung: atomar per jsonb_set (erst beanspruchen, dann senden — Kritik), auch wenn schalter als JSON-Text
//   im jsonb liegt (Falle E-238). Status-Übergänge sperren über „WHERE status = 'eingereicht'“ — der Verlierer bekommt „schon“.
// ═══════════════════════════════════════════════════════════════════════════
/** schalter (bzw. kunde) als echtes Objekt — auch wenn die Zeile ihn als JSON-Text im jsonb trägt (E-238). */
const SCHALTER_OBJ_SQL = "(CASE WHEN jsonb_typeof(schalter) = 'string' THEN (schalter #>> '{}')::jsonb ELSE COALESCE(schalter, '{}'::jsonb) END)";
const KUNDE_OBJ_SQL = "(CASE WHEN jsonb_typeof(kunde) = 'string' THEN (kunde #>> '{}')::jsonb ELSE COALESCE(kunde, '{}'::jsonb) END)";
const schalterSql = () => sqlPool.unsafe(SCHALTER_OBJ_SQL);
const PRUEF_SYSTEM = "System (FIAON Global, Prüfvorbehalt)";
const fehlerText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 300);

/** Eine Marke in schalter.pruefung setzen — nur wenn sie fehlt und der Status stimmt (atomar). true = diese Stelle hat sie gesetzt. */
async function pruefMarke(id: number, feld: string, wert: string, status: string): Promise<boolean> {
  const [r] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb({ [feld]: wert })}, true)
     WHERE id = ${id} AND status = ${status} AND jsonb_typeof((${schalterSql()})->'pruefung') = 'object'
       AND ((${schalterSql()})->'pruefung'->>(${feld}::text)) IS NULL
     RETURNING id`) as any[];
  return !!r;
}
/** Die eigene Marke zurücknehmen (Versand gescheitert) — nur wenn sie noch genau unsere ist; dazu weitere Felder (Fehler, Versuche). */
async function pruefMarkeZurueck(id: number, feld: string, marke: string, dazu: Record<string, unknown> = {}): Promise<void> {
  await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb({ ...dazu, [feld]: null })}, true)
     WHERE id = ${id} AND ((${schalterSql()})->'pruefung'->>(${feld}::text)) = ${marke}`
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${id}: Marke ${feld} nicht zurückgenommen:`, e));
}
/** Felder in schalter.pruefung setzen (Zustellung, Zähler) — nur bei diesem Status. */
async function pruefSetzen(id: number, felder: Record<string, unknown>, status: string): Promise<boolean> {
  const [r] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb(felder)}, true)
     WHERE id = ${id} AND status = ${status} AND jsonb_typeof((${schalterSql()})->'pruefung') = 'object'
     RETURNING id`.catch((e) => { console.error(`[FIAON-KAPITAL-C] ${id}: Prüfvermerk nicht ergänzt:`, e); return []; })) as any[];
  return !!r;
}
/**
 * E-540 (Kritik #1): die letzte Marke des Prüfvorbehalts im Verlauf — true/false, oder null, wenn ihn nie jemand gesetzt hat.
 * Nur der heutige Code schreibt sie (kapitalCAnlegen, kapitalCAendern); ein älterer Arbeitsstand des Skripts nie.
 */
function kapitalCPruefMarkeImVerlauf(z: AngebotZeile): boolean | null {
  const v = json<unknown>(z.verlauf, []);
  if (!Array.isArray(v)) return null;
  for (let i = v.length - 1; i >= 0; i--) {
    const x = v[i] as { pruefVorbehalt?: unknown } | null;
    if (x && typeof x === "object" && typeof x.pruefVorbehalt === "boolean") return x.pruefVorbehalt;
  }
  return null;
}
/**
 * E-540 (Kritik #1): Offenes Angebot, laut Verlauf mit Prüfvorbehalt, in den Parametern ohne — dann hat ein älterer Arbeitsstand den
 * Schalter still verloren. Seite, Klick und Liste sperren die Unterschrift, bis jemand ausdrücklich entscheidet (neu setzen oder false).
 */
export function kapitalCPruefVorbehaltVerloren(z: AngebotZeile, par: Pick<KapitalCParameter, "pruefVorbehalt">): boolean {
  return String(z.status) === "offen" && !par.pruefVorbehalt && kapitalCPruefMarkeImVerlauf(z) === true;
}
/** E-540 (Kritik #1): eine dringende Aufgabe „Prüfvorbehalt ging verloren“ (einmal je Angebot über den Schlüssel). Wirft nie. */
async function kapitalCPruefVerlorenMelden(z: AngebotZeile): Promise<void> {
  const PI = KAPITAL_C_PRUEFUNG.intern; const ref = String(z.angebot_ref);
  try {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: PI.verlorenTitel(ref), text: PI.verlorenText.join("\n"),
      dringend: true, anBetreiber: true, schluessel: `global:${ref}:kapital-pruefvorbehalt-verloren`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(ref),
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${ref}: Aufgabe „Prüfvorbehalt verloren“:`, e); }
}
/** Die Aufgabe „Kapital-Auftrag … prüfen“ erledigen (Muster fiaon-global-mandat.ts: Erledigung beim Handgriff im Chefbüro). */
async function kapitalCPruefAufgabeErledigen(ref: string, ergebnis: string): Promise<void> {
  await sqlPool`
    UPDATE fiaon_betreiber_todos SET status = 'erledigt', erledigt_am = COALESCE(erledigt_am, NOW()), ergebnis = COALESCE(ergebnis, ${ergebnis}), updated_at = NOW()
     WHERE schluessel = ${`global:${ref}:kapital-pruefen`} AND status <> 'erledigt'`
    .catch((e) => console.error(`[FIAON-KAPITAL-C] ${ref}: Prüf-Aufgabe nicht erledigt:`, e));
}
/** Mail an Justin (js@) mit Knopf ins Chefbüro — wirft nie. */
async function kapitalCJustinMail(betreff: string, zeilen: string[], ref: string): Promise<{ ok: boolean; grund: string | null }> {
  try {
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const v = await eigeneMailSenden({
      an: "js@fiaon.com", name: "Justin", betreff, text: zeilen.map((x) => String(x ?? "").trim()).filter(Boolean).join("\n\n"),
      knoepfe: [{ text: "Im Chefbüro ansehen", url: absoluteUrl(KAPITAL_C_PRUEFUNG.intern.link(ref)) }],
    });
    return { ok: v.ok, grund: v.ok ? null : String(v.grund || "unbekannt").slice(0, 200) };
  } catch (e) { return { ok: false, grund: fehlerText(e) }; }
}
/** Die Zeilen „SO HAT ER GELESEN“ (Gerät, Ort, Aufrufe — dieselbe Quelle wie annahmeMelden). Wirft nie; ohne Aufrufe leer. */
async function kapitalCLeseweg(ref: string): Promise<string[]> {
  return import("./fiaon-global-angebot-aufrufe").then((A) => A.annahmeLeseweg(ref)).catch(() => [] as string[]);
}
/** „3.289 € Endpreis mit Fast-Track (Rechnung mit der Auftragsbestätigung, zahlbar sofort), 6.890 € bei Eintragung, …“ */
function kapitalCErwartet(par: KapitalCParameter, ft: boolean): string {
  return `${kapitalEur(kapitalCHeuteCents(par, ft))} Endpreis${par.fastTrackWahl ? (ft ? " mit Fast-Track" : " ohne Fast-Track") : ""} (Rechnung mit der Auftragsbestätigung, zahlbar ${kapitalCZahlbar(par.zahlungszielTage)}), ${kapitalEur(par.erfolgCents)} ${par.bestand ? "Erfolgshonorar nach der Übernahme" : kapitalCHonorarBeiAuszahlung(par) ? "nach Auszahlung" : kapitalCHonorarBeiBuergschaft(par) ? "mit der Bürgschaft" : "bei Eintragung"}, ab Jahr 2 ${kapitalEur(par.jahresCents)} je Jahr`;
}
/** Die Zeile GEWÄHLT der Prüf-Aufgabe: Finanzierung, Rahmen, Laufzeit, Fast-Track, Gesellschaft. */
function kapitalCGewaehlt(d: KapitalCDaten, w: ReturnType<typeof kapitalCWahlAus>): string {
  const par = d.parameter; const ft = kapitalCMitFastTrack(par, w);
  const namen = w ? [w.llc.wunsch, w.llc.alternative1, w.llc.alternative2].filter(Boolean) : [];
  return [
    `Finanzierung ${kapitalEur(par.betragCents)} (Rahmen ${kapitalCUsd(kapitalCRahmenUsd(par))})`,
    `Laufzeit ${w && kapitalCLaufzeitGueltig(w.laufzeitJahre, par) ? kapitalCLaufzeitSatz(par, w.laufzeitJahre) : "—"}`,
    par.bestand ? "Übernahme der bestehenden Gesellschaft (ohne Fast-Track)" : !par.fastTrackWahl ? "mit Fast-Track (im Angebot enthalten)" : ft ? "mit Fast-Track" : "OHNE Fast-Track",
    `Gesellschaft „${namen[0] ?? "—"}“${namen.length > 1 ? ` · Ausweich: ${namen.slice(1).join(", ")}` : ""}`,
  ].join(" · ");
}
/**
 * E-681: dazu, was der Kunde per WhatsApp geschickt hat (Chat, Bildunterschriften, PDFs), und seine Angaben aus der Prüfung.
 * E-570: Einschätzung vor der Prüfung — Formular-Antworten und Notizen aus der Cockpit-Karte (Vorgespräch), dazu die KI (oder die
 * Regel, wenn die KI pausiert). Die Zeilen gehen in die Mail „Zur Prüfung“; der Verlauf und die Prüf-Aufgabe bekommen sie auch. Wirft nie.
 */
async function kapitalCPruefVorgespraech(z: AngebotZeile, d: KapitalCDaten, w: ReturnType<typeof kapitalCWahlAus>): Promise<string[]> {
  try {
    const V = await import("./fiaon-global-pruef-vorgespraech");
    const S = await import("@shared/fiaon-global-pruef-vorgespraech");
    const { whatsappLesen } = await import("./fiaon-global-pruef-whatsapp");
    const pd = pruefDatenAus(json<Record<string, unknown>>(z.schalter, {}));
    const [vg, wa] = await Promise.all([
      V.vorgespraechLesen(d.kunde.email),
      whatsappLesen({ telefon: d.kunde.telefon, land: d.kunde.land, handy: pd?.handy?.bestaetigtAm ? pd.handy.nummer : null }),
    ]);
    const e = await V.pruefEinschaetzung({
      name: kapitalCName(d.kunde) || d.ref, land: String((d.kunde as any).land ?? ""), rahmenUsd: kapitalCRahmenUsd(d.parameter),
      laufzeit: w && kapitalCLaufzeitGueltig(w.laufzeitJahre, d.parameter) ? kapitalCLaufzeitSatz(d.parameter, w.laufzeitJahre) : "",
      gesellschaft: w?.llc.wunsch ?? "", vorgespraech: vg, whatsapp: wa,
      angaben: pd ? pruefDatenZeilen({ vorhaben: pd.vorhaben, zahlen: pd.zahlen, leistungen: pd.leistungen }) : [],
    });
    const zeilen = S.pruefZeilen(vg, e, wa);
    await verlaufAngebot(Number(z.id), PRUEF_SYSTEM, `Einschätzung vor der Prüfung (${e.quelle === "ki" ? "KI" : "Regel, ohne KI"}): ${e.ampel.toUpperCase()} — ${e.satz} · Vorgespräch: ${vg.notizen.length} Notiz(en)${vg.firmaId ? ` (Karte K${vg.firmaId})` : ""} · ${S.pruefVerlaufZusatz(e, wa)}.`).catch(() => {});
    const [t] = (await sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${`global:${d.ref}:kapital-pruefen`} LIMIT 1`.catch(() => [])) as any[];
    if (t) {
      const { auftragBeitrag } = await import("./fiaon-auftraege");
      await auftragBeitrag(Number(t.id), { autorArt: "system", autorName: "FIAON Global", art: "kommentar", text: zeilen.join("\n\n").slice(0, 3900) }).catch(() => false);
    }
    return zeilen;
  } catch (e) {
    console.error(`[FIAON-KAPITAL-C] ${d.ref}: Einschätzung vor der Prüfung:`, e);
    return [];
  }
}
/** E-570: Dieselbe Mail „Zur Prüfung“ zur Info an die Gesprächsperson (nicht an Justin selbst) — sie meldet nach der Entscheidung das Ergebnis. Wirft nie. */
async function kapitalCPruefMitleser(betreff: string, zeilen: string[], ref: string): Promise<void> {
  try {
    const gp = await (await import("./fiaon-global-pruef-vorgespraech")).gespraechsperson();
    if (!gp || gp.istGruender || !gp.email) return;
    const vorname = gp.name.split(" ")[0] || gp.name;
    const { eigeneMailSenden } = await import("./fiaon-brevo");
    const v = await eigeneMailSenden({
      an: gp.email, name: vorname, betreff: `Zur Info: ${betreff}`,
      text: [`Hallo ${vorname}, zur Info: Dieser Auftrag liegt zur Prüfung bei Justin. Sobald er entschieden hat, bekommst du im Office automatisch den Auftrag „Ergebnis melden“ — dann rufst du den Kunden an. Vorher bitte keine Zusage und kein Ergebnis nennen.`, ...zeilen]
        .map((x) => String(x ?? "").trim()).filter(Boolean).join("\n\n"),
      knoepfe: [],
    } as any);
    console.log(`[FIAON-KAPITAL-C] ${ref}: Prüf-Mail zur Info an ${vorname} ${v.ok ? "gesendet" : `nicht gesendet (${v.grund})`}`);
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${ref}: Prüf-Mail an die Gesprächsperson:`, e); }
}
/** Die Aufgabe „Kapital-Auftrag … prüfen“ (anBetreiber, dringend, fällig Eingangstag + 2) — mit `zusatz` hängt ein Satz an dieselbe Aufgabe. */
async function kapitalCPruefAufgabe(z: AngebotZeile, d: KapitalCDaten, pr: KapitalCPruefung, zusatz?: string): Promise<boolean> {
  const PI = KAPITAL_C_PRUEFUNG.intern;
  const name = kapitalCName(d.kunde) || d.ref;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  const erg = await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: null,
    titel: PI.aufgabeTitel({ ref: d.ref, name, bisKurz: kapitalTag(pr.bindungBis).slice(0, 6) }),
    text: zusatz ?? PI.aufgabeText({
      ref: d.ref, name, zeit: kapitalCBerlinZeit(pr.eingereichtAm), gewaehlt: kapitalCGewaehlt(d, kapitalCWahlAus(z)), link: absoluteUrl(PI.link(d.ref)),
      bisLang: kapitalCTagLang(pr.bindungBis), email: d.kunde.email, mitPass: d.parameter.datenVomKunden,
    }).join("\n"),
    faelligAm: plusTageIso(kapitalCBerlinTag(pr.eingereichtAm), 2),
    anBetreiber: true, dringend: true, schluessel: `global:${d.ref}:kapital-pruefen`, bereich: "konten", quelle: "global", autorName: "FIAON Global",
    link: PI.link(d.ref), anlageText: `Kapital-Auftrag ${d.ref} eingereicht — Prüfung vor der Annahme (E-540).`,
  });
  return !!erg?.id;
}

/**
 * E-540: Nach dem Eingang (und als Nachholen aus dem Stundenlauf): Eingangsbestätigung an den Kunden (Pflicht, höchstens drei
 * Versuche), die Prüf-Aufgabe (einmal) und die Mail „Zur Prüfung“ an js@ (einmal, höchstens drei Versuche). Jeder Teil prüft seine
 * Marke — ein zweiter Aufruf schickt nichts doppelt. Nur bei Status „eingereicht“.
 */
export async function kapitalCEingangNacharbeit(id: number, ausgeloestVon = PRUEF_SYSTEM): Promise<{ eingang: { ok: boolean; grund: string | null; schon?: true } | null; aufgabe: boolean; mail: boolean }> {
  const leer = { eingang: null, aufgabe: false, mail: false };
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "eingereicht") return leer;
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!pr) return leer;
  const d = kapitalCDatenAus(z); const PI = KAPITAL_C_PRUEFUNG.intern;
  // 1. Die Eingangsbestätigung — unverzüglich (§ 312i Abs. 1 Nr. 3 BGB).
  const eingang = !pr.eingangMailAm && Number(pr.eingangVersuche ?? 0) < 3
    ? await kapitalCEingangsbestaetigung(id, ausgeloestVon).catch((e) => ({ ok: false, grund: fehlerText(e) } as { ok: boolean; grund: string | null }))
    : null;
  // 2. Die Aufgabe an Justin — erst anlegen (der Schlüssel verhindert Doppelte), dann die Marke.
  let aufgabe = false;
  if (!pr.aufgabeAm) {
    aufgabe = await kapitalCPruefAufgabe(z, d, pr).catch((e) => { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Prüf-Aufgabe:`, e); return false; });
    if (aufgabe) await pruefMarke(id, "aufgabeAm", new Date().toISOString(), "eingereicht");
  }
  // E-599 (18.12.2026): Hat ein Lead seine automatisch angelegte Prüfungsseite selbst gestartet, ruft die Gesprächsperson mit
  // Vorrang an (Aufgabe mit Schlüssel — kein Doppel beim Nachholen). Wirft nie; für alle anderen Angebote geschieht nichts.
  if (z.erstellt_von === "Lead (Selbst-Prüfung)") await import("./fiaon-lead-selbst-pruefung").then((m) => m.selbstNachEingang(id)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Vorrang-Anruf:`, e));
  // 3. Die Mail „Zur Prüfung“ an js@ — erst die Marke beanspruchen, dann senden; scheitert sie, zurück (höchstens drei Versuche).
  let mail = false;
  if (!pr.pruefMailAm && Number(pr.pruefMailVersuche ?? 0) < 3) {
    const marke = new Date().toISOString();
    if (await pruefMarke(id, "pruefMailAm", marke, "eingereicht")) {
      const w = kapitalCWahlAus(z); const name = kapitalCName(d.kunde) || d.ref;
      const zeilen = PI.aufgabeText({ ref: d.ref, name, zeit: kapitalCBerlinZeit(pr.eingereichtAm), gewaehlt: kapitalCGewaehlt(d, w), link: absoluteUrl(PI.link(d.ref)), bisLang: kapitalCTagLang(pr.bindungBis), email: d.kunde.email, mitPass: d.parameter.datenVomKunden }).slice(1);
      // Plan 4.7 „mit Leseweg“: wie jede Annahme-Mail auch „SO HAT ER GELESEN“ (Gerät, Ort, Aufrufe) — wirft nie, ohne Aufrufe leer.
      const lese = await kapitalCLeseweg(d.ref);
      // E-570: Einschätzung aus dem Vorgespräch (Cockpit-Karte) + KI — in der Mail, im Verlauf und an der Prüf-Aufgabe.
      const vorgespraech = await kapitalCPruefVorgespraech(z, d, w);
      const satz = PI.mailEingangSatz({ name, ref: d.ref, bis: kapitalTag(pr.bindungBis), betrag: kapitalCErwartet(d.parameter, kapitalCMitFastTrack(d.parameter, w)) });
      const betreff = PI.mailEingangBetreff({ name, ref: d.ref });
      // E-665: was der Kunde in der geführten Prüfung angegeben hat (leer ohne sie).
      const angaben = pruefDatenZeilen(pruefDatenAus(json<Record<string, unknown>>(z.schalter, {})), telefonText);
      if (angaben.length) {
        const { auftragBeitrag } = await import("./fiaon-auftraege");
        const [t] = (await sqlPool`SELECT id FROM fiaon_betreiber_todos WHERE schluessel = ${`global:${d.ref}:kapital-pruefen`} LIMIT 1`.catch(() => [])) as any[];
        if (t) await auftragBeitrag(Number(t.id), { autorArt: "system", autorName: "FIAON Global", art: "kommentar", text: ["Angaben aus der Prüfung", ...angaben].join("\n") }).catch(() => false);
      }
      const v = await kapitalCJustinMail(betreff, [satz, ...angaben, ...vorgespraech, ...zeilen, ...lese], d.ref);
      mail = v.ok;
      if (v.ok) void kapitalCPruefMitleser(betreff, [satz, ...vorgespraech], d.ref);
      if (!v.ok) await pruefMarkeZurueck(id, "pruefMailAm", marke, { pruefMailVersuche: Number(pr.pruefMailVersuche ?? 0) + 1 });
      console.log(`[FIAON-KAPITAL-C] ${d.ref}: Eingang — Mail an js@ ${v.ok ? "gesendet" : `nicht gesendet (${v.grund})`}`);
    }
  }
  return { eingang, aufgabe, mail };
}

/**
 * E-540: Die Eingangsbestätigung (§ 312i Abs. 1 Nr. 3 BGB) — welcome@, mit dem unterschriebenen Auftrag als PDF, Pflichtsatz „noch
 * keine Annahme“. Genau einmal: erst die Marke (schalter.pruefung.eingangMailAm) beanspruchen, dann senden; scheitert es, Marke zurück,
 * Versuch zählen (nach drei Fehlschlägen ein Satz in der Prüf-Aufgabe). Brevo-Sperre vorher aufheben (Pflichtmail, vom Kunden eben
 * ausgelöst). Mailprotokoll global_kapital_c_eingang. Ohne BREVO_API_KEY (Prüfstand) geht nichts raus.
 */
export async function kapitalCEingangsbestaetigung(id: number, ausgeloestVon = PRUEF_SYSTEM): Promise<{ ok: boolean; grund: string | null; schon?: true }> {
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "eingereicht") return { ok: false, grund: "Der Auftrag ist nicht eingereicht." };
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!pr) return { ok: false, grund: "Der Prüfvermerk fehlt." };
  if (pr.eingangMailAm) return { ok: true, grund: null, schon: true };
  const marke = new Date().toISOString();
  if (!(await pruefMarke(Number(z.id), "eingangMailAm", marke, "eingereicht"))) return { ok: true, grund: null, schon: true };
  const d = kapitalCDatenAus(z); const w = kapitalCWahlAus(z); const k = d.kunde;
  const ansprech = kapitalCAnsprechpartnerSicht(d.parameter)[0] ?? null;
  const M = kapitalCEingangMail({ ref: d.ref, kunde: k, parameter: d.parameter, wahl: w, eingereichtAm: pr.eingereichtAm, bindungBis: pr.bindungBis, llc: w?.llc.wunsch || "Ihre Gesellschaft", ansprech });
  const link = absoluteUrl(angebotKundenPfad(angebotTokenErzeugen(d.ref, d.gueltigBis)));
  let erg: { ok: boolean; grund: string | null; messageId: string | null };
  try {
    const [pdfZeile] = (await sqlPool`SELECT vertrag_pdf FROM fiaon_global_angebote WHERE id = ${z.id}`) as any[];
    if (!pdfZeile?.vertrag_pdf) throw new Error("der unterschriebene Auftrag liegt nicht als PDF vor");
    if (process.env.BREVO_API_KEY) {
      const { brevoSperreAufhebenBefund } = await import("./fiaon-brevo");
      const sperre = await brevoSperreAufhebenBefund(k.email).catch(() => null);
      if (sperre?.ergebnis === "aufgehoben" && sperre.status !== 404) await verlaufAngebot(Number(z.id), ausgeloestVon, "Brevo-Sperre der Kundenadresse vor der Eingangsbestätigung aufgehoben (§ 312i BGB).").catch(() => {});
    }
    const { freitextSenden } = await import("../mail/motor");
    const r = await freitextSenden({
      an: k.email, betreff: M.betreff, absender: "welcome",
      text: [...M.absaetze, M.daten.map((x) => `${x.label}: ${x.wert}`).join("\n"), M.fussnote].join("\n\n"),
      anhaenge: [{ name: M.anhang, inhalt: Buffer.from(pdfZeile.vertrag_pdf) }],
      baustein: {
        betreff: M.betreff, preheader: M.preheader, titel: M.titel, persoenlich: true,
        bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: M.absaetze.map(escape), daten: M.daten.map((x) => ({ label: escape(x.label), wert: escape(x.wert) })),
        knopf: { text: M.knopf, url: link },
        fussnote: escape(M.fussnote),
      },
    });
    erg = { ok: r.ok, grund: r.ok ? null : (r.grund ?? "unbekannt"), messageId: r.messageId ?? null };
  } catch (e) { erg = { ok: false, grund: fehlerText(e), messageId: null }; }
  if (erg.ok) {
    await verlaufAngebot(Number(z.id), ausgeloestVon, `Eingangsbestätigung (§ 312i BGB) an ${k.email} — unterschriebener Auftrag als PDF, „noch keine Annahme“.`).catch(() => {});
  } else {
    const versuche = Number(pr.eingangVersuche ?? 0) + 1;
    await pruefMarkeZurueck(Number(z.id), "eingangMailAm", marke, { eingangVersuche: versuche, eingangFehler: String(erg.grund).slice(0, 300) });
    await verlaufAngebot(Number(z.id), ausgeloestVon, `Eingangsbestätigung ging NICHT raus (${erg.grund}) — Versuch ${versuche} von drei.`).catch(() => {});
    if (versuche >= 3) await kapitalCPruefAufgabe(z, d, pr, KAPITAL_C_PRUEFUNG.intern.eingangDreimal).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Satz in der Prüf-Aufgabe:`, e));
  }
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: "global_kapital_c_eingang", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: k.email || null,
      status: erg.ok ? "versandt" : "fehlgeschlagen", grund: erg.grund, payload: { angebot: d.ref, anhaenge: ["Auftrag (PDF)"] },
      ausgeloestVon, brevoMessageId: erg.messageId,
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Mailprotokoll Eingangsbestätigung:`, e); }
  return { ok: erg.ok, grund: erg.grund };
}

/**
 * E-540: „Auftrag annehmen“ im Chefbüro (Route …/kapital-annehmen). Erst jetzt gilt der Vertrag: angenommen_am = jetzt (daraus Akte,
 * Widerrufsfrist, Garantiebeginn), danach der bestehende Weg — Akte und Rechnung Teil 1, Auftragsbestätigung (= unsere Annahme),
 * Aufgabe, Einladung zum persönlichen Zugang. Bindung vorbei → gesperrt; gueltig_bis wird bewusst NICHT geprüft.
 * Kritik (Rückfall statt Sperre): Weicht die Prüfsumme ab oder scheitert das PDF mit Annahmevermerk, nimmt FIAON genau den
 * unterschriebenen Auftrag (vertrag_pdf unverändert) an; die Technik bekommt eine Aufgabe. Nur EIN Versuch für die Bestätigung.
 */
export async function kapitalCAuftragAnnehmen(id: number, wer: string): Promise<Ergebnis<{ meldung: string; schon?: true }>> {
  const C = KAPITAL_C_PRUEFUNG.chef; const PI = KAPITAL_C_PRUEFUNG.intern;
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung)) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  if (String(z.status) === "angenommen") return { ok: true, schon: true, meldung: C.schon(z.angenommen_am ? kapitalCBerlinStempel(new Date(z.angenommen_am)) : "—") };
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  const d = kapitalCDatenAus(z);
  const hashGleich = String(z.status) === "eingereicht" && !!z.text_hash && kapitalCTextHash(d) === String(z.text_hash);
  const e = kapitalCEntscheidungPruefen({ status: String(z.status), pruefung: pr, heute: berlinToday(), hashGleich, minuten: kapitalCBerlinMinuten() });
  if (e.annehmen) return nein(e.annehmen, 409);
  const w = kapitalCWahlAus(z);
  if (!w || !w.unterschrift || !pr) return nein(C.unvollstaendig, 409);
  const jetzt = new Date();
  let pdf: Buffer | null = null;
  let rueckfall: string | null = hashGleich ? null : PI.rueckfallHash;
  if (!rueckfall) {
    try {
      pdf = await kapitalCVertragPdf(d, { am: new Date(pr.eingereichtAm), ip: String(z.ip ?? ""), userAgent: String(z.user_agent ?? ""), hash: String(z.text_hash), wahl: w, unterschrift: w.unterschrift, fiaon: { am: jetzt } });
      if (!pdf || pdf.length < 1000) throw new Error("PDF leer");
    } catch (err) {
      console.error(`[FIAON-KAPITAL-C] ${d.ref}: PDF mit Annahmevermerk:`, err);
      pdf = null; rueckfall = PI.rueckfallPdf(fehlerText(err));
    }
  }
  // Gegenlese D1: Das PDF dauert Sekunden — direkt vor dem Statuswechsel die Bindung noch einmal prüfen (Klick um 23:59:55 am letzten Tag).
  if (berlinToday() > pr.bindungBis) return nein(C.bindungVorbei(kapitalTag(pr.bindungBis)), 409);
  const patch = { ergebnis: "angenommen", am: jetzt.toISOString(), von: wer, ...(rueckfall ? { rueckfall } : {}) };
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'angenommen', angenommen_am = ${jetzt}, vertrag_pdf = COALESCE(${pdf}::bytea, vertrag_pdf),
           schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb(patch)}, true), updated_at = NOW()
     WHERE id = ${id} AND status = 'eingereicht'
     RETURNING id`) as any[];
  if (!frei) {
    const neu = await angebotLesen({ id });
    if (neu && String(neu.status) === "angenommen") return { ok: true, schon: true, meldung: C.schon(neu.angenommen_am ? kapitalCBerlinStempel(new Date(neu.angenommen_am)) : "—") };
    return nein(C.geaendert, 409);
  }
  const bis = kapitalTag(pr.bindungBis);
  await verlaufAngebot(id, wer, `Auftrag angenommen durch ${wer} — Vertrag geschlossen (Auftrag vom ${kapitalCBerlinDatum(pr.eingereichtAm)})${hashGleich ? ", Prüfsumme unverändert" : ""}${rueckfall ? ` — ${rueckfall}` : ""}.`);
  await kapitalCPruefAufgabeErledigen(d.ref, `Angenommen im Chefbüro (${wer}).`);
  if (rueckfall) {
    const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
    await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: PI.rueckfallTitel(d.ref), text: PI.rueckfallText(rueckfall).join("\n"),
      anBetreiber: true, dringend: true, schluessel: `global:${d.ref}:kapital-rueckfall`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(d.ref),
    }).catch((err) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe Rückfall:`, err));
  }
  void import("./fiaon-global-angebot-aufrufe").then((m) => m.aufrufeAnnahmeVermerken(id))
    .catch((err) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Annahme in der Aufruf-Aufgabe:`, err));
  // Der bestehende Weg ab der Annahme: Bestellzeile, Akte (unterschrieben_am = angenommen_am), Rechnung Teil 1 — dann EIN Versuch der
  // Auftragsbestätigung (Kritik: kein zweiter Versuch gleich hinterher; hängt etwas, holen Stundenlauf und „Nachholen“ nach).
  const f = await kapitalCFertigstellen(id).catch((err) => ({ ok: false, grund: fehlerText(err) } as { ok: boolean; grund?: string }));
  // Gegenlese M3: einladungImAufrufer — die Einladung plant dieser Weg selbst (unten), die Auftragsbestätigung lädt dann nicht ein.
  const n = f.ok ? await kapitalCNacharbeitLauf(id, { ausgeloestVon: `${wer} (Annahme im Chefbüro)`, einladungImAufrufer: true }).catch((err) => ({ bestaetigung: { ok: false, grund: fehlerText(err) } })) : null;
  const best = n?.bestaetigung ?? null;
  if (f.ok && best?.ok) {
    // Die Einladung zum persönlichen Zugang wie nach jeder Annahme (der Wrapper angebotAnnehmen läuft hier nicht) — eine Minute
    // später, so sagen es Formular und Meldung im Chefbüro (C.annehmenHinweis, C.angenommen). Gegenlese M3: NUR wenn die
    // Auftragsbestätigung (= unsere Annahme) wirklich raus ist — sonst holt das Nachholen sie mit der Bestätigung nach
    // (kapitalCNachAuftragsbestaetigung), der Kunde bekommt nie einen Zugang zu einem Vertrag, dessen Annahme ihn nicht erreicht hat.
    setTimeout(() => {
      void import("./fiaon-global-konto").then((K) => K.globalKontoNachAnnahme({ angebotRef: d.ref }))
        .then((x) => { if (x.ergebnis === "fehler") console.error(`[FIAON-KAPITAL-C] ${d.ref}: Einladung zum persönlichen Zugang nicht versandt: ${x.grund}`); })
        .catch((err) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Einladung zum persönlichen Zugang:`, err));
    }, 60_000).unref?.();
  }
  let meldung = !f.ok ? C.angenommenHaengt(f.grund ?? "unbekannt", bis) : best?.ok ? C.angenommen(d.kunde.email) : C.angenommenOhneMail(best?.grund ?? "unbekannt", bis);
  if (rueckfall) meldung += C.rueckfallZusatz(rueckfall);
  // E-570: Die Gesprächsperson meldet dem Kunden das Ergebnis (Auftrag im Office; nicht, wenn Justin selbst die Gespräche führt).
  // E-680: Ist die Glückwunsch-Mail raus, ruft der Vertrieb an (Auftrag mit Frist und Leitfaden) — dann kein zweiter Auftrag für dasselbe Gespräch.
  if (!best?.ok) void import("./fiaon-global-pruef-vorgespraech").then((m) => m.ergebnisMeldenAuftrag({
    angebotRef: d.ref, name: kapitalCName(d.kunde) || d.ref, personId: z.person_id != null ? Number(z.person_id) : null, angenommen: true, mailRaus: !!best?.ok,
  })).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Ergebnis melden:`, e));
  return { ok: true, meldung };
}

/**
 * E-540: „Ablehnen“ im Chefbüro (Route …/kapital-ablehnen, Body { grund, kundeInformieren }). Status „zurueckgezogen“ mit Marke
 * (ergebnis „abgelehnt“) — alle Verbraucher kennen den Status (410, Löschfrist, Lage). Nichts zu stornieren: Vor der Annahme gibt es
 * keine Bestellung, keine Akte, keine Rechnung. Häkchen vorbelegt an → die kurze Mitteilung geht automatisch aus welcome@ (ohne Grund).
 */
export async function kapitalCAuftragAblehnen(id: number, ein: { grund?: unknown; kundeInformieren?: unknown; kontaktSperre?: unknown } | null | undefined, wer: string): Promise<Ergebnis<{ meldung: string; schon?: true }>> {
  const C = KAPITAL_C_PRUEFUNG.chef;
  const grund = String(ein?.grund ?? "").replace(/\s+/g, " ").trim().slice(0, 500);
  if (grund.length < 5) return nein(C.grundFehlt, 400);
  // E-580 (17.12.2026): Mit der Ablehnung gleich „Nicht mehr kontaktieren“ (Vorschlag im Chefbüro). Grund und Worte VOR der Ablehnung
  // prüfen — sonst stünde die Ablehnung, und die Sperre scheiterte an einem zu kurzen Text.
  const ksEin = ein?.kontaktSperre && typeof ein.kontaktSperre === "object" ? ein.kontaktSperre as { grundArt?: unknown; grundText?: unknown } : null;
  if (ksEin) {
    const { sperreEingabePruefen } = await import("@shared/fiaon-kontakt-sperre");
    const p = sperreEingabePruefen(ksEin);
    if (!p.ok) return nein(`„Nicht mehr kontaktieren“: ${p.error}`, 400);
  }
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung)) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  const pr0 = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (String(z.status) === "zurueckgezogen" && pr0?.ergebnis === "abgelehnt") return { ok: true, schon: true, meldung: C.schonAbgelehnt(pr0.am ? kapitalCBerlinStempel(pr0.am) : "—") };
  const e = kapitalCEntscheidungPruefen({ status: String(z.status), pruefung: pr0, heute: berlinToday(), hashGleich: true });
  if (e.ablehnen) return nein(e.ablehnen, 409);
  if (z.auftrag_ref) return nein(C.nurEingereichtAblehnen, 409);
  const mitteilen = ein?.kundeInformieren !== false;
  const jetzt = new Date();
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'zurueckgezogen', zurueckgezogen_am = ${jetzt}, zurueckgezogen_von = ${wer}, zurueckgezogen_grund = ${`Abgelehnt nach Prüfung: ${grund}`},
           schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb({ ergebnis: "abgelehnt", am: jetzt.toISOString(), von: wer, grund, mitteilen })}, true),
           updated_at = NOW()
     WHERE id = ${id} AND status = 'eingereicht' AND auftrag_ref IS NULL
     RETURNING id`) as any[];
  if (!frei) {
    const neu = await angebotLesen({ id });
    const prN = neu ? kapitalCPruefungAus(json<Record<string, unknown>>(neu.schalter, {})) : null;
    if (neu && String(neu.status) === "zurueckgezogen" && prN?.ergebnis === "abgelehnt") return { ok: true, schon: true, meldung: C.schonAbgelehnt(prN.am ? kapitalCBerlinStempel(prN.am) : "—") };
    return nein(C.geaendert, 409);
  }
  const ref = String(z.angebot_ref); const email = String(json<any>(z.kunde, {}).email ?? "");
  await verlaufAngebot(id, wer, `Auftrag abgelehnt (${wer}) — Grund (intern): ${grund}; ${mitteilen ? "Kunde wird per E-Mail informiert (ohne Grund)" : "keine Mail an den Kunden"}.`);
  await kapitalCPruefAufgabeErledigen(ref, `Abgelehnt (${wer}).`);
  let teil: string = C.ohneMitteilung;
  let raus = false;
  if (mitteilen) {
    const m = await kapitalCAblehnungMitteilen(id, `${wer} (Ablehnung im Chefbüro)`).catch((err) => ({ ok: false, grund: fehlerText(err) } as { ok: boolean; grund: string | null }));
    teil = m.ok ? C.mitteilungRaus(email) : C.mitteilungNicht(m.grund ?? "unbekannt");
    raus = m.ok;
  }
  // E-570: Die Gesprächsperson meldet dem Kunden das Ergebnis — freundlich, ohne Gründe aus der Prüfung.
  void import("./fiaon-global-pruef-vorgespraech").then((m) => m.ergebnisMeldenAuftrag({
    angebotRef: ref, name: kapitalCName(kapitalCDatenAus(z).kunde) || ref, personId: z.person_id != null ? Number(z.person_id) : null, angenommen: false, mailRaus: raus,
  })).catch((e) => console.error(`[FIAON-KAPITAL-C] ${ref}: Ergebnis melden:`, e));
  // E-580: die Sperre NACH der Mitteilung (die Ablehnungs-Mail geht noch raus) — über die eine Schreibstelle (Angebot → Adresse, Person).
  let sperreTeil = "";
  if (ksEin) {
    const r = await (await import("./fiaon-kontakt-sperre")).kontaktSperreSetzen(
      { angebotId: id, grundArt: ksEin.grundArt, grundText: ksEin.grundText, quelle: "pruefvorbehalt" }, { id: null, name: wer },
    ).catch((err) => ({ ok: false as const, status: 500, error: fehlerText(err) }));
    sperreTeil = r.ok
      ? ` ${r.neu ? "„Nicht mehr kontaktieren“ gesetzt" : "„Nicht mehr kontaktieren“ stand schon"}: ${r.sperre.satz}.`
      : ` ACHTUNG: „Nicht mehr kontaktieren“ NICHT gesetzt (${r.error}) — bitte im Chefbüro › Global-Aufträge › Kontakt-Sperren nachholen.`;
  }
  return { ok: true, meldung: `${C.abgelehnt(teil)}${sperreTeil}` };
}

/**
 * E-540: die kurze, höfliche Mitteilung nach der Ablehnung (welcome@, ohne Grund, Texte 4.6) oder beim Verfall (Justin 01.12.2026:
 * der Kunde hört immer von uns) — genau einmal (Marke mitgeteiltAm). Brevo-Sperre vorher aufheben (Kritik: Brevo verwirft sonst
 * still auch Service-Mails; der Kunde hat eben einen Auftrag erteilt). Mailprotokoll global_kapital_c_ablehnung bzw. _verfall.
 */
export async function kapitalCAblehnungMitteilen(id: number, ausgeloestVon = PRUEF_SYSTEM): Promise<{ ok: boolean; grund: string | null; schon?: true }> {
  const z = await angebotLesen({ id });
  const pr = z ? kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {})) : null;
  if (!z || !pr || String(z.status) !== "zurueckgezogen" || (pr.ergebnis !== "abgelehnt" && pr.ergebnis !== "verfallen")) return { ok: false, grund: "Der Auftrag ist weder abgelehnt noch verfallen." };
  if (pr.mitgeteiltAm) return { ok: true, grund: null, schon: true };
  const verfall = pr.ergebnis === "verfallen"; const was = verfall ? "des Verfalls" : "der Ablehnung";
  const marke = new Date().toISOString();
  if (!(await pruefMarke(Number(z.id), "mitgeteiltAm", marke, "zurueckgezogen"))) return { ok: true, grund: null, schon: true };
  const d = kapitalCDatenAus(z); const k = d.kunde;
  const M = (verfall ? kapitalCVerfallMail : kapitalCAblehnungMail)({ ref: d.ref, kunde: k, eingereichtAm: pr.eingereichtAm, ansprech: kapitalCAnsprechpartnerSicht(d.parameter)[0] ?? null });
  let erg: { ok: boolean; grund: string | null; messageId: string | null };
  try {
    if (process.env.BREVO_API_KEY) {
      const { brevoSperreAufhebenBefund } = await import("./fiaon-brevo");
      const sperre = await brevoSperreAufhebenBefund(k.email).catch(() => null);
      if (sperre?.ergebnis === "aufgehoben" && sperre.status !== 404) await verlaufAngebot(Number(z.id), ausgeloestVon, "Brevo-Sperre der Kundenadresse vor der Mitteilung aufgehoben.").catch(() => {});
    }
    const { freitextSenden } = await import("../mail/motor");
    const r = await freitextSenden({
      an: k.email, betreff: M.betreff, absender: "welcome", text: [...M.absaetze, M.fussnote].join("\n\n"),
      baustein: {
        betreff: M.betreff, preheader: M.preheader, titel: M.titel, persoenlich: true,
        bereich: "business", kopfSatz: "FIAON Global", rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
        absaetze: M.absaetze.map(escape), fussnote: escape(M.fussnote),
      },
    });
    erg = { ok: r.ok, grund: r.ok ? null : (r.grund ?? "unbekannt"), messageId: r.messageId ?? null };
  } catch (e) { erg = { ok: false, grund: fehlerText(e), messageId: null }; }
  if (erg.ok) await verlaufAngebot(Number(z.id), ausgeloestVon, `Mitteilung ${was} an ${k.email} (welcome@${verfall ? "" : ", ohne Grund"}).`).catch(() => {});
  else {
    await pruefMarkeZurueck(Number(z.id), "mitgeteiltAm", marke, { mitteilungFehler: String(erg.grund).slice(0, 300) });
    await verlaufAngebot(Number(z.id), ausgeloestVon, `Mitteilung ${was} ging NICHT raus (${erg.grund}).`).catch(() => {});
  }
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: verfall ? "global_kapital_c_verfall" : "global_kapital_c_ablehnung", personId: z.person_id != null ? Number(z.person_id) : null, empfaenger: k.email || null,
      status: erg.ok ? "versandt" : "fehlgeschlagen", grund: erg.grund, payload: { angebot: d.ref }, ausgeloestVon, brevoMessageId: erg.messageId,
    });
  } catch (e) { console.error(`[FIAON-KAPITAL-C] ${d.ref}: Mailprotokoll ${verfall ? "Verfall" : "Ablehnung"}:`, e); }
  return { ok: erg.ok, grund: erg.grund };
}

/**
 * E-540 (Kritik): Die E-Mail-Adresse des Auftraggebers korrigieren — nur bei „eingereicht“. Sie steht nicht im Vertragstext (die
 * Prüfsumme bleibt), aber die Annahme muss dort ankommen. Danach geht die Eingangsbestätigung neu raus (Marken zurückgesetzt).
 * Die Route (…/kapital-email, Body { email }) baut ein anderer Teil.
 */
export async function kapitalCEmailKorrigieren(id: number, ein: { email?: unknown } | null | undefined, wer: string): Promise<Ergebnis<{ meldung: string }>> {
  const C = KAPITAL_C_PRUEFUNG.chef;
  const email = String(ein?.email ?? "").trim().toLowerCase();
  if (email.length > 160 || !/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email)) return nein(C.emailUngueltig, 400);
  const z = await angebotLesen({ id });
  if (!z || !istKapitalCFassung(z.fassung)) return nein("Dieses Kapital-Angebot gibt es nicht.", 404);
  if (String(z.status) !== "eingereicht") return nein(C.emailNurEingereicht, 409);
  // Gegenlese D2: Nach dem Ende der Bindung (der Stundenlauf hat den Auftrag nur noch nicht geschlossen) käme eine neue
  // Eingangsbestätigung mit einer Frist in der Vergangenheit — gesperrt wie „Auftrag annehmen“.
  const prE = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (prE && berlinToday() > prE.bindungBis) return nein(C.emailBindungVorbei(kapitalTag(prE.bindungBis)), 409);
  const alt = String(json<any>(z.kunde, {}).email ?? "").trim().toLowerCase();
  if (alt === email) return nein(C.emailGleich, 409);
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET kunde = jsonb_set(${sqlPool.unsafe(KUNDE_OBJ_SQL)}, '{email}', to_jsonb(${email}::text), true),
           schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb)
             || ${jsonb({ eingangMailAm: null, eingangVersuche: 0, eingangFehler: null, eingangZustellung: null, eingangZustellungGrund: null, emailKorrigiertAm: new Date().toISOString() })}, true),
           updated_at = NOW()
     WHERE id = ${id} AND status = 'eingereicht'
     RETURNING id`) as any[];
  if (!frei) return nein(C.geaendert, 409);
  await verlaufAngebot(id, wer, `E-Mail-Adresse des Auftraggebers korrigiert (vorher ${alt || "—"}) — sie steht nicht im Vertragstext, die Prüfsumme bleibt; die Eingangsbestätigung geht neu raus.`);
  const best = await kapitalCEingangsbestaetigung(id, `${wer} (E-Mail korrigiert)`).catch((err) => ({ ok: false, grund: fehlerText(err) } as { ok: boolean; grund: string | null }));
  return { ok: true, meldung: best.ok ? C.emailKorrigiert(email) : C.emailKorrigiertOhneMail(email, best.grund ?? "unbekannt") };
}

/** E-540: Kam die Annahme nicht rechtzeitig an — EINE dringende Aufgabe (Marke zuSpaetAm), Verlauf. Kein Kundenkontakt. */
async function kapitalCZuSpaetMelden(z: AngebotZeile, pr: KapitalCPruefung, ref1: string | null, grund: string): Promise<boolean> {
  if (!(await pruefMarke(Number(z.id), "zuSpaetAm", new Date().toISOString(), "angenommen"))) return false;
  const PI = KAPITAL_C_PRUEFUNG.intern;
  const ref = String(z.angebot_ref); const name = kapitalCName(json<any>(z.kunde, {})) || ref;
  await verlaufAngebot(Number(z.id), "System", `Annahme kam nicht rechtzeitig an (Bindung bis ${kapitalTag(pr.bindungBis)}): ${grund}. Aufgabe an Justin.`);
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: ref1, titel: PI.zuSpaetTitel({ ref, name }), text: PI.zuSpaetText({ bis: kapitalTag(pr.bindungBis), grund }).join("\n"),
    dringend: true, anBetreiber: true, schluessel: `global:${ref}:kapital-annahme-zu-spaet`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(ref),
  });
  return true;
}

/**
 * E-540: Verfall nach sieben Tagen — Status „zurueckgezogen“ (ergebnis „verfallen“), Aufgabe, Mail an js@. Justin 01.12.2026: Der Kunde
 * hört immer von uns — die kurze Mitteilung geht automatisch aus welcome@ (genau einmal); nur wenn sie scheitert, ein Entwurf in js@.
 */
async function kapitalCVerfallen(z: AngebotZeile): Promise<boolean> {
  const PI = KAPITAL_C_PRUEFUNG.intern; const id = Number(z.id);
  // Gegenlese D9: verfallMeldungOffen — bis verfallGemeldetAm steht, holt der Stundenlauf die Meldung nach (kapitalCVerfallMelden).
  const [frei] = (await sqlPool`
    UPDATE fiaon_global_angebote
       SET status = 'zurueckgezogen', zurueckgezogen_am = NOW(), zurueckgezogen_von = 'System', zurueckgezogen_grund = ${PI.verfallGrund},
           schalter = jsonb_set(${schalterSql()}, '{pruefung}', COALESCE((${schalterSql()})->'pruefung', '{}'::jsonb) || ${jsonb({ ergebnis: "verfallen", am: new Date().toISOString(), von: "System", verfallMeldungOffen: true })}, true),
           updated_at = NOW()
     WHERE id = ${id} AND status = 'eingereicht'
     RETURNING id`) as any[];
  if (!frei) return false;
  await kapitalCVerfallMelden(id);
  return true;
}
/**
 * E-540 (Gegenlese D9): alles nach dem Statuswechsel des Verfalls — Verlauf, Prüf-Aufgabe erledigen, Mitteilung an den Kunden (sonst
 * Entwurf in js@), Aufgabe und Mail an js@ — wiederholbar: Bricht ein Lauf dazwischen ab (Neustart, Absturz), holt der nächste
 * Stundenlauf es nach (verfallMeldungOffen ohne verfallGemeldetAm). Nichts doppelt: Verlauf nur einmal, Mitteilung über mitgeteiltAm,
 * Entwurf und Mail an js@ über eigene Marken (erst beanspruchen, dann senden), Aufgabe über ihren Schlüssel; zuletzt verfallGemeldetAm.
 */
export async function kapitalCVerfallMelden(id: number): Promise<boolean> {
  const z = await angebotLesen({ id });
  const pr = z ? kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {})) : null;
  if (!z || !pr || !istKapitalCFassung(z.fassung) || String(z.status) !== "zurueckgezogen" || pr.ergebnis !== "verfallen" || pr.verfallGemeldetAm) return false;
  const PI = KAPITAL_C_PRUEFUNG.intern; const d = kapitalCDatenAus(z);
  const bis = kapitalTag(pr.bindungBis); const name = kapitalCName(d.kunde) || d.ref;
  const satz = `Nicht binnen sieben Tagen angenommen (Bindung bis ${bis}) — der Kunde ist nicht mehr gebunden.`;
  const verlauf0 = json<unknown>(z.verlauf, []);
  if (!(Array.isArray(verlauf0) ? verlauf0 : []).some((v) => !!v && typeof v === "object" && String((v as { was?: unknown }).was ?? "") === satz)) await verlaufAngebot(id, "System", satz);
  await kapitalCPruefAufgabeErledigen(d.ref, "Verfallen — nicht rechtzeitig angenommen.");
  const m = await kapitalCAblehnungMitteilen(id, PRUEF_SYSTEM).catch((err) => ({ ok: false, grund: fehlerText(err) } as { ok: boolean; grund: string | null }));
  const zeilen: string[] = [PI.verfallText(bis)];
  if (m.ok) zeilen.push(PI.verfallMitgeteilt(String(d.kunde.email ?? "")));
  else {
    // Der Entwurf in js@ genau einmal: erst die Marke, dann anlegen — das Ergebnis steht im Vermerk (für einen Nachlauf).
    let entwurfSatz: string;
    if (await pruefMarke(id, "verfallEntwurfAm", new Date().toISOString(), "zurueckgezogen")) {
      const entwurf = await kapitalCVerfallEntwurf(d, pr);
      entwurfSatz = entwurf.ok ? PI.verfallEntwurfDa : PI.verfallEntwurfNicht(entwurf.grund ?? "unbekannt", entwurf.text);
      await pruefSetzen(id, { verfallEntwurf: entwurf.ok ? "angelegt" : `nicht angelegt: ${String(entwurf.grund ?? "unbekannt").slice(0, 200)}` }, "zurueckgezogen");
    } else {
      const vorher = String(pr.verfallEntwurf ?? "");
      entwurfSatz = vorher.startsWith("nicht angelegt") ? PI.verfallEntwurfNicht(vorher.replace(/^nicht angelegt: /, ""), kapitalCVerfallEntwurfText(d, pr)) : PI.verfallEntwurfDa;
    }
    zeilen.push(PI.verfallNichtMitgeteilt(m.grund ?? "unbekannt"), entwurfSatz);
  }
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  await auftragFuerKunden({
    personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: PI.verfallTitel({ ref: d.ref, name }), text: zeilen.join("\n\n"),
    dringend: true, anBetreiber: true, schluessel: `global:${d.ref}:kapital-verfallen`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(d.ref),
  }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe Verfall:`, e));
  // Die Mail an js@ genau einmal (erst die Marke).
  if (await pruefMarke(id, "verfallJustinMailAm", new Date().toISOString(), "zurueckgezogen")) await kapitalCJustinMail(PI.verfallTitel({ ref: d.ref, name }), zeilen, d.ref);
  await pruefSetzen(id, { verfallGemeldetAm: new Date().toISOString() }, "zurueckgezogen");
  return true;
}
/** E-540: der Text des Entwurfs beim Verfall (Anrede, Absatz, Frage, Gruß) — eine Quelle für Entwurf und Aufgabe. */
function kapitalCVerfallEntwurfText(d: KapitalCDaten, pr: KapitalCPruefung): string {
  const teile0 = KAPITAL_C_PRUEFUNG.intern.verfallEntwurf({ anrede: kapitalCAnrede(d.kunde), datum: kapitalCBerlinDatum(pr.eingereichtAm) });
  return [teile0.anrede, ...teile0.absaetze, teile0.frage, teile0.gruss].join("\n\n");
}
/** E-540: nur wenn die automatische Mitteilung beim Verfall scheitert — ein Entwurf in js@ mit der echten Signatur (Weg wie E-508), sendet nie. */
async function kapitalCVerfallEntwurf(d: KapitalCDaten, pr: KapitalCPruefung): Promise<{ ok: boolean; grund: string | null; text: string }> {
  const PI = KAPITAL_C_PRUEFUNG.intern;
  const teile0 = PI.verfallEntwurf({ anrede: kapitalCAnrede(d.kunde), datum: kapitalCBerlinDatum(pr.eingereichtAm) });
  const text = kapitalCVerfallEntwurfText(d, pr);
  const an = String(d.kunde.email ?? "").trim();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(an)) return { ok: false, grund: "keine gültige E-Mail-Adresse am Angebot", text };
  try {
    const { gmailBereit, neueMailEntwurf } = await import("./fiaon-gmail");
    if (!gmailBereit()) return { ok: false, grund: "Gmail ist auf diesem Server nicht eingerichtet", text };
    const { radarAbsenderFuer } = await import("./fiaon-radar");
    const a = await radarAbsenderFuer("js@fiaon.com").catch(() => null);
    if (!a) return { ok: false, grund: "die Signatur aus Gmail ließ sich nicht lesen", text };
    const { persoenlicheMailHtml, persoenlicheMailText } = await import("./fiaon-signatur");
    const teile = { ...teile0, signatur: { html: a.signaturHtml, text: a.signaturText } };
    const entwurfId = await neueMailEntwurf("js@fiaon.com", { vonName: a.name, an, betreff: PI.verfallEntwurfBetreff(d.ref), text: persoenlicheMailText(teile), html: persoenlicheMailHtml(teile) });
    return entwurfId ? { ok: true, grund: null, text } : { ok: false, grund: "Gmail hat keinen Entwurf zurückgemeldet", text };
  } catch (e) { return { ok: false, grund: fehlerText(e), text }; }
}

/**
 * E-540: der Stundenlauf (aus kapitalFristLauf). Je eingereichter Zeile: Nacharbeit nachholen (frühestens 15 Minuten nach dem
 * Eingang), Zustellung der Eingangsbestätigung prüfen (mit Brevo), Erinnerungen ab 08:00 Uhr (Marken statt genauer Tage — Kritik),
 * Verfall nach dem Ende der Bindung. Danach angenommene Prüf-Aufträge: Kam die Auftragsbestätigung bis zum Ende der Bindung an
 * (Kritik)? Dem Kunden schreibt der Lauf nur die Pflicht-Eingangsbestätigung (Nachholen) und beim Verfall die kurze Mitteilung.
 */
export async function kapitalCPruefLauf(jetzt: Date = new Date()): Promise<{ eingereicht: number; nachgeholt: number; zustellung: number; erinnert: number; verfallen: number; zuSpaet: number; verfallNachgeholt: number }> {
  const heute = berlinToday(jetzt); const minuten = kapitalCBerlinMinuten(jetzt);
  const aus = { eingereicht: 0, nachgeholt: 0, zustellung: 0, erinnert: 0, verfallen: 0, zuSpaet: 0, verfallNachgeholt: 0 };
  const zeilen = (await sqlPool`
    SELECT id FROM fiaon_global_angebote WHERE status = 'eingereicht' AND fassung LIKE 'IA-KAPITAL-%-C'
     ORDER BY ((CASE WHEN jsonb_typeof(schalter) = 'string' THEN (schalter #>> '{}')::jsonb ELSE schalter END)->'pruefung'->>'bindungBis') NULLS FIRST, id
     LIMIT 50`) as any[];
  // E-553 (Gegenprüfung): nach Dringlichkeit (Ende der Bindung zuerst, ohne Marke ganz vorn) — vorher nach id, dann blieben bei mehr als
  // 50 eingereichten die jüngeren ohne Erinnerung und ohne Verfall, bis vorne Plätze frei wurden.
  for (const r of zeilen) {
    const z = await angebotLesen({ id: Number(r.id) });
    if (!z || !istKapitalCFassung(z.fassung) || String(z.status) !== "eingereicht") continue;
    aus.eingereicht++;
    try {
      const x = await kapitalCPruefZeile(z, heute, minuten, jetzt);
      aus.nachgeholt += x.nachgeholt; aus.zustellung += x.zustellung; aus.erinnert += x.erinnert; aus.verfallen += x.verfallen;
    } catch (e) { console.error(`[FIAON-KAPITAL-C] ${z.angebot_ref}: Prüflauf:`, e); }
  }
  // Gegenlese D9: Verfall nachholen — der Status ist gewechselt, die Meldung aber nicht zu Ende gelaufen (Neustart, Absturz). Nur
  // Zeilen, die dieser Stand verfallen ließ (verfallMeldungOffen, noch ohne verfallGemeldetAm), frühestens fünf Minuten danach.
  const verfallOffen = (await sqlPool`
    SELECT id FROM fiaon_global_angebote
     WHERE status = 'zurueckgezogen' AND fassung LIKE 'IA-KAPITAL-%-C'
       AND strpos(schalter::text, 'verfallMeldungOffen') > 0 AND strpos(schalter::text, 'verfallGemeldetAm') = 0
       AND zurueckgezogen_am < ${new Date(jetzt.getTime() - 5 * 60_000)} AND zurueckgezogen_am > ${new Date(jetzt.getTime() - 3 * 864e5)}
     ORDER BY id LIMIT 20`.catch((e) => { console.error("[FIAON-KAPITAL-C] Verfall nachholen:", e); return []; })) as any[];
  for (const r of verfallOffen) {
    try { if (await kapitalCVerfallMelden(Number(r.id))) aus.verfallNachgeholt++; } catch (e) { console.error(`[FIAON-KAPITAL-C] ${r.id}: Verfall nachholen:`, e); }
  }
  // Nach der Annahme (Kritik): Ist die Bindung vorbei und die Auftragsbestätigung nicht nachweislich angekommen, ist KEIN Vertrag
  // geschlossen — einmal je Auftrag eine dringende Aufgabe. „strpos“ ohne Anführungszeichen trifft auch schalter als JSON-Text (E-238).
  const angenommen = (await sqlPool`
    SELECT a.id, a.angebot_ref, a.person_id, a.kunde, a.schalter, a.auftrag_ref, a.status, g.auftrag_mail_am
      FROM fiaon_global_angebote a LEFT JOIN fiaon_global_auftraege g ON g.ref = a.auftrag_ref
     WHERE a.status = 'angenommen' AND a.fassung LIKE 'IA-KAPITAL-%-C' AND a.angenommen_am > ${new Date(jetzt.getTime() - 21 * 864e5)}
       AND strpos(a.schalter::text, 'pruefung') > 0
     ORDER BY a.id LIMIT 50`) as any[];
  for (const a of angenommen) {
    const pr = kapitalCPruefungAus(json<Record<string, unknown>>(a.schalter, {}));
    if (!pr || pr.zugangGeprueftAm || heute <= pr.bindungBis) continue;
    try {
      const st = a.auftrag_mail_am ? await kapitalCZustellStand(String(a.angebot_ref), new Date(a.auftrag_mail_am)).catch(() => null) : null;
      const zuSpaet = !a.auftrag_mail_am ? "die Auftragsbestätigung ging nie raus" : st?.stand === "gescheitert" ? st.satz : null;
      if (!(await pruefMarke(Number(a.id), "zugangGeprueftAm", jetzt.toISOString(), "angenommen"))) continue;
      if (zuSpaet && (await kapitalCZuSpaetMelden(a as AngebotZeile, pr, a.auftrag_ref ? String(a.auftrag_ref) : null, zuSpaet))) aus.zuSpaet++;
    } catch (e) { console.error(`[FIAON-KAPITAL-C] ${a.angebot_ref}: Prüfung des Zugangs:`, e); }
  }
  return aus;
}
async function kapitalCPruefZeile(z: AngebotZeile, heute: string, minuten: number, jetzt: Date): Promise<{ nachgeholt: number; zustellung: number; erinnert: number; verfallen: number }> {
  const aus = { nachgeholt: 0, zustellung: 0, erinnert: 0, verfallen: 0 };
  const PI = KAPITAL_C_PRUEFUNG.intern; const id = Number(z.id);
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  const d = kapitalCDatenAus(z); const name = kapitalCName(d.kunde) || d.ref;
  const { auftragFuerKunden } = await import("../routes/fiaon-betreiber-todo");
  if (!pr) {
    await auftragFuerKunden({
      personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: PI.vermerkFehltTitel(d.ref), text: PI.vermerkFehltText,
      dringend: true, anBetreiber: true, schluessel: `global:${d.ref}:kapital-pruefvermerk-fehlt`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(d.ref),
    });
    return aus;
  }
  const rest = kapitalCBindungRest(heute, pr.bindungBis);
  // Verfall: Die Bindung ist vorbei — der Kunde ist frei (§ 148 BGB) und bekommt die kurze Mitteilung (Justin 01.12.2026).
  if (rest < 0) { if (await kapitalCVerfallen(z)) aus.verfallen++; return aus; }
  // Verlorene Marke: beansprucht, aber nie versucht (Prozess starb) — nach zwei Stunden ohne Eintrag im Mailprotokoll zurück.
  if (pr.eingangMailAm && !pr.eingangZustellung && jetzt.getTime() - Date.parse(pr.eingangMailAm) > 2 * 3600_000) {
    const [m] = (await sqlPool`
      SELECT 1 AS da FROM fiaon_mail_log WHERE event = 'global_kapital_c_eingang' AND strpos(payload::text, ${d.ref}) > 0
         AND created_at >= ${new Date(Date.parse(pr.eingangMailAm) - 10 * 60_000)} LIMIT 1`.catch(() => [{ da: 1 }])) as any[];
    if (!m) { await pruefMarkeZurueck(id, "eingangMailAm", pr.eingangMailAm, { eingangFehler: "kein Versand im Mailprotokoll — neuer Versuch" }); pr.eingangMailAm = undefined; }
  }
  // Nachholen (frühestens 15 Minuten nach dem Eingang — vorher läuft die Nacharbeit des Klicks noch).
  const fehlt = (!pr.eingangMailAm && Number(pr.eingangVersuche ?? 0) < 3) || !pr.aufgabeAm || (!pr.pruefMailAm && Number(pr.pruefMailVersuche ?? 0) < 3);
  if (fehlt && jetzt.getTime() - Date.parse(pr.eingereichtAm) > 15 * 60_000) {
    await kapitalCEingangNacharbeit(id, "System (Stundenlauf, Prüfvorbehalt)");
    aus.nachgeholt++;
  }
  // Zustellung der Eingangsbestätigung (Kritik): Bounce = Alarm — auch die Annahme müsste an diese Adresse.
  if (process.env.BREVO_API_KEY && pr.eingangMailAm && !pr.eingangZustellung && jetzt.getTime() - Date.parse(pr.eingangMailAm) > 2 * 3600_000) {
    const st = await kapitalCEingangZustellStand(d.ref, new Date(pr.eingangMailAm)).catch(() => null);
    if (st?.stand === "zugestellt") await pruefSetzen(id, { eingangZustellung: "zugestellt" }, "eingereicht");
    else if (st?.stand === "gescheitert" && (await pruefSetzen(id, { eingangZustellung: st.zustellung ?? "gescheitert", eingangZustellungGrund: st.satz.slice(0, 300) }, "eingereicht"))) {
      aus.zustellung++;
      await verlaufAngebot(id, "System", `Eingangsbestätigung NICHT zugestellt (${st.satz}) — Aufgabe an Justin.`).catch(() => {});
      await auftragFuerKunden({
        personId: z.person_id != null ? Number(z.person_id) : null, ref: null, titel: PI.eingangNichtZugestelltTitel({ ref: d.ref, name }),
        text: PI.eingangNichtZugestelltText({ email: d.kunde.email, satz: st.satz }).join("\n"),
        dringend: true, anBetreiber: true, schluessel: `global:${d.ref}:kapital-eingang-zustellung:${Date.parse(pr.eingangMailAm)}`, bereich: "konten", quelle: "global", autorName: "FIAON Global", link: PI.link(d.ref),
      }).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Aufgabe Zustellung Eingang:`, e));
    }
  }
  // Erinnerungen ab 08:00 Uhr Berliner Zeit — robust über Marken (fällt ein Lauf aus, kommt die Erinnerung beim nächsten).
  if (minuten >= 8 * 60 && rest >= 0 && rest <= 2) {
    const letzter = rest === 0;
    const feld = letzter ? "erinnertLetzterTagAm" : "erinnertZweiTageAm";
    const schon = letzter ? pr.erinnertLetzterTagAm : pr.erinnertZweiTageAm;
    if (!schon && (await pruefMarke(id, feld, jetzt.toISOString(), "eingereicht"))) {
      const betreff = letzter ? PI.erinnerungLetzterBetreff({ ref: d.ref, name }) : PI.erinnerungZweiBetreff({ ref: d.ref, name, rest });
      const text = PI.erinnerungText({ name, tagKurz: kapitalCBerlinDatum(pr.eingereichtAm).slice(0, 6), bis: kapitalTag(pr.bindungBis), link: absoluteUrl(PI.link(d.ref)) });
      await kapitalCJustinMail(betreff, [text], d.ref);
      await kapitalCPruefAufgabe(z, d, pr, PI.erinnerungAufgabe(betreff)).catch((e) => console.error(`[FIAON-KAPITAL-C] ${d.ref}: Erinnerung in der Prüf-Aufgabe:`, e));
      aus.erinnert++;
    }
  }
  return aus;
}

/** E-540: der Prüf-Block der Chefbüro-Liste — null ohne Prüfvermerk. Die Prüfsumme wird nur bei „eingereicht“ gerechnet. */
function kapitalCPruefListe(z: AngebotZeile, d: KapitalCDaten, w: ReturnType<typeof kapitalCWahlAus>, heute: string, akteMail: { am: string | null; fehler: string | null } | null = null): { pruefung: Record<string, unknown>; knoepfe: Record<string, string | null> } | null {
  const pr = kapitalCPruefungAus(json<Record<string, unknown>>(z.schalter, {}));
  if (!pr) return null;
  const C = KAPITAL_C_PRUEFUNG.chef;
  const status = String(z.status); const eingereicht = status === "eingereicht";
  const rest = kapitalCBindungRest(heute, pr.bindungBis);
  const hashGleich = eingereicht ? !!z.text_hash && kapitalCTextHash(d) === String(z.text_hash) : true;
  // Die Warnung am letzten Abend nur mit der echten Uhr (die Liste bekommt `heute` von außen).
  const minuten = heute === kapitalCBerlinTag(new Date()) ? kapitalCBerlinMinuten() : undefined;
  const e = kapitalCEntscheidungPruefen({ status, pruefung: pr, heute, hashGleich, minuten });
  const stempelKurz = (iso: string) => { const s = kapitalCBerlinStempel(iso); return `${s.slice(0, 6)}${s.slice(10)}`; };
  const vorschau = kapitalCAblehnungMail({ ref: d.ref, kunde: d.kunde, eingereichtAm: pr.eingereichtAm, ansprech: kapitalCAnsprechpartner(d.parameter)[0] ?? null });
  return {
    pruefung: {
      fassung: pr.fassung, eingereichtAm: pr.eingereichtAm, bindungBis: pr.bindungBis, tageRest: rest,
      ergebnis: pr.ergebnis ?? null, am: pr.am ?? null, von: pr.von ?? null, grund: pr.grund ?? null,
      mitteilen: pr.mitteilen ?? null, mitgeteiltAm: pr.mitgeteiltAm ?? null, mitteilungFehler: pr.mitteilungFehler ?? null,
      eingangMailAm: pr.eingangMailAm ?? null, eingangVersuche: Number(pr.eingangVersuche ?? 0), eingangZustellung: pr.eingangZustellung ?? null, rueckfall: pr.rueckfall ?? null,
      // Gegenlese M1: die Auftragsbestätigung (= unsere Annahme) laut Akte — nicht bestaetigung_mail_am (das ist bei Fassung C nur die
      // Einmal-Marke der Mail an js@). Leer ohne Akte; nach einem Bounce leer mit dem Grund „nicht zugestellt: …“.
      auftragMailAm: akteMail?.am ?? null, auftragMailFehler: akteMail?.fehler ?? null, zuSpaetAm: pr.zuSpaetAm ?? null,
      email: d.kunde.email, llc: w?.llc ?? null,
      statusText: pr.ergebnis === "abgelehnt" ? C.statusAbgelehnt : pr.ergebnis === "verfallen" ? C.statusVerfallen : eingereicht ? C.statusEingereicht : null,
      zeile: C.zeile({ unterschriebenAm: kapitalCBerlinStempel(pr.eingereichtAm), ip: String(z.ip ?? ""), hash: String(z.text_hash ?? ""), bis: kapitalTag(pr.bindungBis), rest, eingangMailAm: pr.eingangMailAm ? stempelKurz(pr.eingangMailAm) : null, zustellung: pr.eingangZustellung ?? null }),
      ergebnisZeile: pr.ergebnis === "abgelehnt" ? C.abgelehntZeile({ am: pr.am ? kapitalCBerlinDatum(pr.am) : "—", von: pr.von ?? "—", grund: pr.grund ?? "—", informiert: !!pr.mitgeteiltAm })
        : pr.ergebnis === "verfallen" ? C.verfallenZeile(kapitalTag(pr.bindungBis)) : null,
      annehmenHinweis: C.annehmenHinweis(d.kunde.email),
      ablehnungBetreff: vorschau.betreff, ablehnungVorschau: [...vorschau.absaetze, vorschau.fussnote],
    },
    // Gegenlese D2: „E-Mail korrigieren“ nach dem Ende der Bindung gesperrt (wie die Route).
    knoepfe: eingereicht ? { annehmen: e.annehmen, ablehnen: e.ablehnen, hinweis: e.hinweis, email: rest < 0 ? C.emailBindungVorbei(kapitalTag(pr.bindungBis)) : null } : {},
  };
}

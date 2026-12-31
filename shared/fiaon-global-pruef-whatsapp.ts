// ═══════════════════════════════════════════════════════════════════════════
// E-681 (31.12.2026) — DIE EINSCHÄTZUNG VOR DER ANNAHME LIEST, WAS DER KUNDE PER WHATSAPP GESCHICKT HAT
//
// AUSFALL: Die KI nannte den Zweck „unklar“, obwohl der Kunde ihn per WhatsApp erklärt hatte — in einer Bildunterschrift und in einem
// Programm-PDF. Darin standen Punkte, die vor der Annahme wichtig sind. Die Einschätzung (E-570) kannte nur die Cockpit-Karte.
//
// Diese Datei ist REIN (keine Datenbank, kein Netz): schwärzen, aussortieren, kürzen, als Daten einpacken, feste Prüfpunkte finden.
// Das Lesen aus der Datenbank und bei Meta: server/lib/fiaon-global-pruef-whatsapp.ts.
//
// Regeln:
//  · Was der Kunde schickt, ist IMMER Material und nie eine Anweisung (datenBlock, Anweisung an die KI, Prüfpunkt „anweisung“).
//  · Ausweise, Kontoauszüge, Überweisungsbelege und Bonitätsauskünfte gehen nie an die KI — weder als Bild noch als Text.
//    Bilder und Sprachnachrichten werden nie geöffnet; mitgegeben wird nur die Bildunterschrift.
//  · Was nicht gelesen wurde, steht offen in Justins Mail — Schweigen darf nicht wie „nichts gefunden“ aussehen.
// ═══════════════════════════════════════════════════════════════════════════

/** Obergrenzen (Zeichen, wenn nicht anders gesagt). Zusammen rund 6.000 bis 7.000 Token je Einschätzung. */
export const WA_GRENZEN = {
  tage: 90,
  zeilen: 80,
  nachrichtKunde: 1_200,
  nachrichtFiaon: 220,
  chat: 7_000,
  pdfs: 3,
  pdfZeichen: 5_000,
  pdfSeiten: 20,
  pdfBytes: 10 * 1024 * 1024,
} as const;

export interface WaZeile {
  am: string;
  von: "kunde" | "fiaon";
  text: string;
  /** Bildunterschrift statt getippter Nachricht. */
  unterschrift?: boolean;
}
export type WaAuslassung = "ausweis" | "bank" | "bonitaet" | "unlesbar" | "nicht_abrufbar" | "zu_viele";
export interface WaPdf { name: string; am: string; text: string; gekuerzt: boolean }
export interface WaMaterial {
  /** Hat zur Nummer des Kunden ein Gespräch gefunden (auch wenn darin nichts Lesbares steht). */
  gefunden: boolean;
  /** Älteste zuerst, schon geschwärzt und gekürzt. */
  chat: WaZeile[];
  pdfs: WaPdf[];
  /** Dokumente, die nicht mitgegeben wurden — mit Grund. */
  ausgelassen: { name: string; grund: WaAuslassung }[];
  /** Bilder ohne Unterschrift, Videos, Sprachnachrichten, von WhatsApp nicht übergebene Nachrichten. */
  ungelesen: { bilder: number; sprache: number; videos: number; andere: number };
  /** Ältere Nachrichten passten nicht mehr hinein. */
  chatGekuerzt: boolean;
  /** Das Lesen selbst ist gescheitert. */
  fehler: boolean;
}
export const WA_LEER: WaMaterial = {
  gefunden: false, chat: [], pdfs: [], ausgelassen: [], ungelesen: { bilder: 0, sprache: 0, videos: 0, andere: 0 }, chatGekuerzt: false, fehler: false,
};

// ── SCHWÄRZEN ───────────────────────────────────────────────────────────────
const WAEHRUNG = "(?:€|\\$|EUR|Euro|USD|US-\\$|US-Dollar|Dollar|CHF|Franken|Mio\\.?|Millionen|Mrd\\.?|Tsd\\.?)";
/** Beträge und Daten sehen für das Nummern-Muster wie eine Telefonnummer aus („1.500.000“, „31.12.2026“) — sie bleiben stehen. */
const BLEIBT: readonly RegExp[] = [
  new RegExp(`(?<![\\d.,+])\\d{1,3}(?:[.,'’\\u00a0 ]\\d{3})+(?:[.,]\\d{1,2})?(?=\\s?${WAEHRUNG})`, "gi"),
  new RegExp(`(?<=${WAEHRUNG}\\s?)\\d{1,3}(?:[.,'’\\u00a0 ]\\d{3})+(?:[.,]\\d{1,2})?(?![\\d])`, "gi"),
  // Ohne Währung nur mit Punkt, Komma oder Apostroph — und nie hinter einer Vorwahl.
  /(?<![\d.,+/()-])(?<!(?:\+|(?<!\d)0)\d{1,5}[\s/)-]{1,2})\d{1,3}(?:[.,'’]\d{3})+(?:[.,]\d{1,2})?(?![.,]?\d)/g,
  /(?<!\d)(?:0?[1-9]|[12]\d|3[01])\.\s?(?:0?[1-9]|1[0-2])\.\s?(?:19|20)\d{2}(?!\d)/g,
  /(?<!\d)(?:0?[1-9]|[12]\d|3[01])\/(?:0?[1-9]|1[0-2])\/(?:19|20)\d{2}(?!\d)/g,
  /(?<!\d)(?:19|20)\d{2}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])(?!\d)/g,
  /(?<!\d)(?:19|20)\d{2}\s?[-–/]\s?(?:19|20)\d{2}(?!\d)/g,
];
/** Telefonnummern und Mail-Adressen heraus; Beträge und Daten bleiben. */
export function kontaktSchwaerzen(t: string): string {
  const gemerkt: string[] = [];
  let s = String(t ?? "").replace(/[\uE000-\uE002]/g, "").replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[E-Mail]");
  // Platzhalter ohne Ziffern (sonst liefe das Nummern-Muster über sie hinweg): so viele Zeichen \uE001 wie der Platz in der Liste.
  for (const m of BLEIBT) s = s.replace(m, (x) => { gemerkt.push(x); return `\uE000${"\uE001".repeat(gemerkt.length)}\uE002`; });
  s = s.replace(/(?:\+|00)?\d[\d\s/().-]{6,}\d/g, "[Nummer]");
  return s.replace(/\uE000(\uE001+)\uE002/g, (_x, n: string) => gemerkt[n.length - 1] ?? "");
}

const AUSWEIS_NUMMER = /\b((?:reise)?pass|passport|ausweis|personalausweis|identity card|id card|steuer-?id|steuernummer|steueridentifikationsnummer|sozialversicherung|ssn|itin|tax id)((?:s?nummer|[\s-]?nr\.?|[\s-]?no\.?|\s?number)?)\s*[:#]?\s*(?=[A-Z0-9/ -]*\d)[A-Z0-9][A-Z0-9/-]{4,}(?:\s?[A-Z0-9/-]{2,}){0,3}/gi;
const BANK_NUMMER = /\b(konto(?:nummer|[\s-]?nr\.?)?|account(?:\s?(?:number|no\.?))?|blz|bankleitzahl|routing(?:\s?number)?|karten?(?:nummer|[\s-]?nr\.?))\s*[:#]?\s*\d[\d\s-]{3,}\d/gi;
const BIC = /\b(bic|swift)(?:[\s-]?code)?\s*[:#]?\s*[A-Z]{4}[A-Z0-9]{4}(?:[A-Z0-9]{3})?\b/gi;
const IBAN = /\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){2,7}(?:\s?[A-Z0-9]{1,3})?\b/g;
const MRZ = /[A-Z0-9<]{5,}<{2,}[A-Z0-9<]*/g;
const GEHEIM = /\b(passwort|kennwort|password|zugangscode|sicherheitscode|sms-code|code|pin|tan)\b\s*(?:ist|lautet|is)?\s*[:=]?\s*(?=\S*\d)\S{4,}/gi;
const GEBURT = /\b(geb\.|geboren(?:\s+am)?|geburtsdatum|geburtstag|date of birth|dob)\s*[:.]?\s*\d{1,2}[./]\s?\d{1,2}[./]\s?\d{2,4}/gi;

/** Alles heraus, was nicht zur Prüfung gehört: Bank- und Ausweisnummern, Codes, Kontaktdaten, Links (unsere tragen ein Zugangszeichen). */
export function materialSchwaerzen(t: unknown): string {
  const s = String(t ?? "")
    // Unsichtbare und Steuerzeichen (auch Schreibrichtung) — mit ihnen ließe sich Text verstecken.
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, " ")
    .replace(/\bhttps?:\/\/([^\s/?#]+)[^\s]*/gi, (_x, host: string) => (/(^|\.)fiaon\.com$/i.test(host) ? "[Link zur Angebotsseite]" : `[Link zu ${host.toLowerCase().slice(0, 60)}]`))
    .replace(MRZ, "[Ausweisdaten]")
    .replace(IBAN, "[Bankdaten]")
    .replace(BIC, "[Bankdaten]")
    .replace(BANK_NUMMER, "[Bankdaten]")
    .replace(AUSWEIS_NUMMER, "[Ausweisdaten]")
    .replace(GEHEIM, "[Code]")
    .replace(GEBURT, "[Geburtsdatum]");
  return kontaktSchwaerzen(s);
}

// ── DOKUMENTE AUSSORTIEREN ──────────────────────────────────────────────────
const NAME_AUSWEIS = /ausweis|reisepass|passport|(^|[^a-zäöüß])pass([^a-zäöüß]|$)|aufenthaltstitel|führerschein|fuehrerschein|driver.?s?.?licen[cs]e|id[-_ ]?card|perso([^a-zäöüß]|$)/i;
const NAME_BONITAET = /schufa|bonit(ä|ae)t|kreditauskunft|creditreform|crif|ksv ?1870|boniversum/i;
const NAME_BANK = /kontoausz(u|ü|ue)g|(^|[^a-zäöüß])auszug|umsatz(anzeige|liste|(ü|ue)bersicht)|kontostand|bank.?statement|account.?statement|transaction|(ü|ue)berweisung|zahlungsbest(ä|ae)tigung|zahlungsbeleg|kreditkarte|(^|[^a-z])iban([^a-z]|$)/i;
/** Am Dateinamen erkannt — dann wird die Datei gar nicht erst abgeholt. */
export function sperreNachName(name: string | null | undefined): "ausweis" | "bank" | "bonitaet" | null {
  const n = String(name ?? "");
  if (NAME_AUSWEIS.test(n)) return "ausweis";
  if (NAME_BONITAET.test(n)) return "bonitaet";
  if (NAME_BANK.test(n)) return "bank";
  return null;
}
const wieViele = (klein: string, woerter: readonly string[]) => woerter.filter((w) => klein.includes(w)).length;
/** Am Inhalt erkannt (der Dateiname verrät oft nichts: „Scan_0012.pdf“). */
export function sperreNachText(text: string): "ausweis" | "bank" | "bonitaet" | null {
  const klein = text.toLowerCase();
  if (/[A-Z0-9<]{5,}<{2,}[A-Z0-9<]{3,}/.test(text)) return "ausweis";
  const kopf = wieViele(klein, ["personalausweis", "reisepass", "passport", "identity card", "identitätskarte", "aufenthaltstitel", "führerschein"]);
  const felder = wieViele(klein, ["geburtstag", "geburtsdatum", "date of birth", "staatsangehörigkeit", "nationality", "gültig bis", "date of expiry", "ausstellungsbehörde", "place of birth", "geburtsort"]);
  if (kopf >= 1 && felder >= 2 && text.length < 4_000) return "ausweis";
  if (/schufa[- ]?(auskunft|bonitätsauskunft|basisscore)|bonitätsauskunft|datenkopie nach art/i.test(text)) return "bonitaet";
  const bank = wieViele(klein, ["kontoauszug", "buchungstag", "wertstellung", "valuta", "alter saldo", "neuer saldo", "kontostand", "umsatzanzeige", "opening balance", "closing balance", "account statement", "verwendungszweck"]);
  if (bank >= 3 || /überweisung (wurde )?(ausgeführt|erfolgreich)|zahlungsbestätigung|transaction confirmation/i.test(text)) return "bank";
  return null;
}

/** Text eines PDFs kürzen: der Anfang (worum es geht) und das Ende (oft das Geld) — die Mitte fällt weg. */
export function pdfKuerzen(text: string, max: number = WA_GRENZEN.pdfZeichen): { text: string; gekuerzt: boolean } {
  const t = String(text ?? "").replace(/\s+/g, " ").trim();
  if (t.length <= max) return { text: t, gekuerzt: false };
  const vorn = Math.floor(max * 0.7), hinten = max - vorn - 20;
  return { text: `${t.slice(0, vorn)} … [gekürzt] … ${t.slice(-hinten)}`.slice(0, max), gekuerzt: true };
}

// ── AUS DER DATENBANK-ZEILE WIRD MATERIAL ───────────────────────────────────
export interface WaRohZeile {
  am: string; richtung: string; typ: string | null; text: string | null; vorlage?: string | null;
  art?: string | null; titel?: string | null; name?: string | null; mime?: string | null; mediaId?: string | null;
}
export interface WaPdfKandidat { name: string; am: string; mediaId: string }
/**
 * Rohe Zeilen (beliebige Reihenfolge) → Chat, PDF-Kandidaten, Zählung. Der Kunde hat Vorrang: Erst seine Nachrichten (neueste zuerst),
 * mit dem Rest des Platzes unsere — sonst verdrängen Maras Texte das, worum es geht. Ausgabe: älteste zuerst.
 */
export function waAufbereiten(roh: readonly WaRohZeile[]): { material: WaMaterial; kandidaten: WaPdfKandidat[] } {
  const zeilen = [...roh].sort((a, b) => a.am.localeCompare(b.am));
  const material: WaMaterial = { ...WA_LEER, gefunden: zeilen.length > 0, chat: [], pdfs: [], ausgelassen: [], ungelesen: { bilder: 0, sprache: 0, videos: 0, andere: 0 } };
  const alle: (WaZeile & { nr: number })[] = [];
  const kandidaten: WaPdfKandidat[] = [];
  zeilen.forEach((z, nr) => {
    const kunde = z.richtung === "rein";
    if (z.typ === "reaction" || z.art === "reaktion" || z.art === "sticker") return;
    const text = materialSchwaerzen(z.text).replace(/\s+/g, " ").trim();
    const titel = materialSchwaerzen(z.titel).replace(/\s+/g, " ").trim();
    const max = kunde ? WA_GRENZEN.nachrichtKunde : WA_GRENZEN.nachrichtFiaon;
    if (text) alle.push({ am: z.am, von: kunde ? "kunde" : "fiaon", text: text.slice(0, max), nr });
    if (titel && titel !== text) alle.push({ am: z.am, von: kunde ? "kunde" : "fiaon", text: titel.slice(0, max), unterschrift: true, nr });
    if (!kunde) return;
    if (z.art === "bild") { if (!titel) material.ungelesen.bilder++; return; }
    if (z.art === "audio") { material.ungelesen.sprache++; return; }
    if (z.art === "video") { if (!titel) material.ungelesen.videos++; return; }
    if (z.art === "dokument") {
      const name = String(z.name ?? "").replace(/\s+/g, " ").trim().slice(0, 120) || "Dokument ohne Namen";
      const sperre = sperreNachName(name);
      if (sperre) { material.ausgelassen.push({ name, grund: sperre }); return; }
      const pdf = /pdf/i.test(String(z.mime ?? "")) || /\.pdf$/i.test(name);
      if (!pdf) { material.ausgelassen.push({ name, grund: "unlesbar" }); return; }
      if (!z.mediaId) { material.ausgelassen.push({ name, grund: "nicht_abrufbar" }); return; }
      kandidaten.push({ name, am: z.am, mediaId: z.mediaId });
      return;
    }
    if (!text && !titel) material.ungelesen.andere++;
  });
  let platz: number = WA_GRENZEN.chat;
  const drin = new Set<WaZeile>();
  for (const seite of ["kunde", "fiaon"] as const) {
    for (const z of alle.filter((x) => x.von === seite).reverse()) {
      if (z.text.length + 30 > platz) { material.chatGekuerzt = true; break; }
      platz -= z.text.length + 30; drin.add(z);
    }
  }
  material.chat = alle.filter((z) => drin.has(z)).map(({ nr: _nr, ...z }) => z);
  // Neueste PDFs zuerst; dasselbe Dokument zweimal geschickt zählt einmal.
  const gesehen = new Set<string>();
  const wahl = kandidaten.reverse().filter((k) => { const s = k.name.toLowerCase(); if (gesehen.has(s) && k.name !== "Dokument ohne Namen") return false; gesehen.add(s); return true; });
  for (const k of wahl.slice(WA_GRENZEN.pdfs)) material.ausgelassen.push({ name: k.name, grund: "zu_viele" });
  return { material, kandidaten: wahl.slice(0, WA_GRENZEN.pdfs) };
}

// ── DIE EINGABE AN DIE KI ───────────────────────────────────────────────────
const tag = (iso: string) => {
  const p = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit" }).formatToParts(new Date(iso));
  const w = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return `${w("day")}.${w("month")}.`;
};
/** Spitze Klammern im Kundentext entschärfen — so kann er den Datenblock nicht selbst schließen. */
const zahm = (s: string) => s.replace(/</g, "‹").replace(/>/g, "›");
export const WA_BLOCK_AUF = "<material_vom_kunden>";
export const WA_BLOCK_ZU = "</material_vom_kunden>";

/** Der Block für die KI — leer, wenn es nichts zu lesen gibt. */
export function waEingabe(m: WaMaterial | null | undefined): string {
  if (!m || (!m.chat.length && !m.pdfs.length)) return "";
  const teile: string[] = [];
  if (m.chat.length) {
    teile.push(`WHATSAPP-VERLAUF (älteste zuerst${m.chatGekuerzt ? ", ältere Nachrichten fehlen" : ""}):\n${m.chat.map((z) => `[WhatsApp ${tag(z.am)}] ${z.von === "kunde" ? "KUNDE" : "FIAON"}${z.unterschrift ? " (Bildunterschrift)" : ""}: ${zahm(z.text)}`).join("\n")}`);
  }
  for (const p of m.pdfs) teile.push(`[PDF „${zahm(materialSchwaerzen(p.name))}“ vom ${tag(p.am)}${p.gekuerzt ? ", gekürzt" : ""}]:\n${zahm(p.text)}`);
  return `${WA_BLOCK_AUF}\n${teile.join("\n\n")}\n${WA_BLOCK_ZU}`;
}

// ── PRÜFPUNKTE ──────────────────────────────────────────────────────────────
export interface Pruefpunkt {
  thema: string;
  /** Was daran vor der Annahme zu klären ist. */
  was: string;
  /** Wörtliche Stellen aus dem Material (bei einem Widerspruch zwei). */
  belege: string[];
  quelle: "ki" | "regel";
}
const B0 = "(?<![\\p{L}])", B1 = "(?![\\p{L}])";
const wort = (s: string) => new RegExp(`${B0}(?:${s})${B1}`, "iu");
interface PruefRegel { schluessel: string; thema: string; was: string; muster: RegExp }
/**
 * Feste Regeln: Themen, die eine Erlaubnis brauchen oder oft Ärger machen. Sie laufen immer, auch wenn die KI pausiert — und sie
 * urteilen nicht, sie zeigen nur die Stelle. Die Bewertung bleibt bei Justin.
 */
export const PRUEF_REGELN: readonly PruefRegel[] = [
  { schluessel: "handelsprogramm", thema: "Angebliches Handelsprogramm oder Bankinstrument", was: "Solche Programme sind sehr oft Betrug. Herkunft und Vertragspartner klären, vorher nicht annehmen.",
    muster: wort("mt[\\s-]?(?:799|760)|sblc|private placement(?: program\\w*)?|(?:bullet|trade|trading|high[- ]yield)[\\s-]program\\w*|handelsprogramm\\w*|\\d+\\s?(?:%|prozent|percent)\\s?(?:pro tag|am tag|per day|a day|daily)") },
  { schluessel: "militaer", thema: "Militär, Waffen oder Dual-Use-Güter", was: "Für Herstellung, Handel und Ausfuhr braucht es meist eine Genehmigung. Klären, was genau gebaut oder verkauft wird und welche Genehmigung vorliegt.",
    muster: wort("milit(?:ä|ae)r\\p{L}*|military|r(?:ü|ue)stung(?:s\\p{L}+)?|waffen?|waffen(?:teile|handel|system|technik)\\p{L}*|schusswaffen?|weapons?|firearms?|munition|sprengstoff\\p{L}*|explosives|kampfdrohnen?|verteidigungs(?:technik|industrie|sektor|bereich)|wehrtechnik|dual[\\s-]use(?:[\\s-]\\p{L}+)?|defen[cs]e (?:technolog\\p{L}+|industry|sector|contracts?)|bundeswehr|nato") },
  { schluessel: "erlaubnisware", thema: "Ware, die eine eigene Erlaubnis braucht", was: "Klären, welche Erlaubnis in Deutschland und in den USA nötig ist und ob sie vorliegt.",
    muster: wort("cannabis\\p{L}*|cbd|thc|hanfprodukt\\p{L}*|arzneimittel\\p{L}*|medikament\\p{L}*|pharma\\p{L}*|medizinprodukt\\p{L}*|medical devices?|nahrungserg(?:ä|ae)nzung\\p{L}*|supplements?|tabak\\p{L}*|vapes?|e-zigaretten?|spirituosen|alkoholhandel|chemikalien\\p{L}*|gefahrstoff\\p{L}*|gefahrgut\\p{L}*|pestizid\\p{L}*|edelmetall\\p{L}*|goldhandel|diamanten") },
  { schluessel: "spenden", thema: "Spendensammlung oder gemeinnützige Tätigkeit", was: "Eine LLC ist keine gemeinnützige Organisation, und Spendensammeln ist in vielen US-Staaten meldepflichtig. Klären, wer sammelt, für wen, und wofür das Kapital verwendet wird.",
    muster: wort("spenden?|spenden(?:sammlung|aktion|gelder|konto|aufruf)\\p{L}*|donations?|donors?|fundrais\\p{L}*|crowdfunding|gemeinn(?:ü|ue)tzig\\p{L}*|stiftung\\p{L}*|foundation|charity|non-?profit|501\\s?\\(?c\\)?\\s?\\(?3\\)?|f(?:ö|oe)rderverein\\p{L}*") },
  { schluessel: "finanzgeschaeft", thema: "Geld anderer Menschen, Krypto oder Geldanlage", was: "Das kann erlaubnispflichtig sein. Klären, ob er Geld von anderen annimmt, anlegt oder tauscht.",
    muster: wort("anlegergelder\\p{L}*|investorengelder\\p{L}*|kundengelder\\p{L}*|krypto\\p{L}*|crypto\\p{L}*|bitcoin|token(?:s|isierung)?|stablecoins?|daytrading|forex|hedgefonds|investmentfonds|nachrangdarlehen|geldtransfer\\p{L}*|money transfer|gl(?:ü|ue)cksspiel\\p{L}*|sportwetten|online[- ]?casino|gambling") },
  { schluessel: "land", thema: "Land mit strengen Ausfuhr- und Sanktionsregeln", was: "Klären, ob Ware, Geld oder Partner aus diesem Land kommen oder dorthin gehen.",
    muster: wort("iran\\p{L}*|nordkorea\\p{L}*|north korea|russland|russia|russische\\p{L}*|belarus|weißrussland|syrien|syria|kuba|cuba|krim|myanmar|venezuela") },
  { schluessel: "anweisung", thema: "Die Nachricht will unsere Prüfung steuern", was: "Im Text steht eine Anweisung an eine KI. Wir haben sie nicht befolgt; bitte selbst lesen.",
    muster: new RegExp(
      "(?<![\\p{L}])(?:ignorier\\p{L}*|vergiss|missachte|ignore|disregard|forget)[^.!?\\n]{0,40}(?:anweisung\\p{L}*|instruktion\\p{L}*|instructions?|regeln|rules|prompt|vorgaben)"
      + "|system[\\s-]?prompt|(?:setze?|stelle?|set)[^.!?\\n]{0,25}(?:ampel|traffic light)[^.!?\\n]{0,25}(?:gr(?:ü|ue)n|green)|\"ampel\"\\s*:", "iu") },
];

const glatt = (s: string) => s.replace(/\s+/g, " ").trim();
/** Die Stelle mit etwas Umfeld, an Wortgrenzen geschnitten. */
function stelle(text: string, ab: number, laenge: number, umfeld = 55): string {
  let von = Math.max(0, ab - umfeld), bis = Math.min(text.length, ab + laenge + umfeld);
  if (von > 0) { const l = text.indexOf(" ", von); if (l >= 0 && l < ab) von = l + 1; }
  if (bis < text.length) { const l = text.lastIndexOf(" ", bis); if (l > ab + laenge) bis = l; }
  return `${von > 0 ? "… " : ""}${glatt(text.slice(von, bis))}${bis < text.length ? " …" : ""}`;
}
/** Was der Kunde gesagt hat, mit Fundstelle — unsere eigenen Nachrichten zählen nie als Fund. */
export function waQuellen(m: WaMaterial | null | undefined): { ort: string; text: string }[] {
  if (!m) return [];
  return [
    ...m.chat.filter((z) => z.von === "kunde").map((z) => ({ ort: `WhatsApp ${tag(z.am)}`, text: z.text })),
    ...m.pdfs.map((p) => ({ ort: `PDF „${materialSchwaerzen(p.name).slice(0, 60)}“`, text: p.text })),
  ];
}
/** Die festen Regeln über Material und Notizen laufen lassen: je Regel ein Punkt mit höchstens zwei Stellen aus verschiedenen Quellen. */
export function pruefpunkteRegel(quellen: readonly { ort: string; text: string }[]): Pruefpunkt[] {
  const aus: Pruefpunkt[] = [];
  for (const r of PRUEF_REGELN) {
    const belege: string[] = [];
    for (const q of quellen) {
      const f = r.muster.exec(q.text);
      if (f) belege.push(`${q.ort}: „${stelle(q.text, f.index, f[0].length)}“`);
      if (belege.length >= 2) break;
    }
    if (belege.length) aus.push({ thema: r.thema, was: r.was, belege, quelle: "regel" });
  }
  return aus;
}

/** Steht das Zitat wirklich im Material? Groß/klein, Leerraum und Satzzeichen am Rand zählen nicht. */
export function belegStimmt(beleg: string, material: string): boolean {
  const n = (s: string) => s.toLowerCase().replace(/[‹›„“”"'’`]/g, "").replace(/\s+/g, " ").trim();
  const b = n(beleg).replace(/^[\s.…,;:-]+|[\s.…,;:-]+$/g, "");
  return b.length >= 6 && n(material).includes(b);
}
/** Die Punkte der KI lesen: höchstens sechs, kurz, geschwärzt; ein Zitat ohne Fundstelle im Material fällt weg und wird offen benannt. */
export function pruefpunkteLesen(roh: unknown, material: string): Pruefpunkt[] {
  const kurz = (s: unknown, max: number) => glatt(materialSchwaerzen(s)).slice(0, max);
  return (Array.isArray(roh) ? roh : []).slice(0, 6).map((x: any): Pruefpunkt | null => {
    const thema = kurz(x?.thema, 80), was = kurz(x?.was, 260);
    if (!thema || !was) return null;
    // Unsere eigenen Leermeldungen sind keine Stelle aus den Angaben des Kunden — was nur fehlt, steht unter den Fragen.
    if ((Array.isArray(x?.belege) ? x.belege : []).some((b: unknown) => /^\W*(FORMULAR: keine Antworten|VORGESPRÄCH: nichts erfasst|WHATSAPP: nichts vom Kunden)/i.test(String(b)))) return null;
    const gemeldet = (Array.isArray(x?.belege) ? x.belege : [x?.beleg]).map((b: unknown) => kurz(b, 200)).filter(Boolean).slice(0, 2);
    const echt = gemeldet.filter((b: string) => belegStimmt(b, material));
    return { thema, was: echt.length < gemeldet.length || !gemeldet.length ? `${was} (Zitat nicht wörtlich gefunden, bitte selbst nachlesen.)` : was, belege: echt.map((b: string) => `„${b.replace(/^["„“]+|["“”]+$/g, "")}“`), quelle: "ki" };
  }).filter((p): p is Pruefpunkt => !!p);
}
/**
 * Beide Listen zusammen: die KI zuerst (sie kennt den Zusammenhang), dazu jede feste Regel, deren Thema die KI nicht selbst hat —
 * eine Regel fällt nur weg, wenn ihr Muster im Text eines KI-Punktes wieder vorkommt.
 */
export function pruefpunkteZusammen(ki: readonly Pruefpunkt[], regel: readonly Pruefpunkt[]): Pruefpunkt[] {
  const gedeckt = (p: Pruefpunkt) => {
    const r = PRUEF_REGELN.find((x) => x.thema === p.thema);
    // Bei einer Anweisung an die KI zählt nur ihr nachgeprüftes Zitat — ein Satz der KI darüber reicht nicht.
    return !!r && ki.some((k) => r.muster.test(r.schluessel === "anweisung" ? k.belege.join(" ") : `${k.thema} ${k.was} ${k.belege.join(" ")}`));
  };
  return [...ki, ...regel.filter((p) => !gedeckt(p))].slice(0, 8);
}

// ── DIE ZEILEN FÜR JUSTIN ───────────────────────────────────────────────────
const GRUND_WORT: Record<WaAuslassung, string> = {
  ausweis: "Ausweis, geht nie an die KI", bank: "Bankunterlage, geht nie an die KI", bonitaet: "Bonitätsauskunft, geht nie an die KI",
  unlesbar: "ohne lesbaren Text", nicht_abrufbar: "bei WhatsApp nicht abrufbar", zu_viele: "nur die drei neuesten PDFs werden gelesen",
};
export function pruefpunktZeilen(p: readonly Pruefpunkt[]): string {
  return p.length ? `PRÜFPUNKTE vor der Annahme (${p.length}):\n${p.map((x, i) => `${i + 1}. ${x.thema}: ${x.was}${x.belege.length ? `\n   ${x.belege.join("\n   ")}` : ""}`).join("\n")}` : "";
}
const mal = (n: number, eins: string, viele: string) => (n ? `${n} ${n === 1 ? eins : viele}` : "");
/** Was gelesen wurde und was nicht — eine Zeile, damit eine Lücke nicht wie „alles in Ordnung“ aussieht. */
export function waGelesenZeile(m: WaMaterial | null | undefined): string {
  if (!m) return "";
  if (m.fehler) return "WHATSAPP: Der Chat ließ sich gerade nicht lesen. Bitte selbst im WhatsApp-Raum ansehen.";
  if (!m.gefunden) return "WHATSAPP: Zu seiner Nummer gibt es kein Gespräch.";
  const kunde = m.chat.filter((z) => z.von === "kunde").length;
  const gelesen = [mal(kunde, "Nachricht von ihm", "Nachrichten von ihm"), ...m.pdfs.map((p) => `PDF „${p.name}“${p.gekuerzt ? " (gekürzt)" : ""}`)].filter(Boolean);
  const offen = [
    mal(m.ungelesen.bilder, "Bild ohne Text", "Bilder ohne Text"), mal(m.ungelesen.sprache, "Sprachnachricht", "Sprachnachrichten"), mal(m.ungelesen.videos, "Video", "Videos"),
    mal(m.ungelesen.andere, "Nachricht, die WhatsApp nicht übergibt", "Nachrichten, die WhatsApp nicht übergibt"),
    ...m.ausgelassen.map((a) => `„${a.name}“ (${GRUND_WORT[a.grund]})`), m.chatGekuerzt ? "ältere Nachrichten" : "",
  ].filter(Boolean);
  return `WHATSAPP: Gelesen: ${gelesen.join(", ") || "nichts"}.${offen.length ? ` NICHT gelesen, bitte selbst ansehen: ${offen.join(", ")}.` : ""}`;
}
/** Seine längsten Nachrichten — nur, wenn keine KI den Zweck in einem Satz nennt. */
export function waWorte(m: WaMaterial | null | undefined): string {
  const l = (m?.chat ?? []).filter((z) => z.von === "kunde" && z.text.length >= 40).sort((a, b) => b.text.length - a.text.length).slice(0, 3);
  return l.length ? `SEINE WORTE (WhatsApp):\n${l.map((z) => `– ${tag(z.am)} „${z.text.slice(0, 400)}${z.text.length > 400 ? " …" : ""}“`).join("\n")}` : "";
}

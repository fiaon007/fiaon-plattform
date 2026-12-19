// ═══════════════════════════════════════════════════════════════════════════
// DIE MAIL „KONTO ERÖFFNEN“ / „KREDITKARTE BEANTRAGEN“ (E-606, 19.12.2026)
//
// Justin: „vielleicht haben wir in der Akte bei den Klienten einen Button mit
//          ‚Konto eröffnung‘ und wenn man drauf klickt bekommt der Klient eine
//          PERFEKT formatierte Mail von uns?“ — freigegeben: Entwurf „2. Die Karte“
//          (10_Nacharbeit/2026-12-19_Konto-Mails_neu/quelle/mails.py, karte(a)).
//          Airwallex = KONTO (US-Geschäftskonto), Mercury = KREDITKARTE (Mercury IO;
//          das Mercury-Konto eröffnet der Kunde nur, weil die Karte darauf läuft).
//
// Diese Datei hat drei Teile:
//   1 · DER RENDERER (rein): kontoMailRendern() baut die Mail Zeichen für Zeichen
//       wie karte(a) — Texte wörtlich, nur die Daten kommen aus der Akte (und werden
//       maskiert). Ohne Vorschau-Skript (kein <script> in einer Mail).
//   2 · DIE TÄTIGKEIT AUF ENGLISCH: schreibt die KI im Hintergrund (nie ein Mensch,
//       Justin 19.12. 17:05). KI-Pause und KI-Kasse gelten wie überall (openaiFetch);
//       pausiert, gebremst, gestört oder ungültig → feste Vorlage (immer ≥ 80 Zeichen).
//       Einmal erzeugt, gespeichert in gesellschaft_plus (taetigkeitEn …), danach wiederverwendet.
//   3 · LESEN UND SENDEN: Daten aus der Akte, Anhänge aus dem Tresor (Certificate of
//       Formation, EIN-Bestätigung, Operating Agreement — nie ein Ausweis), Versand über
//       Brevo (eigeneMailSenden) von welcome@ als Mara, Florentine in Kopie, danach
//       eine interne Zeile im Verlauf und die Station (Konto / Erste Firmenkarte) „in Arbeit“.
//
// Die Regeln (Offenlegung vor dem Link, kein fremder Anbieter, Mercury erst nach
// Freigabe, ≥ 80 Zeichen, kein Ausweis) stehen in shared/fiaon-konto-partner.ts und
// werden hier VOR dem Senden geprüft. Prüfstand: scripts/pruef-e606-konto-mail.ts.
// ═══════════════════════════════════════════════════════════════════════════
import {
  KONTO_PARTNER, KONTO_TAETIGKEIT_ZIEL, KONTO_MAIL_ANHANG_MAX_BYTES, KONTO_MAIL_MERCURY_FREI, KONTO_MAIL_SPERRE_MINUTEN, KONTO_ANBIETER,
  alsAscii, fremdAnbieterErwaehnt, gruendungText, kontoAnhangErlaubt, kontoFreigabeAn, offenlegungVorLink, taetigkeitGlaetten, taetigkeitPruefen,
  taetigkeitVorlage, usAnschriftText, usTelefonText, type KontoAnbieter, type KontoStatus, type KontoUnterlage,
} from "@shared/fiaon-konto-partner";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { US_BUNDESSTAATEN } from "@shared/fiaon-global-bereich";
import { impressumZeileHtml, impressumZeileText } from "./fiaon-signatur";

// ═══ 1 · DER RENDERER (rein) ═════════════════════════════════════════════════
const F = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const NAVY = "#12284a";
const BLAU = "#1d4ed8";
const INK = "#101828";
const T2 = "#475467";
const T3 = "#667085";
const LINIE = "#e4e7ec";
const GRUND = "#f3f5f8";
export const KONTO_MAIL_ABSENDER = { name: "Mara Lindner", rolle: "Digitale Assistentin von Justin Schwarzott", email: "welcome@fiaon.com" } as const;
/** Der Name im Posteingang — wie Maras übrige Global-Mails („Mara Lindner | FIAON Global“, fiaon-radar-faden.ts). */
export const KONTO_MAIL_ABSENDER_NAME = "Mara Lindner | FIAON Global";
/** Florentine betreut die Global-Klienten operativ — sie liest jede dieser Mails mit (Justin, 17.12.2026). */
export const KONTO_MAIL_KOPIE = { email: "florentine@fiaon.com", name: "Florentine Lombardi" } as const;
const HOTLINE = FIAON_FIRMA.hotline;

interface MailTexte {
  farbe: string; farbe2: string; akzent: string;
  betreff: (firma: string) => string;
  titel: string; knopf: string; einleitung: string;
  vorteile: [string, string][];
  bonus: string;
  schritte: [string, string][];
  ausweis: string; dauer: string; pruefung: string;
}

// Wörtlich aus mails.py (ANBIETER) — nur der Firmenname im Betreff kommt aus der Akte.
const TEXTE: Record<KontoAnbieter, MailTexte> = {
  airwallex: {
    farbe: "#12284a", farbe2: "#1d3a66", akzent: "#9db0cc",
    betreff: (firma) => `${firma} – Ihr US-Geschäftskonto ist bereit zur Eröffnung`,
    titel: "Ihr US-Geschäftskonto ist bereit.",
    knopf: "Konto jetzt eröffnen",
    einleitung: "Airwallex ist Partner von FIAON Global. Über unseren Zugang eröffnen Sie das US-Geschäftskonto Ihrer Gesellschaft – und erhalten zusätzlich diese Vorteile:",
    vorteile: [
      ["Ein echtes US-Konto", "Eigene amerikanische Kontonummer mit Routing-Nummer – Ihre LLC empfängt Zahlungen per ACH und Überweisung wie jedes Unternehmen in den USA."],
      ["Weltweit überweisen", "Von Ihrem US-Konto überweisen Sie auch nach Europa und in über 130 Länder – etwa für Investitionen und Zahlungen an Ihre Partner."],
      ["50.000 US-Dollar gebührenfrei wechseln", "Ihre ersten 50.000 US-Dollar beim Währungswechsel kosten keine Gebühr – im ersten Monat nach der Freischaltung, eine Aktion von Airwallex."],
      ["Firmenkarten mit Kreditrahmen", "Virtuelle und physische Firmenkarten für Ihre Ausgaben; nach Prüfung durch Airwallex ist ein Kreditrahmen für Ihre Karten möglich."],
    ],
    bonus: "Ihre ersten 50.000 US-Dollar beim Währungswechsel kosten keine Gebühr – im ersten Monat nach der Freischaltung, eine Aktion von Airwallex.",
    schritte: [
      ["Link öffnen und auf „Sign-up“ tippen", "Erscheint oben der Hinweis „Switch to the EU site“, bleiben Sie bitte auf der US-Seite."],
      ["Mit Ihrer E-Mail registrieren", "Bei der Frage, wo Ihre Gesellschaft registriert ist, wählen Sie „United States“."],
      ["Firmendaten eintragen", "Genau so, wie sie unten stehen – die Beschreibung der Tätigkeit einfach kopieren. Als private Anschrift Ihre heutige Wohnadresse."],
      ["Unterlagen hochladen", "Die Firmenunterlagen hängen an dieser Mail. Dazu Ihr Reisepass oder Ihre Identitätskarte."],
      ["Selfie-Check und absenden", "Ein kurzer Abgleich am Handy, dann ist der Antrag unterwegs."],
    ],
    ausweis: "Reisepass oder Identitätskarte – bitte selbst bereithalten.",
    dauer: "etwa 15 Minuten",
    pruefung: "In der Regel ist ein Antrag innerhalb von ein bis drei Werktagen geprüft.",
  },
  mercury: {
    farbe: "#1a1d24", farbe2: "#2e3440", akzent: "#b4bccb",
    betreff: (firma) => `${firma} – Ihre Firmenkreditkarte: jetzt beantragen`,
    titel: "Ihre Firmenkreditkarte wartet.",
    knopf: "Kreditkarte beantragen",
    einleitung: "Mercury ist Partner von FIAON Global. Über unseren Zugang beantragen Sie die Mercury IO – die Firmenkreditkarte Ihrer Gesellschaft. Dafür eröffnen Sie bei Mercury ein Konto, auf dem die Karte läuft. Ihre Vorteile:",
    vorteile: [
      ["Auf Ihre Gesellschaft ausgestellt", "Die Mercury IO ist eine Firmenkreditkarte Ihrer LLC – ohne persönliche Haftung."],
      ["1,5 % Cashback, keine Jahresgebühr", "Auf Ihre Kartenzahlungen, ohne laufende Kosten für die Karte."],
      ["Baut die US-Bonität Ihrer Gesellschaft auf", "Jede Zahlung zählt – die Grundlage für höhere Kreditrahmen und Ihre Finanzierung."],
    ],
    bonus: "300 US-Dollar Willkommensbonus, sobald in den ersten 90 Tagen nach der Freischaltung 10.000 US-Dollar auf Ihrem Mercury-Konto eingegangen sind.",
    schritte: [
      ["Link öffnen", "Darüber eröffnen Sie zuerst das Mercury-Konto Ihrer Gesellschaft."],
      ["Firmendaten eintragen", "Genau so, wie sie unten stehen. Als Betriebsadresse Ihre Wohnadresse, nicht die Anschrift des Registered Agent."],
      ["Unterlagen hochladen", "Die Firmenunterlagen hängen an dieser Mail. Mercury verlangt dazu einen gültigen Reisepass – die Identitätskarte reicht hier nicht."],
      ["Nach der Freischaltung: Karte beantragen", "Im Dashboard unter „Credit“ – das gehen wir gern gemeinsam mit Ihnen durch."],
    ],
    ausweis: "Gültiger Reisepass – bitte selbst bereithalten.",
    dauer: "etwa 15 Minuten",
    pruefung: "Mercury prüft den Antrag meist innerhalb weniger Werktage.",
  },
};

/** HTML maskieren — jede Angabe aus der Akte (Firmenname, Anrede, Daten, Beschreibung) geht hier durch. */
export function esc(v: unknown): string {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export interface KontoMailDaten {
  anbieter: KontoAnbieter;
  /** Die ganze Anredezeile ohne Komma, z. B. „Lieber Herr Beispiel“. */
  anrede: string;
  firma: string;
  /** [Beschriftung, Wert] — reiner Text. */
  daten: [string, string][];
  taetigkeitEn: string;
  /** Was wirklich anhängt (Titel und Zusatz). */
  unterlagen: { titel: string; zusatz: string }[];
  /** Impressum-Zeile unter der Signatur (Vorgabe an). Aus nur für den Abgleich mit dem freigegebenen Entwurf. */
  impressum?: boolean;
}

const tabelle = (inhalt: string, stil = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"${stil ? ` style="${stil}"` : ""}>${inhalt}</table>`;

function dokument(titel: string, pre: string, rumpf: string, grund: string): string {
  const fuell = "&#847;&zwnj;&nbsp;".repeat(40);
  return "<!doctype html>\n<html lang=\"de\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\">"
    + `<title>${titel}</title><style>body{margin:0;padding:0}a{text-decoration:none}`
    + "@media (max-width:540px){.aussen{padding:10px 8px 28px!important}.px{padding-left:20px!important;padding-right:20px!important}"
    + ".spalte{display:block!important;width:100%!important;padding:0 0 10px 0!important}.gross{font-size:26px!important}.weg{display:none!important}"
    + ".lbl{display:block!important;width:100%!important;padding:9px 0 0!important}.wert{display:block!important;width:100%!important;padding:2px 0 9px!important;border:0!important}}"
    + `</style></head><body style="margin:0;background:${grund};font-family:${F};color:${INK};">`
    + `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${pre}${fuell}</div>${rumpf}</body></html>`;
}

function huelle(innen: string, grund: string): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${grund};"><tr>`
    + `<td align="center" class="aussen" style="padding:26px 14px 40px;"><table role="presentation" width="100%" cellpadding="0" `
    + `cellspacing="0" style="max-width:620px;">${innen}</table></td></tr></table>`;
}

function knopf(text: string, url: string, bg: string, fg: string): string {
  return `<a href="${url}" style="display:inline-block;background:${bg};color:${fg};padding:15px 26px;border-radius:999px;font-size:16px;`
    + `font-weight:600;line-height:1;font-family:${F};">${text}</a>`;
}

function datenTabelle(daten: [string, string][], rahmen = LINIE): string {
  const z = daten.map(([a, b]) =>
    `<tr><td class="lbl" width="42%" valign="top" style="padding:9px 12px 9px 0;font-size:13px;color:${T3};border-top:1px solid ${rahmen};">${esc(a)}</td>`
    + `<td class="wert" valign="top" style="padding:9px 0;font-size:14px;color:${INK};font-weight:600;border-top:1px solid ${rahmen};">${esc(b)}</td></tr>`).join("");
  return tabelle(z);
}

function signatur(farbe = T2): string {
  const { name: n, rolle: r, email: m } = KONTO_MAIL_ABSENDER;
  return `<div style="font-size:15px;color:${INK};margin-top:22px;">Herzliche Grüße</div>`
    + `<div style="font-size:15px;color:${INK};font-weight:600;margin-top:14px;">${n}</div>`
    + `<div style="font-size:13px;color:${farbe};">${r}</div>`
    + `<div style="font-size:13px;color:${BLAU};font-weight:500;">FIAON Global</div>`
    + `<div style="font-size:12.5px;color:${farbe};margin-top:6px;">${m} · ${HOTLINE} · fiaon.com/business</div>`;
}

/** Bild rechts in der Karte: Mercury = eine Kreditkarte, Airwallex = ein Kontoblatt (reines HTML, kein Bild). */
function bild(a: KontoAnbieter): string {
  if (a === "mercury") {
    return `<div style="width:150px;height:94px;border-radius:12px;background:linear-gradient(135deg,#3a4150,#151820);border:1px solid #4a5263;`
      + `position:relative;box-shadow:0 10px 24px rgba(0,0,0,.35);"><div style="position:absolute;left:14px;top:16px;width:26px;height:19px;border-radius:4px;`
      + `background:linear-gradient(135deg,#d8c48a,#a8915a);"></div><div style="position:absolute;left:14px;bottom:14px;font-size:10px;letter-spacing:2px;color:#c9cfda;">`
      + `•••• IO</div><div style="position:absolute;right:12px;bottom:12px;font-size:10px;color:#c9cfda;font-weight:600;">LLC</div></div>`;
  }
  return `<div style="width:150px;height:94px;border-radius:12px;background:#ffffff;box-shadow:0 10px 24px rgba(0,0,0,.25);padding:12px 14px;box-sizing:border-box;">`
    + `<div style="font-size:9px;color:${T3};letter-spacing:1px;">USD · CHECKING</div><div style="font-size:18px;color:${NAVY};font-weight:600;margin:6px 0 8px;">$ 0.00</div>`
    + `<div style="height:5px;border-radius:5px;background:#e6ebf3;margin-bottom:5px;"></div><div style="height:5px;width:70%;border-radius:5px;background:#e6ebf3;"></div></div>`;
}

/** Die Mail „2 · Die Karte“ — Navy-Karte mit großem Knopf, Kacheln, Zeitlinie. */
export function kontoMailRendern(d: KontoMailDaten): { betreff: string; html: string; text: string } {
  const a = d.anbieter;
  const A = TEXTE[a];
  const P = KONTO_PARTNER[a];
  const C1 = A.farbe, C2 = A.farbe2, AK = A.akzent;
  const firma = esc(d.firma);
  const box = (inhalt: string, pad = "22px 24px") => `<tr><td style="padding:0 0 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" `
    + `style="background:#ffffff;border:1px solid ${LINIE};border-radius:18px;"><tr><td class="px" style="padding:${pad};">${inhalt}</td></tr></table></td></tr>`;
  const kacheln: string[] = [];
  for (let i = 0; i < A.vorteile.length; i += 2) {
    const zellen = A.vorteile.slice(i, i + 2).map(([t, s], j) =>
      `<td class="spalte" width="50%" valign="top" style="padding:0 ${j === 0 ? 6 : 0}px 12px ${j === 0 ? 0 : 6}px;"><div style="background:#ffffff;border:1px solid ${LINIE};`
      + `border-radius:16px;padding:16px 16px 14px;"><div style="width:22px;height:3px;border-radius:3px;background:${C1};margin-bottom:10px;font-size:1px;">&nbsp;</div>`
      + `<div style="font-size:14.5px;font-weight:700;color:${C1};margin-bottom:6px;">${t}</div><div style="font-size:13px;line-height:1.5;color:${T2};">${s}</div></div></td>`).join("");
    kacheln.push(`<tr>${zellen}</tr>`);
  }
  const timeline = A.schritte.map(([t, s], k) => {
    const i = k + 1;
    return `<tr><td width="34" valign="top" style="padding:0 12px 0 0;"><div style="width:28px;height:28px;border-radius:28px;background:${C1};color:#fff;`
      + `font-size:13px;font-weight:700;line-height:28px;text-align:center;">${i}</div>`
      + (i === A.schritte.length ? "" : `<div style="width:2px;height:30px;background:${LINIE};margin:4px 0 0 13px;"></div>`)
      + `</td><td valign="top" style="padding:3px 0 14px;font-size:14.5px;line-height:1.45;color:${INK};"><b>${t}</b><br><span style="color:${T2};font-size:13.5px;">${s}</span></td></tr>`;
  }).join("");
  const anh = d.unterlagen.map(({ titel: t, zusatz: z }) =>
    `<tr><td width="34" valign="top" style="padding:8px 10px 8px 0;"><div style="width:26px;height:32px;border-radius:5px;background:#fff;border:1px solid #d0d5dd;`
    + `font-size:8px;line-height:32px;text-align:center;color:#d92d20;font-weight:700;">PDF</div></td><td valign="top" style="padding:9px 0;font-size:14px;color:${INK};`
    + `border-bottom:1px solid #edf0f4;"><b>${esc(t)}</b><br><span style="font-size:12.5px;color:${T3};">${esc(z)} · im Anhang</span></td></tr>`).join("");
  const taetigkeit = taetigkeitGlaetten(d.taetigkeitEn);
  const innen =
    `<tr><td style="padding:0 0 12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C1};background-image:linear-gradient(135deg,${C2},${C1});border-radius:22px;">`
    + `<tr><td class="px" style="padding:28px 30px 26px;">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td valign="top">`
    + `<span style="display:inline-block;font-size:11px;font-weight:700;letter-spacing:1.4px;color:${C1};background:#ffffff;border-radius:999px;padding:5px 11px;margin-bottom:14px;">${P.art}</span>`
    + `<div style="font-size:12px;color:${AK};letter-spacing:.4px;margin-bottom:10px;">FIAON GLOBAL × ${P.name.toUpperCase()}</div>`
    + `<div class="gross" style="font-size:30px;line-height:1.12;color:#ffffff;font-weight:300;margin-bottom:8px;">${A.titel}</div>`
    + `<div style="font-size:15px;color:#d5dbe6;margin-bottom:18px;">${firma} · in ${A.dauer}</div></td>`
    + `<td class="weg" width="160" align="right" valign="top" style="padding-top:6px;">${bild(a)}</td></tr></table>`
    // REGEL 1: Die Offenlegung der Vergütung steht VOR dem Knopf und der Adresse (offenlegungVorLink prüft das Ergebnis).
    + `<div style="font-size:12px;line-height:1.5;color:${AK};margin-bottom:16px;">${P.offenlegung}</div>`
    + knopf(A.knopf, P.link, "#ffffff", C1)
    + `<div style="font-size:12px;color:${AK};margin-top:12px;">${P.linkText}</div></td></tr></table></td></tr>`
    + box(`<p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:${INK};">${esc(d.anrede)},</p>`
      + `<p style="margin:0;font-size:15px;line-height:1.6;color:${INK};">${A.einleitung}</p>`)
    + `<tr><td style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${kacheln.join("")}</table></td></tr>`
    + (a === "mercury" ? box(`<div style="font-size:14.5px;line-height:1.55;color:${INK};"><b style="color:${C1};">Ihr Willkommensbonus.</b> ${A.bonus}</div>`, "18px 22px") : "")
    + box(`<div style="font-size:16px;font-weight:700;color:${INK};margin-bottom:14px;">In ${A.schritte.length} Schritten ${a === "airwallex" ? "zum Konto" : "zur Karte"}</div>`
      + tabelle(timeline))
    + box(`<div style="font-size:16px;font-weight:700;color:${INK};margin-bottom:4px;">Ihre Firmendaten</div>`
      + `<div style="font-size:13px;color:${T3};margin-bottom:8px;">Genau so eintragen – ${P.name} fragt auf Englisch.</div>` + datenTabelle(d.daten)
      + `<div style="margin-top:14px;padding:14px 16px;background:#f6f8fb;border-radius:12px;">`
      + `<div style="font-size:13px;color:${T3};margin-bottom:6px;">Beschreibung der Tätigkeit (Business description) · zum Kopieren</div>`
      + `<div style="font-size:14px;line-height:1.55;color:${INK};font-weight:600;">${esc(taetigkeit)}</div>`
      + (a === "airwallex" ? `<div style="font-size:12px;color:${T3};margin-top:6px;">${taetigkeit.length} Zeichen – Airwallex verlangt mindestens 80.</div>` : "") + "</div>")
    + box(`<div style="font-size:16px;font-weight:700;color:${INK};margin-bottom:6px;">Ihre Unterlagen</div>`
      + tabelle(anh)
      + `<div style="font-size:13.5px;color:${T2};margin-top:10px;">${A.ausweis}</div>`)
    + box(`<div style="font-size:15px;line-height:1.6;color:${INK};"><b>Nach dem Absenden:</b> Schreiben Sie uns kurz – wir melden Ihren Antrag sofort bei ${P.name} an und begleiten die Freischaltung persönlich. `
      + `${A.pruefung} Rückfragen leiten Sie uns einfach weiter.</div>`)
    + `<tr><td style="padding:4px 6px 0;">${signatur()}${d.impressum === false ? "" : impressumZeileHtml("de")}</td></tr>`;
  const betreff = A.betreff(d.firma);
  return { betreff, html: dokument(esc(betreff), A.einleitung.slice(0, 120), huelle(innen, GRUND), GRUND), text: kontoMailText(d) };
}

/** Der Textteil derselben Mail (wer HTML abgeschaltet hat, liest dasselbe — Offenlegung ebenfalls vor dem Link). */
export function kontoMailText(d: KontoMailDaten): string {
  const A = TEXTE[d.anbieter];
  const P = KONTO_PARTNER[d.anbieter];
  const taetigkeit = taetigkeitGlaetten(d.taetigkeitEn);
  return [
    `${P.art} · FIAON GLOBAL × ${P.name.toUpperCase()}`,
    A.titel,
    `${d.firma} · in ${A.dauer}`,
    "",
    P.offenlegung,
    "",
    `${A.knopf}: ${P.link}`,
    "",
    `${d.anrede},`,
    "",
    A.einleitung,
    ...A.vorteile.map(([t, s]) => `· ${t}: ${s}`),
    ...(d.anbieter === "mercury" ? ["", `Ihr Willkommensbonus. ${A.bonus}`] : []),
    "",
    `In ${A.schritte.length} Schritten ${d.anbieter === "airwallex" ? "zum Konto" : "zur Karte"}`,
    ...A.schritte.map(([t, s], i) => `${i + 1}. ${t} – ${s}`),
    "",
    `Ihre Firmendaten (genau so eintragen – ${P.name} fragt auf Englisch)`,
    ...d.daten.map(([l, w]) => `${l}: ${w}`),
    "",
    "Beschreibung der Tätigkeit (Business description) · zum Kopieren",
    taetigkeit,
    ...(d.anbieter === "airwallex" ? [`${taetigkeit.length} Zeichen – Airwallex verlangt mindestens 80.`] : []),
    "",
    "Ihre Unterlagen",
    ...d.unterlagen.map((u) => `· ${u.titel} (${u.zusatz} · im Anhang)`),
    A.ausweis,
    "",
    `Nach dem Absenden: Schreiben Sie uns kurz – wir melden Ihren Antrag sofort bei ${P.name} an und begleiten die Freischaltung persönlich. ${A.pruefung} Rückfragen leiten Sie uns einfach weiter.`,
    "",
    "Herzliche Grüße",
    "",
    KONTO_MAIL_ABSENDER.name,
    KONTO_MAIL_ABSENDER.rolle,
    "FIAON Global",
    `${KONTO_MAIL_ABSENDER.email} · ${HOTLINE} · fiaon.com/business`,
    "",
    impressumZeileText("de"),
  ].join("\n");
}

// ── Anrede und Firmendaten (rein) ────────────────────────────────────────────
/** „Lieber Herr Beispiel“ / „Liebe Frau Muster“ — ohne Anrede „Guten Tag Vorname Nachname“. Immer gesiezt. */
export function kontoAnrede(ap: { anrede?: unknown; vorname?: unknown; nachname?: unknown } | null | undefined): string {
  const anrede = String(ap?.anrede ?? "").trim();
  const nach = String(ap?.nachname ?? "").trim();
  if (nach && anrede === "Herr") return `Lieber Herr ${nach}`;
  if (nach && anrede === "Frau") return `Liebe Frau ${nach}`;
  const voll = [ap?.vorname, ap?.nachname].map((x) => String(x ?? "").trim()).filter(Boolean).join(" ");
  return voll ? `Guten Tag ${voll}` : "Guten Tag";
}

export interface KontoFeld { titel: string; wert: string | null; pflicht: boolean; hinweis?: string }

/** Die Zeilen „Ihre Firmendaten“ aus Gesellschaft und gesellschaft_plus. Fehlt ein Pflichtwert, geht die Mail nicht raus. */
export function kontoFirmendaten(g: Record<string, any> | null | undefined, plus: Record<string, any> | null | undefined): KontoFeld[] {
  const gg = g ?? {}; const p = plus ?? {};
  const staat = gg.bundesstaat ? (US_BUNDESSTAATEN[String(gg.bundesstaat).toUpperCase()] ?? String(gg.bundesstaat)) : null;
  const form = gg.form === "Corporation" ? "Corporation" : gg.form === "LLC" || !gg.form ? "Limited Liability Company (LLC)" : String(gg.form);
  const anschrift = usAnschriftText(p.usAdresse);
  const agent = usAnschriftText(p.agentAdresse);
  return [
    { titel: "Name der Gesellschaft", wert: String(gg.name ?? "").trim() || null, pflicht: true },
    { titel: "Rechtsform", wert: staat ? `${form}, ${staat}` : null, pflicht: true, ...(staat ? {} : { hinweis: "Bundesstaat fehlt" }) },
    { titel: "Gegründet am", wert: gruendungText(gg.gegruendetAm), pflicht: true },
    { titel: "Registernummer (File Number)", wert: String(p.aktenzeichen ?? "").trim() || null, pflicht: true },
    { titel: "EIN", wert: String(p.ein ?? "").trim() || null, pflicht: true },
    // Die US-Geschäftsadresse; fehlt sie, die Anschrift des Registered Agent (mit Hinweis im Office).
    { titel: "Anschrift der Gesellschaft", wert: anschrift ?? agent, pflicht: true, ...(!anschrift && agent ? { hinweis: "keine US-Geschäftsadresse — es steht die Anschrift des Registered Agent" } : {}) },
    { titel: "US-Telefonnummer", wert: usTelefonText(p.usTelefon), pflicht: false },
  ];
}

// ═══ 2 · DIE TÄTIGKEIT AUF ENGLISCH ═══════════════════════════════════════════
export interface TaetigkeitEingabe {
  firma: string;
  bundesstaatName: string | null;
  /** Der Satz des Kunden (Dokument „Beschreibung der Geschäftstätigkeit“), deutsch. */
  taetigkeitDe: string | null;
  /** Die Firma in Europa (nur Firmendaten, keine Person) — hilft der KI beim Verstehen. */
  herkunftFirma?: string | null;
  /** Vor- und Nachname des Inhabers — dürfen im Ergebnis NICHT vorkommen. */
  personNamen?: string[];
}
export interface TaetigkeitDeps {
  /** Ist die KI gerade pausiert? (fiaon_settings.ki_pause) — dann kein Aufruf. */
  pausiert: () => Promise<boolean>;
  /** Ein Aufruf an die KI: Anweisung + Eingabe → Antworttext. Wirft bei Pause/Kasse/Störung. */
  ki: (system: string, eingabe: string) => Promise<string>;
}
export interface TaetigkeitErgebnis { text: string; quelle: "ki" | "vorlage"; grund: string | null }

export const TAETIGKEIT_SYSTEM = [
  "You write ONE factual business description in English for the onboarding form of a US business account.",
  `Length: ${KONTO_TAETIGKEIT_ZIEL.min} to ${KONTO_TAETIGKEIT_ZIEL.max} characters, one or two sentences, third person, about the company only.`,
  "Say what the company does and for whom (customers, region). Plain and concrete, like a bank compliance officer would want to read it.",
  "Do NOT mention credit, loans, financing, funding, investments, banking, cryptocurrency or guarantees. No promises, no superlatives, no marketing language.",
  "No personal names, no e-mail addresses, no phone numbers, no street addresses, no numbers.",
  "Use plain ASCII characters only (straight quotes, hyphen). Output only the description — no quotes, no labels, no explanation.",
].join("\n");

export function taetigkeitAnfrage(e: TaetigkeitEingabe): string {
  return [
    `Company: ${alsAscii(e.firma)}${e.bundesstaatName ? ` (US limited liability company, ${alsAscii(e.bundesstaatName)})` : ""}`,
    e.herkunftFirma ? `Related company in Europe: ${alsAscii(e.herkunftFirma)}` : "",
    `What the company does, in the owner's words (German): ${e.taetigkeitDe ? String(e.taetigkeitDe).slice(0, 1200) : "(not given — describe it as business consulting services)"}`,
  ].filter(Boolean).join("\n");
}

/**
 * Die englische Beschreibung — erst die KI (wenn nicht pausiert), dann die Prüfung, sonst die Vorlage. Wirft nie.
 * Rein bis auf die übergebenen Wege (deps) — der Prüfstand setzt sie ein.
 */
export async function taetigkeitEnBauen(e: TaetigkeitEingabe, deps: TaetigkeitDeps): Promise<TaetigkeitErgebnis> {
  const vorlage = (grund: string): TaetigkeitErgebnis => ({ text: taetigkeitVorlage({ firma: e.firma, taetigkeitDe: e.taetigkeitDe, bundesstaatName: e.bundesstaatName }), quelle: "vorlage", grund });
  let pausiert = true;
  try { pausiert = await deps.pausiert(); } catch { pausiert = true; }
  if (pausiert) return vorlage("KI pausiert");
  let roh = "";
  try { roh = await deps.ki(TAETIGKEIT_SYSTEM, taetigkeitAnfrage(e)); } catch (err) {
    return vorlage(`KI nicht erreichbar (${err instanceof Error ? err.message.slice(0, 120) : "Fehler"})`);
  }
  const u = taetigkeitPruefen(roh, { personNamen: e.personNamen, firma: e.firma });
  return u.ok ? { text: u.text, quelle: "ki", grund: null } : vorlage(`KI-Satz ${u.fehler}`);
}

/**
 * Der echte KI-Weg: openaiFetch (KI-Pause, KI-Kasse und Weiche gelten dort), ein kurzer Satz, 20 s Zeitgrenze.
 * Der Verbrauch geht wie bei jedem Dienst ins Protokoll (nutzungMerken → fiaon_ki_nutzung, KI-Kasse zählt sofort mit).
 */
async function kiRufen(system: string, eingabe: string): Promise<string> {
  const { openaiFetch, kiSchluessel } = await import("./fiaon-ki-pause");
  const { nutzungMerken } = await import("./fiaon-postmeister-schema");
  const modell = process.env.KONTO_TAETIGKEIT_MODELL || "gpt-4.1";
  const start = Date.now();
  const r = await openaiFetch("konto-mail", "/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${kiSchluessel()}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: modell, temperature: 0.3, max_tokens: 200,
      messages: [{ role: "system", content: system }, { role: "user", content: eingabe }],
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const j: any = await r.json().catch(() => null);
  await nutzungMerken({ dienst: "konto-mail", modell, usage: j?.usage, dauerMs: Date.now() - start, ok: r.ok, fehler: r.ok ? null : `HTTP ${r.status}` }).catch(() => {});
  if (!r.ok) throw new Error(`KI ${r.status}`);
  return String(j?.choices?.[0]?.message?.content ?? "").trim();
}
async function kiPausiertJetzt(): Promise<boolean> {
  const { kiPausiert } = await import("./fiaon-ki-pause");
  return kiPausiert();
}

// ═══ 3 · LESEN UND SENDEN ════════════════════════════════════════════════════
type Erg<T> = ({ ok: true } & T) | { ok: false; status: number; error: string };
const nein = (status: number, error: string) => ({ ok: false as const, status, error });
interface Agent { id: number; name: string }

function jsonObjekt(v: unknown): Record<string, any> {
  if (v && typeof v === "object") return v as Record<string, any>;
  try { const o = JSON.parse(String(v ?? "")); return o && typeof o === "object" ? o : {}; } catch { return {}; }
}

interface DokKopf { id: number; art: string; dateiname: string; mime: string; groesse: number; von: string; pflichtKey: string | null; gefordert: boolean; vonId: number | null; unterschriebenAm: string | null; am: string }
export interface KontoAnhang { art: string; titel: string; zusatz: string; pflicht: boolean; dokumentId: number | null; dateiname: string | null; groesse: number; fehlt: string | null }

/**
 * Welches Dokument je Unterlage anhängt (rein). Nur PDFs. Operating Agreement: zuerst die unterschriebene Fassung
 * (unterschrift_von_id), sonst eine schlichte Ablage ohne Unterschrifts-Weg — nie die Fassung zur Unterschrift.
 */
export function kontoAnhaengeWaehlen(unterlagen: KontoUnterlage[], doks: DokKopf[]): KontoAnhang[] {
  return unterlagen.map((u) => {
    const passend = doks.filter((d) => d.art === u.art && /pdf/i.test(d.mime) && kontoAnhangErlaubt(d.art)).sort((x, y) => y.am.localeCompare(x.am) || y.id - x.id);
    let wahl: DokKopf | undefined; let fehlt: string | null = null;
    if (u.art === "operating_agreement") {
      wahl = passend.find((d) => d.vonId != null) ?? passend.find((d) => !d.pflichtKey && !d.gefordert);
      if (!wahl) fehlt = passend.length ? "liegt nur als Fassung zur Unterschrift vor — erst nach der Unterschrift" : "nicht im Tresor (Dokumentart „Operating Agreement“)";
    } else {
      wahl = passend[0];
      if (!wahl) fehlt = `nicht im Tresor (Dokumentart „${u.art === "ein_brief" ? "EIN-Bestätigung der US-Steuerbehörde" : "Gründungsurkunde der US-Gesellschaft"}“, als PDF)`;
    }
    return { art: u.art, titel: u.titel, zusatz: u.zusatz, pflicht: u.pflicht, dokumentId: wahl?.id ?? null, dateiname: wahl?.dateiname ?? null, groesse: wahl?.groesse ?? 0, fehlt };
  });
}

const ANHANG_NAME: Record<string, string> = { gruendungsurkunde: "Certificate_of_Formation", ein_brief: "EIN_Confirmation_IRS", operating_agreement: "Operating_Agreement" };
export function kontoAnhangName(firma: string, art: string): string {
  const f = alsAscii(firma).replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 60) || "Company";
  return `${f}_${ANHANG_NAME[art] ?? "Document"}.pdf`;
}

async function db() { return (await import("./db-pool")).sqlPool; }

/** Ist die Mercury-Mail freigegeben? (Vorgabe aus — Mercurys Compliance prüft unsere Texte noch.) */
export async function kontoMercuryFrei(): Promise<boolean> {
  const sql = await db();
  const [z] = (await sql`SELECT value FROM fiaon_settings WHERE key = ${KONTO_MAIL_MERCURY_FREI} LIMIT 1`.catch(() => [])) as any[];
  return kontoFreigabeAn(z?.value);
}
export async function kontoMercuryFreiSetzen(an: boolean, wer: string): Promise<{ an: boolean; meldung: string }> {
  const sql = await db();
  await sql`
    INSERT INTO fiaon_settings (key, value, updated_at) VALUES (${KONTO_MAIL_MERCURY_FREI}, ${an ? "an" : "aus"}, NOW())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  console.log(`[KONTO-MAIL] Mercury-Freigabe ${an ? "AN" : "AUS"} (${wer})`);
  return { an, meldung: an ? "Mercury-Mail freigegeben — der Knopf ist jetzt in jeder Akte aktiv." : "Mercury-Mail gesperrt — der Knopf wartet wieder auf die Freigabe." };
}

/** Status beider Knöpfe: zuletzt gesendet (aus dem Verlauf), wie oft, und der Stand der Station. */
export async function kontoMailStatus(ref: string): Promise<Record<KontoAnbieter, KontoStatus>> {
  const sql = await db();
  const arten = KONTO_ANBIETER.map((a) => KONTO_PARTNER[a].verlaufArt);
  const zeilen = (await sql`
    SELECT v.art, v.text, v.created_at, ag.name AS agent_name
      FROM fiaon_global_verlauf v LEFT JOIN fiaon_agents ag ON ag.id = v.agent_id
     WHERE v.ref = ${ref} AND v.art = ANY(${arten as string[]}) ORDER BY v.created_at DESC, v.id DESC`.catch(() => [])) as any[];
  const stationen = (await sql`
    SELECT schluessel, status, datum FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = ANY(${["konto", "karte_1"]})`.catch(() => [])) as any[];
  const aus = {} as Record<KontoAnbieter, KontoStatus>;
  for (const a of KONTO_ANBIETER) {
    const P = KONTO_PARTNER[a];
    const eigene = zeilen.filter((z) => z.art === P.verlaufArt);
    const st = stationen.find((s) => s.schluessel === P.station);
    const an = eigene[0] ? / an ([^\s,]+@[^\s,]+),/.exec(String(eigene[0].text))?.[1] ?? null : null;
    aus[a] = {
      gesendetAm: eigene[0] ? new Date(eigene[0].created_at).toISOString() : null,
      von: eigene[0] ? String(eigene[0].agent_name || /\(von ([^)]+)\)/.exec(String(eigene[0].text))?.[1] || "Chefbüro") : null,
      an, anzahl: eigene.length,
      station: st ? { status: String(st.status), datum: st.datum ? new Date(st.datum).toISOString().slice(0, 10) : null } : null,
    };
  }
  return aus;
}

interface KontoLage {
  ref: string; sprache: string; status: string; email: string; anrede: string; firma: string;
  gesellschaft: Record<string, any>; plus: Record<string, any>; personNamen: string[];
  herkunftFirma: string | null; taetigkeitDe: string | null; taetigkeitDeHinweis: string | null; doks: DokKopf[];
}

async function lageLesen(ref: string): Promise<KontoLage | null> {
  const { lageLesen: bereichLage } = await import("./fiaon-global-bereich");
  const l = await bereichLage(ref);
  if (!l) return null;
  await import("./fiaon-global-mandat").then((m) => m.ensureGlobalMandat());
  const sql = await db();
  const [z] = (await sql`SELECT gesellschaft_plus, email FROM fiaon_global_auftraege WHERE ref = ${ref} LIMIT 1`) as any[];
  const ap = jsonObjekt(l.akte.ansprechpartner);
  const fa = jsonObjekt(l.akte.firma);
  const email = String(z?.email || l.akte.email || ap.email || l.b?.contact_email || l.b?.email || "").trim().toLowerCase();
  const doks = ((await sql`
    SELECT id, art, dateiname, mime, groesse, von, pflicht_key, unterschrift_gefordert, unterschrift_von_id, unterschrieben_am, created_at
      FROM fiaon_global_dokumente
     WHERE ref = ${ref} AND geloescht_am IS NULL AND art = ANY(${["gruendungsurkunde", "ein_brief", "operating_agreement"]})
     ORDER BY created_at DESC, id DESC`) as any[]).map((d): DokKopf => ({
    id: Number(d.id), art: String(d.art), dateiname: String(d.dateiname ?? ""), mime: String(d.mime ?? ""), groesse: Number(d.groesse || 0), von: String(d.von ?? ""),
    pflichtKey: d.pflicht_key ? String(d.pflicht_key) : null, gefordert: d.unterschrift_gefordert === true, vonId: d.unterschrift_von_id != null ? Number(d.unterschrift_von_id) : null,
    unterschriebenAm: d.unterschrieben_am ? new Date(d.unterschrieben_am).toISOString() : null, am: new Date(d.created_at).toISOString(),
  }));
  // Der Satz des Kunden zur Tätigkeit — als Text eingereicht (text/plain) oder als Datei (dann nur der Hinweis).
  const [td] = (await sql`
    SELECT mime, CASE WHEN mime LIKE 'text/%' THEN inhalt END AS inhalt FROM fiaon_global_dokumente
     WHERE ref = ${ref} AND geloescht_am IS NULL AND art = 'taetigkeitsbeschreibung' ORDER BY created_at DESC, id DESC LIMIT 1`) as any[];
  const taetigkeitDe = td?.inhalt ? Buffer.from(td.inhalt).toString("utf8").replace(/\s+/g, " ").trim().slice(0, 2000) || null : null;
  const g = l.gesellschaft ?? {};
  const firma = String(g.name || l.akte.firma_name || fa.name || ref).trim();
  return {
    ref, sprache: String(l.sprache), status: String(l.status), email, anrede: kontoAnrede(ap), firma,
    gesellschaft: g as Record<string, any>, plus: jsonObjekt(z?.gesellschaft_plus),
    personNamen: [ap.vorname, ap.nachname].map((x) => String(x ?? "").trim()).filter(Boolean),
    herkunftFirma: fa.art !== "privat" && fa.name ? [fa.name, fa.rechtsform].filter(Boolean).join(" ") : null,
    taetigkeitDe, taetigkeitDeHinweis: td && !taetigkeitDe ? "Der Kunde hat die Tätigkeit als Datei eingereicht — die KI liest nur Text." : null,
    doks,
  };
}

/**
 * Die englische Beschreibung je Mandat: einmal erzeugen (KI, sonst Vorlage), speichern, danach wiederverwenden.
 * `neu` = noch einmal erzeugen („neu erzeugen“ im Dialog). Ist der gespeicherte Satz ungültig (< 80 …), wird neu erzeugt.
 */
export async function taetigkeitEnErzeugen(ref: string, opt: { neu?: boolean; agent: Agent; deps?: TaetigkeitDeps }): Promise<Erg<{ text: string; quelle: "ki" | "vorlage"; erzeugtAm: string; neu: boolean; grund: string | null }>> {
  const l = await lageLesen(ref);
  if (!l) return nein(404, "Diesen Auftrag gibt es nicht.");
  return taetigkeitAusLage(l, opt);
}
async function taetigkeitAusLage(l: KontoLage, opt: { neu?: boolean; agent: Agent; deps?: TaetigkeitDeps; nurLesen?: boolean }): Promise<Erg<{ text: string; quelle: "ki" | "vorlage"; erzeugtAm: string; neu: boolean; grund: string | null }>> {
  const alt = taetigkeitPruefen(l.plus.taetigkeitEn, { personNamen: l.personNamen, firma: l.firma });
  if (!opt.neu && alt.ok) {
    return { ok: true, text: alt.text, quelle: l.plus.taetigkeitEnQuelle === "ki" ? "ki" : "vorlage", erzeugtAm: String(l.plus.taetigkeitEnAm || ""), neu: false, grund: null };
  }
  const staat = l.gesellschaft.bundesstaat ? (US_BUNDESSTAATEN[String(l.gesellschaft.bundesstaat).toUpperCase()] ?? null) : null;
  // In der Ansicht („als Mitarbeiter sehen“) wird nichts geschrieben und keine KI gerufen — dann die Vorlage, ungespeichert.
  if (opt.nurLesen) return { ok: true, text: taetigkeitVorlage({ firma: l.firma, taetigkeitDe: l.taetigkeitDe, bundesstaatName: staat }), quelle: "vorlage", erzeugtAm: "", neu: false, grund: "Ansicht — nicht gespeichert" };
  const erg = await taetigkeitEnBauen(
    { firma: l.firma, bundesstaatName: staat, taetigkeitDe: l.taetigkeitDe, herkunftFirma: l.herkunftFirma, personNamen: l.personNamen },
    opt.deps ?? { pausiert: kiPausiertJetzt, ki: kiRufen },
  );
  const am = new Date().toISOString();
  // Über den bestehenden Weg der Gesellschaftsdaten (nur die drei Felder ändern sich, alles andere bleibt stehen).
  const { globalGesellschaftPlusSetzen } = await import("./fiaon-global-mandat");
  const s = await globalGesellschaftPlusSetzen(l.ref, { plus: { taetigkeitEn: erg.text, taetigkeitEnQuelle: erg.quelle, taetigkeitEnAm: am } }, opt.agent);
  // Lässt sich nicht speichern (z. B. ein alter Hinweis besteht die Wortwand nicht mehr), gilt der Satz trotzdem für diese Mail.
  if (!s.ok) console.error(`[KONTO-MAIL] ${l.ref}: Tätigkeit nicht gespeichert (${s.error}) — gilt nur für diesen Aufruf.`);
  l.plus = { ...l.plus, taetigkeitEn: erg.text, taetigkeitEnQuelle: erg.quelle, taetigkeitEnAm: am };
  if (erg.grund) console.log(`[KONTO-MAIL] ${l.ref}: Tätigkeit per Vorlage (${erg.grund}).`);
  return { ok: true, text: erg.text, quelle: erg.quelle, erzeugtAm: am, neu: true, grund: erg.grund };
}

export interface KontoVorschau {
  anbieter: KontoAnbieter; betreff: string; html: string; an: string; kopie: string;
  felder: KontoFeld[]; fehlend: string[]; hinweise: string[];
  taetigkeitDe: string | null; taetigkeitEn: string; taetigkeitZeichen: number; taetigkeitQuelle: "ki" | "vorlage"; taetigkeitMin: number;
  anhaenge: KontoAnhang[]; anhangBytes: number;
  status: Record<KontoAnbieter, KontoStatus>; mercuryFrei: boolean; sendbar: boolean;
}

/** Was vor dem Senden fehlt — eine Liste von Sätzen fürs Office. Leer = sendbar. Rein. */
export function kontoMailSperren(ein: {
  anbieter: KontoAnbieter; mercuryFrei: boolean; email: string; status: string; felder: KontoFeld[]; anhaenge: KontoAnhang[]; anhangBytes: number;
  taetigkeitEn: string; html: string; text: string;
  /** Der Firmenname — ein Finanzwort oder eine Ziffernfolge IM NAMEN zählt bei der Tätigkeit nicht. */
  firma?: string | null;
}): string[] {
  const P = KONTO_PARTNER[ein.anbieter];
  const f: string[] = [];
  if (ein.anbieter === "mercury" && !ein.mercuryFrei) f.push("Mercury-Mail wartet auf Freigabe durch Mercury.");
  if (ein.status === "storniert") f.push("Der Auftrag ist storniert.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ein.email)) f.push("Am Auftrag steht keine gültige E-Mail-Adresse des Kunden.");
  for (const x of ein.felder) if (x.pflicht && !x.wert) f.push(`Firmendaten: „${x.titel}“ fehlt${x.hinweis ? ` (${x.hinweis})` : ""}.`);
  for (const a of ein.anhaenge) if (a.pflicht && !a.dokumentId) f.push(`Anhang „${a.titel}“ ${a.fehlt ?? "fehlt"}.`);
  if (ein.anhangBytes > KONTO_MAIL_ANHANG_MAX_BYTES) f.push(`Die Anhänge sind zusammen ${(ein.anhangBytes / 1024 / 1024).toFixed(1)} MB groß — höchstens ${KONTO_MAIL_ANHANG_MAX_BYTES / 1024 / 1024} MB gehen sicher durch.`);
  const t = taetigkeitPruefen(ein.taetigkeitEn, { firma: ein.firma });
  if (!t.ok || t.zeichen < P.taetigkeitMin) f.push(`Tätigkeitsbeschreibung ${t.fehler ?? `unter ${P.taetigkeitMin} Zeichen`}.`);
  if (!offenlegungVorLink(ein.html, ein.anbieter) || !offenlegungVorLink(ein.text, ein.anbieter)) f.push("Die Offenlegung der Vergütung steht nicht vor dem Link.");
  if (fremdAnbieterErwaehnt(ein.html, ein.anbieter) || fremdAnbieterErwaehnt(ein.text, ein.anbieter)) f.push(`Die Mail nennt einen anderen Anbieter als ${P.name}.`);
  if (/<script\b/i.test(ein.html)) f.push("Die Mail enthält ein Skript.");
  return f;
}

function anhaengeFuer(anbieter: KontoAnbieter, l: KontoLage): KontoAnhang[] {
  return kontoAnhaengeWaehlen(KONTO_PARTNER[anbieter].unterlagen, l.doks);
}

/** GET …/konto-mail/:anbieter — die fertige Mail als Vorschau, mit allem, was fehlt. Erzeugt die englische Beschreibung, wenn nötig. */
export async function kontoMailVorschau(ref: string, anbieter: KontoAnbieter, agent: Agent, opt: { neu?: boolean; nurLesen?: boolean } = {}): Promise<Erg<{ vorschau: KontoVorschau }>> {
  const l = await lageLesen(ref);
  if (!l) return nein(404, "Diesen Auftrag gibt es nicht.");
  const t = await taetigkeitAusLage(l, { neu: opt.neu && !opt.nurLesen, agent, nurLesen: opt.nurLesen });
  if (!t.ok) return t;
  return { ok: true, vorschau: await vorschauBauen(l, anbieter, t.text, t.quelle) };
}

async function vorschauBauen(l: KontoLage, anbieter: KontoAnbieter, taetigkeitEn: string, quelle: "ki" | "vorlage"): Promise<KontoVorschau> {
  const felder = kontoFirmendaten(l.gesellschaft, l.plus);
  const anhaenge = anhaengeFuer(anbieter, l);
  const dabei = anhaenge.filter((a) => a.dokumentId);
  const r = kontoMailRendern({
    anbieter, anrede: l.anrede, firma: String(l.gesellschaft.name || l.firma),
    daten: felder.filter((x) => x.wert).map((x) => [x.titel, x.wert!] as [string, string]),
    taetigkeitEn, unterlagen: dabei.map((a) => ({ titel: a.titel, zusatz: a.zusatz })),
  });
  const [status, mercuryFrei] = await Promise.all([kontoMailStatus(l.ref), kontoMercuryFrei()]);
  const anhangBytes = dabei.reduce((s, a) => s + a.groesse, 0);
  const fehlend = kontoMailSperren({ anbieter, mercuryFrei, email: l.email, status: l.status, felder, anhaenge, anhangBytes, taetigkeitEn, html: r.html, text: r.text, firma: l.firma });
  const hinweise: string[] = [];
  for (const x of felder) if (x.wert && x.hinweis) hinweise.push(`${x.titel}: ${x.hinweis}.`);
  for (const a of anhaenge) if (!a.pflicht && !a.dokumentId) hinweise.push(`„${a.titel}“ hängt nicht an (${a.fehlt}) — die Mail geht trotzdem.`);
  if (!l.taetigkeitDe) hinweise.push(l.taetigkeitDeHinweis ?? "Vom Kunden liegt keine Beschreibung der Tätigkeit vor — die englische Beschreibung ist allgemein gehalten.");
  if (quelle === "vorlage") hinweise.push("Die englische Beschreibung kommt aus der festen Vorlage (KI pausiert, gebremst oder Satz ungültig). „Neu erzeugen“ fragt die KI noch einmal.");
  if (l.sprache === "en") hinweise.push("Der Kunde liest Englisch — diese Mail gibt es nur auf Deutsch.");
  const s = status[anbieter];
  if (s.gesendetAm) hinweise.push(`Diese Mail ging schon am ${berlinTagText(new Date(s.gesendetAm))} an den Kunden — Senden schickt sie noch einmal.`);
  return {
    anbieter, betreff: r.betreff, html: r.html, an: l.email, kopie: KONTO_MAIL_KOPIE.email,
    felder, fehlend, hinweise, taetigkeitDe: l.taetigkeitDe, taetigkeitEn, taetigkeitZeichen: taetigkeitGlaetten(taetigkeitEn).length,
    taetigkeitQuelle: quelle, taetigkeitMin: KONTO_PARTNER[anbieter].taetigkeitMin,
    anhaenge, anhangBytes, status, mercuryFrei, sendbar: fehlend.length === 0,
  };
}

/** Berliner Tag als TT.MM.JJJJ (Hausregel: Berliner Zeit nur über formatToParts). */
function berlinTagText(d = new Date()): string {
  const t = Object.fromEntries(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(d).map((p) => [p.type, p.value]));
  return `${t.day}.${t.month}.${t.year}`;
}

/**
 * POST …/konto-mail/:anbieter — die Mail an den Kunden (cc Florentine), mit den PDFs aus dem Tresor.
 * Danach: interne Verlaufszeile, Station „in Arbeit“ (nur von „offen“ aus) mit interner Notiz, Mailprotokoll.
 */
export async function kontoMailSenden(ref: string, anbieter: KontoAnbieter, agent: Agent): Promise<Erg<{ meldung: string; stand: Record<KontoAnbieter, KontoStatus> }>> {
  const P = KONTO_PARTNER[anbieter];
  const l = await lageLesen(ref);
  if (!l) return nein(404, "Diesen Auftrag gibt es nicht.");
  // Die Beschreibung: gespeichert und gültig — sonst sofort neu (KI oder Vorlage). Nie ein Mensch, nie eine Sperre durch Tippen.
  const t = await taetigkeitAusLage(l, { agent });
  if (!t.ok) return t;
  const v = await vorschauBauen(l, anbieter, t.text, t.quelle);
  if (!v.sendbar) return nein(409, `Noch nicht sendbar: ${v.fehlend.join(" ")}`);
  const sql = await db();
  // Doppelklick-Sperre: dieselbe Mail binnen weniger Minuten nur einmal.
  const [kuerzlich] = (await sql`
    SELECT id FROM fiaon_global_verlauf WHERE ref = ${ref} AND art = ${P.verlaufArt}
       AND created_at > ${new Date(Date.now() - KONTO_MAIL_SPERRE_MINUTEN * 60_000)} LIMIT 1`) as any[];
  if (kuerzlich) return nein(409, `Diese Mail ging vor weniger als ${KONTO_MAIL_SPERRE_MINUTEN} Minuten schon raus — kein zweites Mal.`);

  // Anhänge laden — nur die gewählten Dokumente, nur erlaubte Arten, nur PDF.
  const { globalDokumentLesen } = await import("./fiaon-global-bereich");
  const anhaenge: { name: string; inhalt: Buffer }[] = [];
  for (const a of v.anhaenge) {
    if (!a.dokumentId || !kontoAnhangErlaubt(a.art)) continue;
    const d = await globalDokumentLesen(ref, a.dokumentId, "office");
    if (!d || !/pdf/i.test(d.mime)) {
      if (a.pflicht) return nein(409, `Anhang „${a.titel}“ ließ sich nicht laden — es wurde nichts gesendet.`);
      continue;
    }
    anhaenge.push({ name: kontoAnhangName(l.firma, a.art), inhalt: d.inhalt });
  }
  const bytes = anhaenge.reduce((s, x) => s + x.inhalt.length, 0);
  if (bytes > KONTO_MAIL_ANHANG_MAX_BYTES) return nein(409, `Die Anhänge sind zusammen ${(bytes / 1024 / 1024).toFixed(1)} MB groß — es wurde nichts gesendet.`);

  const r = kontoMailRendern({
    anbieter, anrede: l.anrede, firma: String(l.gesellschaft.name || l.firma),
    daten: v.felder.filter((x) => x.wert).map((x) => [x.titel, x.wert!] as [string, string]),
    taetigkeitEn: t.text, unterlagen: v.anhaenge.filter((a) => a.dokumentId && anhaenge.some((x) => x.name === kontoAnhangName(l.firma, a.art))).map((a) => ({ titel: a.titel, zusatz: a.zusatz })),
  });
  // Letzte Wand direkt vor dem Netz: dieselben Regeln auf genau dem HTML, das rausgeht.
  const wand = kontoMailSperren({ anbieter, mercuryFrei: v.mercuryFrei, email: l.email, status: l.status, felder: v.felder, anhaenge: v.anhaenge, anhangBytes: bytes, taetigkeitEn: t.text, html: r.html, text: r.text, firma: l.firma });
  if (wand.length) return nein(409, `Noch nicht sendbar: ${wand.join(" ")}`);

  const { eigeneMailSenden } = await import("./fiaon-brevo");
  const name = l.personNamen.join(" ") || null;
  const m = await eigeneMailSenden({
    an: l.email, name, betreff: r.betreff, text: r.text, html: r.html, absenderName: KONTO_MAIL_ABSENDER_NAME,
    anhaenge, kopie: [{ email: KONTO_MAIL_KOPIE.email, name: KONTO_MAIL_KOPIE.name }],
  });
  try {
    const { mailProtokoll } = await import("./fiaon-mail-log");
    await mailProtokoll({
      event: `global_${P.verlaufArt}`, empfaenger: l.email, status: m.ok ? "versandt" : "fehlgeschlagen", grund: m.ok ? null : (m.grund || "unbekannt"),
      payload: { ref, anbieter, betreff: r.betreff, kopie: KONTO_MAIL_KOPIE.email, anhaenge: anhaenge.map((x) => x.name), taetigkeitQuelle: t.quelle },
      ausgeloestVon: agent.name, ausgeloestAgentId: agent.id || null, brevoMessageId: m.messageId,
    });
  } catch (e) { console.error(`[KONTO-MAIL] ${ref}: Mailprotokoll:`, e); }
  if (!m.ok) return nein(502, `Die Mail ging NICHT raus (${m.grund ?? "Brevo antwortet nicht"}). Es wurde nichts vermerkt — bitte gleich noch einmal.`);

  // Verlauf (intern) — daraus liest der Knopf „gesendet am … von …“.
  const { verlaufSchreiben } = await import("./fiaon-global-bereich");
  await verlaufSchreiben(ref, {
    art: P.verlaufArt, sichtbar: false, agentId: agent.id || null,
    text: `Antrags-Mail „${P.knopf}“ an ${l.email}, Kopie ${KONTO_MAIL_KOPIE.email}, Anhänge: ${anhaenge.map((x) => x.name).join(", ") || "keine"} (von ${agent.name}).`,
  });
  // Station: „in Arbeit“ nur von „offen“ aus (nie zurück von beantragt/erledigt); die Notiz kommt intern oben dazu.
  let stationSatz = "";
  try {
    const [alt] = (await sql`SELECT status, intern FROM fiaon_global_schritte WHERE ref = ${ref} AND schluessel = ${P.station} LIMIT 1`) as any[];
    const notiz = `Antrags-Mail gesendet am ${berlinTagText()} (${agent.name}).`;
    const intern = [notiz, String(alt?.intern ?? "").trim()].filter(Boolean).join("\n");
    const { globalStationSpeichern } = await import("./fiaon-global-mandat");
    const offen = !alt || String(alt.status) === "offen";
    const s = await globalStationSpeichern(ref, { schluessel: P.station, ...(offen ? { status: "in_arbeit" } : {}), intern }, agent);
    stationSatz = s.ok ? (offen ? ` Station „${P.stationTitel}“ steht auf „In Arbeit“.` : ` Station „${P.stationTitel}“ bleibt, wie sie war (Notiz ergänzt).`) : ` Station nicht gesetzt: ${s.error}`;
  } catch (e) {
    console.error(`[KONTO-MAIL] ${ref}: Station:`, e);
    stationSatz = " Station nicht gesetzt (Serverfehler) — bitte von Hand.";
  }
  return { ok: true, stand: await kontoMailStatus(ref), meldung: `Mail an ${l.email} gesendet (Kopie an Florentine, ${anhaenge.length} PDF).${stationSatz}` };
}

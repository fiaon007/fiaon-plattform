// ═══════════════════════════════════════════════════════════════════════════
// VORLAGE: MARAS MAIL „IHR VORSORGE-ÜBERBLICK“ (E-487 (09.11.2026)) — Absender „FIAON Welcome“ (welcome@) mit Maras Karte
//
// Justin (09.11.2026): „für alle Privatkunden eine Mail, ob wer … mit der passenden Absicherung absichern will, und direkt
// einen Termin beim Partner buchen“. Die Mail wirbt für FIAONs EIGENE Leistung, den Vorsorge-Überblick im Kundenbereich
// (§ 7 Abs. 3 UWG: eigene ähnliche Leistung) — der Partner erscheint erst auf der persönlichen Seite, mit Namen, Rolle und
// der Einwilligung im Wortlaut (server/lib/fiaon-vorsorge.ts). Deshalb steht hier kein Partnername. E-617 (21.12.2026): neue Worte, eine Erinnerung.
//
// ── RECHTSLAGE (E-617, geprüft 21.12.2026) ────────────────────────────────
// § 7 Abs. 3 UWG erlaubt Werbung per E-Mail ohne Einwilligung nur für EIGENE ähnliche Leistungen; auch mittelbare Werbung für
// Dritte zählt (BGH VI ZR 225/17, EuGH C-654/23 Rn. 48). Der Umweg über die eigene Themenseite trägt also ein Restrisiko. Darum
// bleibt der Versand AUS, bis Justin ihn bewusst freigibt; der sichere Weg ist die Karte im Kundenbereich und das Gespräch, das der
// Kunde selbst beginnt.
//
// ── DAS IST WERBUNG — MIT ALLEM, WAS DAZUGEHÖRT ───────────────────────────
// · Abmeldepflicht (ABMELDEPFLICHT im Motor): persönlicher Abmeldelink im Fuß und One-Click-Kopfzeilen (List-Unsubscribe,
//   List-Unsubscribe-Post) — die Tür in make-webhook.ts lehnt ohne abmelde_url ab.
// · Der Widerspruchs-Hinweis (§ 7 Abs. 3 Nr. 4 UWG: bei JEDER Verwendung) wörtlich als WIDERSPRUCH_SATZ in der Fußnote.
// · Wer die Mail bekommen darf, entscheiden Kreis, Takt und Tür (server/lib/fiaon-vorsorge-einladung.ts) — nie diese Vorlage.
//
// ── WAS SIE SAGEN DARF (vorsorgeMailWand in ./vorsorge-wand.ts, Prüfstand scripts/pruef-vorsorge.ts) ──
// Sie-Form, kurz. Kein „bis zu“, kein Bank-Satz, nichts zu Kredit, Finanzierung oder Chancen („Absicherung erhöht Ihre
// Chancen“ ist genau der Satz, den es nie geben darf — Versicherung nie mit Finanzierung verknüpfen, Plan p2 Risiko 3).
// FIAON empfiehlt nichts (nur Tippgeber, § 34d GewO); das Wort „Berater“ fällt nicht (Wortwand: FIAON berät nicht) — das
// Gespräch führt ein „selbstständiger Partner aus dem FIAON-Partnernetzwerk“. Mara nennt sich digitale Assistentin (KI-VO
// Art. 50). Kein Karten-Block (dessen Satz trägt den Bank-Vorbehalt).
// ═══════════════════════════════════════════════════════════════════════════
import type { MailBaustein } from "../geruest";
import { signaturHtml, maraKundendienst } from "../../lib/fiaon-signatur";
import { WIDERSPRUCH_SATZ } from "./auskunft-verkauf";
import { GESPRAECH_KREDIT_HINWEIS } from "@shared/fiaon-partner-gespraech";

/** Maras Karte im Kundendienst-Rahmen (welcome@, ohne „FIAON Global“) — mit Abstand zum Knopf darunter. */
const MARA_KARTE = maraKundendienst({ name: "Mara Lindner", rolle: "Digitale Assistentin", team: "FIAON Welcome-Team", email: "welcome@fiaon.com" });
const KARTE_HTML = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td style="padding:0 0 14px;">
${signaturHtml(MARA_KARTE)}
</td></tr></table>`;

export const VORSORGE_VORLAGEN: Record<string, MailBaustein> = {
  vorsorge_ueberblick: {
    betreff: "Eine Stunde nur für Ihre Pläne",
    preheader: "Vorsorge, Sparen, Familie: Suchen Sie sich in Ruhe einen kostenlosen Termin aus.",
    titel: "Worüber möchten Sie einmal in Ruhe sprechen?",
    marke: "Neu in Ihrem Kundenbereich",
    kopfSatz: "Ihre Themenseite",
    absaetze: [
      "Guten Tag {{params.vorname}} {{params.nachname}}, hier ist Mara, die digitale Assistentin von FIAON.",
      "Manche Fragen schiebt man lange vor sich her. <b>Reicht das später einmal? Ist für die Familie gesorgt? Wie bleibt am Monatsende mehr übrig?</b>",
      "Dafür gibt es jetzt Ihre persönliche Themenseite. Sie tippen an, was Sie beschäftigt, und suchen sich auf Wunsch gleich einen Termin für ein kostenloses Gespräch aus, zu einer Zeit, die Ihnen passt.",
      "Wer das Gespräch führt, sehen Sie auf der Seite mit Bild, bevor Sie etwas bestätigen. Alles ist freiwillig, und Ihre FIAON-Leistungen sind davon unabhängig.",
      "Freundliche Grüße",
    ],
    signatur: KARTE_HTML,
    signaturText: "Mara Lindner\nDigitale Assistentin · FIAON Welcome-Team\nwelcome@fiaon.com",
    knopf: { text: "Meine Themenseite öffnen", url: "{{params.link}}" },
    fussnote: `Der Link ist persönlich und 30 Tage gültig, bitte geben Sie ihn nicht weiter. ${WIDERSPRUCH_SATZ} Den Abmeldelink finden Sie ganz unten in dieser E-Mail.`,
    abmeldeUrl: "{{params.abmelde_url}}",
    rechtsSatz: "FIAON empfiehlt keine Versicherungen oder Geldanlagen und bekommt dafür keine Provision.",
  },
  // E-655 (28.12.2026): der große Kreis „privat“ (Kunden, Anträge, Leads) — Thema Bonität und Privatkredit. Ehrlich, weil das Gespräch
  // KEINE Kreditberatung ist (die braucht eine eigene Erlaubnis, § 34k GewO): Die Mail nennt den Wunsch, zeigt den ersten
  // Schritt (den eigenen Monat ansehen) und sagt klar, was dort nicht passiert. Absicherung und Kredit werden nie verknüpft
  // (§ 492a BGB, § 7a Abs. 5 VVG). Wortwand: bonitaetMailWand in ./vorsorge-wand.ts.
  vorsorge_bonitaet: {
    betreff: "Bonität stärken: Ihr kostenloses Gespräch über Ihre Finanzen",
    preheader: "Privatkredit oder Finanzierung im Kopf? Der erste Schritt ist ein Blick auf Ihren Monat.",
    titel: "Erst die Bonität stärken, dann finanzieren",
    kopfSatz: "Ihre Themenseite",
    absaetze: [
      "{{params.anrede}}, hier ist Mara, die digitale Assistentin von FIAON.",
      "Sie denken über einen Privatkredit oder eine Finanzierung nach? <b>Dann beginnt es mit Ihrem Monat.</b> Den ordnen Sie jetzt in einem kostenlosen Gespräch.",
      "Das Gespräch führt ein selbstständiger Partner aus unserem Netzwerk für Sparen, Absicherung und Vorsorge. Wer das ist, sehen Sie auf der Seite mit Bild, bevor Sie etwas bestätigen. Kredite werden in diesem Gespräch nicht vermittelt. Alles ist freiwillig.",
      "Freundliche Grüße",
    ],
    // Justin, 28.12.2026 (Prüfmail): „Button weiter oben“ → Knopf gleich nach dem Einstieg, darunter die drei Fragen als kurze Punkte.
    knopfNach: 2,
    knopfZeile: "Thema antippen, Zeit aussuchen, fertig",
    punkte: [
      { titel: "Wohin fließt Ihr Geld?", text: "Was hereinkommt, was fest abgeht, was übrig bleibt." },
      { titel: "Welche Verträge haben Sie doppelt?", text: "Sie gehen in Ruhe durch, was Sie wirklich brauchen." },
      { titel: "Wie bleibt jeden Monat etwas übrig?", text: "Auch kleine Beträge sind ein Thema." },
    ],
    signatur: KARTE_HTML,
    signaturText: "Mara Lindner\nDigitale Assistentin · FIAON Welcome-Team\nwelcome@fiaon.com",
    knopf: { text: "Kostenlosen Termin aussuchen", url: "{{params.link}}" },
    knopf2: { text: "Zeit aussuchen", url: "{{params.link}}" },
    fussnote: `Sie bekommen diese E-Mail, weil Sie Kunde bei FIAON sind, einen Antrag gestellt oder sich bei uns eingetragen haben. Ihr Link ist persönlich und 30 Tage gültig. ${WIDERSPRUCH_SATZ} Den Abmeldelink finden Sie ganz unten in dieser E-Mail.`,
    abmeldeUrl: "{{params.abmelde_url}}",
    // Ob FIAON vom Partner etwas je Termin bekommt, sagt der Vertragsstand (vorsorgeEntgeltSatz), nie ein fester Text.
    rechtsSatz: `${GESPRAECH_KREDIT_HINWEIS} {{params.entgelt_satz}}`,
    automatischSatz: "Diese Einladung wurde automatisch erstellt.",
  },
  // E-617 (21.12.2026): die eine Erinnerung — sieben Tage später, nur ohne Termin und ohne „kein Interesse“.
  vorsorge_erinnerung: {
    betreff: "Ihre Themenseite ist noch für Sie offen",
    preheader: "Zwei Minuten, ein Thema, ein kostenloser Termin nach Ihrem Wunsch.",
    titel: "Ihre Themenseite wartet noch auf Sie",
    marke: "Kleine Erinnerung",
    kopfSatz: "Ihre Themenseite",
    absaetze: [
      "Guten Tag {{params.vorname}} {{params.nachname}}, hier ist noch einmal Mara, die digitale Assistentin von FIAON.",
      "Vor einer Woche habe ich Ihnen Ihre Themenseite geschickt. Falls es im Alltag untergegangen ist: Sie ist weiter für Sie offen. Ein Thema antippen, eine Zeit aussuchen, fertig.",
      "Wenn Sie gerade anderes im Kopf haben, ist das völlig in Ordnung. Dann hören Sie dazu nichts mehr von mir.",
      "Freundliche Grüße",
    ],
    signatur: KARTE_HTML,
    signaturText: "Mara Lindner\nDigitale Assistentin · FIAON Welcome-Team\nwelcome@fiaon.com",
    knopf: { text: "Thema und Zeit aussuchen", url: "{{params.link}}" },
    fussnote: `Der Link ist persönlich, bitte geben Sie ihn nicht weiter. ${WIDERSPRUCH_SATZ} Den Abmeldelink finden Sie ganz unten in dieser E-Mail.`,
    abmeldeUrl: "{{params.abmelde_url}}",
    rechtsSatz: "FIAON empfiehlt keine Versicherungen oder Geldanlagen und bekommt dafür keine Provision.",
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// WORTWAND FÜR DEUTSCHE SEITENTEXTE (17.09.2026, E-188)
//
// ── WARUM ──────────────────────────────────────────────────────────────────
// shared/fiaon-wortverbote.ts prüfte bis heute nur Mails und KI-Antworten; für
// englische Seitentexte gibt es scripts/seo-wortverbote-en.ts. Deutsche
// Seitentexte prüfte niemand — so kam „Garantiert FIAON das Limit?" in den
// Entwurf von /global (Prüfung vom 17.09.2026). Dieser Prüfstand schließt die
// Lücke für FIAON Global: Seite, Auftrag, Leistungstexte, SEO-Einträge.
//
// Zusätzlich zur Wand gelten für FIAON Global schärfere Regeln, die das Regex
// der Wand nicht kennt (Register E-188): kein „bis zu", kein Bankname, keine
// Frist mit Ziffer in Wochen/Monaten, kein „Ziel-Limit", kein „empfohlen",
// kein „0 %" als Zahl, keine „Gruppe" als Selbstbezeichnung, kein „ohne
// Sicherheiten". „Unternehmensberatung" ist seit E-439 erlaubt — außer auf der
// Österreich-Seite (OESTERREICH_REGEL, E-454; das fertige HTML samt JSON-LD prüft
// scripts/pruef-global-seiten.ts).
//
//     npx tsx scripts/pruef-wortwand-de.ts        → Fehlercode 1 bei Treffern
// ═══════════════════════════════════════════════════════════════════════════
import { wandPruefen } from "../shared/fiaon-wortverbote";
// 28.10.2026 (E-454): die Österreich-Ausnahme aus E-439 — kein „Unternehmensberatung“ auf /business/aus-oesterreich.
import { OESTERREICH_SEITEN, OESTERREICH_REGEL } from "../shared/fiaon-global-wortregeln";
import { GLOBAL_WOERTER, GLOBAL_GESPRAECH_WOERTER, GLOBAL_FUSS_WOERTER, GLOBAL_FILM_WOERTER, GLOBAL_BUEHNE_WOERTER } from "../client/src/i18n/global";
// E-542 (01.12.2026): Prüflücke geschlossen — global.ts hat ein GLEICHNAMIGES GLOBAL_START_WOERTER (die Startseite: Tipp-Zeile,
// Team-Hinweis, Miami, Bogen, Stern). Bis heute las diese Wand nur das aus global-start.ts (Honorarrechner-Seite).
import { GLOBAL_START_WOERTER as STARTSEITE_WOERTER } from "../client/src/i18n/global";
import { GLOBAL_START_WOERTER } from "../client/src/i18n/global-start";
// E-542: die Wörter der gläsernen Urkunde und der Karte im Hero „Die Überfahrt“ und im zweiten Akt.
import { URKUNDE_WOERTER, SIEGEL_TEXTE, KARTEN_WOERTER, UEBERFAHRT_STAATEN_REIHE } from "../shared/fiaon-global-ueberfahrt";
import { VISITENKARTEN } from "../shared/fiaon-visitenkarte";
import { GLOBAL_TEAM } from "../shared/fiaon-global-team";
import { GLOBAL_AUFTRAG_WOERTER } from "../client/src/i18n/global-auftrag";
import { GLOBAL_SEITE_WOERTER } from "../client/src/i18n/global-seite";
// E-542 Bau-3 (03.12.2026): die Wörter der Auftakte der Unterseiten — sie stehen im ersten Bild jeder Unterseite.
import { AUFTAKT_BUEHNE_WOERTER } from "../client/src/i18n/global-auftakt-buehne";
import { AUFTAKT_URKUNDEN } from "../client/src/i18n/global-auftakt-urkunden";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "../client/src/i18n/global-auftakt-wege";
import { AUFTAKT_MENSCHEN } from "../client/src/i18n/global-auftakt-menschen";
import { AUFTAKT_PLAN_WOERTER } from "../client/src/i18n/global-auftakt-plan";
import { GLOBAL_PAKETE, GLOBAL_PFLICHTHINWEIS, GLOBAL_ROLLEN, GLOBAL_GELD_ZURUECK, GLOBAL_JAHRESBETREUUNG, GLOBAL_KAPITAL_FREI, GLOBAL_BUERGSCHAFT_SEITE, globalKapital } from "../shared/fiaon-global";
import { GLOBAL_SCHLAGZEILEN } from "../shared/fiaon-global-schlagzeilen";
import { SEO_SEITEN } from "../shared/fiaon-seo-seiten";
// 19.09.2026 (E-191): die Unterseiten, Landingpages, das Business-Menü und die Standorte.
import { GLOBAL_SEITEN, LANDINGPAGES } from "../shared/fiaon-global-seiten/alle";
import { GLOBAL_MENUE } from "../shared/fiaon-global-menue";
import { GLOBAL_STANDORTE, GLOBAL_VERBUNDEN } from "../shared/fiaon-global-partner";
// E-273 (02.10.2026): was der Kunde über das Startgespräch liest, das das System nach der Annahme bucht.
import { STARTGESPRAECH_TEXTE } from "../shared/fiaon-global-startgespraech";
// E-296 (06.10.2026): der Social-Feed auf Startseite, /privatkunden, /business und im Ratgeber.
import { SOZIAL_WOERTER } from "../client/src/i18n/sozial";
// E-698 (01.01.2027): die eigenen Sätze der feinen Startseite (was sie statt der Quelle sagt).
import { HAUS_SAETZE } from "../client/src/i18n/startseite-haus";
// E-IT-G (08.10.2026): die Sätze des einen Geburtsdatum-Lesers (Kunden- und Office-Seiten).
import { GEBURT_TEXTE } from "../shared/fiaon-geburtsdatum";
// 08.10.2026: die Empfängerseite „Zugang übergeben“ (Willkommen, drei Schritte, Regeln, Zustände des Links).
import { ZUGANG_UEBERGABE_TEXTE } from "../shared/fiaon-zugang-uebergabe";
// E-339 (12.10.2026): die festen Sätze auf jedem Radar-Brief (QR-Karte, Widerspruch, Datenschutzhinweis).
import { RADAR_BRIEF_TEXTE, RADAR_KERNSATZ } from "../shared/fiaon-radar";
// 22.10.2026 (Scheibe 1 „Ihr US-Büro“): Katalog, Fenster und Verlauf der Zusatzdienste — nur die deutschen Kundentexte (nie `intern`).
import { GLOBAL_ZUSATZ, GLOBAL_ZUSATZ_GRUPPEN, ZUSATZ_WOERTER } from "../shared/fiaon-global-zusatz";
// E-423 (22.10.2026): der persönliche Zugang — Anmeldung, Code, Zugang einrichten, Übersicht, Banner; dazu die Sätze des Servers.
import { GLOBAL_KONTO_WOERTER } from "../client/src/i18n/global-konto";
import { KONTO_SAETZE } from "../shared/fiaon-global-konto";
// E-571 (14.12.2026): das Mandat ohne Rechnung — Portal-Sätze und die Befugnisse ohne Vergütung.
import { PRIVATMANDAT_WORTE } from "../shared/fiaon-global-privatmandat";
import { PRIVATMANDAT_BEFUGNISSE_TITEL, PRIVATMANDAT_BEFUGNISSE_TEXT, befugnisseSaetze } from "../shared/fiaon-global-befugnisse";
// E-432 (Nachprüfung 27.10.2026): das Kapital-Angebot der Fassung C (Privatperson) — Seite, Annahme, Übersicht, Bestätigung, „Mein Auftrag“.
import * as KC from "../shared/fiaon-global-angebot-kapital-c";
// E-509 (12.11.2026): der Verkaufsmotor — Startseite, Konfigurator, Karte „Ein Mandat“ (ein Produkt statt vier Pakete).
import { VERKAUF_TEXTE } from "../shared/fiaon-global-verkauf";
// E-476 Scheibe 4 (05.11.2026): Justins Lead-Mails (Willkommen, Nachfass N1–N3) und die Sätze der Bestätigung/Vortag-Mail —
// jede deutsche Fassung mit Musterwerten (die Mail-Wand selbst prüft scripts/pruef-lead-mails.ts für ALLE Antwort-Kombinationen).
import * as LT from "../shared/fiaon-global-lead-texte";
import { KUNDEN_SATZ } from "../shared/fiaon-global-lead";
// E-530 (25.11.2026): die Personenseite des Gründers (/justin-schwarzott) — Seitentext und Kopf.
import { GRUENDER_SEITE } from "../shared/fiaon-gruender-seite";
import { GRUENDER_PFAD } from "../shared/fiaon-gruender";
// E-526 (17.11.2026): der Gründungsbogen — Seitentexte, Bestätigungen (der eine Wortlaut), Statustexte, Satz „danach“.
import { GB_TEXTE, GB_STATUS_TEXT, GB_UNTERSCHRIFT_TEXT, GB_KOSTEN_VORGABE, bestaetigungsWortlaut, danachSatz } from "../shared/fiaon-global-gruendungsbogen";
// E-530 (25.11.2026): die Werkzeuge der Ratgeber — jedes deutsche Wort aus Feldern, Optionen und den Ergebnissen von Vorgabe
// und allen Beispielen (die Seite selbst trägt nur Überschrift, Lead, Name und Beschreibung des Werkzeugs).
import { werkzeugKeys, werkzeugTexte } from "../shared/fiaon-global-seiten/werkzeuge";

const SCHAERFER: { muster: RegExp; grund: string }[] = [
  { muster: /\bnorthwest\b/i, grund: "Name unseres Registered-Agent-Partners nie öffentlich (Partnervertrag vertraulich, E-422)" },
  { muster: /\bbis zu\b/i, grund: "„bis zu“ ist ein Spitzenwert-Versprechen (OLG Frankfurt 6 U 25/26)" },
  { muster: /\b(capital one|american express|amex|bank of america|chase|mercury|brex|ramp)\b/i, grund: "kein Bankname als Versprechen (BGH I ZR 170/08)" },
  { muster: /\b(innerhalb|binnen)\s+(von\s+)?\d+\s*(wochen|monaten|tagen|werktagen)\b/i, grund: "keine Frist mit Ziffer" },
  { muster: /\bin\s+\d+\s*(–|-|bis)\s*\d+\s*(wochen|monaten)\b/i, grund: "keine Frist mit Ziffer" },
  { muster: /ziel-?(limit|rahmen)/i, grund: "Kapitalrahmen statt Ziel-Limit" },
  { muster: /\bempfohlen\w*\b/i, grund: "keine Empfehlung" },
  { muster: /\b0\s?%/, grund: "kein Zinssatz als Zahl — „Einführungszeitraum ohne Sollzins“" },
  { muster: /\d+(?:[.,]\d+)?\s?%\s?(?:p\.\s?a\.|pro jahr|zins|sollzins|effektiv)|\bzins\w*\s+(?:von\s+)?(?:ca\.\s+|rund\s+|etwa\s+)?\d+(?:[.,]\d+)?\s?(?:%|prozent)|\d+\s+bis\s+\d+\s+prozent\s+zins/i, grund: "kein Zinssatz als Zahl — über den Zins entscheidet allein das Institut (verbotene Aussage 1)" },
  { muster: /\bberatungsgruppe\b|\bfiaon group\b/i, grund: "Selbstbezeichnung als Gruppe (§ 18 HGB) — FIAON ist eine Gesellschaft, keine Gruppe" },
  { muster: /ohne sicherheiten/i, grund: "die persönliche Haftung IST die Sicherheit — „ohne Bareinlage“" },
  { muster: /steuern sparen|steuerersparnis|steuervorteil/i, grund: "kein Steuerversprechen" },
  // E-432 (Nachprüfung 27.10.2026): Umschreibungen, die die Wand bis dahin übersah.
  { muster: /sicherheiten\s+verlang\w*[^.]*nicht/i, grund: "„Sicherheiten verlangen … nicht“ ist „ohne Sicherheiten“ in anderen Worten — „ohne Bareinlage“ und die persönliche Haftung nennen" },
  { muster: /\bist\b[^?]*\bsicher\?/i, grund: "„Ist … sicher? — Ja“ verspricht ein Ergebnis — die Frage umdrehen („Was, wenn …?“)" },
  { muster: /ohne pause/i, grund: "„läuft ohne Pause“ — eine Frist mit Ruhensgründen läuft nicht ohne Pause" },
];

function sammle(wert: unknown, pfad: string, aus: [string, string][]) {
  if (typeof wert === "string") { if (wert.trim()) aus.push([pfad, wert]); return; }
  if (typeof wert === "function") { try { sammle((wert as (...a: string[]) => unknown)("Muster", "Muster"), pfad + "()", aus); } catch { /* nicht aufrufbar */ } return; }
  if (Array.isArray(wert)) { wert.forEach((x, i) => sammle(x, `${pfad}[${i}]`, aus)); return; }
  if (wert && typeof wert === "object") for (const [k, v] of Object.entries(wert)) sammle(v, `${pfad}.${k}`, aus);
}

const texte: [string, string][] = [];
sammle(GLOBAL_WOERTER.de, "i18n/global", texte);
// E-442 (27.10.2026): Die Rollenzeile des Ansprechpartners steht im Hero von /business — sie kommt aus den Visitenkarten.
sammle(Object.fromEntries(Object.entries(VISITENKARTEN).map(([k, v]) => [k, v.rolle.de])), "fiaon-visitenkarte/rolle", texte);
sammle(Object.fromEntries(GLOBAL_TEAM.map((p) => [p.kuerzel, p.rolle.de])), "fiaon-global-team/rolle", texte);
// 09.10.2026: Vorführraum (E-313) und die Bühne von /business (Hero „Ihr Auftrag“, Sektion „Der Bogen“).
sammle(GLOBAL_FILM_WOERTER.de, "i18n/global-film", texte);
sammle(GLOBAL_BUEHNE_WOERTER.de, "i18n/global-buehne", texte);
sammle(GLOBAL_GESPRAECH_WOERTER.de, "i18n/global#gespraech", texte);
sammle(GLOBAL_START_WOERTER.de, "i18n/global-start", texte);
sammle(STARTSEITE_WOERTER.de, "i18n/global#start", texte);
sammle({ urkunde: URKUNDE_WOERTER.de, siegel: SIEGEL_TEXTE.de, karte: KARTEN_WOERTER.de, staaten: UEBERFAHRT_STAATEN_REIHE.map((x) => ({ name: x.name, kopf: x.kopf.de, titel: x.titel.de, feld: x.feld.de })) }, "ueberfahrt", texte);
sammle(GLOBAL_AUFTRAG_WOERTER.de, "i18n/global-auftrag", texte);
// 24.09.2026 (E-234): die festen Wörter der Unterseiten-Vorlage und die Fragen des Paket-Finders (bis heute ungeprüft im JSX).
sammle(GLOBAL_SEITE_WOERTER.de, "i18n/global-seite", texte);
// E-542 Bau-3: Karte, Unterlagen, Wege und Dinge, Menschen und die Blätter des Plans (scripts/pruef-auftakt.ts prüft dazu Betrag und Frist).
sammle(AUFTAKT_BUEHNE_WOERTER.de, "i18n/global-auftakt-buehne", texte);
sammle(AUFTAKT_URKUNDEN.de, "i18n/global-auftakt-urkunden", texte);
sammle(GLOBAL_AUFTAKT_WEGE_WOERTER.de, "i18n/global-auftakt-wege", texte);
sammle(AUFTAKT_MENSCHEN.de, "i18n/global-auftakt-menschen", texte);
sammle(AUFTAKT_PLAN_WOERTER.de, "i18n/global-auftakt-plan", texte);
for (const p of GLOBAL_PAKETE) sammle(p.de, `fiaon-global/${p.key}`, texte);
sammle(GLOBAL_PFLICHTHINWEIS.de, "fiaon-global/pflichthinweis", texte);
sammle(GLOBAL_ROLLEN.de, "fiaon-global/rollen", texte);
sammle(GLOBAL_GELD_ZURUECK.de, "fiaon-global/geld-zurueck", texte);
// E-432 (28.10.2026): der Satz zum Registered Agent je Bundesstaat (Portal › Fahrplan › „Registered Agent bestellt“).
// E-196 (19.09.2026): Jahresbetreuung ab dem zweiten Jahr und die Nachrichtenlage (nur die deutschen Felder).
sammle(GLOBAL_JAHRESBETREUUNG.de, "fiaon-global/jahresbetreuung", texte);
// 19.09.2026 (Justin): Das Kapital ist nicht an die USA gebunden — die eine Quelle für Seite, Fragen, Leitfaden, Wissen.
sammle(GLOBAL_KAPITAL_FREI.de, "fiaon-global/kapital-frei", texte);
// 06.10.2026 (E-293): das persönliche Angebot mit Bürgschaftszusage — geprüft, auch solange der Schalter aus ist —
// und der Fuß der Business-Welt (bis heute JSX in GlobalFuss.tsx, jetzt GLOBAL_FUSS_WOERTER).
sammle(GLOBAL_BUERGSCHAFT_SEITE.de, "fiaon-global/buergschaft-seite", texte);
sammle(GLOBAL_FUSS_WOERTER.de, "i18n/global#fuss", texte);
sammle(GLOBAL_SCHLAGZEILEN.meldungen.map((m) => ({ de: m.de, kurzDe: m.kurzDe, quelle: m.quelle })), "schlagzeilen", texte);
// 29.10.2026 (E-461): Die Übersicht von FIAON Global steht unter „/“ (Startseite), vorher /business.
// E-530 (25.11.2026): dazu der Kopf der Personenseite des Gründers (/justin-schwarzott).
for (const pfad of ["/", "/business/start", "/business/auftrag", GRUENDER_PFAD.de]) {
  const e = (SEO_SEITEN as Record<string, any>)[pfad];
  if (!e) { console.log(`FEHLER: SEO-Eintrag ${pfad} fehlt`); process.exitCode = 1; continue; }
  const { en: _en, ...deutsch } = e;
  sammle(deutsch, `seo${pfad}`, texte);
}

for (const seite of [...GLOBAL_SEITEN, ...LANDINGPAGES]) sammle(seite, `seiten${seite.pfad}`, texte);
// E-530 (25.11.2026): die Personenseite des Gründers — außerhalb des Registers, jeder deutsche Satz durch dieselbe Wand.
sammle(GRUENDER_SEITE.de, `seiten${GRUENDER_SEITE.de.pfad}`, texte);
for (const key of werkzeugKeys()) sammle(werkzeugTexte(key, "de"), `werkzeug/${key}`, texte);
// 24.09.2026 (E-234): Menü und Standorte tragen ihre englischen Felder mit — die prüft scripts/pruef-global-en.ts, nicht die deutsche Wand.
sammle(GLOBAL_MENUE.map(({ en: _en, ...m }) => m), "menue", texte);
sammle(GLOBAL_STANDORTE.map(({ en: _en, ...o }) => o), "standorte", texte);
sammle(GLOBAL_VERBUNDEN, "verbunden", texte);
// E-273: Seite nach der Annahme, Hinweis unter dem Knopf, „Mein Auftrag", Mails (Funktionen mit Musterwerten).
sammle(STARTGESPRAECH_TEXTE, "startgespraech", texte);
// E-296: Handy, Karten, Profilband und Ratgeber-Beitrag (Funktionen mit Musterwerten).
sammle(SOZIAL_WOERTER.de, "i18n/sozial", texte);
sammle({ ganz: HAUS_SAETZE.de.ganz.map(([, neu]) => neu), teil: HAUS_SAETZE.de.teil.map(([, neu]) => neu), worte: HAUS_SAETZE.de.worte }, "verkauf/startseite-haus", texte);
sammle(GEBURT_TEXTE, "geburtsdatum", texte);
sammle(ZUGANG_UEBERGABE_TEXTE, "zugang-uebergabe", texte);
sammle(GLOBAL_KONTO_WOERTER.de, "global-konto", texte);
sammle(KONTO_SAETZE.de, "global-konto-server", texte);
sammle(PRIVATMANDAT_WORTE.de, "global-privatmandat", texte);
sammle({ titel: PRIVATMANDAT_BEFUGNISSE_TITEL.de, text: PRIVATMANDAT_BEFUGNISSE_TEXT.de, ziffer: befugnisseSaetze("auftraggeber", { vertragWort: "Mandat", ohneVerguetung: true }) }, "global-privatmandat-befugnisse", texte);
sammle(RADAR_BRIEF_TEXTE, "radar-brief", texte);
sammle(RADAR_KERNSATZ, "radar-kernsatz", texte);
for (const z of GLOBAL_ZUSATZ) sammle({ ...z.de, angabe: z.angabe?.de ?? null }, `zusatz/${z.key}`, texte);
sammle(GLOBAL_ZUSATZ_GRUPPEN.map((g) => g.de), "zusatz/gruppen", texte);
sammle(ZUSATZ_WOERTER.de, "zusatz/woerter", texte);
{
  const A = (code: string) => ({ schluessel: code.replace(/_\d+$/, ""), frage: code, antwort: code, code });
  const link = { url: "https://fiaon.com/g/AbCdEfGh23", anzeige: "fiaon.com/g/AbCdEfGh23", bis: new Date("2026-12-05T10:00:00Z") };
  const jetzt = new Date("2026-11-05T14:00:00Z");
  const basis = { sprache: "de" as const, name: "Max Mustermann", kanal: "meta" as const, antworten: ["vorhaben_3", "kapitalrahmen_ziel_2", "wann_starten_1"].map(A),
    mitNachricht: false, paketName: null, oesterreich: false, bestandskunde: false, link, eingangAm: new Date(jetzt.getTime() - 12 * 60_000), jetzt,
    ruf: { kollege: "Daniel Beispiel", art: "heute" as const } };
  const w = [LT.willkommenText(basis), LT.willkommenText({ ...basis, kanal: "website", antworten: [], mitNachricht: true }),
    LT.willkommenText({ ...basis, bestandskunde: true }), LT.willkommenText({ ...basis, oesterreich: true }),
    LT.willkommenText({ ...basis, eingangAm: new Date(jetzt.getTime() - 3 * 3_600_000), ruf: { kollege: "Daniel Beispiel", art: "ab" as const, abTag: new Date("2026-11-09T09:00:00Z") } })];
  const n = ([1, 2, 3] as const).map((st) => LT.nachfassText(st, { sprache: "de", name: "Max Mustermann", link, willkommenAm: jetzt, jetzt: new Date("2026-11-06T09:30:00Z"), angaben: "antworten", firma: "Muster Logistik GmbH" }));
  for (const m of [...w, ...n]) sammle({ betreff: m.betreff, text: LT.leadMailKlartext(m), fuss: m.fussSatz }, `lead-mail/${m.art}`, texte);
  sammle(KUNDEN_SATZ, "lead-mail/kunden-satz", texte);
  sammle({ angaben: LT.angabenSatz(basis.antworten, "de"), vorbereitung: LT.VORBEREITUNG_FREIGEGEBEN.de, vorbereitungMit: LT.vorbereitungHtml(basis.antworten, "de").replace(/<br \/>/g, "\n") }, "lead-mail/bestaetigung", texte);
}
// E-432 (Nachprüfung 27.10.2026): Fassung C mit Musterdaten (Repo öffentlich). „Garantie“ ist dort NUR als Hauptwort der
// vertraglichen Geld-zurück-Garantie erlaubt (Justin, E-432) — „garantiert/garantieren“ bleibt rot (siehe unten).
{
  const k = KC.kapitalCKundePruefen({ art: "privat", anrede: "Herr", vorname: "Max", nachname: "Mustermann", geburtsdatum: "1980-01-15", geburtsort: "Musterstadt", staatsangehoerigkeit: "deutsch",
    strasse: "Musterweg 1", plz: "12345", ort: "Musterstadt", land: "DE", email: "max@beispiel.example", telefon: "", ausweise: [{ art: "reisepass", nummer: "C01X00T47", gueltigBis: "2033-01-01", behoerde: "Stadt Musterstadt" }] });
  if (!k.ok) { console.log(`FEHLER: Musterkunde Fassung C: ${k.error}`); process.exitCode = 1; }
  else {
    const d = { ref: "FIAON-IA-CMUSTER", fassung: KC.KAPITAL_C_FASSUNG, kunde: k.kunde, parameter: KC.KAPITAL_C_VORGABEN, gueltigBis: "2026-11-10",
      buergin: { name: "Muster Partner LLC", bundesstaat: "Florida", anschrift: "1 Example Way, Miami, FL 33100, USA", registernummer: "L00000000000", vertreter: "Erika Muster", funktion: "Manager" } };
    sammle(KC.kapitalCSeite(d), "kapital-c/seite", texte);
    sammle(KC.kapitalCAnnahmeTexte(d), "kapital-c/annahme", texte);
    sammle(KC.kapitalCBestellUebersicht(d, 10), "kapital-c/uebersicht", texte);
    sammle(KC.KAPITAL_C_ANNAHME, "kapital-c/annahme-fest", texte);
    sammle(KC.KAPITAL_C_ETAPPEN, "kapital-c/etappen", texte);
    sammle(KC.kapitalCMeinAuftrag({ parameter: KC.KAPITAL_C_VORGABEN, angenommenAm: "2026-10-28", teile: [], garantieErfuelltAm: null, erstattungAusgeloest: false, laufzeitJahre: 10 }), "kapital-c/mein-auftrag", texte);
    sammle({ betreff: KC.KAPITAL_C_BESTAETIGUNG.betreff("FIAON-IA-CMUSTER"), preheader: KC.KAPITAL_C_BESTAETIGUNG.preheader, titel: KC.KAPITAL_C_BESTAETIGUNG.titel,
      absaetze: KC.KAPITAL_C_BESTAETIGUNG.absaetze({ anrede: "Sehr geehrter Herr Mustermann", angenommen: "28.10.2026 um 10:00 Uhr", llc: "MUSTER LLC", tempoFassung: d.parameter.tempoFassung }), fussnote: KC.KAPITAL_C_BESTAETIGUNG.fussnote }, "kapital-c/bestaetigung", texte);
  }
}
sammle(GB_TEXTE, "gruendungsbogen/texte", texte);
sammle({ status: GB_STATUS_TEXT, unterschrift: GB_UNTERSCHRIFT_TEXT, bestaetigungen: bestaetigungsWortlaut(GB_KOSTEN_VORGABE), danach: ["delaware", "florida", "wyoming"].map((s) => danachSatz(s)) }, "gruendungsbogen/satz", texte);
// E-509: Jeder Satz des Verkaufsmotors — „Garantie“ auch dort nur als Name der vertraglichen Geld-zurück-Garantie (Pfad verkauf/).
sammle(VERKAUF_TEXTE.de, "verkauf/texte", texte);
/** Fassung C: ein Satz mit „Garantie“ ist erlaubt, wenn er die Geld-zurück-Garantie (oder ihre Frist) meint — nie ein „garantiert“. */
const kapitalCGarantie = (pfad: string, text: string, treffer: string) =>
  (pfad.startsWith("kapital-c/") || pfad.startsWith("verkauf/") || pfad.startsWith("i18n/global.fragen") || pfad.startsWith("seo/")) && /garant/i.test(treffer) && /Geld-zurück-Garantie|Garantiefrist|Garantiefall/.test(text) && !/\bgarantier/i.test(text);

// E-190 (18.09.2026, Justin): „Beim VIP Pakete bis zu 1 Mio US Dollar Kapital". Die EINE erlaubte Stelle
// für „bis zu" ist der Kapitalrahmen des Pakets Global VIP — wörtlich, wie globalKapital() ihn schreibt.
// Jedes andere „bis zu" bleibt ein Treffer. (Anwalt prüft die Formulierung, Register E-190/E-191.)
const VIP_ERLAUBT = `${globalKapital("global_vip", "de").bisZu} ${globalKapital("global_vip", "de").wert}`;

let fehler = 0;
for (const [pfad, text] of texte) {
  // Felder ohne Kundentext (Pfade, Schlüssel, Datumsangaben, Adressen von Quellen) überspringen
  if (/\.(pfad|art|stand|robots|key|kennung|url|paket|typ|id|zeitzone|schluessel|quelle|auftraggeber|gruppe|rechner)$/.test(pfad) || /\.(weiter|krumen)\b/.test(pfad)) continue;
  // Zusagen „wir melden uns / Rückruf" sind auf diesen Flächen GEDECKT: Jede Anfrage und
  // jeder Auftrag legt beim Absenden eine Aufgabe für die zuständige Person an
  // (POST /api/fiaon/global/anfrage, /termine, /auftrag) — das ist das Werkzeug zur Zusage.
  for (const t of wandPruefen(text, ["aufgabe_an_betreuer"])) {
    if (kapitalCGarantie(pfad, text, t.treffer)) continue;
    fehler++; console.log(`WAND  ${pfad}: „${text.slice(0, 90)}“ → ${t.hinweis ?? JSON.stringify(t)}`);
  }
  const ohneVip = text.split(VIP_ERLAUBT).join("");
  for (const r of SCHAERFER) if (r.muster.test(ohneVip)) { fehler++; console.log(`E-188 ${pfad}: „${text.slice(0, 90)}“ → ${r.grund}`); }
  if (OESTERREICH_SEITEN.some((p) => pfad === `seiten${p}` || pfad.startsWith(`seiten${p}.`)) && OESTERREICH_REGEL.muster.test(text)) {
    fehler++; console.log(`E-454 ${pfad}: „${text.slice(0, 90)}“ → ${OESTERREICH_REGEL.grund}`);
  }
}
console.log(`${texte.length} deutsche Texte geprüft — ${fehler} Treffer.`);
if (fehler) process.exitCode = 1;

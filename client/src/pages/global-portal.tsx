// ═══════════════════════════════════════════════════════════════════════════
// DAS GLOBAL-PORTAL — „Mein Auftrag" für Firmenkunden, neu (E-338, 12.10.2026)
//
// Justin: „Die Firmenkunden brauchen ein PERFEKTES Dashboard … für ihre
//          Verträge, Status zur LLC, Infomaterial, Vollmachten, Unterlagen,
//          Anfragen, einfach ALLES … der beste und hochwertigste Zugang der
//          gesamten Plattform … alles in Global CI, Global Stil, mit vielen und
//          HOCHWERTIGEN Animationen, alles perfekt clean — einfach WOW."
//
// Diese Seite zeigt business-auftrag.tsx, sobald der Server `portalNeu`
// meldet — für einen Kunden erst, wenn die Leitung es für IHN freischaltet,
// für die Leitung als Vorschau (`vorschau`). Alle Texte mit Gewicht kommen aus
// ihren Quellen und werden NICHT neu getextet:
//   · Garantie, Frist, Teile, Startgespräch → ANGEBOT_MEIN_AUFTRAG / Server
//   · Sofortstart vs. Widerrufsfrist (E-334) → GLOBAL_AUFTRAG_WOERTER
//   · Jahresbetreuung → GLOBAL_JAHRESBETREUUNG
//   · Fahrplan, Tresor, Kapital → shared/fiaon-global-mandat.ts
//
// Gestaltung (E-699, 02.01.2027): EIN Stilblatt, styles/global-buero.css. Die Übersicht zeigt die Stadt am Wasser im Licht
// der Tageszeit, jede Unterseite beginnt mit ihrem Raum (RAUM, unten). Darunter weiße Blätter mit Haarlinien, eine Schrift.
// Nichts klebt beim Scrollen. Bewegung nur, wo sie führt, und gar keine bei „Bewegung reduzieren".
// ═══════════════════════════════════════════════════════════════════════════
import { Fragment, Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
// E-452 (28.10.2026): Justin: „weg mit den ICONS, die sehen billig aus“ — es bleiben nur Bedien-Zeichen
// (Ausklapp-Winkel, Lade-Kreis ohne Text). Alles andere ist Text und Typografie.
import { ChevronDown, Loader2 } from "lucide-react";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { feinstrich, satz } from "@/lib/feinstrich";
import { reiterTasten, reiterZeigen } from "@/lib/reiter";
import { GLOBAL_AGENT, GLOBAL_JAHRESBETREUUNG, globalAgentKontakt, globalPreisText } from "@shared/fiaon-global";
import { ANGEBOT_MEIN_AUFTRAG } from "@shared/fiaon-global-angebot";
import { KI_PORTRAIT_HINWEIS, portraitFuerKreis } from "@shared/fiaon-portraits";
import { GLOBAL_FAHRPLAN, GLOBAL_TRESOR, globalJetztStation, globalNaechsterSchritt, globalUsd, type GlobalTresorKategorie } from "@shared/fiaon-global-mandat";
import { GLOBAL_ETAPPE_FUSSNOTE, usBundesstaatName, istHeimatMeldungSatz } from "@shared/fiaon-global-bereich";
// 22.10.2026: die Werte der Stationen (EIN, ITIN-Maske, D-U-N-S, Telefon, Adressen, Konto) — eine Quelle mit dem Editor.
import { stationHatBankverbindung, stationStatusName, stationTelefonText, stationZeilen, type GlobalPlusKunde, type StationZeile } from "@shared/fiaon-global-stationen";
// 22.10.2026: die neue Navigation — Glasleiste mit Themen und Panel, am Telefon ein ganzseitiges Menü.
import PortalNav, { type NavGruppe } from "./global-portal-nav";
// E-699 (02.01.2027): die Stadt am Wasser auf der Bühne der Übersicht, im Licht der Tageszeit.
import Stadt from "./global-portal-buehne";
import { STADT_HIMMEL, lichtJetzt } from "@/lib/stadt";
// E-507 (12.11.2026): die Karte „Ihre Partnerschaft“ — nur für Kunden, die zugleich Empfehlungspartner sind (Worte aus einer Quelle).
import { KOOP_PARTNERSCHAFT_PORTAL, koopProzentText, type KoopPartnerschaftPortal } from "@shared/fiaon-koop-partnerschaft";
// 22.10.2026: von Hand unterschreiben (IRS-Formulare) — ausdrucken, unterschreiben, als PDF scannen, hochladen.
import HandschriftDialog from "./global-portal-handschrift";
// 22.10.2026: digital unterschreiben — Zustimmung, Name, Code per E-Mail (E-SIGN), statt Zeichenfeld.
import UnterschriftDigital from "./global-portal-unterschrift";
import { HANDSCHRIFT_WOERTER } from "@shared/fiaon-global-akte";
// E-341: die Fachbereiche (Strategie & Wachstum, Recht & Verträge, Steuern & Pflichten) — erst beim Öffnen geladen.
const GlobalFach = lazy(() => import("./global-portal-fach"));
// Scheibe 1 „Ihr US-Büro“ (22.10.2026): Zusatzdienste per Klick — Texte und Preise aus shared/fiaon-global-zusatz.ts.
const GlobalDienste = lazy(() => import("./global-portal-dienste"));
// E-456 (29.10.2026): „Neu für Sie" — das Fenster beim Öffnen, wenn FIAON seit dem letzten Besuch etwas bereitgestellt hat.
const PortalNeuigkeiten = lazy(() => import("./global-portal-neuigkeiten"));
import type { GlobalNeuigkeit, GlobalNeuigkeitFeier, GlobalNeuigkeitZiel } from "@shared/fiaon-global-neuigkeiten";
import { ZUSATZ_WOERTER, globalZusatz, zusatzFreigegeben } from "@shared/fiaon-global-zusatz";
// E-571 (14.12.2026): Mandat ohne Rechnung — ruhiger Satz statt Rechnungsliste, eigener Name der Seite, Gesellschafter.
import { PRIVATMANDAT_WORTE, privatAnteilText } from "@shared/fiaon-global-privatmandat";
import "@/styles/global-buero.css";
// E-592 (17.12.2026): der neue Tresor — Karten mit Erklärung je Dokument, Archiv, Animation.
import TresorKarten, { type TresorKarte, type TresorGruppe } from "@/components/global/TresorKarten";
import { globalDokumentErklaerung, tresorErklaerungFest, globalTresorOhneDoppelte, globalTresorGruppe } from "@shared/fiaon-global-tresor-erklaerung";
import { HotlineNummern } from "@/components/site/HotlineNummern";
import { beitrittSatz, fadenBeitritte, textTeile } from "@shared/fiaon-global-faden";

type T = Record<string, any>;

// ── Die Seiten des Portals (E-341): Adresse #<seite>, Zurück-Taste funktioniert. ──
// 22.10.2026: dazu „gesellschaft“ (die Stammdaten) und „adressen“ (Nummer & Adressen) — beide aus den Werten der Stationen.
export type PortalSeite = "uebersicht" | "fahrplan" | "gesellschaft" | "tresor" | "post" | "adressen" | "anfragen" | "kapital" | "vertrag" | "dienste" | "strategie" | "recht" | "steuern";
const SEITEN: PortalSeite[] = ["uebersicht", "fahrplan", "gesellschaft", "tresor", "post", "adressen", "anfragen", "kapital", "vertrag", "dienste", "strategie", "recht", "steuern"];
// Die Gruppen der Navigation (22.10.2026). Ein Thema mit `direkt` führt sofort auf seine Seite; die anderen öffnen ein Panel.
const GRUPPEN: { key: "uebersicht" | "weg" | "buero" | "kapital" | "vertrag" | "fach"; direkt?: PortalSeite; seiten: PortalSeite[] }[] = [
  { key: "uebersicht", direkt: "uebersicht", seiten: ["uebersicht"] },
  { key: "weg", seiten: ["fahrplan", "gesellschaft"] },
  { key: "buero", seiten: ["post", "tresor", "adressen", "anfragen", "dienste"] },
  { key: "kapital", direkt: "kapital", seiten: ["kapital"] },
  { key: "vertrag", direkt: "vertrag", seiten: ["vertrag"] },
  { key: "fach", seiten: ["strategie", "recht", "steuern"] },
];
// E-534 (25.11.2026): Ein Kunde war eingeloggt und fand trotzdem keinen Weg, uns zu schreiben oder etwas nachzureichen.
// Seither heißt die Seite für den Kunden „Nachrichten“, und die Bühne trägt die Knöpfe „Nachricht schreiben“ und
// „Unterlage hochladen“. Ein Sprung führt nach dem Seitenwechsel direkt ans Ziel: „schreiben“ = das Schreibfeld der
// Nachrichten, „ablage“ = das Upload-Feld im Tresor.
type Sprung = "schreiben" | "ablage";
// Die Adresse der Nachrichten bleibt #anfragen (alte Links und Mails). Dazu sprechende Sprungmarken für Mails:
// #nachrichten öffnet die Nachrichten, #hochladen das Upload-Feld im Tresor (englisch #messages, #upload).
const HASH_ALIAS: Record<string, { seite: PortalSeite; sprung?: Sprung }> = {
  nachrichten: { seite: "anfragen" }, messages: { seite: "anfragen" },
  hochladen: { seite: "tresor", sprung: "ablage" }, upload: { seite: "tresor", sprung: "ablage" },
};
const zielAusHash = (): { seite: PortalSeite; sprung?: Sprung } => {
  const h = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
  if (SEITEN.includes(h as PortalSeite)) return { seite: h as PortalSeite };
  return HASH_ALIAS[h.toLowerCase()] ?? { seite: "uebersicht" };
};
const seiteAusHash = (): PortalSeite => zielAusHash().seite;

// ── Jede Unterseite beginnt mit ihrem Raum (E-699): gerechnete Modelle aus client/public/felder (Lichtwerk). ──
// Zweiter Wert: der Ausschnitt im flachen Kopfband. Die Firmendaten zeigen das Haus des Bundesstaats, in dem die Gesellschaft sitzt.
const RAUM: Record<Exclude<PortalSeite, "uebersicht" | "gesellschaft">, readonly [string, string]> = {
  fahrplan: ["steg", "50% 62%"], tresor: ["archiv", "50% 46%"], post: ["briefkasten", "50% 50%"], adressen: ["lift", "50% 50%"],
  anfragen: ["zuzweit", "50% 60%"], kapital: ["muenzen", "50% 62%"], vertrag: ["mappe", "50% 58%"], dienste: ["empfang", "50% 56%"],
  strategie: ["saal", "50% 56%"], recht: ["bibliothek", "50% 50%"], steuern: ["belege", "50% 58%"],
};
const landRaum = (bundesstaat: unknown): readonly [string, string] => {
  const x = String(bundesstaat ?? "").trim();
  return /^(FL|Florida)$/i.test(x) ? ["florida", "50% 52%"] : /^(DE|Delaware)$/i.test(x) ? ["delaware", "50% 52%"] : /^(WY|Wyoming)$/i.test(x) ? ["wyoming", "50% 52%"] : ["praegung", "50% 50%"];
};

// ── Wörter des neuen Portals (DE/EN). Alles mit Gewicht kommt aus `t` (GLOBAL_AUFTRAG_WOERTER). ──
const W = {
  de: {
    morgen: "Guten Morgen", tag: "Guten Tag", abend: "Guten Abend",
    navTitel: "Bereiche Ihres Portals", buero: "Ihr US-Büro", menue: "Menü",
    gruppen: { uebersicht: "Übersicht", weg: "Ihre Firma", buero: "Ihr Büro", kapital: "Kapital", vertrag: "Vertrag & Zahlung", fach: "Fachbereiche" } as Record<string, string>,
    // E-534: „anfragen“ heißt für den Kunden „Nachrichten“ (der Schlüssel bleibt — Adresse #anfragen, Mails, „Neu für Sie“).
    seiten: { uebersicht: "Übersicht", fahrplan: "Ihr Weg", gesellschaft: "Firmendaten", tresor: "Tresor", post: "Post", adressen: "Nummer & Adressen", anfragen: "Nachrichten", kapital: "Banken & Kapital", vertrag: "Vertrag & Zahlung", dienste: ZUSATZ_WOERTER.de.nav, strategie: "Strategie & Wachstum", recht: "Recht & Verträge", steuern: "Steuern & Pflichten" } as Record<string, string>,
    // E-452 (28.10.2026): Justin: „auch nicht sowas wie ‚Phase I von IV‘ — viel zu kompliziert, denk dich in den Kunden rein“.
    // Keine Phasen, Ziffern oder Zähler: EIN Satz, was gerade passiert, EIN Schritt für den Kunden, die Meilensteine in Alltagssprache.
    vorStart: "Vor dem Start", allesErledigt: "Alles erledigt",
    jetztAuge: "Gerade", fuerSie: "Für Sie", nichtsTun: "Sie müssen gerade nichts tun.",
    wegAnsehen: "Ganzen Weg ansehen", laeuft: "läuft", alsNaechstes: "als Nächstes", wegStartet: "Ihr Weg beginnt mit Ihrer Zahlung.",
    // Die Stationen in den Worten des Kunden — das Fachwort steht eine Seite tiefer im Erklärsatz.
    alltag: {
      name: "Firmenname geprüft", articles: "Gründung eingereicht", eingetragen: "Gesellschaft eingetragen",
      agent: "Anschrift für Behördenpost", adresse: "US-Adresse und Telefon", ein: "Steuernummer der Firma",
      operating_agreement: "Gesellschaftsvertrag", vorgesellschaft: "Alte Gesellschaft gelöscht", itin: "Ihre persönliche Steuernummer",
      konto: "US-Bankkonto", duns: "Eintrag im Firmenverzeichnis", karte_1: "Erste Firmenkarte", kartenleiter: "Weitere Karten",
      kreditrahmen: "Kreditrahmen",
    } as Record<string, string>,
    // E-544: solange die Station nicht erledigt ist — „Gesellschaft eingetragen · kommt danach“ las sich wie schon geschehen.
    alltagOffen: { name: "Firmenname prüfen", articles: "Gründung einreichen", eingetragen: "Eintragung der Gesellschaft", vorgesellschaft: "Löschung der früheren Gesellschaft" } as Record<string, string>,
    chip: { seit: (f: string, d: string) => `${f} seit ${d}`, offen: "noch nicht eingetragen", name: "Name geprüft", ein: "EIN erteilt", itin: "ITIN erteilt", duns: "D-U-N-S vorhanden", konto: "Geschäftskonto eröffnet" },
    wegAuge: "Ihr Weg", kopieren: "Kopieren", dokOeffnen: "Öffnen",
    rolle: "Ihr Ansprechpartner", nachricht: "Nachricht",
    karteWeg: { auge: "Ihr Weg", text: "Jeder Schritt mit Datum, sobald er erledigt ist.", knopf: "Ihren Weg ansehen" },
    karteBuero: { auge: "Ihr Briefkasten", neu: (n: number) => n === 1 ? "Ein neuer Brief" : `${n} neue Briefe`, leer: "Alles gelesen", text: "Jeder Brief für Ihre Gesellschaft wird für Sie eingescannt.", knopf: "Zur Post" },
    karteFach: { auge: "Fachbereiche", titel: "Antworten für Ihre Gesellschaft", text: "Sparring, Vorlagen und Fristen, jederzeit und auf Ihre Gesellschaft bezogen." },
    zuletzt: "Zuletzt passiert", bueroTitel: "Ihr Büro", bueroLead: "Nummer, Adressen, Post, Konto und Fristen. Ein Klick öffnet jedes Detail.",
    kachel: { nummer: "Ihre US-Nummer", konto: "Konto & Karten", adressen: "Adressen & Post", fristen: "Fristen", dokumente: "Dokumente", dienste: "Ihre Dienste" },
    kontoEroeffnet: (d: string) => `Geschäftskonto eröffnet am ${d}`, kontoFolgt: "Das Geschäftskonto folgt auf Ihrem Weg.", kontoLaeuft: "Ihr Geschäftskonto ist in Vorbereitung.", kontoBeantragt: "Ihr Kontoantrag ist gestellt.", kontoDa: "Ihr Geschäftskonto besteht.", postVorher: "Hier finden Sie die Post Ihrer Gesellschaft, sobald sie über uns läuft.", kartenLeer: "Karten erscheinen hier mit ihrem Stand.",
    karte: { firma: "Firmenkarte", privat: "Private Karte" } as Record<string, string>, limit: (b: string) => `Rahmen ${b}`,
    geschaeft: "Geschäftsadresse", privat: "Private Adresse", agentPost: "Anschrift für Behördenpost", adresseFolgt: "folgt", eroeffnet: "eröffnet", eingerichtet: "eingerichtet", keine: "keine", adressenLead: "So ist Ihre Gesellschaft in den USA zu erreichen.", postZahl: (n: number, neu: number) => neu ? `${neu} neu von ${n}` : n === 1 ? "1 Brief" : `${n} Briefe`,
    fristenLeer: "Keine Frist in Sicht.", dokumenteLeer: "Noch keine Dokumente.", diensteLeer: "Was Sie dazunehmen, erscheint hier.", oeffnenPfeil: "Öffnen",
    anzeigen: "Anzeigen", verbergen: "Verbergen", angaben: "Angaben", itinFehler: "Die ITIN ließ sich gerade nicht anzeigen. Bitte versuchen Sie es gleich noch einmal.",
    kontoNrFehler: "Die Kontonummer ließ sich gerade nicht anzeigen. Bitte versuchen Sie es gleich noch einmal.", geheimWarten: "Bitte einen Moment warten und dann noch einmal.",
    bankTitel: "Ihre US-Bankverbindung", bankLead: "Alle Angaben Ihres US-Geschäftskontos an einem Ort, zum Nachschlagen und Kopieren.",
    adressenLeer: "Ihre US-Nummer und Ihre Adressen erscheinen hier, sobald sie eingerichtet sind.", anrufen: "Anrufen",
    rechnungenTitel: "Alle Rechnungen", rechnungenLead: "Jede Rechnung zu Ihrem Auftrag, mit Stand, PDF und Zahlung.", rechnungenLeer: "Noch keine Rechnung.",
    vertraegeTitel: "Verträge und Vereinbarungen", vertraegeLeer: "Der Vertrag erscheint hier mit dem Auftrag.",
    pflichtTitel: "Ihre Unterschriften", pflichtLead: "Was wir für Ihre Gesellschaft von Ihnen unterschrieben brauchen.", pflichtVoll: "Alles unterschrieben, vielen Dank.",
    pflichtTun: (x: string) => `Bitte unterschreiben: ${x}`,
    allesLaden: "Ihre ganze Akte", allesLadenText: "Verträge, Rechnungen, unterschriebene Dokumente und Ihr Tresor in einer ZIP-Datei mit Inhaltsverzeichnis.", zipLaden: "Alles herunterladen",
    zurZahlung: "Zur Zahlung", weitereLeistungen: "Weitere Leistungen", weitereLead: "Was Sie zu Ihrem Auftrag dazugenommen haben.",
    stammTitel: "Die Daten Ihrer Gesellschaft", stammLead: "Nummern, Adressen und Daten, zum Nachschlagen und Kopieren.", zumFahrplan: "Ihren Weg ansehen",
    // Der eine Satz im Kopfbild der Unterseiten; die übrigen Seiten haben eigene Wörter (kopfSatz, unten).
    seitenSatz: {
      vertrag: "Auftrag, Zahlungsplan und Rechnungen.",
      dienste: ZUSATZ_WOERTER.de.lead,
      strategie: "Sparring, Rechner und Wissen für Wachstum und Kapital.",
      recht: "Vorlagen, Wissen und Antworten rund um Ihre Gesellschaft.",
      steuern: "Fristen, Formulare und Antworten auf Steuerfragen.",
    } as Record<string, string>,
    alleBereiche: "Alles für Ihre Gesellschaft",
    meinAuftrag: "Mein Auftrag", ihreGesellschaft: "Ihre Gesellschaft", inGruendung: "in Gründung", gesellschaftOhneName: "Ihre US-Gesellschaft",
    naechsterLeer: "Wir melden uns mit dem nächsten Schritt.",
    tunTitel: "Für Sie zu tun", tunWeiter: "Weitere Schritte", tunLeer: "Alles erledigt, wir sind am Zug.",
    unterschriftTitel: (x: string) => `Bitte unterschreiben: ${x}`, unterschriftText: "Direkt hier, ohne Ausdrucken.", unterschreiben: "Jetzt unterschreiben",
    antwortTitel: (n: string) => `Neue Antwort von ${n}`, antwortText: "Zu Ihrer Nachricht.", lesen: "Antwort lesen",
    postTitel: (n: number) => n === 1 ? "Ein neuer Brief" : `${n} neue Briefe`, postText: "Für Sie eingescannt.", oeffnen: "Öffnen",
    unterlagenTitel: (n: number) => n === 1 ? "Eine Unterlage fehlt noch" : `${n} Unterlagen fehlen noch`, unterlagenText: "Bitte im Tresor hochladen.", zumTresor: "Zum Tresor",
    // E-443 (28.10.2026): eine Unterlage, die wir neu brauchen — mit dem Grund aus dem Team.
    neuTitel: (x: string) => `Bitte neu einreichen: ${x}`, bitteNeu: "Bitte neu einreichen", neuGrund: (x: string) => `Bitte neu: ${x}`,
    termin: "Ihr Startgespräch",
    fahrplanLead: "Was erledigt ist, steht mit Datum da. Was noch kommt, folgt darunter.",
    // E-452: EIN Wort für „läuft“ — Karte, Kapitel und Station sagen dasselbe.
    stand: { offen: "offen", in_arbeit: "läuft", beantragt: "läuft", erledigt: "erledigt" } as Record<string, string>,
    etappeStand: { fertig: "erledigt", jetzt: "läuft", arbeit: "läuft", offen: "kommt danach" } as Record<string, string>,
    tresorLead: "Alle Dokumente vertraulich an einem Ort. Unterschreiben können Sie direkt hier.", alle: "Alle",
    erklWas: "Was ist das?", erklWofuer: "Wofür brauchen Sie es?", erklInfo: (x: string) => `Erklärung zu „${x}“`,
    archivTitel: "Archiv & Vorlagen", archivText: "Mustervorlagen und frühere Fassungen – zur Vollständigkeit Ihrer Akte.",
    archivZeigen: (n: number) => n === 1 ? "1 Dokument anzeigen" : `${n} Dokumente anzeigen`, archivVerbergen: "Einklappen",
    nachweise: "Nachweise und Sicherheiten", vertragRechnungen: "Vertrag und Rechnungen", neu: "Neu", leerMappe: "Noch leer.",
    hochladenTitel: "Unterlage hochladen", hochladenFeld: "Datei hierher ziehen oder auswählen", hochladenKlein: "PDF, JPG, PNG oder HEIC · bis 15 MB", art: "Was laden Sie hoch?", hochladen: "Hochladen", laedt: "Wird hochgeladen …",
    unterschrieben: (d: string) => `unterschrieben am ${d}`, wartet: "wartet auf Ihre Unterschrift",
    postKopf: "Was für Ihre Gesellschaft ankommt, liegt hier eingescannt.", postLead: GLOBAL_AGENT.de.post as string, postLeer: "Noch keine Post. Neue Briefe erscheinen hier.", absender: "Absender", eingang: "Eingang",
    anfragenLead: (n: string) => `Schreiben Sie ${n}. Die Antwort lesen Sie hier.`, anfragenLeer: "Noch keine Nachricht.", sie: "Sie", platzhalter: "Ihre Nachricht …", senden: "Senden", sendet: "Wird gesendet …",
    // E-534: die zwei Wege in der Bühne (Knopftexte: `schreiben`, `hochladenTitel`).
    wegeTitel: "Schreiben und hochladen",
    kapitalLead: "Konto, Firmenkarten und Kreditrahmen, mit dem Stand jedes Antrags.", antraegeTitel: "Ihre Anträge", kapitalLeer: "Noch kein Antrag. Jeder Schritt erscheint hier.", zugesagt: "Zugesagt und aktiv", standAm: { beantragt: (d: string) => `Beantragt am ${d}`, in_pruefung: (d: string) => `In Prüfung, beantragt am ${d}`, zugesagt: (d: string) => `Zugesagt am ${d}`, abgelehnt: (d: string) => `Abgelehnt am ${d}` } as Record<string, (d: string) => string>,
    fristenNachZahlung: "Der Kalender startet mit Ihrem Zahlungseingang.",
    fristenTitel: "Pflichten & Fristen", fristenLead: "Was wann fällig ist. Wir erinnern Sie dreißig und sieben Tage vorher.", inTagen: (n: number) => n === 0 ? "heute" : n === 1 ? "morgen" : `in ${n} Tagen`, ueber: (n: number) => `seit ${n} ${n === 1 ? "Tag" : "Tagen"} fällig`,
    verlaufTitel: "Was bisher geschah", alleZeigen: "Alle anzeigen", weniger: "Weniger zeigen",
    gesellschaftLeer: "Die Angaben folgen mit der Eintragung.",
    kontaktTitel: "Ihr Ansprechpartner", schreiben: "Nachricht schreiben", gesellschaftTitel: "Ihre US-Gesellschaft", auftragTitel: "Ihr Auftrag", kopiert: "Kopiert",
    felder: { name: "Name", form: "Rechtsform", bundesstaat: "Bundesstaat", gegruendet: "Eingetragen am", aktenzeichen: "Registernummer", ein: "EIN", registeredAgent: "Registered Agent", usAdresse: "US-Adresse", usTelefon: "US-Telefon", itin: "ITIN" },
    itin: { offen: "noch offen", beantragt: "beantragt", vorhanden: "erteilt" } as Record<string, string>,
    sicher: "Ihr persönlicher Zugang · verschlüsselt", vorschau: (n: string) => `Vorschau: So sieht ${n} das Portal. Nichts gilt als gelesen; handeln kann nur der Kunde.`,
    schliessen: "Schließen",
    fusszeile: "FIAON Global · Vertraulich · Ihr persönlicher Bereich.",
  },
  en: {
    morgen: "Good morning", tag: "Good afternoon", abend: "Good evening",
    navTitel: "Areas of your portal", buero: "Your US office", menue: "Menu",
    gruppen: { uebersicht: "Overview", weg: "Your company", buero: "Your office", kapital: "Capital", vertrag: "Contract & payment", fach: "Expert areas" } as Record<string, string>,
    seiten: { uebersicht: "Overview", fahrplan: "Your path", gesellschaft: "Company details", tresor: "Vault", post: "Mail", adressen: "Number & addresses", anfragen: "Messages", kapital: "Banking & capital", vertrag: "Contract & payment", dienste: ZUSATZ_WOERTER.en.nav, strategie: "Strategy & growth", recht: "Law & contracts", steuern: "Tax & compliance" } as Record<string, string>,
    vorStart: "Before the start", allesErledigt: "All done",
    jetztAuge: "Right now", fuerSie: "For you", nichtsTun: "There is nothing you need to do right now.",
    wegAnsehen: "See the whole path", laeuft: "under way", alsNaechstes: "next", wegStartet: "Your path begins once your payment arrives.",
    alltag: {
      name: "Company name checked", articles: "Formation filed", eingetragen: "Company registered",
      agent: "Address for official mail", adresse: "US address and phone", ein: "Company tax number",
      operating_agreement: "Company agreement", vorgesellschaft: "Previous company closed", itin: "Your personal tax number",
      konto: "US bank account", duns: "Business directory listing", karte_1: "First business card", kartenleiter: "More cards",
      kreditrahmen: "Credit line",
    } as Record<string, string>,
    alltagOffen: { name: "Check the company name", articles: "File the formation", eingetragen: "Registration of the company", vorgesellschaft: "Dissolution of the previous company" } as Record<string, string>,
    chip: { seit: (f: string, d: string) => `${f} since ${d}`, offen: "not yet registered", name: "Name checked", ein: "EIN issued", itin: "ITIN issued", duns: "D-U-N-S on file", konto: "Business account open" },
    wegAuge: "Your path", kopieren: "Copy", dokOeffnen: "Open",
    rolle: "Your contact", nachricht: "Message",
    karteWeg: { auge: "Your path", text: "Every step with its date once it is done.", knopf: "See your path" },
    karteBuero: { auge: "Your mailbox", neu: (n: number) => n === 1 ? "One new letter" : `${n} new letters`, leer: "All read", text: "Every letter for your company is scanned for you.", knopf: "To your mail" },
    karteFach: { auge: "Expert areas", titel: "Answers for your company", text: "Sparring, templates and deadlines, any time and tailored to your company." },
    zuletzt: "Recently", bueroTitel: "Your office", bueroLead: "Number, addresses, mail, account and deadlines. One click opens every detail.",
    kachel: { nummer: "Your US number", konto: "Account & cards", adressen: "Addresses & mail", fristen: "Deadlines", dokumente: "Documents", dienste: "Your services" },
    kontoEroeffnet: (d: string) => `Business account opened on ${d}`, kontoFolgt: "The business account follows on your path.", kontoLaeuft: "Your business account is being prepared.", kontoBeantragt: "Your account application has been filed.", kontoDa: "Your business account is in place.", postVorher: "Your company's mail appears here once it runs through us.", kartenLeer: "Cards appear here with their status.",
    karte: { firma: "Business card", privat: "Personal card" } as Record<string, string>, limit: (b: string) => `Limit ${b}`,
    geschaeft: "Business address", privat: "Private address", agentPost: "Address for official mail", adresseFolgt: "to follow", eroeffnet: "open", eingerichtet: "set up", keine: "none", adressenLead: "How your company can be reached in the US.", postZahl: (n: number, neu: number) => neu ? `${neu} new of ${n}` : n === 1 ? "1 letter" : `${n} letters`,
    fristenLeer: "No deadline in sight.", dokumenteLeer: "No documents yet.", diensteLeer: "What you add appears here.", oeffnenPfeil: "Open",
    anzeigen: "Show", verbergen: "Hide", angaben: "Details", itinFehler: "The ITIN could not be shown just now. Please try again shortly.",
    kontoNrFehler: "The account number could not be shown just now. Please try again shortly.", geheimWarten: "Please wait a moment and try again.",
    bankTitel: "Your US bank details", bankLead: "Every detail of your US business account in one place, to look up and copy.",
    adressenLeer: "Your US number and your addresses appear here once they are set up.", anrufen: "Call",
    rechnungenTitel: "All invoices", rechnungenLead: "Every invoice for your order, with status, PDF and payment.", rechnungenLeer: "No invoice yet.",
    vertraegeTitel: "Contracts and agreements", vertraegeLeer: "The contract appears here with the order.",
    pflichtTitel: "Your signatures", pflichtLead: "What we need signed by you for your company.", pflichtVoll: "Everything signed, thank you.",
    pflichtTun: (x: string) => `Please sign: ${x}`,
    allesLaden: "Your complete file", allesLadenText: "Contracts, invoices, signed documents and your vault in one ZIP file with an index.", zipLaden: "Download everything",
    zurZahlung: "Go to payment", weitereLeistungen: "Further services", weitereLead: "What you have added to your order.",
    stammTitel: "Your company's details", stammLead: "Numbers, addresses and dates, to look up and copy.", zumFahrplan: "See your path",
    seitenSatz: {
      vertrag: "Order, payment plan and invoices.",
      dienste: ZUSATZ_WOERTER.en.lead,
      strategie: "Sparring, calculators and know-how for growth and capital.",
      recht: "Templates, know-how and answers about your company.",
      steuern: "Deadlines, forms and answers to tax questions.",
    } as Record<string, string>,
    alleBereiche: "Everything for your company",
    meinAuftrag: "My order", ihreGesellschaft: "Your company", inGruendung: "being formed", gesellschaftOhneName: "Your US company",
    naechsterLeer: "We will be in touch with the next step.",
    tunTitel: "For you to do", tunWeiter: "Further steps", tunLeer: "All done, the next move is ours.",
    unterschriftTitel: (x: string) => `Please sign: ${x}`, unterschriftText: "Right here, no printing needed.", unterschreiben: "Sign now",
    antwortTitel: (n: string) => `New reply from ${n}`, antwortText: "In reply to your message.", lesen: "Read the reply",
    postTitel: (n: number) => n === 1 ? "One new letter" : `${n} new letters`, postText: "Scanned for you.", oeffnen: "Open",
    unterlagenTitel: (n: number) => n === 1 ? "One document is still missing" : `${n} documents are still missing`, unterlagenText: "Please upload to your vault.", zumTresor: "Go to the vault",
    neuTitel: (x: string) => `Please submit again: ${x}`, bitteNeu: "Please submit again", neuGrund: (x: string) => `Needed again: ${x}`,
    termin: "Your kick-off call",
    fahrplanLead: "What is done carries its date. What is still to come follows below.",
    stand: { offen: "open", in_arbeit: "under way", beantragt: "under way", erledigt: "done" } as Record<string, string>,
    etappeStand: { fertig: "done", jetzt: "under way", arbeit: "under way", offen: "still to come" } as Record<string, string>,
    tresorLead: "Every document, confidential and in one place. You can sign right here.", alle: "All",
    erklWas: "What is it?", erklWofuer: "What do you need it for?", erklInfo: (x: string) => `About “${x}”`,
    archivTitel: "Archive & templates", archivText: "Templates and earlier versions – kept to complete your file.",
    archivZeigen: (n: number) => n === 1 ? "Show 1 document" : `Show ${n} documents`, archivVerbergen: "Collapse",
    nachweise: "Evidence and collateral", vertragRechnungen: "Contract and invoices", neu: "New", leerMappe: "Empty for now.",
    hochladenTitel: "Upload a document", hochladenFeld: "Drop a file here or choose one", hochladenKlein: "PDF, JPG, PNG or HEIC · max. 15 MB", art: "What are you uploading?", hochladen: "Upload", laedt: "Uploading …",
    unterschrieben: (d: string) => `signed on ${d}`, wartet: "awaiting your signature",
    postKopf: "Mail for your company, scanned and kept here.", postLead: GLOBAL_AGENT.en.post as string, postLeer: "No mail yet. New letters appear here.", absender: "Sender", eingang: "Received",
    anfragenLead: (n: string) => `Write to ${n}. You read the reply here.`, anfragenLeer: "No messages yet.", sie: "You", platzhalter: "Your message …", senden: "Send", sendet: "Sending …",
    wegeTitel: "Write and upload",
    kapitalLead: "Account, business cards and credit lines, with the status of every application.", antraegeTitel: "Your applications", kapitalLeer: "No application yet. Every step appears here.", zugesagt: "Approved and active", standAm: { beantragt: (d: string) => `Applied for on ${d}`, in_pruefung: (d: string) => `Under review, applied for on ${d}`, zugesagt: (d: string) => `Approved on ${d}`, abgelehnt: (d: string) => `Declined on ${d}` } as Record<string, (d: string) => string>,
    fristenNachZahlung: "The calendar starts once your payment has arrived.",
    fristenTitel: "Compliance & deadlines", fristenLead: "What is due when. We remind you thirty and seven days ahead.", inTagen: (n: number) => n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`, ueber: (n: number) => `due ${n} ${n === 1 ? "day" : "days"} ago`,
    verlaufTitel: "What has happened so far", alleZeigen: "Show all", weniger: "Show less",
    gesellschaftLeer: "The details follow with registration.",
    kontaktTitel: "Your contact", schreiben: "Write a message", gesellschaftTitel: "Your US company", auftragTitel: "Your order", kopiert: "Copied",
    felder: { name: "Name", form: "Legal form", bundesstaat: "State", gegruendet: "Registered on", aktenzeichen: "Register number", ein: "EIN", registeredAgent: "Registered agent", usAdresse: "US address", usTelefon: "US phone", itin: "ITIN" },
    itin: { offen: "still open", beantragt: "applied for", vorhanden: "issued" } as Record<string, string>,
    sicher: "Your personal access · encrypted", vorschau: (n: string) => `Preview: this is how ${n} sees the portal. Nothing is marked as read; only the client can act.`,
    schliessen: "Close",
    fusszeile: "FIAON Global · Confidential · Your personal area.",
  },
};

const ruhig = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * E-452: Beim ersten Aufruf steht die Startbühne (index.html, #fi-start) über der Seite. Die Bühne der Übersicht wartet,
 * bis sie aufgeht — sonst liefe die Namens-Animation dahinter ab. Mit „zu“ beginnt das Glas zu zerfließen (rund 550 ms);
 * 340 ms danach kommt der Name, sodass beides ineinander übergeht und die Mitte nie leer steht (E-699).
 * Nach Seitenwechseln gibt es keine Startbühne. Die Hülle liegt direkt in <body> (index.html).
 */
function useStartbuehneOffen(): boolean {
  const offen = () => typeof document === "undefined" || !document.getElementById("fi-start");
  const [o, setO] = useState(offen);
  useEffect(() => {
    if (o) return;
    const huelle = document.getElementById("fi-start");
    if (!huelle) { setO(true); return; }
    let uhr = 0;
    const sehen = () => {
      if (offen()) setO(true);
      else if (!uhr && huelle.classList.contains("zu")) uhr = window.setTimeout(() => setO(true), 340);
    };
    const mo = new MutationObserver(sehen);
    mo.observe(document.body, { childList: true });
    mo.observe(huelle, { attributes: true, attributeFilter: ["class"] });
    sehen();
    const notfall = window.setTimeout(() => setO(true), 7000);
    return () => { mo.disconnect(); window.clearTimeout(notfall); window.clearTimeout(uhr); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [o]);
  return o;
}

// ── Unterschreiben ───────────────────────────────────────────────────────────
// 22.10.2026: Das Zeichenfeld ist abgelöst — digital unterschreibt der Kunde mit Zustimmung, getipptem Namen und Code
// per E-Mail (global-portal-unterschrift.tsx); von Hand (IRS-Formulare) mit Scan (global-portal-handschrift.tsx).

// ── Das Portal ───────────────────────────────────────────────────────────────
export default function GlobalPortal({ a, gref, token, s, t, laden, konto, onDa }: {
  a: T; gref: string; token: string; s: "de" | "en"; t: T; laden: () => Promise<void> | void;
  /** Die Zeile über dem Menü (angemeldet als …) oder das Banner „Zugang einrichten“: GlobalKontoLeiste. */
  konto?: ReactNode;
  /** Der Bereich steht, sein erstes Bild auch: Jetzt darf die Startbühne aufgehen (lib/startbuehne.ts). */
  onDa?: () => void;
}) {
  // E-571: Beim Mandat ohne Rechnung heißt die Seite „Auftrag & Unterlagen“ (nicht „Vertrag & Zahlung“), „Verträge“ verweist auf den
  // Tresor (es gibt keinen Auftragsvertrag), und die Jahresbetreuung wird dort nicht angeboten — sonst unverändert.
  const ohneRechnung = a.ohneRechnung === true;
  const pm = PRIVATMANDAT_WORTE[s];
  const w = ohneRechnung
    ? { ...W[s], gruppen: { ...W[s].gruppen, vertrag: pm.navVertrag }, seiten: { ...W[s].seiten, vertrag: pm.navVertrag }, seitenSatz: { ...W[s].seitenSatz, vertrag: pm.seiteVertrag }, vertraegeLeer: pm.vertraegeLeer }
    : W[s];
  const loc = s === "en" ? "en-GB" : "de-DE";
  const vorschau = !!a.vorschau;
  const basis = `/api/fiaon/global/mein-auftrag/${encodeURIComponent(gref)}`;
  const mitToken = (pfad: string) => `${basis}${pfad}?t=${encodeURIComponent(token)}${vorschau ? "&vorschau=1" : ""}`;
  const tag = (iso?: string | null) => iso ? new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" }) : "";
  const tagKurz = (iso?: string | null) => iso ? new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const zeit = (iso?: string | null) => iso ? new Date(iso).toLocaleString(loc, { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "";
  const euroText = (c?: number | null) => c == null ? "" : `${(Number(c) / 100).toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  // ── Seiten (E-341) ──
  const [seite, setSeite] = useState<PortalSeite>(seiteAusHash);
  // 22.10.2026: Die Seite gleitet in die Richtung, in der sie im Menü steht (vor = weiter rechts/unten, zurück = davor).
  const [richtung, setRichtung] = useState<"vor" | "zurueck">("vor");
  const wechsel = (z: PortalSeite) => setSeite((alt) => { setRichtung(SEITEN.indexOf(z) >= SEITEN.indexOf(alt) ? "vor" : "zurueck"); return z; });
  // E-534: Ein Sprung wartet, bis die Zielseite steht (Schreibfeld der Nachrichten oder Upload-Feld im Tresor).
  const [sprung, setSprung] = useState<Sprung | null>(() => zielAusHash().sprung ?? null);
  useEffect(() => {
    const neu = () => { const z = zielAusHash(); wechsel(z.seite); if (z.sprung) setSprung(z.sprung); };
    window.addEventListener("hashchange", neu);
    return () => window.removeEventListener("hashchange", neu);
  }, []);
  const geh = (ziel: PortalSeite | string, sprungZiel?: Sprung) => {
    const z = (SEITEN.includes(ziel as PortalSeite) ? ziel : "uebersicht") as PortalSeite;
    if (window.location.hash !== `#${z}`) window.history.pushState(null, "", `${window.location.pathname}${window.location.search}#${z}`);
    wechsel(z);
    // Mit Sprung scrollt die Seite zum Ziel statt nach oben.
    if (sprungZiel) setSprung(sprungZiel);
    else window.scrollTo({ top: 0, behavior: ruhig() ? "auto" : "smooth" });
  };
  const schreibFeld = useRef<HTMLTextAreaElement>(null);
  const ablageRef = useRef<HTMLDivElement>(null);
  const [ablageBlick, setAblageBlick] = useState(false);
  const springeZu = (ziel: Sprung) => {
    // Ist der Dokumentenraum noch zu, zeigt der Sprung den Satz, wann er öffnet.
    const el: HTMLElement | null = ziel === "schreiben" ? schreibFeld.current : (ablageRef.current ?? document.querySelector<HTMLElement>("[data-fiaon='tresor-upload-gesperrt']"));
    if (!el) return;
    el.scrollIntoView({ behavior: ruhig() ? "auto" : "smooth", block: "center" });
    if (ziel === "schreiben") { schreibFeld.current?.focus({ preventScroll: true }); return; }
    if (ablageRef.current) {
      setAblageBlick(true);
      // Der Fokus liegt auf der Dateiauswahl — mit der Tastatur öffnet Leertaste sie sofort.
      ablageRef.current.querySelector<HTMLInputElement>("input[type=file]")?.focus({ preventScroll: true });
    }
  };
  useEffect(() => {
    if (!sprung) return;
    const u = window.setTimeout(() => { springeZu(sprung); setSprung(null); }, 90);
    return () => window.clearTimeout(u);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sprung, seite]);
  useEffect(() => {
    if (!ablageBlick) return;
    const u = window.setTimeout(() => setAblageBlick(false), 1900);
    return () => window.clearTimeout(u);
  }, [ablageBlick]);
  const buehneOffen = useStartbuehneOffen();
  // Kontozeile und Menü liegen über dem Bild. Ihre gemessene Höhe steht in --oben: Darunter beginnt der Text, das Bild reicht bis ganz oben.
  const wurzel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!onDa) return;
    const bild = wurzel.current?.querySelector<HTMLImageElement>(".gp-stadt img, .gp-raum");
    const zeit = window.setTimeout(onDa, 2500);
    (bild?.decode?.() ?? Promise.resolve()).then(onDa, onDa);
    return () => window.clearTimeout(zeit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const oben = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = oben.current;
    if (!el) return;
    const messen = () => wurzel.current?.style.setProperty("--oben", `${Math.round(el.getBoundingClientRect().height)}px`);
    messen();
    if (typeof ResizeObserver === "undefined") return;
    let bild = 0;
    const ro = new ResizeObserver(() => { window.cancelAnimationFrame(bild); bild = window.requestAnimationFrame(messen); });
    ro.observe(el);
    return () => { window.cancelAnimationFrame(bild); ro.disconnect(); };
  }, []);
  // Titel, „nicht indexieren" und Dokument-Scrollen (iOS blendet seine Leisten nur beim Scrollen des Dokuments aus).
  useEffect(() => {
    const vorher = document.title;
    document.title = `${w.meinAuftrag} · ${a.gesellschaft?.name || a.firma?.name || "FIAON Global"}`;
    const meta = document.createElement("meta"); meta.name = "robots"; meta.content = "noindex, nofollow"; document.head.appendChild(meta);
    document.documentElement.classList.add("fg-dokument");
    return () => { document.title = vorher; meta.remove(); document.documentElement.classList.remove("fg-dokument"); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── abgeleitet ──
  const dz: Record<string, T> = a.dokumentZusatz ?? {};
  const doks: T[] = (a.dokumente ?? []).map((d: T) => ({ ...d, ...(dz[String(d.id)] ?? {}) }));
  const post = doks.filter((d) => d.art === "post");
  // E-592: dieselbe Datei (gleicher Name, gleiche Größe) erscheint nur einmal — gelöscht wird nichts.
  // E-592: Gründungspapiere (Beschlüsse, Übergabe, Mappe, US-Nummer) stehen bei „Ihre US-Gesellschaft“ — `gruppe` zählt für Reiter und Karten.
  const tresorDoks: T[] = globalTresorOhneDoppelte<T>(doks.filter((d) => d.art !== "post")).map((d): T => ({ ...d, gruppe: globalTresorGruppe(d) }));
  const zuUnterschreiben = doks.filter((d) => d.unterschrift?.gefordert && !d.unterschrift?.unterschrieben);
  const schritte: T[] = a.schritte ?? [];
  const sichtbareSchritte = schritte.filter((x) => x.status !== "entfaellt");
  const erledigt = sichtbareSchritte.filter((x) => x.status === "erledigt").length;
  const nachrichten: T[] = a.nachrichten ?? [];
  const ungeleseneAntworten = nachrichten.filter((n) => n.von === "fiaon" && !n.gelesen);
  const postNeu = post.filter((d) => !d.gelesen);
  // 30.10.2026: der Server sagt, ob der Dokumentenraum offen ist (bei angenommenem Angebot schon vor der Zahlung — Vertrag Ziffer 7).
  const darfHochladen = typeof a.uploadOffen === "boolean" ? a.uploadOffen : ["bezahlt", "gestartet", "abgeschlossen"].includes(a.status);
  const fehlend = darfHochladen ? (a.unterlagen ?? []).filter((u: T) => !u.vorhanden) : [];
  // E-443 (28.10.2026): Was das Team als „bitte neu“ markiert hat und nicht schon oben als fehlende Unterlage steht.
  const nachreichen: T[] = darfHochladen ? (a.nachreichen ?? []) : [];
  const ap = (a.ansprechpartner ? { ...a.ansprechpartner, bild: portraitFuerKreis(a.ansprechpartner.bild) } : undefined) as T | undefined;
  const apVorname = ap?.vorname || ap?.name?.split(" ")[0] || (s === "en" ? "your contact" : "Ihrem Ansprechpartner");
  // E-604: vor der ersten Nachricht jeder Person außer der Ansprechperson steht „Name ist dem Chat beigetreten“.
  const beitritte = fadenBeitritte(nachrichten, ap?.name ?? null);
  const g = a.gesellschaft ?? {};
  const gp: GlobalPlusKunde = a.gesellschaftPlus ?? {};
  // Die ITIN im Klartext — nur nach „Anzeigen“, für 20 Sekunden (der Server liefert sonst nur die Maske).
  const [itinKlar, setItinKlar] = useState<string | null>(null);
  const [itinFehler, setItinFehler] = useState("");
  useEffect(() => { if (!itinKlar) return; const u = window.setTimeout(() => setItinKlar(null), 20_000); return () => window.clearTimeout(u); }, [itinKlar]);
  // E-553 Gegenprüfung: Die Routen /itin und /kontonummer antworten deutsch — das englische Portal zeigt seine eigenen Sätze.
  const geheimFehler = (status: number, j: { error?: unknown }, rueckfall: string): string =>
    status === 429 ? w.geheimWarten : s === "en" ? rueckfall : (typeof j.error === "string" && j.error) || rueckfall;
  const itinAnzeigen = async () => {
    setItinFehler("");
    try {
      const r = await fetch(mitToken("/itin"), { method: "POST" });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) setItinKlar(String(j.itin)); else setItinFehler(geheimFehler(r.status, j, w.itinFehler));
    } catch { setItinFehler(w.itinFehler); }
  };
  // E-553: die Kontonummer der US-Bankverbindung — wie die ITIN: nur nach „Anzeigen“, für 20 Sekunden.
  const [kontoNrKlar, setKontoNrKlar] = useState<string | null>(null);
  const [kontoNrFehler, setKontoNrFehler] = useState("");
  useEffect(() => { if (!kontoNrKlar) return; const u = window.setTimeout(() => setKontoNrKlar(null), 20_000); return () => window.clearTimeout(u); }, [kontoNrKlar]);
  const kontoNrAnzeigen = async () => {
    setKontoNrFehler("");
    try {
      const r = await fetch(mitToken("/kontonummer"), { method: "POST" });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) setKontoNrKlar(String(j.kontoNummer)); else setKontoNrFehler(geheimFehler(r.status, j, w.kontoNrFehler));
    } catch { setKontoNrFehler(w.kontoNrFehler); }
  };
  // Mindestens eine Angabe der Bankverbindung (nicht nur der Eröffnungstag) — dann steht oben in „Banken & Kapital“ die Karte.
  const hatBankverbindung = stationHatBankverbindung(gp);
  const kapital: T[] = a.kapital ?? [];
  const zugesagtCents = kapital.filter((k) => (k.status === "zugesagt" || k.status === "aktiv") && ["karte", "kreditrahmen", "darlehen"].includes(k.art)).reduce((x, k) => x + Number(k.betragCents || 0), 0);
  const J = GLOBAL_JAHRESBETREUUNG[s];
  const licht = lichtJetzt();
  // Die Adressleiste des Telefons geht in die Bühne über: Himmel auf der Übersicht, dunkles Raumbild auf den anderen Seiten.
  useEffect(() => {
    const m = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) return;
    const vorher = m.content;
    m.content = seite === "uebersicht" ? STADT_HIMMEL[licht] : "#0d1a38";
    return () => { m.content = vorher; };
  }, [seite, licht]);
  const hallo = w[licht];
  // „Herr Mustermann" — mit Anrede und Nachname; fehlt die Anrede, der hinterlegte Name, sonst nur der Gruß.
  // E-452: auf Englisch „Mr“/„Ms“ statt „Herr“/„Frau“ (die Anrede kommt deutsch aus dem Auftrag).
  const anredeText = (x: string) => s !== "en" ? x : ({ herr: "Mr", frau: "Ms" } as Record<string, string>)[x.trim().toLowerCase()] ?? x;
  const name = a.gruss?.anrede && a.gruss?.nachname ? `${anredeText(String(a.gruss.anrede))} ${a.gruss.nachname}` : (a.gruss?.name ?? "");
  const vollerName = [a.gruss?.vorname, a.gruss?.nachname].filter(Boolean).join(" ") || a.gruss?.name || "";

  // ── Tresor-Mappen ──
  const [mappe, setMappe] = useState<string>("alle");
  const mappen = useMemo(() => {
    // E-592: dieselbe Reihenfolge wie die Gruppen im Tresor (TRESOR_REIHENFOLGE).
    const m: { key: string; titel: string; zahl: number }[] = [];
    const vertragZahl = (a.vertragUrl ? 1 : 0) + (a.rechnungUrl ? 1 : 0) + ((a.angebot?.teile ?? []).filter((x: T) => x.rechnungUrl).length);
    for (const key of TRESOR_REIHENFOLGE) {
      if (key === "vertrag") { if (vertragZahl) m.push({ key, titel: w.vertragRechnungen, zahl: vertragZahl }); continue; }
      if (key === "nachweise") { if ((a.angebotUnterlagen ?? []).length) m.push({ key, titel: w.nachweise, zahl: a.angebotUnterlagen.length }); continue; }
      const k = GLOBAL_TRESOR.find((x) => x.kategorie === key);
      const n = tresorDoks.filter((d) => d.gruppe === key).length;
      if (k && n) m.push({ key, titel: s === "en" ? k.titel.en : k.titel.de, zahl: n });
    }
    return m;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a, s]);

  // ── Hochladen ──
  const [art, setArtRoh] = useState("sonstiges");
  // E-443 (28.10.2026): Ist eine Unterlage angefordert oder „bitte neu“, steht ihre Art im Upload schon vorbelegt — bis der
  // Kunde selbst wählt. Vorher stand dort immer „Sonstiges“, und ein Pass landete als „Sonstiges Dokument“.
  const [artGewaehlt, setArtGewaehlt] = useState(false);
  const setArt = (x: string) => { setArtGewaehlt(true); setArtRoh(x); };
  const erlaubt = (x?: string) => !!x && ((a.dokumentArten ?? []) as T[]).some((d) => d.art === x);
  const artVorschlag = [fehlend.find((u: T) => u.abgelehnt)?.art, nachreichen[0]?.art, fehlend[0]?.art].find((x) => erlaubt(x)) ?? "sonstiges";
  useEffect(() => { if (!artGewaehlt) setArtRoh(artVorschlag); }, [artVorschlag, artGewaehlt]);
  const grundFuerArt = fehlend.find((u: T) => u.art === art)?.abgelehnt?.grund ?? nachreichen.find((x) => x.art === art)?.grund ?? null;
  const [datei, setDatei] = useState<File | null>(null);
  const [zieht, setZieht] = useState(false);
  const [laedtHoch, setLaedtHoch] = useState(false);
  const [uploadMeldung, setUploadMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const hochladen = async () => {
    if (!datei) return;
    if (datei.size > 15 * 1024 * 1024) { setUploadMeldung({ gut: false, text: t.uploadZuGross }); return; }
    setLaedtHoch(true); setUploadMeldung(null);
    try {
      const fd = new FormData(); fd.append("art", art); fd.append("datei", datei);
      const r = await fetch(mitToken("/dokument"), { method: "POST", body: fd });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) setUploadMeldung({ gut: false, text: j.error || t.uploadFehler });
      // E-443: nach dem Upload schlägt die Auswahl wieder die nächste fehlende Unterlage vor.
      else { setDatei(null); setArtGewaehlt(false); setUploadMeldung({ gut: true, text: s === "en" ? "Uploaded. It is now in your vault." : "Hochgeladen. Das Dokument liegt jetzt im Tresor." }); await laden(); }
    } catch { setUploadMeldung({ gut: false, text: t.uploadFehler }); }
    finally { setLaedtHoch(false); }
  };

  // ── Anfragen ──
  const [text, setText] = useState("");
  const [sendet, setSendet] = useState(false);
  const [nMeldung, setNMeldung] = useState<{ gut: boolean; text: string } | null>(null);
  const fadenRef = useRef<HTMLDivElement>(null);
  const senden = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSendet(true); setNMeldung(null);
    try {
      const r = await fetch(mitToken("/nachricht"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text.trim() }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { setText(""); setNMeldung({ gut: true, text: j.meldung || t.nachrichtOk }); await laden(); } else setNMeldung({ gut: false, text: j.error || t.nachrichtFehler });
    } catch { setNMeldung({ gut: false, text: t.nachrichtFehler }); }
    finally { setSendet(false); }
  };
  // Gelesen: sobald die Seite „Nachrichten“ mit ungelesenen Antworten offen ist (nie in der Vorschau).
  // E-544 (02.12.2026): Seit den Unterseiten (E-341) gibt es den Faden erst auf der Seite „Nachrichten“ — der alte Beobachter lief
  // beim Laden der Übersicht ins Leere und kam nie wieder. Die Antwort blieb für immer „neu“. Jetzt zählt die geöffnete Seite,
  // danach lädt das Portal neu: Punkt und „Neue Antwort“ verschwinden sofort.
  useEffect(() => {
    if (vorschau || seite !== "anfragen" || ungeleseneAntworten.length === 0) return;
    let da = true;
    const uhr = window.setTimeout(() => {
      void fetch(mitToken("/gelesen"), { method: "POST" }).then((r) => { if (r.ok && da) void laden(); }).catch(() => {});
    }, 1200);
    return () => { da = false; window.clearTimeout(uhr); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seite, ungeleseneAntworten.length, vorschau]);
  useEffect(() => { const f = fadenRef.current; if (f) f.scrollTop = f.scrollHeight; }, [nachrichten.length]);

  // ── E-456: „Neu für Sie" ──
  // Einmal je Öffnen des Portals: Der Server liefert, was seit dem letzten „Gesehen" neu ist. Das Fenster öffnet beim
  // ersten Laden (nicht beim Auffrischen jede Minute). In der Vorschau der Leitung nur mit ?neuigkeiten=zeigen —
  // und dort wird nie etwas vermerkt (Server und Seite).
  const neuDaten = a.neuigkeiten as { liste: GlobalNeuigkeit[]; weitere: number; feier?: GlobalNeuigkeitFeier; stand: string } | undefined;
  const [neuOffen, setNeuOffen] = useState(false);
  const neuEntschieden = useRef(false);
  useEffect(() => {
    if (neuEntschieden.current || !neuDaten) return;
    neuEntschieden.current = true;
    const wunsch = new URLSearchParams(window.location.search).get("neuigkeiten") === "zeigen";
    if ((neuDaten.liste?.length || neuDaten.feier) && (!vorschau || wunsch)) setNeuOffen(true);
  }, [neuDaten, vorschau]);
  const neuGesehen = () => {
    if (vorschau || !neuDaten) return;
    void fetch(mitToken("/neuigkeiten/gesehen"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bis: neuDaten.stand }) }).catch(() => { /* beim nächsten Mal wieder */ });
  };

  // ── Unterschrift ──
  const [dialog, setDialog] = useState<T | null>(null);
  const [kopiert, setKopiert] = useState("");
  const kopieren = async (wert: string, key: string) => { try { await navigator.clipboard.writeText(wert); setKopiert(key); setTimeout(() => setKopiert(""), 1600); } catch { /* egal */ } };
  const [verlaufAlle, setVerlaufAlle] = useState(false);
  const zu = (id: string) => geh(id.replace(/^gp-/, ""));

  // ── Die vollständige Akte (22.10.2026): Rechnungen der Person, Verträge, Pflichtunterlagen, ZIP ──
  const akte: T = a.akte ?? {};
  const rechnungen: T[] = akte.rechnungen ?? [];
  const pflicht: T | null = akte.pflicht ?? null;
  const einzelLeistungen = rechnungen.filter((r) => r.art === "einzel");

  // ── „Für Sie zu tun" ──
  const tun: { key: string; ton: string; titel: string; text: string; knopf?: string; aktion?: () => void; href?: string }[] = [];
  // E-469: Nach einer Teilzahlung nennt die Karte, was kam und was noch offen ist.
  const teilText = a.zahlung?.teilBezahltCents
    ? (s === "en"
      ? `Thank you for your part payment of ${euroText(a.zahlung.teilBezahltCents)}. Outstanding: ${euroText(a.zahlung.offenCents)}${a.zahlung.faelligAm ? `, payable by ${tagKurz(a.zahlung.faelligAm)}` : ""}.`
      : `Danke für Ihre Teilzahlung über ${euroText(a.zahlung.teilBezahltCents)}. Offen sind noch ${euroText(a.zahlung.offenCents)}${a.zahlung.faelligAm ? `, zahlbar bis zum ${tagKurz(a.zahlung.faelligAm)}` : ""}.`)
    : null;
  if (a.status === "offen" && a.zahlung?.zahlungsseite) tun.push({ key: "zahlung", ton: "navy", titel: t.zahlungOffenTitel, text: teilText ?? t.zahlungOffenText, knopf: t.zurZahlung, href: a.zahlung.zahlungsseite });
  // 22.10.2026: zuerst die Ergänzung zum Vertrag, dann Statement, Operating Agreement, IRS-Formulare, dann der Rest.
  const REIHE = ["fiaon_befugnisse", "us_organizer", "us_operating_agreement", "irs_ss4", "irs_8821"];
  const rang = (d: T) => { const i = REIHE.indexOf(String(d.pflichtKey ?? "")); return i < 0 ? REIHE.length : i; };
  for (const d of [...zuUnterschreiben].sort((a, b) => rang(a) - rang(b))) {
    const p = ((pflicht?.eintraege ?? []) as T[]).find((e) => e.dokumentId === d.id);
    tun.push({ key: `u${d.id}`, ton: "blau", titel: p ? w.pflichtTun(p.titel) : w.unterschriftTitel(d.titel || d.artText), text: p?.text || w.unterschriftText, knopf: d.unterschrift?.modus === "handschriftlich" ? HANDSCHRIFT_WOERTER[s].knopf : w.unterschreiben, aktion: () => setDialog(d) });
  }
  if (ungeleseneAntworten.length) tun.push({ key: "antwort", ton: "blau", titel: w.antwortTitel(ungeleseneAntworten[ungeleseneAntworten.length - 1].autor || apVorname), text: w.antwortText, knopf: w.lesen, aktion: () => zu("gp-anfragen") });
  if (postNeu.length) tun.push({ key: "post", ton: "", titel: w.postTitel(postNeu.length), text: w.postText, knopf: w.oeffnen, aktion: () => zu("gp-post") });
  // E-443 (28.10.2026): Fehlt eine Unterlage, weil wir sie neu brauchen, steht der Grund dabei; der Knopf wählt ihre Art vor.
  // E-534: Der Knopf springt direkt zum Upload-Feld im Tresor (vorher: oben auf die Tresor-Seite, der Upload lag ganz unten).
  if (fehlend.length) tun.push({ key: "unterlagen", ton: "", titel: w.unterlagenTitel(fehlend.length), text: fehlend.map((u: T) => u.abgelehnt?.grund ? `${u.titel}: ${u.abgelehnt.grund}` : u.titel).join(" · "), knopf: w.zumTresor, aktion: () => {
    // E-443 (Gutachten): zuerst die Unterlage, die wir neu brauchen — wie die Vorbelegung ohne Klick.
    const ziel = (fehlend.find((u: T) => u.abgelehnt && erlaubt(u.art)) ?? fehlend.find((u: T) => erlaubt(u.art)))?.art;
    if (ziel) setArt(ziel);
    geh("tresor", "ablage");
  } });
  for (const x of nachreichen) tun.push({ key: `n${x.art}`, ton: "", titel: w.neuTitel(x.titel), text: x.grund, knopf: w.zumTresor, aktion: () => { if (erlaubt(x.art)) setArt(x.art); geh("tresor", "ablage"); } });
  // Scheibe 1: offene Rechnung eines hinzugefügten Dienstes — mit dem Weg zur Zahlungsseite.
  for (const d of (a.dienste?.gebucht ?? []) as T[]) {
    const z = globalZusatz(d.key);
    if (z && d.zahlungOffen && d.zahlungsseite) tun.push({ key: `z${d.id}`, ton: "", titel: ZUSATZ_WOERTER[s].tunTitel(z[s].titel), text: ZUSATZ_WOERTER[s].tunText, knopf: ZUSATZ_WOERTER[s].zurZahlung, href: d.zahlungsseite });
  }
  // Offene Rechnungen der Person (Einzelrechnungen wie Fast-Track, Angebotsteile) — die Paketrechnung steht schon oben.
  for (const r of rechnungen) {
    if (r.zahlungsseite && r.art !== "paket" && r.art !== "zusatz" && !tun.some((x) => x.href === r.zahlungsseite)) tun.push({ key: `r${r.bestellRef}`, ton: "", titel: `${s === "en" ? "Invoice open" : "Rechnung offen"}: ${r.titel}`, text: [r.nummer, r.offenCents != null ? `${s === "en" ? "outstanding" : "offen"} ${euroText(r.offenCents)}` : euroText(r.betragCents)].filter(Boolean).join(" · "), knopf: w.zurZahlung, href: r.zahlungsseite });
  }
  // Pflichtunterlagen, die schon zur Unterschrift bereitliegen, stehen über zuUnterschreiben oben; hier der Titel der Pflicht.
  // Pflichtfristen der nächsten dreißig Tage gehören zu „Für Sie zu tun".
  const heuteIso = new Date().toISOString().slice(0, 10);
  const in30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  for (const f of (a.fristen ?? []) as T[]) {
    if (!f.erledigt && f.faelligAm >= heuteIso && f.faelligAm <= in30) {
      tun.push({ key: `f${f.id}`, ton: "", titel: f.titel, text: s === "en" ? `Due on ${tag(f.faelligAm)}.` : `Fällig am ${tag(f.faelligAm)}.`, knopf: s === "en" ? "Compliance" : "Zu den Pflichten", aktion: () => geh("steuern") });
    }
  }
  const sg = a.angebot?.startgespraech;
  // E-452 (Gutachten): tun[0] steht in der Bühne unter „Für Sie“ — darunter nur der Rest, nie derselbe Auftrag zweimal.
  const tunWeiter = tun.slice(1);
  // Die Etappe kommt vom Server (sie steuert Mails). Für die Anzeige gilt zusätzlich der Fahrplan: Läuft in einer
  // „folgenden" Etappe schon etwas, steht sie auf „in Arbeit" — die Seite widerspricht sich nicht.
  const standAnzeige = (e: T): string => {
    if (e.stand !== "offen") return e.stand;
    const liste = sichtbareSchritte.filter((x) => x.etappe === e.nr);
    if (liste.length && liste.every((x) => x.status === "erledigt")) return "fertig";
    return liste.some((x) => x.status !== "offen") ? "arbeit" : "offen";
  };
  const hatAuftragsblock = !!(a.angebot || a.stichtag || a.widerruf);
  // E-407: Kapital-Angebot — die Summe der entstandenen Teile (Server), nicht die der künftigen.
  const preisText = a.angebot ? `${((a.angebot.summeCents ?? (a.angebot.teile as T[]).reduce((x, y) => x + y.betragCents, 0)) / 100).toLocaleString(loc)} €` : globalPreisText(a.paket, s);

  const kachelSatz = (k: PortalSeite): string => {
    const de = s !== "en";
    switch (k) {
      case "uebersicht": return de ? "Ihr Stand auf einen Blick" : "Your status at a glance";
      case "fahrplan": return wegKurz;
      // E-452: ohne den Namen — er steht auf jeder Karte schon groß darüber.
      case "gesellschaft": return [gp.ein ? `EIN ${gp.ein}` : "", gp.duns ? "D-U-N-S" : ""].filter(Boolean).join(" · ") || (de ? "Nummern und Daten" : "Numbers and dates");
      case "adressen": return [gp.usTelefon ? stationTelefonText(gp.usTelefon) : "", gp.usAdresse ? (de ? "Geschäftsadresse" : "Business address") : "", gp.privatAdresse ? (de ? "private Adresse" : "private address") : ""].filter(Boolean).join(" · ") || (de ? "Folgt mit der Einrichtung" : "Follows with the set-up");
      // E-534: Einzahl richtig („1 Dokument“, „1 Brief“, „1 Nachricht“); ohne Nachricht lädt die Zeile zum Schreiben ein.
      case "tresor": { const n = tresorDoks.length + (a.angebotUnterlagen ?? []).length; return de ? `${n} ${n === 1 ? "Dokument" : "Dokumente"}${zuUnterschreiben.length ? ` · ${zuUnterschreiben.length} zur Unterschrift` : ""}` : `${n} ${n === 1 ? "document" : "documents"}${zuUnterschreiben.length ? ` · ${zuUnterschreiben.length} to sign` : ""}`; }
      case "post": return postNeu.length ? (de ? `${postNeu.length} ungelesen` : `${postNeu.length} unread`) : w.postZahl(post.length, 0);
      case "anfragen": return ungeleseneAntworten.length ? (de ? "Neue Antwort" : "New reply") : nachrichten.length === 0 ? (de ? "Schreiben Sie uns" : "Write to us") : de ? `${nachrichten.length} ${nachrichten.length === 1 ? "Nachricht" : "Nachrichten"}` : `${nachrichten.length} ${nachrichten.length === 1 ? "message" : "messages"}`;
      // E-553 Gegenprüfung: Die Bankverbindung liegt auf dieser Seite — das Menü sagt es zuerst; Einzahl richtig.
      case "kapital": {
        const stand = zugesagtCents > 0 ? `${globalUsd(zugesagtCents, s)} ${de ? "zugesagt" : "approved"}`
          : kapital.length ? (de ? `${kapital.length} ${kapital.length === 1 ? "Eintrag" : "Einträge"}` : `${kapital.length} ${kapital.length === 1 ? "entry" : "entries"}`) : "";
        return [hatBankverbindung ? (de ? "US-Bankverbindung" : "US bank details") : "", stand].filter(Boolean).join(" · ") || (de ? "Konto, Karten und Kreditrahmen" : "Account, cards and credit lines");
      }
      case "vertrag": return a.status === "offen" ? (t.status?.[a.status] ?? a.status) : a.paketName;
      case "dienste": {
        const aktiv = ((a.dienste?.gebucht ?? []) as T[]).filter((x) => x.status === "aktiv").length;
        return aktiv > 0 ? (de ? `${aktiv} ${aktiv === 1 ? "Dienst" : "Dienste"} aktiv` : `${aktiv} ${aktiv === 1 ? "service" : "services"} active`) : ZUSATZ_WOERTER[s].titel;
      }
      case "strategie": return de ? "KI-Sparring · Rechner · Bank-Exposé" : "AI sparring · calculators · bank profile";
      case "recht": return de ? "Vorlagen · Verzeichnis · Rechtsfragen" : "Templates · directory · legal questions";
      case "steuern": return de ? "Fristen · Formulare · Steuerfragen" : "Deadlines · forms · tax questions";
      default: return "";
    }
  };

  // ── E-452 (28.10.2026): Ihr Weg in den Worten des Kunden — keine Phasen, keine Ziffern, keine Zähler ──
  // Dieselben Stationen wie im Fahrplan, nur anders gesagt: was zuletzt erledigt ist (mit Datum), was gerade läuft, was danach kommt.
  const reihe = (k: unknown) => { const i = GLOBAL_FAHRPLAN.findIndex((v) => v.schluessel === k); return i < 0 ? GLOBAL_FAHRPLAN.length : i; };
  const wegSchritte = [...sichtbareSchritte].sort((x, y) => (Number(x.etappe ?? 9) - Number(y.etappe ?? 9)) || (reihe(x.schluessel) - reihe(y.schluessel)));
  // Beim Kapital-Angebot heißt Etappe 4 „Ihre Finanzierung“ (Vertrag: ein Darlehen) — dann heißt auch die Station so, nicht „Kreditrahmen“.
  const finanzierung = String(((a.etappen ?? []) as T[]).find((e) => e.nr === 4)?.titel ?? "");
  const alltag = (x: T) => x.schluessel === "kreditrahmen" && /^(Ihre Finanzierung|Your financing)$/i.test(finanzierung) ? finanzierung : (x.status === "erledigt" ? undefined : w.alltagOffen[String(x.schluessel ?? "")]) ?? w.alltag[String(x.schluessel ?? "")] ?? String(x.titel ?? "");
  const imPaket = (x: T) => ((a.etappen ?? []) as T[]).find((e) => e.nr === x.etappe)?.imPaket !== false;
  const wegOffen = wegSchritte.filter((x) => x.status !== "erledigt" && imPaket(x));
  // E-544: dieselbe Station wie „Gerade“ (globalJetztStation). „läuft“ nur, wenn wirklich daran gearbeitet wird — sonst „als Nächstes“.
  const jetztStation = globalJetztStation(wegOffen);
  const wegJetzt: T | null = jetztStation ? wegOffen.find((x) => x.schluessel === jetztStation.vorlage.schluessel) ?? null : null;
  // Eine nur offene ITIN steht nicht in der kurzen Liste (sie kommt nur bei eigenem US-Steuergrund) — auf „Ihr Weg“ bleibt sie mit ihrem Satz.
  const nurBeiGrund = (x: T) => x.status === "offen" && !!GLOBAL_FAHRPLAN.find((v) => v.schluessel === x.schluessel)?.nieAlsNaechstes;
  const wegLaeuft = wegJetzt?.status === "in_arbeit" || wegJetzt?.status === "beantragt";
  // Zuletzt erledigt = das jüngste Datum (nicht die letzte Station der Reihe) — sonst stand „Gesellschaftsvertrag 9. Nov.“ statt „Steuernummer 23. Nov.“.
  const wegZuletzt = wegSchritte.filter((x) => x.status === "erledigt").sort((x, y) => String(x.datum ?? "").localeCompare(String(y.datum ?? ""))).slice(-1);
  const meilensteine: { x: T; stand: "fertig" | "jetzt" | "offen" }[] = [
    ...wegZuletzt.map((x) => ({ x, stand: "fertig" as const })),
    ...(wegJetzt ? [{ x: wegJetzt, stand: "jetzt" as const }] : []),
    ...wegOffen.filter((x) => x !== wegJetzt && !nurBeiGrund(x)).slice(0, 2).map((x) => ({ x, stand: "offen" as const })),
  ];
  const wegKurz = wegJetzt ? alltag(wegJetzt) : erledigt > 0 ? w.allesErledigt : w.vorStart;
  const tagMonat = (iso?: string | null) => iso ? new Date(String(iso).slice(0, 10) + "T12:00:00").toLocaleDateString(loc, { day: "numeric", month: "short" }) : "";
  // Die Bühne (22.10.2026): Datum wie auf dem Sperrbildschirm; „Als Nächstes“ = der Schritt des Teams, sonst die nächste offene Station.
  const heuteText = new Date().toLocaleDateString(loc, { weekday: "long", day: "numeric", month: "long" });
  // E-487 (09.11.2026): Der Finanzamt-Hinweis ist kein „nächster Schritt“ — offene Stationen (Operating Agreement, SS-4,
  // EIN) gehen vor; erst wenn keine mehr offen ist, steht der Hinweis hier.
  const gespeichert = String(a.naechsterSchritt?.text ?? "");
  const naechsterText = (gespeichert && !istHeimatMeldungSatz(gespeichert) ? gespeichert : "") || (wegOffen.length ? globalNaechsterSchritt(wegOffen, s) : "") || gespeichert || w.naechsterLeer;
  const nameGeprueft = schritte.some((x) => x.schluessel === "name" && x.status === "erledigt");
  // Ohne Gründungstag und mit offener Eintragung: „noch nicht eingetragen“ — der Name steht groß da, die Gesellschaft gibt es noch nicht.
  // Nicht bei einer Übernahme (Etappe 1 heißt dort „Ihre Gesellschaft in Ordnung“): Diese Gesellschaft besteht schon.
  const uebernahme = ((a.etappen ?? []) as T[]).some((e) => e.nr === 1 && /in Ordnung/i.test(String(e.titel ?? "")));
  const eintragungOffen = !uebernahme && !g.gegruendetAm && schritte.some((x) => x.schluessel === "eingetragen" && x.status !== "erledigt");
  const chips: string[] = [
    g.gegruendetAm ? w.chip.seit(g.form || "LLC", tagKurz(g.gegruendetAm)) : eintragungOffen && a.status !== "offen" ? w.chip.offen : nameGeprueft ? w.chip.name : "",
    gp.ein ? w.chip.ein : "", gp.itinVorhanden ? w.chip.itin : "", gp.duns ? w.chip.duns : "", gp.kontoEroeffnetAm ? w.chip.konto : "",
  ].filter(Boolean);
  const freigabe: string[] = a.dienste?.freigegeben ?? [];
  const dienstFrei = (k: string) => vorschau || zusatzFreigegeben(k, freigabe);
  const gebuchteDienste = ((a.dienste?.gebucht ?? []) as T[]).filter((x) => globalZusatz(x.key));
  const hatAdressen = !!(gp.usTelefon || gp.usAdresse || gp.privatAdresse || gp.agentAdresse);
  const karten = kapital.filter((k) => k.art === "karte");
  // E-544: die Kachel spricht vom selben Stand wie die Station „US-Bankkonto“.
  const kontoStand = String(schritte.find((x) => x.schluessel === "konto")?.status ?? "offen");
  const kontoSatz = kontoStand === "erledigt" ? w.kontoDa : kontoStand === "beantragt" ? w.kontoBeantragt : kontoStand === "in_arbeit" ? w.kontoLaeuft : w.kontoFolgt;
  // Die Post wird erst eingescannt, wenn der Registered Agent über uns läuft — vorher (und bei einer Übernahme) kein Versprechen in der Gegenwart.
  const postLaeuft = schritte.some((x) => x.schluessel === "agent" && x.status === "erledigt");
  const naechsteFristen = ((a.fristen ?? []) as T[]).filter((f) => !f.erledigt && f.faelligAm >= heuteIso).slice(0, 2);
  const tageBis = (iso: string) => Math.round((new Date(iso + "T12:00:00").getTime() - new Date(new Date().toDateString()).getTime() - 12 * 3600_000) / 86_400_000);
  const zahlFuer = (k: PortalSeite) => k === "anfragen" ? ungeleseneAntworten.length : k === "post" ? postNeu.length : k === "tresor" ? zuUnterschreiben.length : 0;
  const raum = seite === "uebersicht" || seite === "gesellschaft" ? landRaum(g.bundesstaat) : RAUM[seite];
  const kopfSatz: Record<string, string> = {
    ...w.seitenSatz, fahrplan: w.fahrplanLead, gesellschaft: w.stammLead, tresor: w.tresorLead, post: postLaeuft ? w.postKopf : w.postVorher,
    adressen: hatAdressen ? w.adressenLead : "", anfragen: w.anfragenLead(ap?.name || apVorname), kapital: w.kapitalLead,
  };
  const navGruppen: NavGruppe<PortalSeite>[] = GRUPPEN.map((gr) => ({
    key: gr.key, titel: w.gruppen[gr.key], direkt: gr.direkt,
    // „Nummer & Adressen“ erscheint, sobald es etwas zu zeigen gibt; die Adresse #adressen geht trotzdem immer.
    eintraege: gr.seiten.filter((k) => k !== "adressen" || hatAdressen || seite === "adressen").map((k) => ({ key: k, titel: w.seiten[k], satz: kachelSatz(k), zahl: zahlFuer(k) })),
    karte: gr.key === "weg" ? { auge: w.karteWeg.auge, titel: wegKurz, text: w.karteWeg.text, ziel: "fahrplan" as PortalSeite, knopf: w.karteWeg.knopf }
      : gr.key === "buero" ? { auge: w.karteBuero.auge, titel: postNeu.length ? w.karteBuero.neu(postNeu.length) : w.karteBuero.leer, text: postLaeuft ? w.karteBuero.text : w.postVorher, ziel: "post" as PortalSeite, knopf: w.karteBuero.knopf }
      : gr.key === "fach" ? { auge: w.karteFach.auge, titel: w.karteFach.titel, text: w.karteFach.text } : undefined,
  }));
  // Die Zeilen unter einer Station: Werte aus den Stationen; Karten und Rahmen aus Banken & Kapital.
  // Das Datum steht beim Stand, zu dem es gehört („Beantragt am 22.12.2026“, „Zugesagt am …“), nie zweimal.
  const kapitalStand = (k: T) => {
    const am = k.status === "beantragt" || k.status === "in_pruefung" ? k.beantragtAm : k.entschiedenAm;
    return am && w.standAm[k.status] ? w.standAm[k.status](tagKurz(am)) : k.statusText;
  };
  const kapitalName = (k: T) => k.art === "karte" ? w.karte[k.inhaber === "privat" ? "privat" : "firma"] : k.artText;
  const kapitalZeile = (k: T) => [kapitalName(k), kapitalStand(k), k.betragCents != null ? w.limit(globalUsd(k.betragCents, s)) : ""].filter(Boolean).join(" · ");
  // In der Büro-Kachel stehen die Karten, die weiterlaufen; jeder Stand, auch eine Absage, steht unter „Banken & Kapital“.
  const kachelKarten = karten.filter((k) => k.status !== "abgelehnt").slice(0, 3);
  const stationWerte = (schluessel: string): { zeilen: StationZeile[]; kapital: T[] } => ({
    zeilen: stationZeilen(schluessel, g, gp, s, tag, (c) => usBundesstaatName(c)),
    kapital: schluessel === "karte_1" ? karten.slice(0, 1) : schluessel === "kartenleiter" ? karten.slice(1) : schluessel === "kreditrahmen" ? kapital.filter((k) => k.art === "kreditrahmen" || k.art === "darlehen") : [],
  });
  const wertZeile = (z: StationZeile) => (
    <div key={z.key} className="gp-wert">
      <dt>{feinstrich(z.titel)}</dt>
      <dd>
        <span className={z.geheim ? "gp-geheim" : undefined}>{z.geheim === "itin" && itinKlar ? itinKlar : z.geheim === "kontonummer" && kontoNrKlar ? kontoNrKlar : z.wert.replace(/\b([A-Z]{2}) (?=\d{5}\b)/g, "$1\u00a0")}</span>
        {z.geheim === "itin" && (itinKlar
          ? <button type="button" className="gp-kopie" onClick={() => setItinKlar(null)}>{w.verbergen}</button>
          : <button type="button" className="gp-kopie" onClick={() => void itinAnzeigen()} data-fiaon="itin-anzeigen">{w.anzeigen}</button>)}
        {/* E-553: die Kontonummer — „Anzeigen“ für 20 Sekunden, dann kopierbar; sonst nur die Maske •••• 1234. */}
        {z.geheim === "kontonummer" && (kontoNrKlar
          ? <>
              <button type="button" className="gp-kopie" onClick={() => kopieren(kontoNrKlar, z.key)} aria-label={`${z.titel}: ${kopiert === z.key ? w.kopiert : w.kopieren}`}>{kopiert === z.key ? w.kopiert : w.kopieren}</button>
              <button type="button" className="gp-kopie" onClick={() => setKontoNrKlar(null)}>{w.verbergen}</button>
            </>
          : <button type="button" className="gp-kopie" onClick={() => void kontoNrAnzeigen()} data-fiaon="kontonummer-anzeigen">{w.anzeigen}</button>)}
        {z.kopie && <button type="button" className="gp-kopie" onClick={() => kopieren(z.kopie!, z.key)} aria-label={`${z.titel}: ${kopiert === z.key ? w.kopiert : w.kopieren}`}>{kopiert === z.key ? w.kopiert : w.kopieren}</button>}
      </dd>
    </div>
  );

  // ── Mappen-Inhalt ──
  // E-592: alle Karten des Tresors — Vertrag und Rechnungen, Nachweise des Angebots und die Dokumente, je mit Erklärung.
  const tresorKarten: TresorKarte[] = (() => {
    const k: TresorKarte[] = [];
    if (a.vertragUrl) k.push({ key: "vertrag", gruppe: "vertrag", titel: t.vertragPdf, unter: t.vonFiaon, href: a.vertragUrl, erkl: tresorErklaerungFest("vertrag", s) });
    if (a.rechnungUrl) k.push({ key: "rechnung", gruppe: "vertrag", titel: t.rechnungPdf, unter: t.vonFiaon, href: a.rechnungUrl, erkl: tresorErklaerungFest("rechnung", s) });
    for (const x of (a.angebot?.teile ?? []).filter((y: T) => y.rechnungUrl) as T[]) k.push({ key: `r${x.nr}`, gruppe: "vertrag", titel: `${s === "en" ? "Invoice" : ANGEBOT_MEIN_AUFTRAG.rechnung} · ${x.titel}`, unter: x.rechnungsnummer ?? "", href: x.rechnungUrl, erkl: tresorErklaerungFest("rechnung", s) });
    for (const u of (a.angebotUnterlagen ?? []) as T[]) k.push({ key: `n${u.id}`, gruppe: "nachweise", titel: u.titel, unter: t.vonFiaon, href: u.url, erkl: tresorErklaerungFest("nachweis", s) });
    // Der Dateiname steht nur, wo er hilft: bei mehreren Einträgen mit demselben Titel und bei Arten ohne eigenen Namen.
    const dokName = (d: T) => String(d.titel || d.artText || d.name);
    const mitDatei = (d: T) => !d.titel && (!d.artText || d.art === "sonstiges" || d.art === "info" || tresorDoks.filter((x) => dokName(x) === dokName(d)).length > 1);
    for (const d of tresorDoks) k.push({
      key: `d${d.id}`, gruppe: d.gruppe, titel: satz(dokName(d)),
      unter: [mitDatei(d) && d.name !== dokName(d) ? d.name : "", d.von === "kunde" ? t.vonIhnen : t.vonFiaon, tagKurz(d.am)].filter(Boolean).join(" · "),
      href: mitToken(`/dokument/${encodeURIComponent(String(d.id))}`),
      erkl: globalDokumentErklaerung({ art: d.art, titel: d.titel, name: d.name }, s),
      marke: d.abgelehnt ? { text: [w.bitteNeu, feinstrich(String(d.abgelehnt.grund ?? "").trim().replace(/\.$/, ""))].filter(Boolean).join(": "), ton: "st-abgelehnt" } : d.unterschrift?.gefordert ? (d.unterschrift.unterschrieben ? { text: w.unterschrieben(tagKurz(d.unterschrift.am)), ton: "gruen" } : { text: w.wartet, ton: "blau" }) : (d.von !== "kunde" && !d.gelesen && Date.now() - Date.parse(String(d.am ?? "")) < 14 * 864e5 ? { text: w.neu, ton: "blau" } : undefined),
      aktion: d.unterschrift?.gefordert && !d.unterschrift.unterschrieben ? { text: d.unterschrift.modus === "handschriftlich" ? HANDSCHRIFT_WOERTER[s].knopf : w.unterschreiben, los: () => setDialog(d) } : undefined,
    });
    return k;
  })();
  // Reihenfolge der Gruppen: zuerst die Gesellschaft, dann Vertrag, Nachweise und die übrigen Mappen (wie die Reiter).
  const tresorGruppen: TresorGruppe[] = TRESOR_REIHENFOLGE.map((key) => {
    if (key === "nachweise") return { key, titel: w.nachweise, text: "" };
    const e = GLOBAL_TRESOR.find((x) => x.kategorie === key);
    return { key, titel: key === "vertrag" ? w.vertragRechnungen : (e ? (s === "en" ? e.titel.en : e.titel.de) : key), text: e ? feinstrich(s === "en" ? e.text.en : e.text.de) : "" };
  });
  // Am Telefon steht „Ihr Büro“ als Liste: links der Name, rechts EIN kurzer Wert. Am Rechner zeigen die Felder ihre Einzelheiten.
  const kurz: Record<string, string> = {
    nummer: gp.usTelefon ? stationTelefonText(gp.usTelefon) : w.adresseFolgt,
    konto: gp.kontoNummerMaske ? String(gp.kontoNummerMaske) : gp.kontoEroeffnetAm || hatBankverbindung || kontoStand === "erledigt" ? w.eroeffnet : kontoStand === "offen" ? w.adresseFolgt : w.laeuft,
    adressen: post.length ? w.postZahl(post.length, postNeu.length) : gp.usAdresse ? w.eingerichtet : w.adresseFolgt,
    fristen: naechsteFristen[0] ? w.inTagen(tageBis(naechsteFristen[0].faelligAm)) : w.keine,
    dokumente: String(tresorKarten.filter((k) => !k.erkl.archiv).length || w.keine), dienste: gebuchteDienste.length ? String(gebuchteDienste.length) : "",
  };
  const zeilenNachweise = () => (a.angebotUnterlagen ?? []).map((u: T) => (
    <DokZeile key={`n${u.id}`} titel={u.titel} unter={[t.vonFiaon, u.mime === "application/pdf" ? "PDF" : (s === "en" ? "Image" : "Bild")].join(" · ")} href={u.url} los={w.dokOeffnen} />
  ));

  return (
    <div id="buero" ref={wurzel} className={`gp${seite === "uebersicht" ? " gp-start" : ""}`} data-licht={licht}>
      <div ref={oben} className="gp-oben">
      {vorschau && <div className="gp-vorschau" role="note">{w.vorschau(vollerName || name || (s === "en" ? "the client" : "der Kunde"))}</div>}
      {konto}
      {/* ── Navigation (22.10.2026): schwebende Glasleiste mit Themen und Panel; am Telefon ein ganzseitiges Menü ── */}
      <PortalNav gruppen={navGruppen} seite={seite} geh={geh} titel={w.buero}
        marke={<a className="gp-logo" href="#uebersicht" onClick={(e) => { e.preventDefault(); geh("uebersicht"); }} aria-label={`FIAON Global · ${w.seiten.uebersicht}`}><FiaonWortmarke variante="global" hoehe="22px" /></a>}
        person={ap ? { name: String(ap.name ?? apVorname), rolle: w.rolle, bild: ap.bild ?? null, bildHinweis: ap.bildKi ? KI_PORTRAIT_HINWEIS[s === "en" ? "en" : "de"] : undefined, onKlick: () => geh("anfragen", "schreiben") } : null}
        texte={{ navTitel: w.navTitel, menue: w.menue, schliessen: w.schliessen, sicher: w.sicher, schreiben: w.schreiben }} />
      </div>

      <div className="gp-app">
        <div className="gp-seiteninhalt" key={seite} data-richtung={richtung} data-fiaon={`portal-seite-${seite}`}>
          {seite === "uebersicht" ? (
            <>
              {/* ── 22.10.2026: Die Bühne wie ein Sperrbildschirm (Justin: „Apple Design mit Glas — Glas wie im Screenshot!“):
                    Datum, EINE große dünne Zahl, wenige Glaspillen — darunter drei Glas-Widgets. Die einzige blaue Stelle. ── */}
              <section className={`gp-sperr${buehneOffen ? "" : " gp-wartet"}`} aria-label={w.ihreGesellschaft} data-fiaon="portal-buehne">
                <div className="gp-sperr-kopf">
                  <p className="gp-sperr-datum">{heuteText}</p>
                  <p className="gp-sperr-gruss">{hallo}{name ? `, ${name}` : ""}.</p>
                  {/* E-452: Justin: „Prozentanzeige weg — lieber eine perfekte Animation mit den Firmennamen“. Der Name trägt die Bühne:
                        Buchstaben steigen aus einer Maske, danach streicht einmal ein Lichtschimmer darüber. */}
                  <FirmenName name={g.name || a.firma?.name || w.gesellschaftOhneName} />
                  <p className="gp-sperr-unter">{[g.bundesstaat, a.paketName].filter(Boolean).join(" · ")}</p>
                  <StandZeile status={a.status} text={t.status?.[a.status] ?? a.status} chips={chips.slice(0, 2)} />
                  {/* E-534 (Justins Wahl „in der blauen Bühne“): die zwei Wege, die jeder sofort findet — schreiben und hochladen.
                        „Unterlage hochladen“ steht da, sobald der Dokumentenraum offen ist (wie der Upload im Tresor). Bei einem
                        stornierten Auftrag nimmt der Server keine Nachricht mehr an — dann stehen hier keine Knöpfe. */}
                  {a.status !== "storniert" && (
                    <div className="gp-sperr-wege" role="group" aria-label={w.wegeTitel} data-fiaon="portal-wege">
                      <button type="button" className="gp-sperr-knopf haupt" onClick={() => geh("anfragen", "schreiben")} data-fiaon="portal-nachricht-schreiben">{w.schreiben}</button>
                      {darfHochladen && <button type="button" className="gp-sperr-knopf" onClick={() => geh("tresor", "ablage")} data-fiaon="portal-unterlage-hochladen">{w.hochladenTitel}</button>}
                    </div>
                  )}
                </div>
                <Stadt licht={licht} offen={buehneOffen} />
                <div className="gp-widgets">
                  {/* E-452: wie der Bestellstatus bei Apple — EIN Satz, was gerade passiert, und EIN Schritt für den Kunden (oder Ruhe). */}
                  <div className="gp-widget gp-w-jetzt" data-fiaon="portal-als-naechstes">
                    <span className="gp-widget-auge">{w.jetztAuge}</span>
                    <p className="gp-w-satz">{feinstrich(String(naechsterText))}</p>
                    {a.naechsterSchritt?.bis && <small>{t.schrittBis(tag(a.naechsterSchritt.bis))}</small>}
                    <div className="gp-w-fuer">
                      <span className="gp-widget-auge">{w.fuerSie}</span>
                      {tun[0] ? (
                        <div className="gp-w-fuer-zeile">
                          <p>{feinstrich(tun[0].titel)}</p>
                          {tun[0].href ? <a className="gp-w-knopf" href={tun[0].href}>{tun[0].knopf}</a>
                            : tun[0].aktion ? <button type="button" className="gp-w-knopf" onClick={tun[0].aktion}>{tun[0].knopf}</button> : null}
                        </div>
                      ) : <p className="gp-w-ruhe">{w.nichtsTun}</p>}
                    </div>
                  </div>
                  <div className="gp-widget gp-w-weg" data-fiaon="portal-meilensteine">
                    <span className="gp-widget-auge">{w.wegAuge}</span>
                    {meilensteine.length ? (
                      <ol className="gp-meilen" aria-label={t.wegTitel}>
                        {meilensteine.map(({ x, stand }, i) => (
                          <li key={String(x.schluessel ?? i)} className={`gp-meilen-zeile ${stand === "jetzt" && !wegLaeuft ? "offen" : stand}`} style={{ ["--i" as any]: i }} aria-current={stand === "jetzt" ? "step" : undefined}>
                            <span className="gp-meilen-zeichen" aria-hidden="true">{stand === "fertig" ? <i className="gp-hk" /> : null}</span>
                            <span className="gp-meilen-text">{alltag(x)}<span className="gp-sr"> · {stand === "jetzt" && !wegLaeuft ? w.alsNaechstes : w.etappeStand[stand === "jetzt" ? "jetzt" : stand]}</span></span>
                            <span className="gp-meilen-wann" aria-hidden={stand === "fertig" ? undefined : true}>{stand === "fertig" ? tagMonat(x.datum) : stand === "jetzt" ? (wegLaeuft ? w.laeuft : w.alsNaechstes) : ""}</span>
                          </li>
                        ))}
                      </ol>
                    ) : <p className="gp-w-ruhe">{a.status === "offen" ? w.wegStartet : w.naechsterLeer}</p>}
                    <button type="button" className="gp-w-link" onClick={() => geh("fahrplan")}>{w.wegAnsehen}</button>
                  </div>
                  {ap && (
                    <div className="gp-widget gp-w-kontakt">
                      {/* E-645: dieselbe Ordnung wie die beiden Kacheln daneben — Augenzeile oben, Inhalt, Knopf unten. */}
                      <span className="gp-widget-auge">{w.rolle}</span>
                      <div className="gp-w-wer">
                        {ap.bild ? <img src={ap.bild} alt="" title={ap.bildKi ? KI_PORTRAIT_HINWEIS[s === "en" ? "en" : "de"] : undefined} /> : <span className="gp-w-mono" aria-hidden="true">{(ap.vorname || ap.name || "F").slice(0, 1)}</span>}
                        <div><b>{ap.name}</b>
                          {ap.bildKi && <small className="gp-w-ki">{KI_PORTRAIT_HINWEIS[s === "en" ? "en" : "de"]}</small>}
                          {/* E-585 (18.12.2026): unsere Hotlines — ein Tipp ruft an. */}
                          <small className="gp-w-tel"><HotlineNummern en={s === "en"} /></small></div>
                      </div>
                      <button type="button" className="gp-w-knopf" onClick={() => geh("anfragen", "schreiben")}>{w.nachricht}</button>
                    </div>
                  )}
                </div>
              </section>

              {/* ── Weitere Schritte (E-452): der erste Schritt steht schon oben unter „Für Sie“ — hier nur, was danach kommt.
                    Ist nichts weiter zu tun und kein Termin da, entfällt der Abschnitt (oben steht schon „Sie müssen gerade nichts tun.“). ── */}
              {(tunWeiter.length > 0 || !!(sg && (sg.zeile || sg.satz))) && (
              <section id="gp-tun" className="gp-abschnitt">
                <h2 className="gp-h2">{tunWeiter.length ? w.tunWeiter : w.termin}</h2>
                {tunWeiter.length > 0 && (
                  <div className="gp-tun">
                    {tunWeiter.map((x, i) => (
                      <div key={x.key} className={`gp-tun-karte ${x.ton}`} style={{ ["--i" as any]: i }}>
                        <div><b>{feinstrich(x.titel)}</b><p>{feinstrich(x.text)}</p></div>
                        {x.href ? <a className="gp-knopf" href={x.href}>{x.knopf}</a>
                          : x.aktion ? <button type="button" className="gp-knopf" onClick={x.aktion}>{x.knopf}</button> : null}
                      </div>
                    ))}
                  </div>
                )}
                {sg && sg.zeile && (
                  <div className="gp-termin">
                    <div><b>{sg.titel}: {sg.zeile}</b>{sg.wie && <small>{feinstrich(sg.wie)}</small>}</div>
                    <div className="gp-termin-wege">
                      {sg.kalenderUrl && <a className="gp-knopf leise" href={sg.kalenderUrl}>{sg.texte.kalender}</a>}
                      {sg.googleUrl && <a className="gp-knopf leise" href={sg.googleUrl} target="_blank" rel="noopener">{sg.texte.google}</a>}
                      {sg.verschiebenUrl && <a className="gp-knopf leise" href={sg.verschiebenUrl}>{sg.texte.verschieben}</a>}
                    </div>
                  </div>
                )}
                {sg && !sg.zeile && sg.satz && <p className="gp-leise">{feinstrich(sg.satz)}</p>}
              </section>
              )}

              {/* ── Ihr Büro: Nummer, Konto & Karten, Adressen & Post, Fristen, Dokumente, Dienste — jede Kachel klickbar ── */}
              <section className="gp-abschnitt gp-buero" aria-label={w.bueroTitel}>
                <h2 className="gp-h2">{w.bueroTitel}</h2>
                <p className="gp-lead">{w.bueroLead}</p>
                <div className="gp-buero-raster">
                  <button type="button" className="gp-buero-kachel nummer" onClick={() => geh("adressen")} data-fiaon="buero-nummer">
                    <span className="gp-auge">{w.kachel.nummer}</span>{kurz.nummer && <em className="gp-buero-kurz">{kurz.nummer}</em>}
                    {gp.usTelefon ? <b className="gp-nummer">{stationTelefonText(gp.usTelefon)}</b> : <span className="gp-leise">{w.adresseFolgt}</span>}
                    <span className="gp-buero-fuss">{w.seiten.adressen}</span>
                  </button>
                  <button type="button" className="gp-buero-kachel" onClick={() => geh("kapital")} data-fiaon="buero-konto">
                    <span className="gp-auge">{w.kachel.konto}</span>{kurz.konto && <em className="gp-buero-kurz">{kurz.konto}</em>}
                    <span className="gp-buero-zeile">{gp.kontoEroeffnetAm ? w.kontoEroeffnet(tagKurz(gp.kontoEroeffnetAm)) : hatBankverbindung ? w.kontoDa : kontoSatz}</span>
                    {/* E-553: die Bank und die Maske der Kontonummer — nie die Nummer selbst. */}
                    {(gp.kontoBank || gp.kontoNummerMaske) && <span className="gp-buero-zeile gp-buero-bank" data-fiaon="buero-konto-maske">{[gp.kontoBank, gp.kontoNummerMaske].filter(Boolean).join(" · ")}</span>}
                    {kachelKarten.length ? <ul className="gp-buero-liste">{kachelKarten.map((k) => <li key={k.id}><span>{kapitalName(k)}</span><em>{[k.statusText, k.betragCents != null ? globalUsd(k.betragCents, s) : ""].filter(Boolean).join(" · ")}</em></li>)}</ul> : <span className="gp-leise">{w.kartenLeer}</span>}
                    <span className="gp-buero-fuss">{w.seiten.kapital}</span>
                  </button>
                  <button type="button" className="gp-buero-kachel" onClick={() => geh(hatAdressen ? "adressen" : "post")} data-fiaon="buero-adressen">
                    <span className="gp-auge">{w.kachel.adressen}</span>{kurz.adressen && <em className="gp-buero-kurz">{kurz.adressen}</em>}
                    <span className="gp-buero-zeile"><small>{w.geschaeft}</small>{gp.usAdresse ? String(gp.usAdresse).split("\n")[0] : w.adresseFolgt}</span>
                    {gp.privatAdresse && <span className="gp-buero-zeile"><small>{w.privat}</small>{String(gp.privatAdresse).split("\n")[0]}</span>}
                    <span className="gp-buero-zeile"><small>{w.seiten.post}</small>{w.postZahl(post.length, postNeu.length)}</span>
                    <span className="gp-buero-fuss">{w.oeffnenPfeil}</span>
                  </button>
                  <button type="button" className="gp-buero-kachel" onClick={() => geh("steuern")} data-fiaon="buero-fristen">
                    <span className="gp-auge">{w.kachel.fristen}</span>{kurz.fristen && <em className="gp-buero-kurz">{kurz.fristen}</em>}
                    {naechsteFristen.length ? <ul className="gp-buero-liste">{naechsteFristen.map((f) => <li key={f.id}><span>{satz(f.titel)}</span><em>{w.inTagen(tageBis(f.faelligAm))}</em></li>)}</ul> : <span className="gp-leise">{a.status === "offen" ? w.fristenNachZahlung : w.fristenLeer}</span>}
                    <span className="gp-buero-fuss">{w.seiten.steuern}</span>
                  </button>
                  <button type="button" className="gp-buero-kachel" onClick={() => geh("tresor")} data-fiaon="buero-dokumente">
                    <span className="gp-auge">{w.kachel.dokumente}</span>{kurz.dokumente && <em className="gp-buero-kurz">{kurz.dokumente}</em>}
                    {tresorDoks.length ? <ul className="gp-buero-liste">{tresorDoks.slice(0, 3).map((d) => <li key={d.id}><span>{satz(String(d.titel || d.artText || d.name))}</span><em>{tagKurz(d.am)}</em></li>)}</ul> : <span className="gp-leise">{w.dokumenteLeer}</span>}
                    <span className="gp-buero-fuss">{w.seiten.tresor}</span>
                  </button>
                  <button type="button" className="gp-buero-kachel" onClick={() => geh("dienste")} data-fiaon="buero-dienste">
                    <span className="gp-auge">{w.kachel.dienste}</span>{kurz.dienste && <em className="gp-buero-kurz">{kurz.dienste}</em>}
                    {gebuchteDienste.length ? <ul className="gp-buero-liste">{gebuchteDienste.slice(0, 3).map((d) => <li key={d.id}><span>{globalZusatz(d.key)![s].titel}</span><em>{ZUSATZ_WOERTER[s].statusKurz[d.status as keyof typeof ZUSATZ_WOERTER.de.statusKurz]}</em></li>)}</ul> : <span className="gp-leise">{w.diensteLeer}</span>}
                    <span className="gp-buero-fuss">{ZUSATZ_WOERTER[s].titel}</span>
                  </button>
                </div>
              </section>

              {/* ── E-507: Ihre Partnerschaft — Empfehlungen eintragen und Provision sehen (führt auf die Partnerseite) ── */}
              {a.partnerschaft && (() => {
                const ps = a.partnerschaft as KoopPartnerschaftPortal; const pw = KOOP_PARTNERSCHAFT_PORTAL[s]; const aktiv = ps.stand === "aktiv";
                return (
                  <section className="gp-abschnitt" aria-label={pw.auge} data-fiaon="portal-partnerschaft">
                    <a className="gp-karte gp-karte-klick" href={ps.link}>
                      <span className="gp-auge">{pw.auge}</span>
                      <b className="gp-karte-gross">{aktiv ? pw.aktivTitel(ps.empfehlungen) : pw.offenTitel}</b>
                      <span className="gp-leise">{aktiv ? pw.aktivText(koopProzentText(ps.prozent)) : pw.offenText(koopProzentText(ps.prozent))}</span>
                      <span className="gp-buero-fuss">{aktiv ? pw.aktivKnopf : pw.offenKnopf}</span>
                    </a>
                  </section>
                );
              })()}

              {/* ── Zuletzt passiert (drei Zeilen, auf Wunsch alle) ── */}
              <section className="gp-abschnitt gp-zuletzt" aria-label={w.zuletzt}>
                <h2 className="gp-h2">{w.zuletzt}</h2>
                {(a.verlauf ?? []).length === 0 ? <p className="gp-leise">{t.verlaufLeer}</p> : (
                  <>
                    <ol className="gp-verlauf kurz">
                      {/* E-544: derselbe Satz am selben Tag steht nur einmal da. */}
                      {(a.verlauf as T[]).filter((v, i, l) => l.findIndex((x) => x.text === v.text && String(x.am).slice(0, 10) === String(v.am).slice(0, 10)) === i).slice(0, verlaufAlle ? 200 : 3).map((v, i) => <li key={i}><time dateTime={v.am}>{tagKurz(v.am)}</time><span>{feinstrich(v.text)}</span></li>)}
                    </ol>
                    {(a.verlauf as T[]).length > 3 && <button type="button" className="gp-link" onClick={() => setVerlaufAlle((x) => !x)}>{verlaufAlle ? w.weniger : w.alleZeigen} <ChevronDown size={14} style={{ transform: verlaufAlle ? "rotate(180deg)" : "none" }} /></button>}
                  </>
                )}
              </section>
            </>
          ) : (
            <>
              {/* Der Raum der Seite: das Bild reicht hinter das Menü, darin nur der Titel und ein Satz. */}
              <header className="gp-seitenkopf">
                <img key={raum[0]} className="gp-raum" src={`/felder/${raum[0]}.webp`} srcSet={`/felder/${raum[0]}-s.webp 960w, /felder/${raum[0]}.webp 2200w`} sizes="(max-width: 600px) 150vw, 100vw"
                  width={2200} height={1238} alt="" decoding="async" style={{ objectPosition: raum[1] }} />
                <div className="gp-seitenkopf-text">
                  <h1>{seite === "dienste" ? ZUSATZ_WOERTER[s].titel : w.seiten[seite]}</h1>
                  {kopfSatz[seite] && <p>{feinstrich(kopfSatz[seite])}</p>}
                </div>
              </header>
              {seite === "fahrplan" && (
                <div className="gp-haupt">
                  {/* ── Ihr Weg: je Kapitel ein Blatt, links Titel und Stand, rechts die Schritte an einer Linie ── */}
                  <div id="gp-fahrplan" className="gp-fahrplan">
                    {[1, 2, 3, 4].map((nr) => {
                      const e = (a.etappen ?? []).find((x: T) => x.nr === nr);
                      const liste = sichtbareSchritte.filter((x) => x.etappe === nr);
                      if (!e || (!liste.length && !e.imPaket)) return null;
                      const st = standAnzeige(e);
                      return (
                        <section key={nr} className={`gp-abschnitt gp-kapitel ${st}${e.imPaket === false ? " ausserhalb" : ""}`}>
                          <div className="gp-kapitel-kopf">
                            <h2 className="gp-h2">{e.titel}</h2>
                            <p className="gp-kapitel-stand">{w.etappeStand[st]}{e.stand === "jetzt" && e.seit ? ` · ${t.seit(tagKurz(e.seit))}` : ""}</p>
                            {e.text && <p className="gp-kapitel-text">{feinstrich(e.text)}</p>}
                          </div>
                          <ul className="gp-schritte">
                            {liste.map((x) => (
                              <li key={x.schluessel} className={`gp-schritt ${x.status}`}>
                                <span className="gp-schritt-zeichen" aria-hidden="true">
                                  {/* E-452: Stand ohne Icon — gezeichneter Haken = erledigt, Puls = läuft, feiner Ring = kommt noch. */}
                                  {x.status === "erledigt" ? <i className="gp-hk" /> : x.status === "in_arbeit" || x.status === "beantragt" ? <span className="gp-puls" /> : null}
                                </span>
                                <h3>{alltag(x)}</h3>
                                {/* E-452: „offen“ sagt schon der leere Ring — die Zeile steht nur bei „läuft“ und „erledigt“ (mit Datum). */}
                                {x.status !== "offen" && <p className="gp-schritt-stand">{(x.status === "in_arbeit" || x.status === "beantragt" ? w.stand[x.status] : stationStatusName(x.schluessel, x.status, s) ?? w.stand[x.status] ?? x.status)}{x.datum ? ` · ${tagKurz(x.datum)}` : x.beantragtAm && x.status === "beantragt" ? ` · ${tagKurz(x.beantragtAm)}` : ""}</p>}
                                <div className="gp-schritt-mehr">
                                  <p className={x.hinweis ? "gp-schritt-hinweis" : "gp-schritt-text"}>{feinstrich(String(x.hinweis || x.text || ""))}</p>
                                  {(() => {
                                    // 22.10.2026: die echten Werte der Station — EIN, ITIN (maskiert, „Anzeigen“), D-U-N-S, Nummer, Adressen, Konto, Karten.
                                    const sw = stationWerte(x.schluessel);
                                    if (!sw.zeilen.length && !sw.kapital.length) return null;
                                    // 02.01.2027: Erledigtes zeigt Schritt und Datum, die Angaben klappen auf; beim laufenden Schritt stehen sie offen da.
                                    return (
                                      <details className="gp-angaben" open={x.status === "in_arbeit" || x.status === "beantragt"}>
                                        <summary>{w.angaben}</summary>
                                        <dl className="gp-werte" data-fiaon={`station-werte-${x.schluessel}`}>
                                          {sw.zeilen.map(wertZeile)}
                                          {sw.kapital.map((k) => <div key={k.id} className="gp-wert"><dt>{kapitalName(k)}</dt><dd><span>{kapitalZeile(k).replace(`${kapitalName(k)} · `, "")}</span></dd></div>)}
                                        </dl>
                                        {x.schluessel === "itin" && itinFehler && <p className="gp-meldung schlecht" role="alert">{itinFehler}</p>}
                                        {x.schluessel === "konto" && kontoNrFehler && <p className="gp-meldung schlecht" role="alert">{kontoNrFehler}</p>}
                                      </details>
                                    );
                                  })()}
                                  {/* E-424: die Kontaktperson ist der Kunde selbst (bzw. ein Gesellschafter) — der Satz kommt aus GLOBAL_AGENT, mit dem Bundesstaat der Gesellschaft. */}
                                  {/* E-544: nur, wo eine Kontaktperson hinterlegt ist (Wyoming: immer) — in Florida stehen Mitglieder im öffentlichen Register, dort wäre der Satz falsch. */}
                                  {x.schluessel === "agent" && !/^(FL|FLORIDA)$/i.test(String(g.bundesstaat ?? "")) && (/^(WY|WYOMING)?$/i.test(String(g.bundesstaat ?? "")) || !!gp.kontaktperson) && <p className="gp-schritt-text">{feinstrich(globalAgentKontakt(s, g.bundesstaat))}</p>}
                                  {x.schluessel === "kreditrahmen" && !a.angebot && stationWerte("kreditrahmen").kapital.length > 0 && <p className="gp-schritt-text">{feinstrich(GLOBAL_ETAPPE_FUSSNOTE[s])}</p>}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </section>
                      );
                    })}
                  </div>
                  <div className="gp-neben">
                    <button type="button" className="gp-karte gp-karte-klick" onClick={() => geh("gesellschaft")}>
                      <span className="gp-auge">{w.gesellschaftTitel}</span>
                      <b className="gp-karte-gross">{g.name || w.gesellschaftOhneName}</b>
                      <span className="gp-leise">{kachelSatz("gesellschaft")}</span>
                      <span className="gp-buero-fuss">{w.seiten.gesellschaft}</span>
                    </button>
                    {hatAdressen && (
                      <button type="button" className="gp-karte gp-karte-klick" onClick={() => geh("adressen")}>
                        <span className="gp-auge">{w.seiten.adressen}</span>
                        <b className="gp-karte-gross">{gp.usTelefon ? stationTelefonText(gp.usTelefon) : String(gp.usAdresse ?? gp.privatAdresse ?? gp.agentAdresse ?? "").split("\n")[0]}</b>
                        <span className="gp-leise">{[gp.usAdresse ? w.geschaeft : "", gp.privatAdresse ? w.privat : "", !gp.usAdresse && gp.agentAdresse ? w.agentPost : ""].filter(Boolean).join(" · ") || w.kachel.nummer}</span>
                        <span className="gp-buero-fuss">{w.oeffnenPfeil}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
              {seite === "gesellschaft" && (
                <div className="gp-spalten">
                  {/* Das Stammblatt: oben der Name, darunter Nummern und Daten, jede Zeile zum Kopieren. */}
                  <section className="gp-abschnitt gp-stamm" data-fiaon="portal-gesellschaft" aria-label={w.stammTitel}>
                    <div className="gp-stamm-kopf">
                      <h2 className="gp-stamm-name">{g.name || w.gesellschaftOhneName}</h2>
                      {g.name && <button type="button" className="gp-kopie" onClick={() => kopieren(g.name, "name")} aria-label={`${w.kopieren}: ${g.name}`}>{kopiert === "name" ? w.kopiert : w.kopieren}</button>}
                    </div>
                    <dl className="gp-werte gross">
                      {(["eingetragen", "ein", "itin", "duns", "agent"] as const).flatMap((k) => stationWerte(k).zeilen).filter((z) => z.key !== "name").map(wertZeile)}
                      {g.form && wertZeile({ key: "form", titel: w.felder.form, wert: g.form })}
                      {/* E-571: Mandat ohne Rechnung — die Gesellschafter mit ihren Anteilen (nur Name und Anteil). */}
                      {((a.gesellschafter ?? []) as T[]).length > 0 && wertZeile({ key: "gesellschafter", titel: pm.gesellschafter, wert: ((a.gesellschafter ?? []) as T[]).map((x) => `${x.name} (${privatAnteilText(Number(x.anteil), s)})`).join(" · ") })}
                      {!gp.itinVorhanden && g.itinStand && wertZeile({ key: "itinstand", titel: w.felder.itin, wert: w.itin[g.itinStand] ?? g.itinStand })}
                    </dl>
                    {itinFehler && <p className="gp-meldung schlecht" role="alert">{itinFehler}</p>}
                    {!g.name && !gp.ein && <p className="gp-leise">{w.gesellschaftLeer}</p>}
                    {gp.hinweis && <p className="gp-satz klein">{feinstrich(String(gp.hinweis))}</p>}
                  </section>
                  <aside className="gp-seite">
                    <button type="button" className="gp-karte gp-karte-klick" onClick={() => geh("fahrplan")}>
                      <span className="gp-auge">{w.wegAuge}</span>
                      <b className="gp-karte-gross">{wegKurz}</b>
                      <span className="gp-leise">{w.karteWeg.text}</span>
                      <span className="gp-buero-fuss">{w.zumFahrplan}</span>
                    </button>
                    {hatAdressen && (
                      <button type="button" className="gp-karte gp-karte-klick" onClick={() => geh("adressen")}>
                        <span className="gp-auge">{w.seiten.adressen}</span>
                        {gp.usTelefon && <b className="gp-karte-gross">{stationTelefonText(gp.usTelefon)}</b>}
                        {gp.usAdresse && <span className="gp-leise gp-zeilen">{gp.usAdresse}</span>}
                        <span className="gp-buero-fuss">{w.oeffnen}</span>
                      </button>
                    )}
                  </aside>
                </div>
              )}
              {seite === "adressen" && (
                <div className="gp-haupt">
                  <section className="gp-abschnitt" data-fiaon="portal-adressen">
                    {!hatAdressen ? (
                      <p className="gp-leer">{w.adressenLeer}</p>
                    ) : (
                      <div className="gp-adressen">
                        {gp.usTelefon && (
                          <div className="gp-adresse nummer">
                            <span className="gp-auge">{w.kachel.nummer}</span>
                            <b className="gp-nummer">{stationTelefonText(gp.usTelefon)}</b>
                            <div className="gp-adresse-wege">
                              <a className="gp-knopf leise" href={`tel:${gp.usTelefon}`}>{w.anrufen}</a>
                              <button type="button" className="gp-kopie" onClick={() => kopieren(gp.usTelefon!, "tel")} aria-label={`${w.kachel.nummer}: ${kopiert === "tel" ? w.kopiert : w.kopieren}`}>{kopiert === "tel" ? w.kopiert : w.kopieren}</button>
                            </div>
                          </div>
                        )}
                        {([["usAdresse", w.geschaeft], ["privatAdresse", w.privat], ["agentAdresse", w.agentPost]] as const).map(([k, titel]) => gp[k] ? (
                          <div key={k} className="gp-adresse">
                            <span className="gp-auge">{titel}</span>
                            <address>{gp[k]}</address>
                            <button type="button" className="gp-kopie" onClick={() => kopieren(String(gp[k]), k)} aria-label={`${titel}: ${kopiert === k ? w.kopiert : w.kopieren}`}>{kopiert === k ? w.kopiert : w.kopieren}</button>
                          </div>
                        ) : null)}
                        {!gp.privatAdresse && dienstFrei("wohnadresse") && (
                          <button type="button" className="gp-adresse leer" onClick={() => geh("dienste")}>
                            <span className="gp-auge">{w.privat}</span>
                            <span className="gp-leise">{feinstrich(globalZusatz("wohnadresse")![s].kurz)}</span>
                            <span className="gp-buero-fuss">{ZUSATZ_WOERTER[s].titel}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </section>
                </div>
              )}
              {seite === "tresor" && <div className="gp-haupt">
          {/* ── Tresor ── */}
          <section id="gp-tresor" className="gp-abschnitt">
            {/* E-534 (Justins Wahl „Sprung-Knopf oben“): Der Upload bleibt unter den Dokumenten; der Knopf oben springt hin. */}
            <div className="gp-kopfzeile">
              <div className="gp-mappen" role="tablist" aria-label={w.seiten.tresor} onKeyDown={reiterTasten}>
                <button type="button" role="tab" aria-selected={mappe === "alle"} className={mappe === "alle" ? "an" : ""} onClick={(e) => { setMappe("alle"); reiterZeigen(e); }}>{w.alle}</button>
                {mappen.map((m) => (
                  <button key={m.key} type="button" role="tab" aria-selected={mappe === m.key} className={mappe === m.key ? "an" : ""} onClick={(e) => { setMappe(m.key); reiterZeigen(e); }}>
                    {m.titel}<i>{m.zahl}</i>
                  </button>
                ))}
              </div>
              {darfHochladen && <button type="button" className="gp-knopf" onClick={() => springeZu("ablage")} data-fiaon="tresor-zum-upload">{w.hochladenTitel}</button>}
            </div>
            <TresorKarten key={mappe} karten={tresorKarten} gruppen={tresorGruppen} mappe={mappe}
              texte={{ was: w.erklWas, wofuer: w.erklWofuer, oeffnen: w.dokOeffnen, info: w.erklInfo, archivTitel: w.archivTitel, archivText: w.archivText, archivZeigen: w.archivZeigen, archivVerbergen: w.archivVerbergen }}
              leer={<p className="gp-leer">{w.leerMappe}</p>} />

            {darfHochladen ? (
              <div id="gp-ablage" ref={ablageRef} className={`gp-ablage${zieht ? " zieht" : ""}${ablageBlick ? " gp-ablage-blick" : ""}`} data-fiaon="tresor-upload"
                   onDragOver={(e) => { e.preventDefault(); setZieht(true); }} onDragLeave={() => setZieht(false)}
                   onDrop={(e) => { e.preventDefault(); setZieht(false); const f = e.dataTransfer.files?.[0]; if (f) setDatei(f); }}>
                <b className="gp-ablage-titel">{w.hochladenTitel}</b>
                {(fehlend.length > 0 || nachreichen.length > 0) && (
                  <ul className="gp-fehlt">
                    {fehlend.map((u: T) => (
                      <li key={u.art}><button type="button" className={art === u.art ? "an" : ""} onClick={() => setArt(u.art)}>{u.titel}</button></li>
                    ))}
                    {nachreichen.filter((x) => erlaubt(x.art) && !fehlend.some((u: T) => u.art === x.art)).map((x) => (
                      <li key={`n${x.art}`}><button type="button" className={art === x.art ? "an" : ""} onClick={() => setArt(x.art)}>{x.titel}</button></li>
                    ))}
                  </ul>
                )}
                {grundFuerArt && <p className="gp-meldung" role="note">{w.neuGrund(grundFuerArt)}</p>}
                <label className="gp-ablage-feld">
                  <span>{datei ? <b>{datei.name}</b> : w.hochladenFeld}</span>
                  <small>{w.hochladenKlein}</small>
                  <input type="file" accept=".pdf,.jpg,.jpeg,.png,.heic,application/pdf,image/jpeg,image/png,image/heic" onChange={(e) => setDatei(e.target.files?.[0] ?? null)} />
                </label>
                <div className="gp-ablage-zeile">
                  <label className="gp-feldname">{w.art}
                    <select className="gp-eingabe" value={art} onChange={(e) => setArt(e.target.value)}>
                      {(a.dokumentArten ?? []).map((x: T) => <option key={x.art} value={x.art}>{x.titel}</option>)}
                    </select>
                  </label>
                  <button type="button" className="gp-knopf" disabled={!datei || laedtHoch || vorschau} onClick={hochladen}>
                    {laedtHoch ? w.laedt : w.hochladen}
                  </button>
                </div>
                {uploadMeldung && <p className={`gp-meldung ${uploadMeldung.gut ? "gut" : "schlecht"}`} role="status">{uploadMeldung.text}</p>}
              </div>
            ) : (
              <p className="gp-leise gp-hinweis-zeile" data-fiaon="tresor-upload-gesperrt">{t.uploadGesperrt}</p>
            )}
          </section>

              </div>}
              {seite === "post" && <div className="gp-haupt">
          {/* ── Post ── */}
          <section id="gp-post" className="gp-abschnitt">
            {post.length === 0 ? <p className="gp-leer">{w.postLeer}</p> : (
              <div className="gp-briefe">
                {post.map((d) => (
                  <a key={d.id} className={`gp-brief${d.gelesen ? "" : " neu"}`} href={mitToken(`/dokument/${encodeURIComponent(String(d.id))}`)} target="_blank" rel="noopener" onClick={() => setTimeout(() => void laden(), 1200)}>
                    <span className="gp-umschlag" aria-hidden="true" />
                    <div><b>{d.post?.absender || d.titel || d.artText}</b><small>{w.eingang} {tag(d.post?.eingangAm || d.am)}</small></div>
                    {!d.gelesen && <span className="gp-marke blau">{w.neu}</span>}
                    <span className="gp-brief-los" aria-hidden="true">{w.dokOeffnen}</span>
                  </a>
                ))}
              </div>
            )}
            {postLaeuft && <p className="gp-leise gp-fussnote">{feinstrich(w.postLead)}</p>}
          </section>

              </div>}
              {seite === "anfragen" && (
                <div className="gp-spalten">
                  <main className="gp-haupt">
          {/* ── Anfragen ── */}
          <section id="gp-anfragen" className="gp-abschnitt">
            <div className="gp-faden" ref={fadenRef}>
              {nachrichten.length === 0 && <p className="gp-leer">{w.anfragenLeer}</p>}
              {/* E-604 (19.12.2026): Schreibt jemand anderes als die Ansprechperson, steht vorher „Name ist dem Chat beigetreten“;
                  **so** wird in Antworten von FIAON fett (nie rohes HTML). Regeln: shared/fiaon-global-faden.ts. */}
              {nachrichten.map((n, i) => (
                <Fragment key={n.id}>
                  {beitritte.has(String(n.id)) && <p className="gp-beitritt" role="note">{beitrittSatz(beitritte.get(String(n.id))!, s === "en")}</p>}
                  <div className={`gp-blase ${n.von}`}>
                    {/* Das Gesicht steht am Anfang jeder Folge von Antworten derselben Person. */}
                    {n.von === "fiaon" && (nachrichten[i - 1]?.von !== "fiaon" || nachrichten[i - 1]?.autor !== n.autor) && (ap?.bild && n.autor === ap.name
                      ? <img className="gp-blase-bild" src={ap.bild} alt="" /> : <span className="gp-blase-bild" aria-hidden="true">{String(n.autor || "F").slice(0, 1)}</span>)}
                    <p>{n.von === "fiaon" ? textTeile(n.text).map((x, i) => (x.fett ? <strong key={i}>{x.t}</strong> : x.t)) : n.text}</p>
                    <small>{n.von === "kunde" ? w.sie : n.autor} · {zeit(n.am)}</small>
                  </div>
                </Fragment>
              ))}
            </div>
            <form className="gp-schreiben" onSubmit={senden}>
              <textarea ref={schreibFeld} className="gp-eingabe" value={text} maxLength={2000} rows={3} placeholder={w.platzhalter} onChange={(e) => setText(e.target.value)} aria-label={w.schreiben} data-fiaon="nachricht-feld" />
              <button type="submit" className="gp-knopf" disabled={sendet || !text.trim() || vorschau}>
                {sendet ? w.sendet : w.senden}
              </button>
            </form>
            {nMeldung && <p className={`gp-meldung ${nMeldung.gut ? "gut" : "schlecht"}`} role="status">{nMeldung.text}</p>}
          </section>

                  </main>
                  <aside className="gp-seite">
          <div className="gp-karte">
            <span className="gp-auge">{w.kontaktTitel}</span>
            {ap ? (
              <div className="gp-person">
                {ap.bild ? <img src={ap.bild} alt="" /> : <span className="gp-person-mono" aria-hidden="true">{(ap.vorname || ap.name || "F").slice(0, 1)}</span>}
                <div>
                  <b>{ap.name}</b>
                  {ap.email && <a href={`mailto:${ap.email}`}>{ap.email}</a>}
                  {ap.telefon && <a href={`tel:${String(ap.telefon).replace(/\s/g, "")}`}>{ap.telefon}</a>}
                  {ap.bildKi && <small className="gp-person-ki">{KI_PORTRAIT_HINWEIS[s === "en" ? "en" : "de"]}</small>}
                </div>
              </div>
            ) : <p className="gp-leise">{a.status === "offen" ? t.seiteAnsprechLeer : t.seiteAnsprechTeam}</p>}
            <button type="button" className="gp-knopf leise breit" onClick={() => springeZu("schreiben")}>{w.schreiben}</button>
            {/* E-585 (18.12.2026): Lieber sprechen? Alle Hotlines, ein Tipp ruft an. */}
            <p className="gp-tel-zeile"><span>{s === "en" ? "Prefer to talk? Call us: " : "Lieber sprechen? Rufen Sie uns an: "}</span><HotlineNummern en={s === "en"} /></p>
          </div>

                  </aside>
                </div>
              )}
              {seite === "kapital" && <div className="gp-haupt">
          {/* ── E-553: die US-Bankverbindung oben — alles an einem Ort, die Kontonummer nur maskiert („Anzeigen“) ── */}
          {hatBankverbindung && (
            <section className="gp-abschnitt gp-bank" data-fiaon="portal-bankverbindung" aria-label={w.bankTitel}>
              <h2 className="gp-h2">{w.bankTitel}</h2>
              <p className="gp-lead">{w.bankLead}</p>
              <dl className="gp-werte gross">
                {stationWerte("konto").zeilen.map((z) => wertZeile(z))}
              </dl>
              {kontoNrFehler && <p className="gp-meldung schlecht" role="alert">{kontoNrFehler}</p>}
            </section>
          )}
          {/* ── Banken & Kapital ── */}
          <section id="gp-kapital" className="gp-abschnitt">
            {kapital.length > 0 && <h2 className="gp-h2">{w.antraegeTitel}</h2>}
            {zugesagtCents > 0 && <div className="gp-summe"><small>{w.zugesagt}</small><b>{globalUsd(zugesagtCents, s)}</b></div>}
            {kapital.length === 0 ? <p className="gp-leer">{w.kapitalLeer}</p> : (
              <div className="gp-kapital">
                {kapital.map((k, i) => (
                  <div key={k.id} className={`gp-kapital-karte art-${k.art} st-${k.status}`} style={{ ["--i" as any]: i }}>
                    {k.institut && <small>{k.artText}</small>}
                    <b>{k.institut || k.artText}</b>
                    {k.produkt && <em>{k.produkt}</em>}
                    <div className="gp-kapital-fuss">
                      {k.betragCents != null && <strong>{globalUsd(k.betragCents, s)}</strong>}
                      <span className={`gp-marke st-${k.status}`}>{kapitalStand(k)}</span>
                    </div>
                    {k.hinweis && <p>{feinstrich(k.hinweis)}</p>}
                  </div>
                ))}
              </div>
            )}
          </section>

              </div>}
              {seite === "vertrag" && (
                <div className="gp-spalten">
                  <main className="gp-haupt">
          {/* ── Vertrag, Zahlungsplan, Garantie ── */}
          <section id="gp-vertrag" className="gp-abschnitt">
            <h2 className="gp-h2">{a.angebot ? (a.angebot.titel ?? ANGEBOT_MEIN_AUFTRAG.titel) : w.auftragTitel}</h2>
            {a.angebot?.ref && <p className="gp-ref-zeile">{a.angebot.ref}</p>}
            {a.angebot && (
              <>
                <ul className="gp-teile">
                  {(a.angebot.teile as T[]).map((x) => (
                    <li key={x.nr}>
                      <div><b>{x.titel}</b><small>{euroText(x.betragCents)}{x.hinweis ? ` · ${feinstrich(x.hinweis)}` : x.nr === 2 && x.stand === "noch nicht fällig" ? ` · ${feinstrich(ANGEBOT_MEIN_AUFTRAG.teil2Hinweis)}` : ""}</small></div>
                      <span className={`gp-marke ${x.stand === "bezahlt" ? "gruen" : "blau"}`}>{(s === "en" ? TEIL_STAND_EN[x.stand] : undefined) ?? ANGEBOT_MEIN_AUFTRAG.stand[x.stand] ?? x.stand}</span>
                    </li>
                  ))}
                </ul>
                <p className="gp-satz">{feinstrich(a.angebot.garantieSatz ? a.angebot.garantieSatz : a.angebot.garantieErfuelltAm ? ANGEBOT_MEIN_AUFTRAG.garantieErfuellt(a.angebot.garantieErfuelltAm) : a.angebot.erstattungAusgeloest ? ANGEBOT_MEIN_AUFTRAG.erstattung : a.angebot.fristBeginn && a.angebot.fristEnde ? ANGEBOT_MEIN_AUFTRAG.frist(a.angebot.fristBeginn, a.angebot.fristEnde) : ANGEBOT_MEIN_AUFTRAG.fristNochNicht)}</p>
              </>
            )}
            {a.stichtag && <p className="gp-satz">{t.stichtag}: <b>{tag(a.stichtag)}</b></p>}
            {/* E-334: Sofortstart zeigt die Wahl des Kunden — nie die Widerrufsfrist als Behauptung. */}
            {a.widerruf && (a.widerruf.sofortBeginn ? (
              <p className="gp-satz" data-fiaon="mein-auftrag-start-sofort"><b>{t.startSofort}</b> {a.status === "offen" ? t.startSofortOffen : t.startSofortLaeuft}</p>
            ) : (
              <p className="gp-satz">{t.widerrufBis}: <b>{tag(a.widerruf.fristEnde)}</b>{(a.status === "offen" || a.status === "bezahlt") && <> · {t.startNachFrist(tag(a.widerruf.startAb))}</>}</p>
            ))}
            {!hatAuftragsblock && <p className="gp-satz">{a.paketName} · {a.ref}</p>}
          </section>

          {/* ── 22.10.2026: die vollständige Akte — alle Rechnungen, alle Verträge, Unterschriften, alles als ZIP ── */}
          <section className="gp-abschnitt" data-fiaon="portal-rechnungen">
            <h2 className="gp-h2">{w.rechnungenTitel}</h2>
            {/* E-571: Mandat ohne Rechnung — ein ruhiger Satz statt „Noch keine Rechnung.“ (Rechnungen späterer Zusatzdienste stehen trotzdem darunter). */}
            {ohneRechnung ? <p className="gp-satz" data-fiaon="portal-ohne-rechnung">{pm.keineRechnung}</p> : <p className="gp-lead">{w.rechnungenLead}</p>}
            {rechnungen.length === 0 ? (ohneRechnung ? null : <p className="gp-leise">{w.rechnungenLeer}</p>) : (
              <ul className="gp-rechnungen">
                {rechnungen.map((r) => (
                  <li key={r.bestellRef} className={`st-${r.status}`}>
                    <div><b>{r.titel}</b><small>{[r.nummer, r.datum ? tagKurz(r.datum) : "",
                      // E-469: Teilzahlung — bezahlt, offen, bis wann.
                      r.teilBezahltCents ? (s === "en" ? `paid ${euroText(r.teilBezahltCents)}, outstanding ${euroText(r.offenCents)}${r.faelligAm ? ` by ${tagKurz(r.faelligAm)}` : ""}` : `bezahlt ${euroText(r.teilBezahltCents)}, offen ${euroText(r.offenCents)}${r.faelligAm ? ` bis ${tagKurz(r.faelligAm)}` : ""}`) : ""].filter(Boolean).join(" · ")}</small></div>
                    <span className="gp-betrag">{euroText(r.betragCents)}</span>
                    <span className={`gp-marke ${r.status === "bezahlt" ? "gruen" : r.status === "offen" ? "blau" : ""}`}>{r.statusText}</span>
                    <span className="gp-rechnung-wege">
                      {r.pdfUrl && <a className="gp-link" href={r.pdfUrl} target="_blank" rel="noopener">PDF</a>}
                      {r.zahlungsseite && <a className="gp-knopf klein" href={r.zahlungsseite}>{w.zurZahlung}</a>}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="gp-abschnitt" data-fiaon="portal-vertraege">
            <h2 className="gp-h2">{w.vertraegeTitel}</h2>
            {((akte.vertraege ?? []) as T[]).length === 0 && (a.angebotUnterlagen ?? []).length === 0 ? <p className="gp-leise">{w.vertraegeLeer}</p> : (
              <div className="gp-dokliste">
                {((akte.vertraege ?? []) as T[]).map((v) => <DokZeile key={v.key} titel={feinstrich(v.titel)} unter={feinstrich(v.unter ?? "")} href={v.url} los={w.dokOeffnen} />)}
                {zeilenNachweise()}
              </div>
            )}
          </section>
          {pflicht && (pflicht.eintraege ?? []).length > 0 && (
            <section className="gp-abschnitt" data-fiaon="portal-pflicht">
              <h2 className="gp-h2">{w.pflichtTitel}</h2>
              <p className="gp-lead">{pflicht.vollstaendig ? w.pflichtVoll : w.pflichtLead}</p>
              <ul className="gp-pflicht">
                {(pflicht.eintraege as T[]).map((e) => {
                  const d = doks.find((x) => x.id === e.dokumentId);
                  return (
                    <li key={e.key} className={`st-${e.stand}`}>
                      <span className="gp-pflicht-punkt" aria-hidden="true" />
                      <div><b>{e.titel}</b>{e.text && e.stand !== "unterschrieben" && <small>{feinstrich(e.text)}</small>}</div>
                      {e.stand === "wartet" && d ? <button type="button" className="gp-knopf klein" onClick={() => setDialog(d)}>{e.modus === "handschriftlich" ? HANDSCHRIFT_WOERTER[s].knopf : w.unterschreiben}</button>
                        : <span className={`gp-marke ${e.stand === "unterschrieben" ? "gruen" : ""}`}>{e.stand === "unterschrieben" ? (s === "en" ? "Signed" : "Unterschrieben") : (s === "en" ? "Being prepared" : "Wird vorbereitet")}</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

                  </main>
                  <aside className="gp-seite">
          <div className="gp-karte">
            <span className="gp-auge">{w.auftragTitel}</span>
            <p className="gp-paket">{a.paketName}</p>
            {preisText && !/^0\s?€$|^€\s?0$/.test(preisText.trim()) && <p className="gp-preis">{preisText}</p>}
            <dl className="gp-daten"><Zeile k={t.seiteReferenz} v={a.ref} /></dl>
            {/* E-407: Kapital-Angebot — Jahresbetreuung aus Ziffer 6 (verlängert sich, kündbar zum Jahresende), nicht der Paket-Satz. */}
            {a.angebot?.jahresZeile ? (
              <div className="gp-jahr"><b>{J.titel}</b><small>{feinstrich(a.angebot.jahresZeile)}</small></div>
            ) : a.jahresbetreuung ? (
              <div className="gp-jahr"><p>{feinstrich(J.gebucht)}</p><small>{feinstrich(J.bedingungen)}</small></div>
            ) : a.status !== "storniert" && !ohneRechnung && <p className="gp-leise">{feinstrich(t.jahrSpaeter(J.titel, J.preisZeile))}</p>}
            <p className="gp-leise klein">{feinstrich(a.angebot ? (a.angebot.seiteHinweis ?? ANGEBOT_MEIN_AUFTRAG.seiteHinweis) : t.seiteHinweis)}</p>
          </div>
          {akte.zipUrl && (
            <a className="gp-karte gp-karte-klick gp-zip" href={akte.zipUrl} data-fiaon="portal-zip">
              <b className="gp-karte-gross">{w.allesLaden}</b>
              <span className="gp-leise">{w.allesLadenText}</span>
              <span className="gp-buero-fuss">{w.zipLaden}</span>
            </a>
          )}
                  </aside>
                </div>
              )}
              {seite === "dienste" && (
                <div className="gp-haupt">
                  <Suspense fallback={<div className="gp-abschnitt"><Loader2 size={18} className="gp-dreht" /></div>}>
                    <GlobalDienste a={a} s={s} mitToken={mitToken} vorschau={vorschau} laden={laden} />
                  </Suspense>
                  {/* 22.10.2026: einmalige Leistungen außerhalb des Katalogs (Fast-Track, LLC-Gründung …) gehören auch zu „Ihre Dienste“. */}
                  {einzelLeistungen.length > 0 && (
                    <section className="gp-abschnitt gpd-abschnitt" data-fiaon="portal-einzelleistungen">
                      <h2 className="gp-h2">{w.weitereLeistungen}</h2>
                      <p className="gp-lead">{w.weitereLead}</p>
                      <ul className="gp-rechnungen">
                        {einzelLeistungen.map((r) => (
                          <li key={r.bestellRef} className={`st-${r.status}`}>
                            <div><b>{r.titel}</b><small>{[r.nummer, r.datum ? tagKurz(r.datum) : ""].filter(Boolean).join(" · ")}</small></div>
                            <span className="gp-betrag">{euroText(r.betragCents)}</span>
                            <span className={`gp-marke ${r.status === "bezahlt" ? "gruen" : r.status === "offen" ? "blau" : ""}`}>{r.statusText}</span>
                            <span className="gp-rechnung-wege">{r.pdfUrl && <a className="gp-link" href={r.pdfUrl} target="_blank" rel="noopener">PDF</a>}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </div>
              )}
              {(seite === "strategie" || seite === "recht" || seite === "steuern") && (
                <div className="gp-haupt">
                  {seite === "steuern" && (
          <section id="gp-fristen" className="gp-abschnitt">
            <h2 className="gp-h2">{w.fristenTitel}</h2>
            <p className="gp-lead">{w.fristenLead}</p>
            {(a.fristen ?? []).length === 0 ? <p className="gp-leise">{a.status === "offen" ? w.fristenNachZahlung : t.fristenLeer}</p> : (
              <ul className="gp-fristen">
                {(a.fristen as T[]).map((f) => {
                  const tage = Math.round((new Date(f.faelligAm + "T12:00:00").getTime() - new Date(new Date().toDateString()).getTime() - 12 * 3600_000) / 86_400_000);
                  return (
                    <li key={f.id} className={f.erledigt ? "erledigt" : tage < 0 ? "faellig" : tage <= 30 ? "bald" : ""}>
                      <span className="gp-frist-datum"><b>{new Date(f.faelligAm + "T12:00:00").toLocaleDateString(loc, { day: "2-digit" })}</b><small>{new Date(f.faelligAm + "T12:00:00").toLocaleDateString(loc, { month: "short", year: "numeric" })}</small></span>
                      <div><b>{feinstrich(f.titel)}</b>{f.hinweis && <small>{feinstrich(f.hinweis)}</small>}</div>
                      <span className="gp-marke">{f.erledigt ? t.erledigt : tage < 0 ? w.ueber(-tage) : w.inTagen(tage)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

                  )}
                  <Suspense fallback={<div className="gp-abschnitt"><Loader2 size={18} className="gp-dreht" /></div>}>
                    <GlobalFach bereich={seite} a={a} s={s} mitToken={mitToken} vorschau={vorschau} laden={laden} geh={geh} />
                  </Suspense>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <footer className="gp-fuss">{w.fusszeile}</footer>

      {neuOffen && neuDaten && (
        <Suspense fallback={null}>
          <PortalNeuigkeiten liste={neuDaten.liste} weitere={neuDaten.weitere ?? 0} feier={neuDaten.feier} name={a.gruss?.nachname ? name : ""} s={s} vorschau={vorschau}
            onZu={() => { neuGesehen(); setNeuOffen(false); }}
            onZiel={(z: GlobalNeuigkeitZiel) => { neuGesehen(); setNeuOffen(false); geh(z); }} />
        </Suspense>
      )}

      {/* 22.10.2026: Von Hand zu unterschreibende Formulare (IRS SS-4/8821) bekommen NIE ein Zeichenfeld — vier Schritte bis zum PDF-Scan. */}
      {dialog && dialog.unterschrift?.modus === "handschriftlich" && (
        <HandschriftDialog dok={dialog} s={s} vorschau={vorschau}
          titel={((pflicht?.eintraege ?? []) as T[]).find((e) => e.dokumentId === dialog.id)?.titel ?? (dialog.titel || dialog.artText)}
          oeffnenUrl={mitToken(`/dokument/${encodeURIComponent(String(dialog.id))}`)}
          sendenUrl={mitToken(`/unterschrift/${encodeURIComponent(String(dialog.id))}/scan`)}
          onFertig={() => void laden()} onZu={() => setDialog(null)} />
      )}
      {dialog && dialog.unterschrift?.modus !== "handschriftlich" && (
        <UnterschriftDigital dok={dialog} s={s} vorschau={vorschau}
          titel={((pflicht?.eintraege ?? []) as T[]).find((e) => e.dokumentId === dialog.id)?.titel ?? (dialog.titel || dialog.artText)}
          namen={(a.unterschriften?.[String(dialog.id)]?.namen as string[] | undefined) ?? (vollerName ? [vollerName] : [])}
          ansichtUrl={mitToken(`/unterschrift/${encodeURIComponent(String(dialog.id))}/ansicht`)}
          startUrl={mitToken(`/unterschrift/${encodeURIComponent(String(dialog.id))}/start`)}
          codeNeuUrl={mitToken(`/unterschrift/${encodeURIComponent(String(dialog.id))}/code-neu`)}
          sendenUrl={mitToken(`/unterschrift/${encodeURIComponent(String(dialog.id))}`)}
          onFertig={() => void laden()} onZu={() => setDialog(null)} />
      )}
    </div>
  );
}

// ── Der Firmenname als Bühne (E-452) ─────────────────────────────────────────
// Die WÖRTER steigen gestaffelt aus ihrer Maske (je Wort ~100 ms versetzt, 0,9 s, weich abgebremst) — wie Apple ganze
// Wörter zeigt, nicht Buchstabe für Buchstabe. Steht der Name, streicht EINMAL ein gleichmäßiger Lichtstrich über den
// ganzen Namen (eine deckungsgleiche zweite Lage mit EINEM Verlauf, kein Glanz je Buchstabe). Der Screenreader liest
// den Namen einmal (gp-sr). „Bewegung reduzieren“: alles sofort da, kein Schimmer (CSS).
// Lange Wörter: Die Schrift wird so klein, dass das längste Wort in eine Zeile passt (--lang), nie abgeschnitten.
// Die Choreografie läuft EINMAL je Besuch — wer von einer Unterseite zurückkommt, sieht den Namen still stehen.
let firmenNameGezeigt = false;
/** Der Stand eines Angebotsteils auf Englisch. Die deutschen Worte kommen aus dem Angebot selbst (ANGEBOT_MEIN_AUFTRAG). */
const TEIL_STAND_EN: Record<string, string> = { bezahlt: "paid", offen: "invoice open", "noch nicht fällig": "not yet due", entfallen: "no longer due", storniert: "cancelled", erstattet: "being refunded" };
/** Der Stand unter dem Namen: eine Zeile mit Punkten dazwischen. Reicht der Platz nicht, stehen zwei Zeilen da, und keine beginnt mit einem Punkt. */
function StandZeile({ status, text, chips }: { status: string; text: string; chips: string[] }) {
  const zeile = useRef<HTMLDivElement>(null);
  const inhalt = [text, ...chips].join("|");
  useLayoutEffect(() => {
    const e = zeile.current;
    if (!e) return;
    const messen = () => {
      e.classList.remove("zwei");
      const [erst, rest] = Array.from(e.children) as HTMLElement[];
      if (erst && rest && rest.offsetTop > erst.offsetTop + 6) e.classList.add("zwei");
    };
    messen();
    window.addEventListener("resize", messen);
    document.fonts?.ready?.then(messen).catch(() => undefined);
    return () => window.removeEventListener("resize", messen);
  }, [inhalt]);
  return (
    <div ref={zeile} className="gp-sperr-pillen">
      <span className={`gp-glaspille st-${status}`}>{text}</span>
      {chips.length > 0 && <span className="gp-sperr-rest">{chips.map((c) => <span key={c} className="gp-glaspille">{c}</span>)}</span>}
    </div>
  );
}
function FirmenName({ name }: { name: string }) {
  const woerter = name.trim().split(/\s+/).filter(Boolean);
  const lang = Math.max(1, ...woerter.map((x) => Array.from(x).length));
  const [still] = useState(() => firmenNameGezeigt);
  useEffect(() => { firmenNameGezeigt = true; }, []);
  const takt = 100; // ms je Wort
  const glanzAb = 120 + Math.max(0, woerter.length - 1) * takt + 780; // wenn das letzte Wort fast steht
  // Das Leerzeichen steht ZWISCHEN den Wörtern (in einem inline-block fiele es am Ende weg) — so bricht der Name nur dort um.
  const lage = (glanz: boolean) => woerter.map((wort, wi) => (
    <Fragment key={wi}>
      {wi > 0 ? " " : null}
      <span className="gp-name-wort">
        {glanz ? wort : <span className="gp-name-b" style={{ animationDelay: `${120 + wi * takt}ms` }}>{wort}</span>}
      </span>
    </Fragment>
  ));
  return (
    <h1 className={`gp-name${still ? " gp-name-still" : ""}`} data-fiaon="portal-firmenname" style={{ ["--lang" as any]: lang }}>
      <span className="gp-sr">{name}</span>
      <span className="gp-name-lage" aria-hidden="true">{lage(false)}</span>
      <span className="gp-name-lage gp-name-glanz" aria-hidden="true" style={{ animationDelay: `${glanzAb}ms` }}>{lage(true)}</span>
    </h1>
  );
}

// E-592: Reihenfolge der Tresor-Gruppen und -Reiter — die Gesellschaft zuerst (Justin: „gut, clean geordnet“).
const TRESOR_REIHENFOLGE = ["gesellschaft", "vertrag", "nachweise", "vollmacht", "bank", "kapital", "steuern", "identitaet", "unternehmen", "info", "sonstiges"] as const;

function DokZeile({ titel, unter, href, los, marke, aktion }: {
  titel: string; unter?: string; href: string; los: string; marke?: { text: string; ton: string }; aktion?: { text: string; los: () => void };
}) {
  return (
    <div className="gp-dok">
      <a className="gp-dok-text" href={href} target="_blank" rel="noopener"><b>{titel}</b>{unter && <small>{unter}</small>}</a>
      {marke && <span className={`gp-marke ${marke.ton}`}>{marke.text}</span>}
      {aktion ? <button type="button" className="gp-knopf klein" onClick={aktion.los}>{aktion.text}</button>
        : <a className="gp-dok-pfeil" href={href} target="_blank" rel="noopener" aria-label={`${titel} · ${los}`}>{los}</a>}
    </div>
  );
}

function Zeile({ k, v, kopie, kopiert, w }: { k: string; v?: string | null; kopie?: () => void; kopiert?: boolean; w?: typeof W.de }) {
  if (!v) return null;
  return (
    <div className="gp-zeile">
      <dt>{k}</dt>
      <dd>
        <span>{v}</span>
        {kopie && <button type="button" className="gp-kopie" onClick={kopie} aria-label={`${k}: ${kopiert ? (w?.kopiert ?? "Kopiert") : (w?.kopieren ?? "Kopieren")}`}>{kopiert ? (w?.kopiert ?? "Kopiert") : (w?.kopieren ?? "Kopieren")}</button>}
      </dd>
    </div>
  );
}

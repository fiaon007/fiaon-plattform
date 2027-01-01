// ═══════════════════════════════════════════════════════════════════════════
// WELCHE SEITE BEKOMMT WELCHEN AUFTAKT (E-542 Bau-3, A5 Zusammenbau, 03.12.2026)
//
// Justin zu V2 „Die Überfahrt“: „TOP!“ — und zu den Unterseiten: „Warum sehen alle anderen Seiten gleich aus?“ Hier steht für jede Seite
// der Vorlage ihre Szene auf der Karte (Kamera × Start × Ziel × Extra) und ihr EIN gläserner Gegenstand. Grundlage ist Tabelle 3.3 der
// Analyse (10_Nacharbeit/2026-12-01_Hero-V2-Einbau/analyse/3_unterseiten.md); jede Abweichung steht als kurzer Grund am Eintrag.
//
//   · Gesucht wird nach dem DEUTSCHEN Pfad. Englische Seiten tragen ihn im Feld `schwester` — eine eigene englische Liste gibt es nicht,
//     die Wörter kommen in der Sprache der Seite (Stationen aus ihren eigenen Etappen, Blätter aus i18n/global-auftakt-plan.ts).
//   · Stationen einer Bahn sind die Titel des ERSTEN Bausteins „etappen“ der Seite — so sind sie deutsch und englisch richtig und gleich lang.
//   · Nachbarn im Menü sehen verschieden aus: anderer Gegenstand UND andere Kamera (Leistungen · Für wen · Honorar und Ablauf · Wissen).
//   · A6 (04.12.2026): Kein Gegenstand steht mit demselben Inhalt auf mehr als zwei Seiten (und dann mit anderer Kamera) — vorher war der
//     Pflichtenring viermal Zeichen für Zeichen gleich, die Delaware-Urkunde fünfmal, die Linse neunmal. Der Ring hat je Seite einen Zustand,
//     Paare, Kasten und Glasplatten tragen den Wortlaut ihrer Seite, Wege verteilen sich auf Reiseweg, Treppe und Prüfliste.
//   · /business/privatpersonen läuft über die Startseite (business-privat.tsx) und bekommt kein Unterseiten-Motiv: auftaktPlan → null.
//   · Redaktionsartikel: ruhiger Atlas, Start nach dem Feld `land` (Österreich nie hervorgehoben — E-488, im Zweifel „dach“).
//   · Unbekannte Seiten (neu im Register): Rückfall je Seitenart, damit nie ein leerer Kopf entsteht.
//
// Harte Grenzen — am Ende für JEDEN Plan noch einmal durchgesetzt (grenzen()) und von scripts/pruef-auftakt.ts geprüft:
//   Österreich (AT): nur die Urkunde mit Siegel „ohne-beratung“ (§ 94 Z 74 GewO, E-439) — kein Honorar, kein Konto, keine Karte, kein Stapel.
//   Schweiz (CH): kein Konto, keine Karte (E-488).   „mandat“ (alle Honorarzeilen) nur auf /business/kosten.
//   Die Karte färbt Österreich nur auf der Österreich-Seite (start „at“).
// ═══════════════════════════════════════════════════════════════════════════
import { nachPunkt } from "@shared/fiaon-saetze-teilen";
import type { GlobalBlock, GlobalSeite } from "@shared/fiaon-global-seiten/typen";
import { feldPfade } from "@shared/fiaon-felder/pfade";
import { STAATEN_MIT_SEITE, staatAusPfad, staatKurzname } from "@shared/fiaon-global-seiten/us-staaten/liste";
import { GLOBAL_MENUE_GRUPPEN } from "@shared/fiaon-global-menue";
import { satzLand, type SatzLand } from "@shared/fiaon-global-saetze";
import { STAATEN_ANGEBOTEN, type AngebotenerStaat } from "@shared/fiaon-global-bundesstaaten";
import { UEBERFAHRT_STAATEN } from "@shared/fiaon-global-ueberfahrt";
import { AUFTAKT_PLAN_WOERTER } from "@/i18n/global-auftakt-plan";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { AuftaktGegenstand, AuftaktPlan, AuftaktSprache, AuftaktSzene } from "./typen";

/** Was ein Eintrag zum Bauen seines Gegenstands bekommt. */
interface Kontext { s: GlobalSeite; sp: AuftaktSprache; etappen: readonly string[]; w: (typeof AUFTAKT_PLAN_WOERTER)["de"] }
interface Eintrag { szene: AuftaktSzene; ding: (k: Kontext) => AuftaktGegenstand | null }

const sz = (kamera: AuftaktSzene["kamera"], start: AuftaktSzene["start"], ziel: AuftaktSzene["ziel"], extra?: AuftaktSzene["extra"]): AuftaktSzene =>
  (extra ? { kamera, start, ziel, extra } : { kamera, start, ziel });
const urkunde = (staat: AngebotenerStaat): AuftaktGegenstand => ({ art: "urkunde", staat, tippen: true });
const bahn = (form: "bogen" | "treppe" | "pruefliste", ende?: "urkunde" | "gesicht" | "karte") =>
  ({ etappen }: Kontext): AuftaktGegenstand => (ende ? { art: "bahn", stationen: etappen, form, ende } : { art: "bahn", stationen: etappen, form });

/** Die Titel des ersten Bausteins „etappen“ — die Stationen jeder Bahn. */
export function etappenTitel(s: GlobalSeite): string[] {
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "etappen" }> => x.typ === "etappen");
  return b ? b.etappen.map((e) => e.titel) : [];
}

/** Die Schlagworte (tag) eines Karten-Bausteins der Seite — z. B. die sechs Finanzierungswege ohne SBA (id „wege“). */
function kartenTags(s: GlobalSeite, id: string): string[] {
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "karten" }> => x.typ === "karten" && x.id === id);
  return b ? b.karten.flatMap((k) => (k.tag ? [k.tag] : [])) : [];
}

/** Die Gruppen der Wissen-Übersicht (Überschriften ihrer Verzeichnisse) — deutsch und englisch gleich viele. */
export function verzeichnisTitel(s: GlobalSeite): string[] {
  return s.bloecke.flatMap((b) => (b.typ === "verzeichnis" ? [b.h2] : []));
}

/**
 * Ebenen aus einer Kennziffer der Seite: „3 Ebenen = persönliche US-Bonität, Bonität der Firma, Sicherheiten“ (/business/wissen/us-funding),
 * „4 Grundlagen = Person, Guthaben, Umsatz oder Sicherheit“ (/business/wissen/finanzierungswege-usa) — deutsch und englisch.
 */
export function ebenenTitel(s: GlobalSeite): string[] {
  const z = s.ziffern?.find((x) => /^[34]\s/.test(x.wert));
  return z ? z.label.split(/,\s*|\s+(?:oder|or)\s+/).map((t) => t.charAt(0).toUpperCase() + t.slice(1)) : [];
}

/** Eine Spalte einer Tabelle der Seite (z. B. die Themen der Vor- und Nachteile) — Wortlaut der Seite. */
function tabellenSpalte(s: GlobalSeite, id: string, spalte: number): string[] {
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "tabelle" }> => x.typ === "tabelle" && x.id === id);
  return b ? b.zeilen.map((z) => z[spalte]) : [];
}
/** Der Kopf einer Tabelle (ohne die leere erste Zelle) — die drei Wege der Vergleichsseite. */
function tabellenKopf(s: GlobalSeite, id: string): string[] {
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "tabelle" }> => x.typ === "tabelle" && x.id === id);
  return b ? b.kopf.filter((k) => k.trim()) : [];
}
/** Die Namen vor dem Doppelpunkt in den Überschriften der Tabellen („Delaware: Gebühren und Fristen 2027“ → „Delaware“). */
function tabellenNamen(s: GlobalSeite): string[] {
  return s.bloecke.flatMap((b) => (b.typ === "tabelle" && b.h2.includes(":") ? [b.h2.split(":")[0].trim()] : []));
}
/** h2 und Lead eines Karten-Bausteins. */
function kartenKopf(s: GlobalSeite, id: string): { h2: string; lead: string } {
  const b = s.bloecke.find((x): x is Extract<GlobalBlock, { typ: "karten" }> => x.typ === "karten" && x.id === id);
  return { h2: b?.h2 ?? "", lead: b?.lead ?? "" };
}
/** Der letzte Satz eines Texts, ohne Schlusspunkt — für die gravierte Aufschrift eines Kastens. */
const letzterSatz = (t: string, punkt = true): string => { const x = nachPunkt(t.trim()).pop() ?? ""; return punkt ? x : x.replace(/\.$/, ""); };

// ═══ Der Plan je Seite (deutscher Pfad) — Reihenfolge wie im Menü ═══════════
const JE_PFAD: Readonly<Record<string, Eintrag>> = {
  // ── Leistungen: Urkunde · Belege · Unterlagen+Konto · Treppe zur Karte · Pflichtenring · Team ──
  /** Die drei Staaten erscheinen nacheinander, der Faden landet in Delaware — wie auf der Startseite, die Delaware als Beispiel zeigt; gewählt
   *  wird nie (A6: vorher landete er mitten im Land, während die Urkunde „State of Delaware“ sagte). */
  "/business/ein-itin": { szene: sz("totale", "dach", "usa"), ding: () => ({ art: "nummern", welche: ["ein", "itin"] }) },
  "/business/us-geschaeftskonto": { szene: sz("nah", "dach", "delaware"), ding: ({ w }) => ({ art: "stapel", blaetter: w.konto, dann: "konto" }) },
  /** EINE Karte am Ende eines Fadens mit vier Stationen — als Treppe aus Glas statt Linse, damit der Pflichtenring daneben im Menü anders aussieht. */
  /** Alle Pflichten im Jahr. Der Faden landet in Delaware (A6: nach Wyoming trat er am „1. Juni“ aus dem Ring — das ist Delawares Termin). */
  /** „Ihr Termin mit der Geschäftsführung“ (Kennziffer der Seite): Justin und Florentine — beide Geschäftsführung (A6: vorher Daniel, Vertrieb). */
  "/business/miami": { szene: sz("nah", "dach", "miami"), ding: () => ({ art: "team", personen: ["justin", "florentine"] }) },

  // ── Honorar und Ablauf: Mandat · Bahn mit Gesicht · drei Wege · Karteikasten · Team ──
  "/business/kosten": { szene: sz("fahrt", "dach", "delaware"), ding: () => ({ art: "mandat" }) },
  /** Sechs Stationen und EIN Gesicht am Ende: „Ein Ansprechpartner“ (Justins Porträt mit KI-Hinweis direkt am Bild — register.tsx). */
  "/business/ablauf": { szene: sz("atlas", "dach", "usa"), ding: bahn("bogen", "gesicht") },
  /** „Drei Wege im Vergleich“: Die drei Wege sind der Gegenstand (Namen aus der Tabelle der Seite), der Faden der Karte bleibt einfach (A6). */
  "/business/vergleich": { szene: sz("totale", "dach", "delaware"), ding: ({ s }) => { const [a, b, c] = tabellenKopf(s, "vergleich"); return { art: "dreiwege", wege: [a, b, c] }; } },
  "/business/fragen": { szene: sz("atlas", "dach", "usa"), ding: ({ sp }) => ({ art: "kasten", reiter: GLOBAL_MENUE_GRUPPEN.map((g) => (sp === "en" ? g.en : g.titel)) }) },
  "/business/was-ist-fiaon-global": { szene: sz("totale", "dach", "usa"), ding: () => ({ art: "team", personen: ["justin", "florentine", "daniel"] }) },

  // ── Für wen: Paar · Konto unter vielen Punkten · Vertrag · Projekte · drei Länder ──
  "/business/tochtergesellschaft-usa": { szene: sz("fahrt", "de", "delaware"), ding: ({ w }) => ({ art: "paar", ...w.paar.tochter }) },
  /** Viele Punkte über den USA (Kunden) — und das eine Konto, in dem ihre Zahlungen zusammenlaufen (Abweichung: Tabelle nennt nur die Karte). */
  "/business/onlinehandel": { szene: sz("nah", "de", "usa", "punkte"), ding: () => ({ art: "konto" }) },
  "/business/agenturen-software": { szene: sz("fahrt", "dach", "usa"), ding: () => ({ art: "vertrag" }) },
  /** Florida in der Fahrt, nicht nah: Dann stehen die Punkte der hinteren Projekte auf Land statt im Golf (Foto Runde 1). */
  "/business/bau-immobilien": { szene: sz("fahrt", "dach", "florida"), ding: () => ({ art: "projekte" }) },
  /** Die Totale behält den Umriss Deutschlands im Endbild (Rat von A1). A6: statt derselben Delaware-Urkunde das Paar der Seite — die LLC ohne
   *  Wohnsitz in den USA und die Meldung nach § 138 AO zu Hause. */
  "/business/aus-deutschland": { szene: sz("totale", "de", "delaware"), ding: ({ w }) => ({ art: "paar", ...w.paar.deutschland }) },
  /** Jede Unterlage unterschriftsreif — der Stapel ohne Konto (E-488). */
  "/business/aus-der-schweiz": { szene: sz("fahrt", "ch", "delaware"), ding: ({ w }) => ({ art: "stapel", blaetter: w.unterlagen }) },
  /** Die Urkunde sagt „State of Delaware“ — dorthin führt der Faden (A6: vorher mitten ins Land). */
  "/business/aus-oesterreich": { szene: sz("fahrt", "at", "delaware"), ding: () => ({ art: "urkunde", staat: "delaware", tippen: true, siegel: "ohne-beratung" }) },

  // ── Bundesstaaten: je die Urkunde ihres Staats, drei Kameras. Delaware nah (die Fahrt dorthin zeigt schon US-Firmengründung — A6). ──
  "/business/delaware": { szene: sz("nah", "dach", "delaware"), ding: () => urkunde("delaware") },
  "/business/florida": { szene: sz("fahrt", "dach", "florida"), ding: () => urkunde("florida") },
  "/business/wyoming": { szene: sz("totale", "dach", "wyoming"), ding: () => urkunde("wyoming") },
  /** E-629: Alle 51 Staaten — der Kasten mit den Spalten der Übersicht, vorn die Frage der Seite; die Karte zeigt die drei Standard-Staaten. */
  "/business/bundesstaaten": { szene: sz("atlas", "dach", "usa", "staaten"), ding: ({ w }) => ({ art: "kasten", ...w.staatenKasten }) },

  // ── Wissen (Menü): Atlas · Horizont zur Urkunde · zwei Länder · Treppe zur Wahl · Ebenen · Ring · Horizont · Karte · Prüfliste · Siegel ──
  /** Das Atlasblatt mit der Linse darüber: die acht Gruppen der Übersicht als Stationen (Abweichung: Tabelle 3.3 ohne Gegenstand — im Foto
   *  wirkte der Kopf leer neben den anderen). */
  "/business/wissen": { szene: sz("atlas", "dach", "usa"), ding: ({ s }) => ({ art: "bahn", stationen: verzeichnisTitel(s), form: "bogen" }) },
  /** Zehn Schritte als Prüfliste — die Anleitung zum Abhaken (Abweichung: Linse, die steht schon auf der Übersicht daneben im Menü). */
  "/business/wissen/llc-gruenden": { szene: sz("fahrt", "dach", "delaware"), ding: bahn("pruefliste") },
  /** Gegründet in den USA, geführt in Deutschland: das Paar „Sitz der Gesellschaft · Ort der Geschäftsleitung“ — wie die Karte (Marke am Ort
   *  der Geschäftsleitung). A6: vorher dieselbe Delaware-Urkunde wie auf vier anderen Seiten. */
  "/business/wissen/us-llc-steuern": { szene: sz("totale", "de", "usa", "zwei-laender"), ding: ({ w }) => ({ art: "paar", ...w.paar.steuern }) },
  /** Drei Fragen als drei Stufen, oben die Urkunde; die drei Staaten erscheinen nacheinander — die Seite wählt nie selbst. In der Totale, damit
   *  der Faden unter der Treppe bleibt (nah lief er durch die Fragen, Foto Runde 1). */
  "/business/wissen/bundesstaat-waehlen": { szene: sz("totale", "dach", "usa", "staaten"), ding: bahn("treppe", "urkunde") },
  "/business/wissen/us-funding": { szene: sz("atlas", "dach", "usa"), ding: ({ s, sp }) => ({ art: "ebenen", titel: ebenenTitel(s), etikett: GLOBAL_AUFTAKT_WEGE_WOERTER[sp].ebenen.etikett }) },
  /** Der Jahresring nur für diese eine Meldung: der April und das Fenster der Verlängerung bis Oktober (A6: vorher der ganze Ring). */
  "/business/wissen/form-5472": { szene: sz("nah", "dach", "delaware"), ding: () => ({ art: "ring", staat: "alle", fokus: "5472" }) },
  "/business/wissen/markteintritt-usa": { szene: sz("totale", "dach", "delaware"), ding: bahn("bogen") },
  "/business/wissen/us-firmenkarte-beantragen": { szene: sz("nah", "dach", "florida"), ding: () => ({ art: "firmenkarte" }) },
  "/business/wissen/anbieter-pruefen": { szene: sz("fahrt", "dach", "wyoming"), ding: bahn("pruefliste") },
  "/business/partner": { szene: sz("nah", "dach", "london"), ding: () => ({ art: "register" }) },

  // ── Wissen (ohne Menüplatz) ──
  /** Delaware ist die Heimat der Corporations — dorthin fährt die Kamera. */
  "/business/wissen/llc-oder-corporation": { szene: sz("nah", "dach", "delaware"), ding: ({ w }) => ({ art: "paar", ...w.paar.corporation }) },
  "/business/wissen/llc-oder-gmbh": { szene: sz("totale", "de", "usa"), ding: ({ w }) => ({ art: "paar", ...w.paar.gmbh }) },
  /** Tochter gegen Zweigniederlassung — eigene große Wörter (A6: vorher dasselbe „LLC | GmbH“ wie zwei andere Seiten). */
  "/business/wissen/tochter-oder-zweigniederlassung": { szene: sz("totale", "de", "delaware"), ding: ({ w }) => ({ art: "paar", ...w.paar.zweig }) },
  "/business/wissen/ein-beantragen": { szene: sz("atlas", "dach", "usa"), ding: () => ({ art: "nummern", welche: ["ein"] }) },
  /** Der ITIN-Beleg (Abweichung: ohne die fünf Stationen — ein Gegenstand je Seite). */
  "/business/wissen/itin-beantragen": { szene: sz("fahrt", "de", "usa"), ding: () => ({ art: "nummern", welche: ["itin"] }) },
  /** Die Adress-Marke über dem Grundriss; die Bühne setzt am Landepunkt dieselbe Marke — es liest sich wie ein Blick durch die Lupe. */
  "/business/wissen/registered-agent-adresse": { szene: sz("nah", "dach", "delaware", "marke"), ding: () => ({ art: "marke" }) },
  /** Adresse und Telefon auf einem Schild — „überall gleich“ (Abweichung: ohne die Stationen). A6: die Karte setzt am Landepunkt dieselbe
   *  gläserne Marke wie auf der Seite zum Registered Agent. */
  "/business/wissen/us-adresse-und-telefon": { szene: sz("fahrt", "dach", "delaware", "marke"), ding: () => ({ art: "marke", telefon: true }) },
  /** „Formulare und Fristen nach Struktur“: der Ring mit den Formularen je Struktur (A6: vorher der ganze Pflichtenring). */
  "/business/wissen/llc-steuererklaerung": { szene: sz("totale", "dach", "delaware"), ding: () => ({ art: "ring", staat: "alle", fokus: "struktur" }) },
  /** Die Unterlagen legen sich deckungsgleich (Abweichung: ohne das Konto davor — das steht schon auf /business/us-geschaeftskonto). */
  "/business/wissen/us-bankkonto-unterlagen": { szene: sz("fahrt", "dach", "florida"), ding: ({ w }) => ({ art: "stapel", blaetter: w.institut }) },
  /** Die Bonität beginnt bei null und baut sich auf: drei Platten aus der Reihenfolge der Seite (Nummer und Anschrift, das erste Konto,
   *  geringe Auslastung). A6: ohne die Station „Sechs Monate mit Meldungen“ — im ersten Bild steht keine Frist in Monaten (Bauplan 5). */
  "/business/wissen/us-bonitaet-aufbauen": { szene: sz("totale", "de", "usa"), ding: ({ etappen }) => ({ art: "ebenen", titel: [etappen[0], etappen[1], etappen[3]].filter(Boolean) }) },
  /** Der Aufbau in fünf Schritten als Treppe (A6: vorher Linse). */
  "/business/wissen/business-credit-usa": { szene: sz("totale", "dach", "wyoming"), ding: bahn("treppe") },
  /** Bis zum Objekt in Florida — in der Totale, damit die Stufen nicht über der Küste stehen (Foto Runde 3). */
  "/business/wissen/us-immobilie-finanzieren": { szene: sz("totale", "dach", "miami"), ding: bahn("treppe") },
  /** „Nach Grundlage“: die vier Grundlagen der Kennziffer als Glasplatten, die Person unten (A6: vorher Linse). */
  "/business/wissen/finanzierungswege-usa": { szene: sz("totale", "dach", "florida"), ding: ({ s }) => ({ art: "ebenen", titel: ebenenTitel(s) }) },
  /** „Alternativen bleiben“: die sechs Finanzierungswege ohne SBA der Seite (Karten „wege“) als Reiter eines Kastens — sie bleiben griffbereit;
   *  die Karte vorn nennt den Baustein und seinen Satz (A6: vorher Perlen auf der Linse, als wäre es eine Reihenfolge). */
  "/business/wissen/sba-kredit-auslaender": {
    szene: sz("totale", "dach", "usa"),
    ding: ({ s }) => { const k = kartenKopf(s, "wege"); return { art: "kasten", reiter: kartenTags(s, "wege"), karte: { frage: k.h2, antwort: letzterSatz(k.lead) }, schild: letzterSatz(s.h1b ?? "", false) }; },
  },
  /** Der geordnete Aufbau der Seite (ihre Etappen) als Prüfliste — bewusst KEIN Kartenstapel (Tabelle 3.3); Abweichung: dort ohne Gegenstand.
   *  Keine zweite Treppe neben „Bonität in den USA“. */
  "/business/wissen/kreditkarten-stacking": { szene: sz("totale", "dach", "usa"), ding: bahn("pruefliste") },
  /** „Anmelden, melden, richtig abrechnen“ — die Reihenfolge zum Abhaken (A6: vorher Linse). */
  "/business/wissen/us-llc-wohnsitz-deutschland": { szene: sz("totale", "de", "usa", "zwei-laender"), ding: bahn("pruefliste") },
  /** Was die Plattformen prüfen — als Prüfliste; die Punkte über den USA bleiben (Abweichung: statt des EIN-Belegs). */
  "/business/wissen/amazon-stripe-paypal-llc": { szene: sz("totale", "de", "usa", "punkte"), ding: bahn("pruefliste") },
  /** Die Schritte zurück zu einer gültigen Gesellschaft steigen zur Urkunde hinauf (Delaware: In Wyoming lag das Rechteck dicht unter ihr).
   *  A6: Treppe statt Linse. */
  "/business/wissen/llc-retten-oder-aufloesen": { szene: sz("fahrt", "dach", "delaware"), ding: bahn("treppe", "urkunde") },
  /** In der Totale läuft der Faden der Karte unter dem Reiseweg (A6: in der Fahrt kreuzte er „Ergebnis und Einreise“). */
  "/business/wissen/e2-visum": { szene: sz("totale", "dach", "usa"), ding: bahn("bogen") },
  /** Der Kasten mit den Themen der Vor- und Nachteile (Wortlaut der Tabelle); vorn die Karte „Wann ist eine US-LLC sinnvoll? — Für Geschäft
   *  in den USA.“ Kein Warnbild. A6: vorher derselbe Pflichtenring wie auf drei anderen Seiten. */
  "/business/wissen/nachteile-us-llc": {
    szene: sz("atlas", "dach", "usa"),
    ding: ({ s, w }) => { const th = tabellenSpalte(s, "ueberblick", 0); return { art: "kasten", reiter: [th[1], th[2], th[6], th[5]].filter(Boolean), karte: w.nachteile, schild: (s.h1b ?? "").replace(/\.$/, "") }; },
  },

  // ── E-629: vier neue Ratgeber ──
  /** Der Kasten mit den Visa der Seite (Spalte „Visum“ ihrer Tabelle), vorn die Karte mit den zwei üblichen Wegen. */
  "/business/wissen/mitarbeiter-usa-entsenden": { szene: sz("totale", "dach", "usa"), ding: ({ s, w }) => { const v = tabellenSpalte(s, "visa", 0); return { art: "kasten", reiter: [v[0], v[1], v[3], v[4]].filter(Boolean), karte: { frage: w.visum.frage, antwort: w.visum.antwort }, schild: w.visum.schild }; } },
  /** Der Gesellschaftsvertrag liegt oben auf den Unterlagen der Gesellschaft. */
  "/business/wissen/operating-agreement": { szene: sz("fahrt", "dach", "delaware"), ding: ({ w }) => ({ art: "stapel", blaetter: w.vertrag }) },
  /** Acht Schritte zum Abhaken — die Prüfung vor der Gründung. */
  "/business/wissen/llc-name-pruefen": { szene: sz("atlas", "dach", "usa"), ding: bahn("pruefliste") },
  /** Schritt für Schritt bis zur geprüften Urkunde (acht Stationen — für eine Treppe zu viele). */
  "/business/wissen/bestehende-llc-pruefen": { szene: sz("totale", "dach", "florida"), ding: bahn("bogen", "urkunde") },
  // ── E-698 (01.01.2027): vier Ratgeber zum Neujahr ──
  /** Sechs Schritte von Januar bis Dezember als Stufen. */
  "/business/wissen/us-firma-fahrplan": { szene: sz("fahrt", "dach", "usa"), ding: bahn("treppe") },
  /** Die fünf Schritte bis zur Abgabe, zum Abhaken. */
  "/business/wissen/us-llc-jahresunterlagen": { szene: sz("nah", "dach", "usa"), ding: bahn("pruefliste") },
  /** Der Weg beginnt in Deutschland: dort steht der Schreibtisch, um den es geht. */
  "/business/wissen/e-rechnung-us-firma": { szene: sz("totale", "de", "usa"), ding: bahn("bogen") },
  /** Die ersten vier Staaten aus der Tabelle der Seite als Glasplatten. */
  "/business/wissen/us-bundesstaaten-2027": { szene: sz("atlas", "dach", "usa", "staaten"), ding: ({ s }) => ({ art: "ebenen", titel: tabellenSpalte(s, "gebuehren", 0).slice(0, 4) }) },
  // ── E-700 (01.01.2027): Firmensuche je Staat und Eröffnung vor Ort ──
  /** Fünf Schritte vom Namen bis zum Nachweis, zum Abhaken; dahinter die Karte der Staaten, denn jeder führt sein eigenes Register. */
  "/business/wissen/handelsregister-usa": { szene: sz("atlas", "dach", "usa", "staaten"), ding: bahn("pruefliste") },
  /** Acht Schritte bis zur Tür, am Beispiel Florida: ein Weg, der dort endet. */
  "/business/wissen/geschaeft-in-den-usa-eroeffnen": { szene: sz("fahrt", "dach", "florida"), ding: bahn("bogen") },
  // ── Ratgeber mit Werkzeug, Übersicht und Datenseite (E-530, 23.12.2026) — jeder Gegenstand kommt aus dem Inhalt seiner Seite ──
  /** Alle Termine eines Jahres: der Pflichtenring, diesmal in der Totale (auf /business/us-pflichten fährt die Kamera). */
  "/business/wissen/us-llc-fristen": { szene: sz("totale", "dach", "wyoming"), ding: () => ({ art: "ring", staat: "alle" }) },
  /** Nur Delawares Termine leuchten — 1. März und 1. Juni sind das Thema der Seite. */
  "/business/wissen/delaware-franchise-tax": { szene: sz("nah", "dach", "delaware"), ding: () => ({ art: "ring", staat: "delaware" }) },
  /** Die eine Frage der Seite: in den USA gegründet oder dort als ausländische Gesellschaft registriert. */
  "/business/wissen/boi-meldung": { szene: sz("fahrt", "dach", "usa"), ding: ({ w }) => ({ art: "paar", ...w.paar.boi }) },
  /** EIN, ITIN, SSN — die drei Spalten der Vergleichstabelle als drei Wege. */
  "/business/wissen/us-steuernummer": { szene: sz("atlas", "dach", "usa"), ding: ({ s }) => { const [a, b, c] = tabellenKopf(s, "vergleich"); return { art: "dreiwege", wege: [a, b, c] }; } },
  "/business/wissen/w-8ben-e-formular": { szene: sz("nah", "de", "usa"), ding: ({ w }) => ({ art: "stapel", blaetter: w.formulare }) },
  /** Punkte über den USA = Kunden in vielen Staaten; davor der Ablauf der Anmeldung zum Abhaken. */
  "/business/wissen/sales-tax-usa": { szene: sz("atlas", "dach", "usa", "punkte"), ding: bahn("pruefliste") },
  /** ESTA, B-1, E-2 — die ersten drei Reisewege der Vergleichstabelle. */
  "/business/wissen/esta-geschaeftsreise-usa": { szene: sz("fahrt", "dach", "miami"), ding: ({ s }) => { const [, a, b, c] = tabellenKopf(s, "vergleich"); return { art: "dreiwege", wege: [a, b, c] }; } },
  /** Die Kostenblöcke der Seite als Reiter eines Kastens. */
  "/business/wissen/markteintritt-usa-kosten": {
    szene: sz("fahrt", "de", "usa"),
    ding: ({ s, w }) => { const b = tabellenSpalte(s, "kostenbloecke", 0); return { art: "kasten", reiter: [b[0], b[3], b[4], b[7], b[9]].filter(Boolean), karte: w.budget.karte, schild: w.budget.schild }; },
  },
  /** Gründung, erstes, zweites, drittes Jahr — vier Stufen. */
  "/business/wissen/us-llc-laufende-kosten": { szene: sz("fahrt", "dach", "wyoming"), ding: bahn("treppe") },
  "/business/wissen/e2-visum-investitionssumme": { szene: sz("nah", "dach", "miami"), ding: bahn("pruefliste") },
  /** Der Werkzeugkasten: ein gläserner Kasten mit den Themen der Werkzeuge. */
  "/business/werkzeuge": { szene: sz("totale", "dach", "delaware", "staaten"), ding: ({ w }) => ({ art: "kasten", reiter: w.werkzeuge.reiter, karte: w.werkzeuge.karte, schild: w.werkzeuge.schild }) },
  /** Die vier Tabellen der Datenseite (Delaware, Florida, Wyoming, Bund) als vier Glasplatten. */
  "/business/wissen/us-gebuehren-fristen-2027": { szene: sz("atlas", "dach", "usa", "staaten"), ding: ({ s }) => ({ art: "ebenen", titel: tabellenNamen(s) }) },

  // ── Vertrauen ──
  "/business/erfahrungen": { szene: sz("fahrt", "dach", "delaware"), ding: ({ etappen }) => ({ art: "team", personen: ["justin", "florentine", "daniel"], stationen: etappen }) },
  "/business/referenzen": {
    szene: sz("atlas", "dach", "usa"),
    // Die Urkunden-Titel der Staaten, in denen unsere Klienten gründeten (Kennziffer der Seite: „Delaware · Florida“) — aus der Staaten-Quelle.
    // A6: je Staat EIN Blatt (vorher drei, 2 : 1 — das legte eine Zahl nahe, die die Seite nicht nennt).
    ding: ({ sp }) => ({ art: "stapel", verschleiert: true, blaetter: (["delaware", "florida"] as const).map((k) => UEBERFAHRT_STAATEN[k].titel[sp]) }),
  },
  "/business/presse": { szene: sz("totale", "dach", "london"), ding: () => ({ art: "presse" }) },
  /** Die Fakten-Seite „Ist FIAON seriös?“ (nicht im Register, dieselbe Vorlage): das Registersiegel auf dem Atlasblatt. */
  "/ist-fiaon-serioes": { szene: sz("atlas", "dach", "usa"), ding: () => ({ art: "register" }) },
  /** Die Personenseite des Gründers (E-530, nicht im Register): sein Porträt unter Glas, KI-Hinweis direkt am Bild, darunter die Stationen der
   *  Seite. Die Karte fährt nach London, zum Sitz der Gesellschaft. */
  "/justin-schwarzott": { szene: sz("fahrt", "dach", "london"), ding: ({ etappen }) => ({ art: "team", personen: ["justin"], stationen: etappen }) },
};

/**
 * E-629: die 48 Staatsseiten — überall dieselbe Aussage wie im Abschnitt „Zwei Wege“: die LLC direkt im Staat neben der Delaware-LLC, die sich
 * dort zusätzlich registriert. Der Name des Staats steht auf dem linken Blatt; die Kamera wechselt von Staat zu Staat (alphabetisch).
 */
const STAAT_KAMERAS = ["totale", "atlas", "fahrt"] as const;
function staatPlan(dePfad: string, sp: AuftaktSprache): AuftaktPlan | null {
  const t = staatAusPfad(dePfad);
  if (!t) return null;
  const w = AUFTAKT_PLAN_WOERTER[sp].staat;
  return {
    szene: sz(STAAT_KAMERAS[STAATEN_MIT_SEITE.indexOf(t.staat) % STAAT_KAMERAS.length], "dach", "usa"),
    gegenstand: { art: "paar", links: { kopf: staatKurzname(t.staat, sp), titel: "LLC", zeile: w.vorOrt }, rechts: { kopf: "Delaware", titel: "LLC", zeile: w.registriert } },
  };
}

/** Seiten, die über die Startseite laufen — sie bekommen kein Unterseiten-Motiv. */
// E-635: Die Leistungsseiten der Unternehmensberatung (shared/fiaon-felder) haben eine eigene Bühne im A-Stil — kein Motiv von hier.
const OHNE_MOTIV = new Set(["/business/privatpersonen", ...feldPfade("de")]);

// ═══ Rückfall je Seitenart (neue Seiten) ═════════════════════════════════════
function rueckfall(s: GlobalSeite, k: Kontext): AuftaktPlan {
  const staat = STAATEN_ANGEBOTEN.find((x) => s.pfad.endsWith(`/${x}`));
  if (staat) return { szene: sz("fahrt", "dach", staat), gegenstand: urkunde(staat) };
  const mitBahn = k.etappen.length >= 3 && k.etappen.length <= 10;
  switch (s.art) {
    case "leistung": return { szene: sz("fahrt", "dach", "delaware"), gegenstand: urkunde("delaware") };
    case "preise": return { szene: sz("atlas", "dach", "usa"), gegenstand: mitBahn ? bahn("bogen")(k) : urkunde("delaware") };
    case "zielgruppe": case "land": return { szene: sz("totale", "de", "delaware"), gegenstand: urkunde("delaware") };
    case "partner": return { szene: sz("nah", "dach", "london"), gegenstand: { art: "register" } };
    default: return { szene: sz("atlas", "dach", "usa"), gegenstand: mitBahn ? bahn("bogen")(k) : null };
  }
}

// ═══ Die harten Grenzen — für jeden Plan, auch den Rückfall ═════════════════
/** Konto und Karte in jeder Form: das Konto selbst, der Stapel mit Konto, die Firmenkarte, die Bahn, die an einer Karte endet. */
export function zeigtKontoOderKarte(g: AuftaktGegenstand | null): boolean {
  return !!g && (g.art === "konto" || g.art === "firmenkarte" || (g.art === "stapel" && g.dann === "konto") || (g.art === "bahn" && g.ende === "karte"));
}

function grenzen(p: AuftaktPlan, land: SatzLand, dePfad: string): AuftaktPlan {
  let { szene, gegenstand: g } = p;
  // Österreich färbt die Karte nur auf der Österreich-Seite.
  if (land !== "AT" && szene.start === "at") szene = { ...szene, start: "dach" };
  // Alle Honorarzeilen nur auf der Kostenseite.
  if (g?.art === "mandat" && dePfad !== "/business/kosten") g = urkunde("delaware");
  if (land === "AT") {
    // Nur die Urkunde mit dem Siegel ohne „Unternehmensberatung“. A6: kein Stapel mehr — sein Siegel trüge die Beratung im Ring.
    const u = g?.art === "urkunde" ? g : { art: "urkunde" as const, staat: "delaware" as const, tippen: true };
    g = { ...u, siegel: "ohne-beratung" };
  } else if (land === "CH" && zeigtKontoOderKarte(g)) {
    g = g?.art === "stapel" ? { art: "stapel", blaetter: g.blaetter, verschleiert: g.verschleiert } : urkunde("delaware");
  }
  return { szene, gegenstand: g };
}

/** Der deutsche Pfad einer Seite (englische tragen ihn als Schwester). */
export function deutscherPfad(s: GlobalSeite): string {
  const en = s.sprache === "en" || s.pfad.startsWith("/en/");
  return (en ? s.schwester ?? s.pfad : s.pfad).split("?")[0].replace(/\/+$/, "") || "/";
}

/** Redaktionsartikel erkennt die Vorlage an ihrer Kennung (global-seite.tsx, redaktionsSeite). */
const istRedaktion = (s: GlobalSeite) => s.kennung === "Redaktion" || s.kennung === "Editorial";

/**
 * Der Auftakt einer Seite. `land` = das Feld `land` eines Redaktionsartikels (DE · AT · CH …).
 * null = kein Unterseiten-Motiv (die Seite läuft über die Startseite).
 */
export function auftaktPlan(s: GlobalSeite, land?: string | null): AuftaktPlan | null {
  const sp: AuftaktSprache = s.sprache === "en" || s.pfad.startsWith("/en/") ? "en" : "de";
  const dePfad = deutscherPfad(s);
  if (OHNE_MOTIV.has(dePfad)) return null;
  const k: Kontext = { s, sp, etappen: etappenTitel(s), w: AUFTAKT_PLAN_WOERTER[sp] };
  const seitenLand = satzLand(s.pfad);
  if (istRedaktion(s)) {
    const l = (land ?? "").trim().toUpperCase();
    return grenzen({ szene: sz("atlas", l === "CH" ? "ch" : l === "DE" ? "de" : "dach", "usa"), gegenstand: null }, seitenLand, dePfad);
  }
  const st = staatPlan(dePfad, sp);
  if (st) return grenzen(st, seitenLand, dePfad);
  const e = JE_PFAD[dePfad];
  return grenzen(e ? { szene: e.szene, gegenstand: e.ding(k) } : rueckfall(s, k), seitenLand, dePfad);
}

/** Für den Prüfstand: alle deutschen Pfade mit festem Eintrag. */
export const AUFTAKT_PLAN_PFADE: readonly string[] = Object.keys(JE_PFAD);

// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WISSEN: E2 VISUM INVESTITIONSSUMME — MIT RECHNER (25.11.2026, E-530, FG · 66)
//
// Hauptsuchwort „E2 Visum Investitionssumme“ (Titel, Beschreibung, erste H2, Werkzeug-H2; Lead nennt E2 Visum und
// Investitionssumme im ersten Satz); daneben „e2 visum mindestinvestition“, „e2 visum usa kosten“, „e2 visum
// voraussetzungen“ (Investition), „proportionality test“, „marginal“, „e2 visum abgelehnt“ (Gründe rund um die Summe).
// Thema Nr. 6 aus E-530 recherche/themen.md.
// Abgrenzung: /business/wissen/e2-visum (FG · 51) bleibt der Überblick (neun Voraussetzungen, Antrag, Laufzeit, Familie,
// Steuern). Hier steht nur die Investitionssumme im Detail: Proportionalitätstest, was zählt und was nicht, Risiko und
// unwiderrufliche Bindung, Marginalität, Unterlagen — mit dem Werkzeug werkzeuge/e2-investition.ts.
// Weiterlesen: e2-visum (Nachbarseite), markteintritt-usa und die neuen Seiten esta-geschaeftsreise-usa (verlinkt hierher:
// „ESTA oder E-2?“) und markteintritt-usa-kosten. Die Nachbarseite e2-visum soll umgekehrt hierher verlinken (Einbau-Runde).
//
// Geprüft am 25.11.2026 an den amtlichen Texten (selbst abgerufen):
//   · 9 FAM 402.9 (CT:VISA-2190 vom 17.02.2026): 402.9-4(B) Staatsangehörigkeit und Kontrolle; 402.9-6(F) a. mindestens
//     50 % Eigentum von Staatsangehörigen des Vertragsstaats; 402.9-6(B) Investition
//     (Quellen, Besitz und Kontrolle, Risiko, Darlehen, unwiderruflich gebunden, Treuhand, kurz vor Geschäftsbeginn, Miete
//     und Leasing, Ausstattung und Warenbestand, Maschinen, immaterielle Rechte, geerbtes Unternehmen); 402.9-6(C) echtes
//     Unternehmen (kein unbebautes Land, keine Aktien ohne Leitung); 402.9-6(D) keine Mindestsumme, drei Merkmale,
//     Proportionalitätstest, „no bright line percentages“, Beispiele 100 % von 100.000 $ und 10 Mio. $ in 100 Mio. $,
//     Kosten bestehend/neu, Art des Unternehmens, einmal anerkannt; 402.9-6(E) marginal („more than a minimal living“), fünf
//     Jahre; 402.9-10 Vertragsstaaten
//     (Deutschland E-2 14.07.1956, Österreich E-2 27.05.1931, Schweiz E-2 08.11.1855); 402.9-11(B) Unterlagenliste.
//   · 22 CFR 41.51(b)(7), (9), (10), (11); 8 CFR 214.2(e)(14) (USCIS: „the lower the cost of the enterprise, the higher,
//     proportionately, the investment must be“); USCIS E-2 (Seite vom 20.08.2026: keine Mindestsumme, Verhältnis zu den
//     Kosten); 22 CFR 22.1 Posten 21(c) Antragsgebühr E-Visum 315 $, Posten 23 Ausstellungsgebühr nach Gegenseitigkeit;
//     8 U.S.C. § 1101(a)(15)(E) (eingefügt durch Pub. L. 117-263 § 5902(b)): wer die Staatsangehörigkeit durch eine Investition
//     erwarb und nie E-Status hatte, braucht irgendwann vor dem Antrag mindestens drei Jahre ununterbrochenen Wohnsitz dort.
// Zahlen: Was das Werkzeug kennt, kommt aus WERKZEUG.zahlen und seinen Rechenfunktionen; die übrigen Zahlen stehen einmal
// in E2I_ZAHLEN / E2I_VERTRAG (die englische Schwester liest sie von hier).
// Nicht übernommen (amtlich nicht belegt): Mindestsummen oder Prozentgrenzen aus Kanzleiartikeln, Erfahrungswerte zu
// Konsulaten, das zuständige Konsulat je Land, die „Visa Integrity Fee“ (Erhebung amtlich nicht abrufbar, travel.state.gov
// 403; im Federal Register bis 25.11.2026 keine Bekanntmachung der Erhebung), Ausstellungsgebühren je Land, die Einordnung
// von Betriebsmitteln und Anwaltshonoraren (im Handbuch kein Wort dazu — die Seite sagt das offen).
// Wortwand: kein „Experte“ (→ Fachleute), kein „Beratung“ als Wortteil am Wortanfang, kein „ohne Sicherheiten“, kein
// „erfolgreich“, kein „bis zu“, keine Ziffer vor Tagen/Monaten, Österreich und Schweiz nie neben Konto, Karte, Finanzierung.
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalQuelle, GlobalSeite } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { EIN_PRODUKT } from "../ein-produkt";
import { SCHRITTE_KOPF, SECHS_SCHRITTE, satz, type Schritt, type SchrittNr } from "../../fiaon-global-saetze";
import { E2I_FAM_FASSUNG, GROSS_ANTEIL, WERKZEUG, anrechenbar, anteilProzent } from "../werkzeuge/e2-investition";
import { datumText, prozentText, usdMio, usdText, zahlText } from "../werkzeuge/kern";

const S = "2026-11-25";
const P = EIN_PRODUKT.de;
/** Schritt 1 der festen Erzählung — Satz und „Ihr Teil“ wortgleich aus der einen Quelle (E-510). */
const schritt = (nr: SchrittNr): Schritt => SECHS_SCHRITTE.de.find((x) => x.nr === nr)!;
const GRUENDUNG = schritt(1);
const TEIL = SCHRITTE_KOPF.de.teile;

/** Weitere Quellen dieser Seite (die beiden Quellen des Werkzeugs kommen aus WERKZEUG.quellen). */
export const E2I_QUELLEN = {
  cfr214: { titel: "8 CFR 214.2(e) — Treaty traders and treaty investors (USCIS)", url: "https://www.law.cornell.edu/cfr/text/8/214.2" },
  uscisE2: { titel: "USCIS — E-2 Treaty Investors", url: "https://www.uscis.gov/working-in-the-united-states/temporary-workers/e-2-treaty-investors" },
  usc1101: { titel: "8 U.S. Code § 1101(a)(15)(E) — Treaty Trader und Treaty Investor", url: "https://www.law.cornell.edu/uscode/text/8/1101" },
  cfr221: { titel: "22 CFR 22.1 — Gebührenordnung des US-Außenministeriums", url: "https://www.law.cornell.edu/cfr/text/22/22.1" },
} as const satisfies Record<string, GlobalQuelle>;
const FAM_URL = WERKZEUG.quellen[0].url;

/** Zahlen Dritter, die das Werkzeug nicht kennt — je mit Quelle und Tag der Prüfung. */
export const E2I_ZAHLEN = {
  /** Antragsgebühr für ein E-Visum (22 CFR 22.1, Posten 21(c)). */
  antragsgebuehr: { wert: 315, quelle: E2I_QUELLEN.cfr221.url, stand: S },
  /** Mindestens 50 Prozent des Unternehmens gehören Staatsangehörigen des Vertragsstaats (9 FAM 402.9-6(F) a.). */
  eigentumVertragsstaat: { wert: 50, quelle: FAM_URL, stand: S },
  /** Staatsangehörigkeit durch Investition, nie E-Status: mindestens drei Jahre ununterbrochener Wohnsitz (8 U.S.C. § 1101(a)(15)(E)). */
  wohnsitzJahre: { wert: 3, quelle: E2I_QUELLEN.usc1101.url, stand: S },
} as const;
/** Inkrafttreten der Verträge für E-2 laut 9 FAM 402.9-10 (Fassung vom 17.02.2026). */
export const E2I_VERTRAG = { deutschland: "1956-07-14", oesterreich: "1931-05-27", schweiz: "1855-11-08", quelle: FAM_URL, stand: S } as const;

// ── Zahlen aus dem Werkzeug (eine Quelle für Rechner und Text) ─────────────
const Z = WERKZEUG.zahlen;
const V = WERKZEUG.vorgabe;
const u = (n: number) => usdText(n, "de");
const z = (n: number) => zahlText(n, "de");
const p = (n: number) => prozentText(n, "de");
const d = (iso: string) => datumText(iso, "de");
const mio = (n: number) => usdMio(n, "de");
const w = (n: number) => (n === 5 ? "fünf" : n === 3 ? "drei" : z(n));

const VOLL = Z.vollerAnteil.wert;
const JAHRE = w(Z.marginalJahre.wert);
const PLAN = w(Z.planJahre.wert);
const KONTROLLE = z(Z.kontrolleProzent.wert);
const EIGENTUM = z(E2I_ZAHLEN.eigentumVertragsstaat.wert);
const WOHNSITZ = w(E2I_ZAHLEN.wohnsitzJahre.wert);
/** Das Beispiel, das der Rechner beim Laden zeigt (WERKZEUG.vorgabe). */
const START = { kosten: Number(V.kosten), ausgegeben: Number(V.ausgegeben), gebunden: Number(V.gebunden), darlehen: Number(V["darlehen-firma"]), konto: Number(V.konto) };
const START_INVEST = anrechenbar(START.ausgegeben, START.gebunden, START.darlehen);
const START_ANTEIL = anteilProzent(START_INVEST, START.kosten);
const START_LUECKE = START.kosten - START_INVEST;
const BEISPIEL_50K = 50_000;
/** Rechenbeispiele (Tabelle „beispiele“) — dieselben Eingaben wie in WERKZEUG.beispiele, gerechnet mit dessen Funktionen. */
const BSP_KLEIN = 20_000;
const BSP_KAUF = { kosten: 400_000, ausgegeben: 250_000, gebunden: 50_000, darlehen: 100_000 };
const KAUF_INVEST = anrechenbar(BSP_KAUF.ausgegeben, BSP_KAUF.gebunden, BSP_KAUF.darlehen);
const FASSUNG = d(E2I_FAM_FASSUNG);

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/e2-visum-investitionssumme",
  art: "wissen",
  seo: {
    titel: "E2 Visum Investitionssumme 2026: Rechner — FIAON Global",
    beschreibung: "E2 Visum Investitionssumme: keine feste Mindestsumme, es zählt Ihr Anteil an den Gesamtkosten. Rechner für Anteil, Ertrag und Unterlagen.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 66",
  auge: "Wissen · Investorenvisum USA",
  h1: "E2 Visum: die Investitionssumme.",
  h1b: "Was genügt, was zählt und was das Konsulat prüft.",
  lead: "Eine feste Mindestsumme für das E2 Visum gibt es nicht: Die Investitionssumme muss im Verhältnis zu den Gesamtkosten Ihres Unternehmens erheblich sein. Maßstab ist das Handbuch des US-Außenministeriums: der Proportionalitätstest, dazu Risiko, unwiderrufliche Bindung und die Frage, ob das Unternehmen mehr als marginal ist. Der Rechner auf dieser Seite ermittelt Ihren Anteil und nennt die Unterlagen. Es entscheidet das US-Konsulat.",
  ziffern: [
    { wert: "Keine", label: "feste Mindestsumme für das E2 Visum (9 FAM 402.9-6(D))" },
    { wert: p(VOLL), label: `Anteil an den Kosten, den das Handbuch erheblich nennt, etwa bei Startkosten von ${u(Z.beispielStartkosten.wert)}` },
    { wert: mio(Z.beispielGrossInvest.wert), label: `Investition in ein Unternehmen mit ${mio(Z.beispielGrossKosten.wert)} Kosten, die schon wegen ihrer Größe genügen kann` },
  ],
  blick: [
    ["Mindestsumme", "Keine; maßgeblich ist das Verhältnis zu den Gesamtkosten"],
    ["Proportionalitätstest", "Umgekehrt gleitende Skala: je geringer die Kosten, desto höher Ihr Anteil"],
    ["Was zählt", "Eigene Mittel im Risiko, ausgegeben oder unwiderruflich gebunden"],
    ["Was nicht zählt", "Darlehen, die das Unternehmen sichert; Geld frei auf einem Konto; eine bloße Absicht"],
    ["Marginalität", `Mehr als ein minimaler Lebensunterhalt der Familie oder ein erheblicher wirtschaftlicher Beitrag, in der Regel binnen ${JAHRE} Jahren`],
    ["Wer entscheidet", "Das US-Konsulat, bei einem Antrag im Inland die Einwanderungsbehörde USCIS"],
  ],
  kurz: `Für das E2 Visum gibt es keine feste Investitionssumme. Das Handbuch des US-Außenministeriums (9 FAM 402.9-6(D)) misst Ihre Investition an den Gesamtkosten des Unternehmens: Wer ${p(VOLL)} der Kosten selbst trägt, erfüllt den Proportionalitätstest; je teurer das Unternehmen, desto kleiner darf der Anteil sein. Es zählen nur eigene Mittel im Risiko, die ausgegeben oder unwiderruflich gebunden sind. Darlehen, die das Unternehmen sichert, und Geld frei auf einem Konto zählen nicht. Dazu muss das Unternehmen mehr als marginal sein. Es entscheidet das US-Konsulat.`,
  bloecke: [
    {
      typ: "text", id: "mindestsumme", h2: "E2 Visum Investitionssumme: keine feste Mindestsumme",
      absaetze: [
        "Viele Ratgeber nennen feste Beträge. Im Gesetz, in der Verordnung und im Handbuch des US-Außenministeriums steht keine solche Zahl. Das Handbuch sagt es ausdrücklich: Kein fester Dollarbetrag gilt als Mindestinvestition für das E-2-Visum (9 FAM 402.9-6(D)). Auch die Verordnung des Außenministeriums (22 CFR 41.51(b)(9)) und die Regeln der Einwanderungsbehörde USCIS (8 CFR 214.2(e)) nennen keine Untergrenze.",
        "Erheblich ist eine Investition nach der Verordnung, wenn sie drei Merkmale erfüllt. Sie ist erheblich im Verhältnis zu den Gesamtkosten, also zu den Kosten für den Kauf eines bestehenden oder den Aufbau eines neuen Unternehmens dieser Art. Sie genügt, um Ihre finanzielle Bindung an das Unternehmen zu zeigen. Und sie ist so groß, dass Sie das Unternehmen voraussichtlich aufbauen und lenken können (22 CFR 41.51(b)(9)).",
        "Den Zweck nennt das Handbuch ebenfalls. Die Regeln zu Höhe und Art der Mittel sollen riskante Vorhaben aussortieren; der Investor soll zweifelsfrei an sein Unternehmen gebunden sein. Deshalb zählen vor allem eigene Mittel und Darlehen, die mit eigenem Vermögen gesichert sind. Wie viel genügt, hängt von der Art des Unternehmens und seinen Aussichten ab. Darüber entscheidet das Konsulat im Einzelfall.",
      ],
    },
    {
      typ: "werkzeug", id: "rechner", h2: "E2 Visum Investitionssumme prüfen: Anteil, Marginalität, Unterlagen",
      lead: "Tragen Sie die Gesamtkosten Ihres Vorhabens und Ihre eigenen Mittel ein. Der Rechner trennt, was angerechnet wird und was nicht, ermittelt Ihren Anteil an den Gesamtkosten und zeigt, ob das Unternehmen nach Ihrem Plan mehr als marginal ist. Dazu nennt er die Unterlagen aus dem Handbuch des Außenministeriums. Das Ergebnis ist eine Orientierung nach Ihren Angaben; über das Visum entscheidet das US-Konsulat.",
      rechner: "e2-investition",
      name: "Rechner E2 Visum Investitionssumme",
      beschreibung: "Rechnet die anrechenbare Investition für das E2 Visum und ihren Anteil an den Gesamtkosten, prüft die Marginalität und nennt die Unterlagen nach 9 FAM 402.9.",
    },
    {
      typ: "etappen", id: "rechenweg", h2: "Die Investitionssumme in vier Schritten berechnen",
      lead: "So geht das Handbuch des Außenministeriums vor, und so arbeitet der Rechner. Das Beispiel nutzt die Zahlen, die der Rechner beim Laden zeigt.",
      etappen: [
        { titel: "Gesamtkosten bestimmen", text: `Bei einer Neugründung zählen die tatsächlichen Kosten bis zur Betriebsbereitschaft: was schon erworben ist, plus die Kostenschätzungen für alles, was noch fehlt. Bei einem Kauf zählt der Kaufpreis, in der Regel der Marktwert. Im Beispiel sind es ${u(START.kosten)}.` },
        { titel: "Eigene Mittel zusammenstellen", text: `Dazu gehört, was schon für das Unternehmen ausgegeben ist, und was unwiderruflich gebunden ist, etwa auf einem Treuhandkonto. Im Beispiel sind ${u(START.ausgegeben)} ausgegeben und ${u(START.gebunden)} gebunden.` },
        { titel: "Abziehen, was nicht zählt", text: `Darlehen, die das Vermögen des Unternehmens sichert, fallen heraus. Geld frei auf einem Konto zählt gar nicht erst mit. Im Beispiel fallen ${u(START.darlehen)} Darlehen heraus, ${u(START.konto)} auf dem Konto bleiben außen vor. Angerechnet werden ${u(START_INVEST)}.` },
        { titel: "Anteil und Marginalität prüfen", text: `${u(START_INVEST)} von ${u(START.kosten)} sind ${p(START_ANTEIL)}; ${u(START_LUECKE)} decken andere Mittel. Eine feste Grenze gibt es nicht. Dazu prüft das Konsulat, ob das Unternehmen mehr als einen minimalen Lebensunterhalt Ihrer Familie erwirtschaftet.` },
      ],
    },
    {
      typ: "tabelle", id: "was-zaehlt", h2: "Was zur E2-Investition zählt und was nicht",
      lead: "Das Handbuch sagt für jede Art von Mitteln, ob sie zur Investition zählt (9 FAM 402.9-6(B) und (C)).",
      kopf: ["Mittel", "Zählt", "Bedingung laut Handbuch"],
      zeilen: [
        ["Ersparnisse, Schenkung, Erbschaft, Gewinne aus Wettbewerben", "ja", "Aus legaler Quelle, in Ihrem Besitz und unter Ihrer Kontrolle; die Mittel dürfen auch aus den USA stammen"],
        ["Darlehen, gesichert durch Ihr privates Vermögen", "ja", "Etwa eine zweite Grundschuld auf Ihre Immobilie; Sie tragen das Risiko"],
        ["Darlehen allein auf Ihre persönliche Unterschrift", "ja", "Sie tragen das Risiko, wenn das Geschäft scheitert"],
        ["Darlehen, gesichert durch das Vermögen des Unternehmens", "nein", "Auch nicht mit zusätzlichen privaten Sicherheiten; es fehlt das Risiko"],
        ["Geld frei auf einem Konto", "nein", "Nicht gebunden; eine bloße Absicht genügt ebenso wenig"],
        ["Treuhand bis zur Erteilung des Visums", "ja", "Wenn die Mittel unwiderruflich gebunden sind und mit der Erteilung freigegeben werden"],
        ["Ausstattung und Warenbestand", "ja", "Mit dem Kaufbetrag, wenn sie dem Geschäft dienen und nicht privaten Zwecken"],
        ["Maschinen, die in die USA gebracht werden", "ja", "Wenn sie im laufenden Geschäft genutzt werden"],
        ["Miete und Leasing", "teilweise", "Nur die Zahlung eines Monats; eine Jahresmiete nur, wenn sie im Voraus bezahlt ist"],
        ["Patente, Urheberrechte und andere immaterielle Rechte", "ja", "Soweit sich ihr Wert bestimmen lässt, etwa über laufende Verträge oder Gutachten von Fachleuten"],
        ["Ein geerbtes Unternehmen", "nein", "Die Erbschaft eines Unternehmens selbst ist keine Investition"],
        ["Unbebautes Land, Aktien ohne Leitung", "nein", "Kein tätiges Unternehmen, sondern eine Anlage auf Wertsteigerung"],
      ],
      fuss: [
        `Quelle: 9 FAM 402.9-6(B) und (C), Fassung vom ${FASSUNG}; 22 CFR 41.51(b)(7). Stand ${d(S)}.`,
        "Betriebsmittel für feste Ausgaben auf dem Geschäftskonto ordnet das Handbuch nicht ausdrücklich ein; es sagt nur, dass ungebundenes Geld nicht genügt. Die Einordnung im Einzelfall gehört zu einem Anwalt für Einwanderungsrecht.",
      ],
    },
    {
      typ: "text", id: "proportionalitaet", h2: "Der Proportionalitätstest: die umgekehrt gleitende Skala",
      absaetze: [
        `Der Proportionalitätstest stellt zwei Zahlen gegenüber: die anrechenbaren Mittel, die Sie investiert haben, und die Kosten des Unternehmens. Sind beide gleich, haben Sie ${p(VOLL)} der nötigen Mittel investiert; das Handbuch nennt eine solche Investition erheblich. Die meisten Fälle liegen darunter. Das Handbuch beschreibt den Test als umgekehrt gleitende Skala (inverted sliding scale): Je geringer die Kosten des Unternehmens, desto höher muss Ihr Anteil sein. Ein sehr teures Unternehmen verlangt einen geringeren Anteil.`,
        `Feste Prozentgrenzen gibt es ausdrücklich nicht. Das Handbuch nennt nur zwei Eckpunkte. Bei Startkosten von ${u(Z.beispielStartkosten.wert)} gilt eine Investition von ${p(VOLL)} der Kosten in der Regel als erheblich. Am anderen Ende kann eine Investition von ${mio(Z.beispielGrossInvest.wert)} in ein Unternehmen mit ${mio(Z.beispielGrossKosten.wert)} Kosten schon wegen ihrer Größe genügen; das sind ${p(GROSS_ANTEIL)}. Alles dazwischen wägt das Konsulat im Einzelfall, mit Blick auf die Art des Unternehmens und seine Aussichten. Prozentwerte, die als feste Grenze kursieren, stehen in keiner amtlichen Quelle.`,
        "Was als Kosten zählt, hängt vom Vorhaben ab. Bei einem bestehenden Unternehmen ist es in der Regel der Kaufpreis, also der Marktwert. Bei einer Neugründung sind es die tatsächlichen Kosten, bis das Unternehmen betriebsbereit ist: die Werte, die Sie schon erworben haben, plus die Schätzungen für alles, was noch fehlt. Belegen lassen sich die Kosten mit Rechnungen und Verträgen über Ausstattung und Warenbestand, mit Gutachten über den Marktwert von Grundstück, Gebäude und Maschinen, mit Berichten von Wirtschaftsprüfern und mit Unterlagen an Behörden (9 FAM 402.9-6(D)).",
        "Die Kosten hängen von der Art des Unternehmens ab. Ein Autohersteller kann leicht viele Millionen Dollar kosten, ein Dienstleister wie eine Unternehmensberatung vergleichsweise wenig. Für sich allein entscheidet die Höhe der Kosten nicht über das Visum, wenn alle anderen Voraussetzungen erfüllt sind. Ein kleines Unternehmen verlangt also vor allem einen hohen Anteil eigener Mittel, und es muss mehr als marginal sein. Gerade bei geringen Kosten kommt es auch auf die beiden anderen Merkmale an: ob der Betrag Ihre finanzielle Bindung zeigt und groß genug ist, das Unternehmen aufzubauen und zu lenken (22 CFR 41.51(b)(9)).",
        "Ist die Investition einmal als erheblich anerkannt, wird dieser Punkt nach dem Handbuch in der Regel nicht erneut beurteilt. Eine Ausnahme ist ein Wechsel der Eigentümer, meist weil ein anderes Unternehmen die Anteile übernimmt (9 FAM 402.9-6(D)).",
      ],
    },
    {
      typ: "tabelle", id: "beispiele", h2: "Rechenbeispiele: Investitionssumme und Anteil an den Gesamtkosten",
      lead: "So rechnet der Rechner fünf Vorhaben. Zwei davon sind die Beispiele des Handbuchs; die übrigen zeigen, wie Darlehen des Unternehmens und geringe Kosten das Ergebnis verändern.",
      kopf: ["Vorhaben", "Gesamtkosten", "Angerechnet", "Anteil", "Einschätzung"],
      zeilen: [
        ["Kleine Neugründung", u(BSP_KLEIN), u(BSP_KLEIN), p(anteilProzent(BSP_KLEIN, BSP_KLEIN)), "Im Verhältnis erheblich; Bindung und Größe prüft das Konsulat zusätzlich"],
        ["Neugründung (Beispiel des Handbuchs)", u(Z.beispielStartkosten.wert), u(Z.beispielStartkosten.wert), p(anteilProzent(Z.beispielStartkosten.wert, Z.beispielStartkosten.wert)), "In der Regel erheblich"],
        ["Neugründung (Beispiel des Rechners)", u(START.kosten), `${u(START_INVEST)}; ${u(START.darlehen)} Darlehen des Unternehmens abgezogen, ${u(START.konto)} auf dem Konto nicht angerechnet`, p(START_ANTEIL), "Einzelfall: eine feste Grenze gibt es nicht"],
        ["Kauf mit Darlehen", u(BSP_KAUF.kosten), `${u(KAUF_INVEST)}; ${u(BSP_KAUF.darlehen)} Darlehen des Unternehmens abgezogen`, p(anteilProzent(KAUF_INVEST, BSP_KAUF.kosten)), "Einzelfall: eine feste Grenze gibt es nicht"],
        ["Kauf (Beispiel des Handbuchs)", mio(Z.beispielGrossKosten.wert), mio(Z.beispielGrossInvest.wert), p(GROSS_ANTEIL), "Kann schon wegen der Größe genügen"],
      ],
      fuss: [
        `Quelle der beiden Beispiele des Handbuchs: 9 FAM 402.9-6(D), Fassung vom ${FASSUNG}; Stand ${d(S)}.`,
        "Rechenbeispiele, keine Grenzwerte. Beträge für einzelne Branchen nennt keine amtliche Quelle; es entscheidet das US-Konsulat im Einzelfall.",
      ],
    },
    {
      typ: "text", id: "risiko-bindung", h2: "Im Risiko und unwiderruflich gebunden (at risk, irrevocably committed)",
      absaetze: [
        "Investieren heißt nach dem Handbuch: Mittel im geschäftlichen Sinn dem Risiko aussetzen, in der Hoffnung auf einen Ertrag. Die Mittel müssen teilweise oder ganz verloren gehen können, wenn das Geschäft schlecht läuft. Deshalb kommt das E-2-Visum für gemeinnützige Organisationen nicht in Betracht. Und deshalb zählen Darlehen nicht, die das Vermögen des Unternehmens sichert: Bei ihnen fehlt Ihr eigenes Risiko, auch wenn Sie zusätzlich private Werte als Sicherheit stellen (9 FAM 402.9-6(B)).",
        "Wer noch investiert, muss die Mittel fest zugesagt haben, und die Zusage muss echt und unwiderruflich sein. Ein Kauf unter der Bedingung, dass das Visum erteilt wird, kann trotzdem unwiderruflich sein: wenn die Mittel auf einem Treuhandkonto (escrow) liegen und mit der Erteilung freigegeben werden. Die Verordnung nennt die Treuhand ausdrücklich als einen der rechtlichen Wege zu dieser Bindung (22 CFR 41.51(b)(7)). Nicht genügen eine bloße Absicht, Geld, das ungebunden auf einem Konto liegt, und künftige Vereinbarungen ohne gegenwärtige Verpflichtung.",
        "Wer noch investiert, muss außerdem kurz vor dem Beginn des tatsächlichen Geschäftsbetriebs stehen. Verträge zu unterzeichnen, die sich wieder lösen lassen, oder Standorte zu suchen, reicht dafür nicht. Die Herkunft der Mittel muss legal sein; das Konsulat kann jeden Beleg verlangen, den es dafür braucht. Die Mittel dürfen auch aus den USA stammen. Sie müssen Ihnen gehören und unter Ihrer Kontrolle stehen.",
      ],
    },
    {
      typ: "text", id: "marginal", h2: "Mehr als ein minimaler Lebensunterhalt: der Test der Marginalität",
      absaetze: [
        "Eine erhebliche Summe allein genügt nicht; das Unternehmen darf außerdem nicht marginal sein. Marginal ist ein Unternehmen, das weder heute noch künftig genug Ertrag erwirtschaften kann, um mehr als einen minimalen Lebensunterhalt für Sie und Ihre Familie zu tragen (9 FAM 402.9-6(E), 22 CFR 41.51(b)(10)).",
        `Es gibt einen zweiten Weg. Ein Unternehmen, das heute oder künftig einen erheblichen wirtschaftlichen Beitrag leisten kann, ist nicht marginal, auch wenn es diesen Ertrag nicht erreicht. Die künftige Leistung soll in der Regel binnen ${JAHRE} Jahren ab Beginn des normalen Geschäftsbetriebs erreichbar sein. Der Zeitraum beginnt also nicht mit der Gründung, sondern mit dem normalen Betrieb.`,
        `Belegt wird das mit Zahlen. Für eine Neugründung nennt die Unterlagenliste des Handbuchs eine Finanzplanung für die nächsten ${PLAN} Jahre, gestützt auf einen ausführlichen Geschäftsplan, dazu Lohnlisten und Gehaltsnachweise, soweit es Beschäftigte gibt. Für ein bestehendes Unternehmen nennt sie Steuererklärungen, Jahresabschlüsse, die Lohnliste und die Formulare W-2 und W-4. Eine Mindestzahl an Stellen nennen weder Handbuch noch Verordnung. Abschlüsse, die nur auf Ihren eigenen Angaben beruhen und von niemandem testiert sind, genügen in der Regel nicht (9 FAM 402.9-6(D)). Wird ein Antrag wegen der Investition abgelehnt, lohnt der Blick auf die Prüfpunkte dieser Seite: Sind die Mittel unwiderruflich gebunden, sind Darlehen des Unternehmens herausgerechnet, ist die Herkunft lückenlos belegt, und zeigt der Plan mehr als einen minimalen Lebensunterhalt?`,
      ],
    },
    {
      typ: "tabelle", id: "unterlagen", h2: "Unterlagen zur Investitionssumme: die Liste des Handbuchs",
      lead: "Das Handbuch nennt eine Liste möglicher Nachweise (9 FAM 402.9-11(B)). Sie ist ausdrücklich ein Leitfaden und keine Pflichtliste; das Konsulat kann weitere Unterlagen verlangen.",
      kopf: ["Nachweis", "Neugründung", "Kauf eines bestehenden Unternehmens"],
      zeilen: [
        ["Kosten des Unternehmens", "Statistiken von Branchenverbänden, Schätzungen von Handelskammern, Marktstudien zu den Startkosten", "Steuerliche Bewertung, Gutachten zum Marktwert"],
        ["Getätigte Investition", "Liste von Ausstattung und Warenbestand, Rechnungen, Zahlungsbelege, erste Monatsmiete oder Jahresmiete im Voraus, Mietvertrag, Überweisungsbelege, erste Auszüge des Geschäftskontos", "Treuhandvereinbarung und Auszug des Treuhandkontos, unterzeichneter Kaufvertrag, Abschluss- und Übergabeunterlagen, Darlehensunterlagen, Finanzberichte, Steuererklärungen"],
        ["Herkunft der Mittel", "Vermögensaufstellung eines zugelassenen Wirtschaftsprüfers, Belege über verkaufte Immobilien oder Unternehmen, Auszüge mit dem Eingang der Mittel, testierte Abschlüsse", "Dieselben Nachweise"],
        ["Mehr als marginal", `Finanzplanung für ${PLAN} Jahre mit ausführlichem Geschäftsplan; Lohnliste, soweit es Beschäftigte gibt`, "US-Steuererklärungen, letzter Jahresabschluss, Lohnliste, Formulare W-2 und W-4"],
        ["Tätiges Unternehmen", "Gewerbeerlaubnis und Genehmigungen, Rechnungen von Lieferanten, Geschäftsunterlagen, Werbematerial, Rechnungen für Strom und Telefon", "Dieselben Nachweise"],
        ["Staatsangehörigkeit und Eigentum", "Reisepass, Geburtsurkunde oder Staatsangehörigkeitsnachweis, Anteilsscheine und Anteilsregister, Gesellschafts- oder Joint-Venture-Vertrag", "Dieselben Nachweise"],
      ],
      fuss: [`Quelle: 9 FAM 402.9-11(B), Fassung vom ${FASSUNG}; Stand ${d(S)}. Das Handbuch bittet, die Unterlagen mit Registern zu versehen und die tragenden Zahlen in Abschlüssen hervorzuheben.`],
    },
    {
      typ: "text", id: "dach", h2: "E2 Visum aus Deutschland, Österreich und der Schweiz: was für die Summe gilt",
      absaetze: [
        `Alle drei Länder stehen in der amtlichen Liste der Vertragsstaaten des Außenministeriums, jeweils für E-2: Deutschland seit dem ${d(E2I_VERTRAG.deutschland)}, Österreich seit dem ${d(E2I_VERTRAG.oesterreich)} und die Schweiz seit dem ${d(E2I_VERTRAG.schweiz)} (9 FAM 402.9-10). Handbuch und Verordnung nennen für die Investitionssumme keine eigenen Beträge je Land; es gelten dieselben Regeln.`,
        `Maßgeblich ist die Staatsangehörigkeit, nicht der Ort der Gründung. Investiert eine Gesellschaft, etwa eine GmbH, zählt die Staatsangehörigkeit ihrer Eigentümer; mindestens ${EIGENTUM} Prozent des Unternehmens müssen Staatsangehörigen des Vertragsstaats gehören (9 FAM 402.9-6(F)). Das Gesetz nennt eine Ausnahme: Wer die Staatsangehörigkeit durch eine Investition erworben und den E-Status noch nie erhalten hat, muss irgendwann vor dem Antrag mindestens ${WOHNSITZ} Jahre ununterbrochen in diesem Land gewohnt haben (8 U.S.C. § 1101(a)(15)(E)). Als Investor lenken Sie das Unternehmen, in der Regel mit mindestens ${KONTROLLE} Prozent Eigentum oder über die operative Leitung; eine Stellung als Geschäftsführer ohne echte Kontrolle reicht nicht (9 FAM 402.9-4(B)).`,
        "Die Kosten eines US-Unternehmens entstehen in US-Dollar; der Rechner arbeitet deshalb in Dollar. Ersparnisse aus Ihrem Heimatland zählen wie jede andere legale Quelle, wenn Sie den Weg der Mittel lückenlos belegen. Maschinen, die ein Unternehmen aus Europa in die USA bringt, um dort einen Betrieb aufzubauen oder zu erweitern, können zur Investition zählen, wenn sie im laufenden Geschäft genutzt werden (9 FAM 402.9-6(B)).",
      ],
    },
    {
      typ: "text", id: "kosten", h2: "E2 Visum Kosten neben der Investitionssumme",
      absaetze: [
        `Für den Antrag beim Konsulat nennt die Gebührenordnung des Außenministeriums eine Antragsgebühr von ${u(E2I_ZAHLEN.antragsgebuehr.wert)} für ein E-Visum (22 CFR 22.1, Posten 21(c)). Je nach Staatsangehörigkeit kann eine Ausstellungsgebühr nach dem Grundsatz der Gegenseitigkeit hinzukommen (Posten 23). Weitere gesetzliche Gebühren sind möglich. Das Honorar eines Anwalts für Einwanderungsrecht vereinbaren Sie mit ihm selbst.`,
        "Dazu kommen die laufenden Kosten der Gesellschaft: Staatsgebühren, der Registered Agent und die jährlichen Meldungen an die US-Steuerbehörde IRS. Ob das Konsulat solche Kosten der Investition zurechnet, regelt das Handbuch nicht ausdrücklich; tragen Sie sie im Rechner deshalb nicht als Investition ein, sondern planen Sie sie im Geschäftsplan als Ausgaben ein. Ebenso wenig sagt das Handbuch, ob Anwaltshonorare und Antragsgebühren zur Investition zählen; auch sie gehören nicht in den Rechner.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        GRUENDUNG.satz,
        "Eigentum und Leitung stehen im Operating Agreement Ihrer Gesellschaft; beides gehört zur Akte für das E2 Visum. Die Investition selbst und den Visumsantrag verantworten Sie mit einem Anwalt für Einwanderungsrecht.",
      ],
      punkte: [
        `${TEIL.ihrTeil}: ${GRUENDUNG.ihrTeil}`,
        "Visum: Der Antrag ist nicht Teil Ihres Mandats. Fragen des Einwanderungsrechts liegen bei Partner-Anwälten, in eigener Verantwortung.",
        `${TEIL.bedingung}: ${satz("S3", "de")} Über das Visum entscheidet allein die US-Behörde.`,
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Der Rechner gibt eine Orientierung nach Ihren Angaben, keine Zusage. Über das Visum entscheidet allein das US-Konsulat, bei einem Antrag im Inland USCIS; über die Einreise entscheidet die Grenzbehörde CBP.",
        "Der Rechner geht von einem Investor und einem Unternehmen aus. Gemeinsame Investitionen mehrerer Eigentümer, den Wert immaterieller Rechte und Betriebsmittel auf dem Geschäftskonto ordnet er nicht ein.",
        "Der Visumsantrag ist nicht Teil Ihres Mandats. FIAON leistet keine Rechtsdienstleistungen, auch nicht im Einwanderungsrecht. Investitionssumme und Einzelfall liegen bei Partner-Anwälten für Einwanderungsrecht; sie arbeiten in eigener Verantwortung.",
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
        satz("S8", "de"),
        `Stand der Vorschriften: ${d(S)}, abgeglichen mit 9 FAM 402.9 (Fassung vom ${FASSUNG}), 22 CFR 41.51 und 22 CFR 22.1. Regeln und Gebühren können sich ändern. Diese Seite erklärt Grundlagen und ersetzt keine rechtliche oder steuerliche Prüfung Ihres Falls.`,
      ],
    },
  ],
  fragen: [
    { f: "Gibt es eine Mindestinvestition für das E2 Visum?", a: "Nein. Das Handbuch des US-Außenministeriums sagt ausdrücklich, dass kein fester Dollarbetrag als Mindestinvestition gilt (9 FAM 402.9-6(D)). Maßgeblich ist der Proportionalitätstest: Ihre anrechenbaren Mittel im Verhältnis zu den Gesamtkosten des Unternehmens. Je geringer die Kosten, desto höher muss Ihr Anteil sein. Es entscheidet das US-Konsulat." },
    { f: `Reichen ${z(BEISPIEL_50K)} US-Dollar für ein E2 Visum?`, a: `Das hängt von den Gesamtkosten ab, nicht vom Betrag allein. Kostet das Unternehmen bis zur Betriebsbereitschaft ${u(BEISPIEL_50K)} und tragen Sie sie ganz selbst, liegt Ihr Anteil bei ${p(anteilProzent(BEISPIEL_50K, BEISPIEL_50K))}. Dann prüft das Konsulat zweierlei: ob der Betrag Ihre finanzielle Bindung zeigt und genügt, das Unternehmen aufzubauen und zu lenken (22 CFR 41.51(b)(9)), und ob es mehr als einen minimalen Lebensunterhalt Ihrer Familie erwirtschaftet oder einen erheblichen wirtschaftlichen Beitrag leistet.` },
    { f: "Zählt ein Kredit als Investition für das E2 Visum?", a: "Ja, wenn Sie selbst das Risiko tragen. Darlehen, die Ihr eigenes privates Vermögen sichert, etwa eine Grundschuld auf Ihre Immobilie, und Darlehen allein auf Ihre persönliche Unterschrift zählen. Darlehen, die das Vermögen des Unternehmens sichert, zählen nicht, auch nicht mit zusätzlichen privaten Sicherheiten (9 FAM 402.9-6(B))." },
    { f: "Zählt Geld auf dem Geschäftskonto zur E2-Investition?", a: "Geld, das ungebunden auf einem Konto liegt und jederzeit abgezogen werden könnte, genügt nach dem Handbuch nicht. Es zählt, sobald es für das Unternehmen ausgegeben oder unwiderruflich gebunden ist, etwa auf einem Treuhandkonto mit Freigabe bei Erteilung des Visums. Wie das Konsulat Betriebsmittel für feste Ausgaben einordnet, regelt das Handbuch nicht ausdrücklich." },
    { f: "Muss die Investition vor dem Visum ausgegeben sein?", a: "Nicht vollständig. Es genügt, im Begriff zu investieren: Die Mittel sind unwiderruflich gebunden, und der Geschäftsbetrieb steht kurz bevor. Ein Kauf unter der Bedingung des Visums kann reichen, wenn die Mittel auf einem Treuhandkonto liegen und mit der Erteilung freigegeben werden. Eine bloße Absicht oder unterzeichnete Verträge allein reichen nicht." },
    { f: "Was bedeutet marginal beim E2 Visum?", a: `Marginal ist ein Unternehmen, das weder heute noch künftig mehr als einen minimalen Lebensunterhalt für Sie und Ihre Familie erwirtschaften kann. Nicht marginal ist es, wenn es mehr Ertrag erreicht oder einen erheblichen wirtschaftlichen Beitrag leisten kann, in der Regel binnen ${JAHRE} Jahren ab Beginn des normalen Geschäftsbetriebs (22 CFR 41.51(b)(10)).` },
    { f: "Welche Kosten zählen zu den Gesamtkosten des Unternehmens?", a: "Bei einer Neugründung die tatsächlichen Kosten, bis das Unternehmen betriebsbereit ist: was Sie schon erworben haben, plus Schätzungen für alles, was noch fehlt. Bei einem Kauf in der Regel der Kaufpreis, also der Marktwert. Belegt wird das mit Rechnungen, Verträgen, Gutachten, Statistiken von Branchenverbänden oder Schätzungen von Handelskammern." },
    { f: "Wird die Investitionssumme bei einer Verlängerung neu bewertet?", a: "In der Regel nicht. Hat das Konsulat die Investition einmal als erheblich anerkannt, wird dieser Punkt nach dem Handbuch des Außenministeriums meist nicht erneut beurteilt. Eine Ausnahme ist ein Wechsel der Eigentümer, etwa wenn ein anderes Unternehmen die Anteile übernimmt (9 FAM 402.9-6(D))." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/e2-visum", "/business/wissen/markteintritt-usa", "/business/wissen/esta-geschaeftsreise-usa", "/business/wissen/markteintritt-usa-kosten"],
  quellen: [
    ...WERKZEUG.quellen,
    E2I_QUELLEN.cfr214,
    E2I_QUELLEN.uscisE2,
    E2I_QUELLEN.usc1101,
    E2I_QUELLEN.cfr221,
  ],
};

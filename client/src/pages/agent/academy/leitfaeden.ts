// ═══════════════════════════════════════════════════════════════════════════
// FIAON Academy — Leitfäden auf Abruf (23.08.2026, Justin: Stufe A/B/C)
// Kurzfassung je Stufe (kopierbar) + Langfassung für Kapitel 4. Erreichbar
// unter /agent/academy/leitfaeden. Regeln: Kunden siezen, keine Garantie, kein
// „beraten“; jede Zahlung ist eine direkte Überweisung mit Referenz – die
// erste wie jede Rate (seit 19.09.2026); Termine sofort aus der eigenen Availability.
//
// ── AUF DEM STAND DER TEAM-LEITFÄDEN (09.12.2026, E-472) ───────────────────
// Seit 09.12.2026 gelten im Office (Mehr › Skripte) die Leitfäden „Verkaufs-
// gespräch“ und „Startgespräch“ (Fassung 3.1). Diese Datei sagte bis dahin
// noch das Gegenteil — Vorher → Nachher:
//   · eine Begrüßung, die nach einer Zusage klang → „Ihr Antrag liegt fertig bei uns“
//   · „Über die Karte entscheidet die Bank“ / „Das legt die Bank fest – bis
//     25.000 €“ → kein Bank-Satz im Verkauf (E-468); das Wunschlimit ist unser Ziel
//   · „Das Girokonto bekommt jeder Kunde, unabhängig von der Bonität“ → raus (E-515)
//   · „Wir holen Ihre Auskunft mit Vollmacht“ → die Bonitätsauswertung aus
//     Ausweis und Kontoauszügen (E-365)
//   · Stufe C „Vertrag am Telefon“ (Annahmesatz) → er bekommt seinen Antrag aufs
//     Handy und unterschreibt selbst am Bildschirm
//   · „Ich setze die Rate einen Monat aus“ (E-042) → keine eigene Zusage zu
//     Aufschub, Rabatt oder Raten; Aufgabe an die Buchhaltung (Leitfäden 3.1)
//   · Stufe A = Zahlung gemeldet, noch nicht zugeordnet (wie die Telefonkartei)
//   · Österreich und Schweiz: kein Wort zu Konto, Karte, Limit oder Partnerbank (E-488)
// Jeder gesprochene Satz läuft durch telefonRegeln (shared/fiaon-ki-pruefung-
// regeln.ts) und wandPruefen (shared/fiaon-wortverbote.ts) — Werkzeug:
// 10_Nacharbeit/werkzeuge/leitfaden/academy-pruefen.mts (außerhalb des Repos).
// Preise und Wunschlimits aus dem Katalog (shared/fiaon-pakete.ts,
// shared/fiaon-antrag-neu.ts), die Bonitätsauswertung aus shared/fiaon-auskunft.ts,
// die Partnerbank aus shared/fiaon-partnerbank-dkb.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { PAKETE } from "@shared/fiaon-pakete";
import { ANTRAG_NEU_PAKETE } from "@shared/fiaon-antrag-neu";
import { AUSKUNFT_PREISE_CENTS, euroText } from "@shared/fiaon-auskunft";
import { DKB } from "@shared/fiaon-partnerbank-dkb";

const eur = (c: number) => (c / 100).toFixed(2).replace(".", ",") + " €";
const preis = (key: string) => eur(PAKETE.find((x) => x.key === key)?.preisCents ?? 0);
const tausend = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const limits = (key: string) => (ANTRAG_NEU_PAKETE.find((p) => p.key === key)?.limits ?? []).map(tausend).join(" · ") + " €";
const paketName = (key: string) => ANTRAG_NEU_PAKETE.find((p) => p.key === key)?.name.replace(/‑/g, "-") ?? key;
/** Das Beispiel, das der Leitfaden „Verkaufsgespräch“ durchzieht: FIAON Pro mit dem höchsten Wunschlimit des Pakets. */
const BEISPIEL_LIMIT = `${tausend(ANTRAG_NEU_PAKETE.find((p) => p.key === "pro")?.limits[2] ?? 5000)} €`;
const AUSWERTUNG_KUNDENPREIS = euroText(AUSKUNFT_PREISE_CENTS.privat.mitAbo);
const AUSWERTUNG_EINZELPREIS = euroText(AUSKUNFT_PREISE_CENTS.privat.einzeln);

export interface LeitfadenPhase { titel: string; ziel: string; saetze: string[]; hinweis?: string }
export interface Leitfaden { key: string; stufe: string; titel: string; wann: string; ziel: string; kurz: string[]; phasen: LeitfadenPhase[]; merke: string; /** Schritt in Kapitel 4, in dem geübt wird. */ schrittKey: string;
  /** Zu welchem der VIER Gespraeche gehoert dieser Leitfaden (27.08.2026, Team-Punkt 14)? */
  gespraech: GespraechArt;
  /** Die Situation innerhalb des Gespraechs — der Unterpunkt, nicht ein eigener Leitfaden. */
  situation: string;
}

// ═══════════════════════════════════════════════════════════════════════════
// VIER GESPRAECHE STATT NEUN LEITFAEDEN (27.08.2026, Team-Punkt 14)
//
// „Mitarbeiter wissen nicht mehr eindeutig, welchen Leitfaden sie wann
// verwenden sollen." Die Antwort des Teams selbst: Es gibt im Grunde nur vier
// Gespraeche — und Situationen DARIN. Die bewaehrten Texte bleiben Wort fuer
// Wort erhalten; sie sind jetzt Situationen unter ihrem Gespraech.
// Die Frage lautet nicht mehr „Stufe A oder B oder K?", sondern:
// „Welches Gespraech fuehre ich gerade?" — und die ist am Telefon immer klar.
// ═══════════════════════════════════════════════════════════════════════════
export type GespraechArt = "vertrieb_antrag" | "vertrieb_lead" | "onboarding" | "collections";
export const GESPRAECHE: { art: GespraechArt; titel: string; frage: string }[] = [
  { art: "vertrieb_antrag", titel: "Vertriebsgespräch – Kunde mit Antrag", frage: "Er hat einen Antrag gestellt. Je nach Lage: Zahlung gemeldet (A), erste Rate offen (B) — oder es geht um Konto & Karte." },
  { art: "vertrieb_lead", titel: "Vertriebsgespräch – Lead", frage: "Noch kein Antrag — ein Lead aus dem Formular (C). Speed-to-Lead, Ziel: Antrag heute." },
  { art: "onboarding", titel: "Onboarding-Gespräch (Startgespräch)", frage: "Bezahlter Kunde, das eine Pflichtgespräch. Danach ist sein Kundenbereich voll freigeschaltet." },
  { art: "collections", titel: "Collections-Gespräch", frage: "Eine Rate ist offen oder überfällig. Ziel: Zusage mit Datum — nie Inkasso-Ton beim eigenen Kunden." },
];

// ── DIE SÄTZE AUS DEM LEITFADEN „VERKAUFSGESPRÄCH“ (Fassung 3.1) — eine Stelle für A, B, C und die anderen ──
const BEGRUESSUNG = "„Guten Tag, hier ist [Vorname] von FIAON. Spreche ich mit Herrn [Nachname]?“";
const AUFNAHME = "„Kurz vorab: Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet — sind Sie damit einverstanden?“";
const AUFNAHME_NEIN = "„Alles klar, dann ohne Aufzeichnung — kein Problem.“";
const BEGRUESSUNG_HINWEIS = "Erst nach seinem Ja oder seinem Namen geht es um die Sache — vorher kein Antrag, kein Paket, kein Betrag; am Telefon kann auch jemand anderes sein.";
const AUFNAHME_HINWEIS = "Fragen, dann still sein. Bei Nein im Telefon „Ohne Aufzeichnung fortsetzen“ drücken und ganz normal weiter.";
const WEG_1 = "„So gehen wir es an: Aus Ihrem Ausweis und Ihren Kontoauszügen entwickeln wir Ihre FIAON-Bonitätsauswertung — Ihre Bonität so, wie eine Bank sie sieht, mit Ampel und Plan.“";
const WEG_2 = "„Dann erklären wir Ihnen jeden Eintrag Ihrer Auskunft, und mit Löschanträgen und Widersprüchen gehen wir an, was falsch oder abgelaufen ist.“";
const WEG_3 = "„Und danach bekommen Sie den fertigen Link unserer Partnerbank für Ihr Konto und Ihre Visa-Kreditkarte. Wir begleiten Sie den ganzen Weg.“";
const WEG_KURZ = "Der Weg in drei Sätzen: Bonitätsauswertung · jeder Eintrag erklärt (ab Pro mit Löschanträgen und Widersprüchen) · danach der fertige Link unserer Partnerbank (nur Kunden in Deutschland).";
const WEG_HINWEIS = "Löschanträge und Widersprüche gehören zu Pro, Ultra und High-End — bei FIAON Start nur „… erklären wir Ihnen jeden Eintrag Ihrer Auskunft.“ "
  + "Den dritten Satz (Link unserer Partnerbank) sagst du nur Kunden in Deutschland; in Österreich und der Schweiz endet der Weg mit „Wir begleiten Sie den ganzen Weg.“ "
  + "Fragt er nach, reicht ein Bild: „Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich ankommt.“";
const PAKET_SATZ = `„Mit Ihrem Wunschlimit von ${BEISPIEL_LIMIT} starten Sie im Paket ${paketName("pro")}: ${preis("pro")} im Monat, zwölf Monatsraten. `
  + "Alle drei Monate buchen Sie ein Limit-Gespräch mit Ihrer festen Ansprechpartnerin — gemeinsam steuern Sie das höchstmögliche Limit an.“";
const PAKET_HINWEIS = `Wunschlimit zur Wahl: ${paketName("start")} ${limits("start")} (${preis("start")}), ${paketName("pro")} ${limits("pro")} (${preis("pro")}), `
  + `${paketName("ultra")} ${limits("ultra")} (${preis("ultra")}), ${paketName("highend")} ${limits("highend")} (${preis("highend")}) — jedes Paket ein Jahresvertrag: zwölf Monatsraten, jede per Überweisung mit dem Verwendungszweck. `
  + `Das Paket folgt seinem Wunsch, nicht dem Druck; will er weniger ausgeben: „Dann starten wir mit ${paketName("start")} für ${preis("start")} im Monat.“ Ein Betrag steht bei dir immer mit dem Wort „Wunschlimit“; das Limit-Gespräch gibt es ab ${paketName("pro")}. `
  + "Österreich und Schweiz: das Paket nach der Leistung, ohne Limit.";
const ZAHLUNGSSEITE = `„Ich schicke Ihnen jetzt den Link zu Ihrer Zahlungsseite aufs Handy — dort stehen Betrag, Verwendungszweck und ein QR-Code für Ihre Banking-App. `
  + `Nach Ihrer Zahlung mit Ihrem Verwendungszweck schalten wir umgehend Ihren Account frei, damit Sie schnellstmöglich Ihre Visa-Kreditkarte mit Ihrem Wunschlimit von ${BEISPIEL_LIMIT} nutzen können. `
  + "Passt es Ihnen gleich jetzt — oder lieber heute Abend?“";
const ZAHLUNGSSEITE_HINWEIS = "„Nachrichten“ › „Rechnung schicken“ (Mail mit Rechnung und WhatsApp mit Knopf zur Zahlungsseite) oder in der Akte „Zahlungsdaten senden“. "
  + "Bankdaten liest du nie vor — sie stehen auf seiner Zahlungsseite. Österreich und Schweiz: „Nach Ihrer Zahlung mit Ihrem Verwendungszweck schalten wir umgehend Ihren Account frei — und starten direkt mit Ihrer Bonitätsauswertung.“";
const VERABREDUNG = "„Dann sprechen wir uns am [Tag] um [Uhrzeit]. Alles Wichtige steht in Ihrer Mail — und wenn etwas hakt, erreichen Sie mich direkt.“";
const KEIN_GELD = "„Danke, dass Sie das offen sagen. Ich nehme das auf, und wir melden uns dazu bei Ihnen.“";
const KEIN_GELD_HINWEIS = "Aufgabe an die Buchhaltung. Keine eigenen Zusagen zu Aufschub, Rabatt oder Raten.";

export const LEITFAEDEN: Leitfaden[] = [
  {
    key: "a", stufe: "A", schrittKey: "stufe-a", gespraech: "vertrieb_antrag", situation: "Zahlung gemeldet, noch nicht zugeordnet", titel: "Stufe A – Zahlung gemeldet, noch nicht zugeordnet",
    wann: "Der Kunde hat „Ich habe überwiesen“ geklickt. Bei uns ist die Zahlung noch nicht zugeordnet, und ein Startgespräch steht noch nicht im Kalender. In der Telefonkartei: Stufe A.",
    ziel: "Danke sagen, die Zahlung mit zwei Angaben zuordnen und das Startgespräch sofort aus deiner Availability eintragen. Sein Antrag liegt fertig bei uns — mehr sagst du über ihn nicht.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} Erst nach seinem Ja geht es um die Sache; in der Akte „PIN prüfen“.`,
      `Aufnahme: ${AUFNAHME} Ja abwarten — bei Nein: ${AUFNAHME_NEIN}`,
      "„Danke für Ihre Überweisung! Bei uns ist sie noch nicht zugeordnet — mit zwei kurzen Angaben geht das ganz schnell: Wann und von welcher Bank haben Sie überwiesen, und mit welchem Verwendungszweck?“",
      "„Super, danke! Sobald wir Ihre Zahlung zugeordnet haben, schalten wir umgehend Ihren Account frei. Dann geht es los mit Ihrem Startgespräch — lassen Sie uns das gleich eintragen: Ich hätte morgen um 10:30 oder um 15:00 Uhr. Was passt Ihnen besser?“ → sofort eintragen.",
      `Abschluss: ${VERABREDUNG} Ergebnis klicken (Termin · Zahlung gemeldet), die Angaben zur Überweisung in die Notiz.`,
    ],
    phasen: [
      { titel: "1 · Begrüßen und die Person sicher haben (30 Sekunden)", ziel: "Er weiß, wer anruft — und du weißt, dass du mit ihm selbst sprichst.", saetze: [BEGRUESSUNG], hinweis: `${BEGRUESSUNG_HINWEIS} Er hat schon bezahlt: in der Akte zusätzlich „PIN prüfen“.` },
      { titel: "2 · Der Aufnahme-Satz (15 Sekunden)", ziel: "Er hat hörbar Ja gesagt — oder ihr sprecht ohne Aufnahme weiter.", saetze: [AUFNAHME, `Wenn er Nein sagt: ${AUFNAHME_NEIN}`], hinweis: AUFNAHME_HINWEIS },
      { titel: "3 · Danke sagen und zuordnen (1 Minute)", ziel: "Du hast die Angaben, mit denen seine Zahlung gefunden wird.", saetze: ["„Danke für Ihre Überweisung! Bei uns ist sie noch nicht zugeordnet — mit zwei kurzen Angaben geht das ganz schnell: Wann und von welcher Bank haben Sie überwiesen, und mit welchem Verwendungszweck?“"], hinweis: "Zuhören und mitschreiben: Tag, Bank, Verwendungszweck. Sein Antrag liegt fertig bei uns; als „bezahlt“ zählt er erst, wenn die Bank den Eingang bestätigt." },
      { titel: "4 · Das Startgespräch eintragen (1 Minute)", ziel: "Ein Termin aus deiner Availability steht im Kalender — jetzt, nicht „ich schicke einen Link“.", saetze: ["„Super, danke! Sobald wir Ihre Zahlung zugeordnet haben, schalten wir umgehend Ihren Account frei. Dann geht es los mit Ihrem Startgespräch — lassen Sie uns das gleich eintragen: Ich hätte morgen um 10:30 oder um 15:00 Uhr. Was passt Ihnen besser?“", "„Dann trage ich Dienstag 10:30 ein. Sie bekommen gleich eine Bestätigung per Mail, und am Vortag eine Erinnerung.“"], hinweis: "Kalender offen haben und den nächsten freien Termin anbieten — mit dem Eintrag ist die Zeit wirklich blockiert. Steht im Vermerk „KEIN sofortiger Beginn verlangt“, trägst du das Startgespräch erst ab dem Datum im Vermerk ein." },
      { titel: "5 · Abschluss", ziel: "Verabredung, Ergebnis, Notiz.", saetze: [VERABREDUNG], hinweis: "Ergebnis klicken: Termin vereinbart · Kunde meldet Zahlung (noch nicht bankbestätigt). Tag, Bank und Verwendungszweck der Überweisung kommen in die Notiz." },
    ],
    merke: "Person sicher → Aufnahme → Danke und zuordnen → Startgespräch eintragen. Sein Antrag liegt fertig bei uns — mehr sagst du darüber nicht.",
  },
  {
    key: "b", stufe: "B", schrittKey: "stufe-b", gespraech: "vertrieb_antrag", situation: "Antrag fertig, erste Rate offen", titel: "Stufe B – Antrag fertig, erste Rate offen",
    wann: "Der Antrag liegt fertig bei uns, die erste Rate ist offen — er hat weder überwiesen noch „Ich habe überwiesen“ geklickt. In der Telefonkartei: Stufe B.",
    ziel: "An seinen Wunsch anknüpfen, den Weg in drei Sätzen zeigen, Paket und Wunschlimit bestätigen — und die erste Rate heute anstoßen: Link zur Zahlungsseite aufs Handy, Zeitpunkt verabreden.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} Dann der Aufnahme-Satz: ${AUFNAHME}`,
      "„Herzlich willkommen bei FIAON! Ihr Antrag für FIAON Pro liegt fertig bei uns — bis zum Start fehlt nur noch ein Schritt, und den wollte ich gern mit Ihnen gemeinsam machen. Vorher kurz: Wofür möchten Sie Ihre Karte am liebsten nutzen?“",
      WEG_KURZ,
      `Paket und Wunschlimit bestätigen: ${PAKET_SATZ}`,
      ZAHLUNGSSEITE,
      `Abschluss: ${VERABREDUNG} Ergebnis klicken (Tag der Zahlung), Rückruf mit Uhrzeit eintragen.`,
    ],
    phasen: [
      { titel: "1 · Begrüßen und Aufnahme (45 Sekunden)", ziel: "Die Person ist sicher, die Aufnahme geklärt.", saetze: [BEGRUESSUNG, AUFNAHME, `Wenn er Nein sagt: ${AUFNAHME_NEIN}`], hinweis: `${BEGRUESSUNG_HINWEIS} ${AUFNAHME_HINWEIS}` },
      { titel: "2 · Der Wunsch (2 Minuten)", ziel: "Du kennst sein Ziel in seinen Worten — darauf baust du alles Weitere.", saetze: ["„Herzlich willkommen bei FIAON! Ihr Antrag für FIAON Pro liegt fertig bei uns — bis zum Start fehlt nur noch ein Schritt, und den wollte ich gern mit Ihnen gemeinsam machen. Vorher kurz: Wofür möchten Sie Ihre Karte am liebsten nutzen?“"], hinweis: "Seine Worte notieren und später zurückgeben: „Sie sagten, für die Reise im Sommer — genau dafür …“ Höchstens eine zweite Frage: „Wurde Ihnen schon einmal eine Karte abgelehnt?“ Österreich und Schweiz: „Was möchten Sie an Ihrer Lage verändern?“" },
      { titel: "3 · Der Weg — in drei Sätzen (1,5 Minuten)", ziel: "Er versteht, was FIAON für ihn tut — konkret, nicht abstrakt.", saetze: [WEG_1, WEG_2, WEG_3], hinweis: WEG_HINWEIS },
      { titel: "4 · Paket und Wunschlimit (1 Minute)", ziel: "Er kennt Paket, Monatsrate und Laufzeit — passend zu seinem Wunsch.", saetze: [PAKET_SATZ], hinweis: PAKET_HINWEIS },
      { titel: "5 · Heute starten: die Zahlungsseite (2 Minuten)", ziel: "Ein klarer nächster Schritt mit Zeitpunkt — kein „melden Sie sich einfach“.", saetze: [ZAHLUNGSSEITE], hinweis: ZAHLUNGSSEITE_HINWEIS },
      { titel: "6 · Abschluss", ziel: "Verabredung mit Tag und Uhrzeit, Ergebnis, Notiz.", saetze: [VERABREDUNG], hinweis: "Ergebnis klicken („Wie lief es?“) mit dem Tag der Zahlung; Rückruf mit Uhrzeit eintragen. Notiz: sein Ziel in seinen Worten, Paket, Wunschlimit. Sagt er „Ich habe gerade kein Geld“: „Danke, dass Sie das offen sagen — ich will Sie nicht drängen. Welcher Tag passt Ihnen besser? Dann melde ich mich an dem Tag kurz bei Ihnen.“ (Rückruf eintragen, keine eigenen Zusagen zu Rabatt, Raten oder Aufschub.)" },
    ],
    merke: "Person sicher → Wunsch → Weg in drei Sätzen → Paket und Wunschlimit → Zahlungsseite aufs Handy → Verabredung. Sein Antrag ist fertig, er muss nur noch überweisen.",
  },
  {
    key: "c", stufe: "C", schrittKey: "stufe-c", gespraech: "vertrieb_lead", situation: "Frischer Lead (erste 5 Minuten)", titel: "Stufe C – Lead, noch kein Antrag",
    wann: "Ein Lead aus dem Formular, noch kein Antrag. Speed-to-Lead: innerhalb von fünf Minuten, nach der Vorab-Nachricht mit deinem Namen. In der Telefonkartei: Stufe C.",
    ziel: "Seinen Wunsch verstehen, den Weg in drei Sätzen zeigen, Paket und Wunschlimit passend wählen — und ihm seinen persönlichen Antrag aufs Handy schicken. Den Vertrag liest und unterschreibt er selbst am Bildschirm; danach weiter wie bei Stufe B.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} Dann der Aufnahme-Satz: ${AUFNAHME}`,
      "„Sie hatten sich bei uns gemeldet, weil Sie eine Kreditkarte möchten. Wofür möchten Sie sie am liebsten nutzen?“",
      WEG_KURZ,
      `Paket und Wunschlimit: ${PAKET_SATZ}`,
      "„Dann machen wir das am besten gleich zusammen: Ich schicke Ihnen jetzt Ihren persönlichen Antrag aufs Handy. Das dauert rund fünf Minuten, und ich bleibe so lange dran.“ → „Nachrichten“ › „Antrag schicken“.",
      "Den Vertrag liest und unterschreibt er selbst am Bildschirm — du schließt am Telefon nie etwas für ihn ab. Danach weiter wie bei Stufe B (Zahlungsseite aufs Handy).",
    ],
    phasen: [
      { titel: "1 · Begrüßen und die Person sicher haben (30 Sekunden)", ziel: "Er weiß, wer anruft — und du weißt, dass du mit ihm selbst sprichst.", saetze: [BEGRUESSUNG], hinweis: BEGRUESSUNG_HINWEIS },
      { titel: "2 · Der Aufnahme-Satz (15 Sekunden)", ziel: "Er hat hörbar Ja gesagt — oder ihr sprecht ohne Aufnahme weiter.", saetze: [AUFNAHME, "Wenn er zögert: „Ist nur für unsere Unterlagen — wenn Sie lieber nicht möchten, ist das völlig okay.“", `Wenn er Nein sagt: ${AUFNAHME_NEIN}`], hinweis: AUFNAHME_HINWEIS },
      { titel: "3 · Der Wunsch (2 Minuten)", ziel: "Du kennst sein Ziel in seinen Worten.", saetze: ["„Sie hatten sich bei uns gemeldet, weil Sie eine Kreditkarte möchten. Wofür möchten Sie sie am liebsten nutzen?“"], hinweis: "Zuhören und seine Worte notieren — später gibst du sie zurück. Höchstens eine zweite Frage: „Wurde Ihnen schon einmal eine Karte abgelehnt?“ Österreich und Schweiz: „Sie hatten sich bei uns gemeldet — was möchten Sie an Ihrer Lage verändern?“" },
      { titel: "4 · Der Weg — in drei Sätzen (1,5 Minuten)", ziel: "Er versteht, was FIAON für ihn tut — konkret, nicht abstrakt.", saetze: [WEG_1, WEG_2, WEG_3], hinweis: WEG_HINWEIS },
      { titel: "5 · Paket und Wunschlimit (2 Minuten)", ziel: "Er wählt das Paket, das zu seinem Wunsch passt — und kennt Monatsrate und Laufzeit.", saetze: [PAKET_SATZ], hinweis: PAKET_HINWEIS },
      { titel: "6 · Heute starten: der Antrag aufs Handy (2 Minuten)", ziel: "Er füllt seinen Antrag aus, während du dranbleibst — danach die Zahlungsseite wie bei Stufe B.", saetze: ["„Dann machen wir das am besten gleich zusammen: Ich schicke Ihnen jetzt Ihren persönlichen Antrag aufs Handy. Das dauert rund fünf Minuten, und ich bleibe so lange dran.“", VERABREDUNG], hinweis: "Telefonkartei › „Nachrichten“ › „Antrag schicken“. Den Vertrag liest und unterschreibt er selbst am Bildschirm — du schließt am Telefon nie etwas für ihn ab. Danach weiter wie bei Stufe B. Ergebnis klicken, Notiz: sein Ziel in seinen Worten, Paket, Wunschlimit, Tag der Zahlung." },
    ],
    merke: "Person sicher → Aufnahme → Wunsch → Weg in drei Sätzen → Paket und Wunschlimit → Antrag aufs Handy. Unterschreiben tut er selbst — immer.",
  },
  {
    key: "r", stufe: "R", schrittKey: "zahlungserinnerung", gespraech: "collections", situation: "Reaktivierung — lange nichts gezahlt", titel: "Reaktivierung – der Kunde, der lange gewartet hat", wann: "Ein Kunde mit überfälliger Rate, oft mit schwierigem Start und ohne Onboarding. Ausdrücklich kein Inkasso-Ton.",
    ziel: "Vorstellen, ehrlich entschuldigen, zuhören, die Akte aufräumen — dann die offene Rate: Er überweist mit seinem Verwendungszweck, oder du nimmst auf, was ihn hindert, und gibst es als Aufgabe an die Buchhaltung. Immer: das Startgespräch eintragen. Zahlt ein Kunde aus dem Altbestand, gibt es für dich den Reaktivierungsbonus.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} — dann: „Ich rufe an, um mich vorzustellen: Ich kümmere mich ab jetzt um Ihre Akte.“`,
      "„Ich weiß, Sie hatten einen echt schwierigen Start bei uns, und dafür möchte ich mich zuerst entschuldigen – Sie haben lange gewartet.“",
      "Zuhören („Wo stehen Sie, was ist liegen geblieben?“), dann konkret sagen, was du diese Woche anstößt.",
      `Die Rate, ohne Druck: „Wenn es für Sie passt, überweisen Sie die Rate mit Ihrem Verwendungszweck — dann lege ich sofort los.“ Passt es gerade nicht: ${KEIN_GELD} (${KEIN_GELD_HINWEIS})`,
      "Immer: das Startgespräch sofort aus deiner Availability eintragen. Keine Fristen, keine Drohungen, nie „SCHUFA“.",
    ],
    phasen: [
      { titel: "1 · Vorstellen und entschuldigen", ziel: "Kein Mahnanruf – ein Neuanfang.", saetze: [BEGRUESSUNG, "„Ich rufe an, um mich vorzustellen: Ich kümmere mich ab jetzt um Ihre Akte.“", "„Ich weiß, Sie hatten einen echt schwierigen Start bei uns, und dafür möchte ich mich zuerst entschuldigen. Sie haben lange gewartet – das war nicht in Ordnung.“"], hinweis: `${BEGRUESSUNG_HINWEIS} Die Entschuldigung kommt zuerst, nicht die Rate.` },
      { titel: "2 · Zuhören und aufräumen", ziel: "Sein Ärger bekommt Raum; ab jetzt ist jemand zuständig.", saetze: ["„Erzählen Sie mir kurz, wo Sie stehen – was ist bei Ihnen liegen geblieben?“", "„Ich habe Ihre Akte vor mir: [Stand nennen]. Das nehme ich jetzt in die Hand.“"], hinweis: "Nichts schönreden. Konkret sagen, was diese Woche passiert." },
      { titel: "3 · Die offene Rate – ohne Druck", ziel: "Er überweist — oder du weißt, was ihn hindert, und gibst es weiter.", saetze: ["„Bei Ihnen ist eine Rate offen. Ich will, dass sich das für Sie wieder lohnt, bevor wir über Geld reden.“", "„Wenn es für Sie passt: Überweisen Sie die Rate mit Ihrem Verwendungszweck, und ich lege sofort los.“", `Wenn es gerade nicht passt: ${KEIN_GELD}`], hinweis: `${KEIN_GELD_HINWEIS} Zahlt ein Kunde aus dem Altbestand, gibt es für dich den Reaktivierungsbonus (die Hälfte des Zahlungswerts, E-042a); sonst die normale Provision.` },
      { titel: "4 · Startgespräch – immer", ziel: "Das Gespräch endet mit einem eingetragenen Termin.", saetze: ["„Ich habe Donnerstag 10:00 oder Freitag 14:30 – wann passt es Ihnen?“", "„Eingetragen – Sie bekommen die Bestätigung per Mail, und mich erreichen Sie ab jetzt direkt.“"], hinweis: "Im Startgespräch geht es um seine Unterlagen und die Bonitätsauswertung — zeigt die Akte „Im Paket enthalten“, ist sie in seinem Paket enthalten. Ergebnis klicken." },
    ],
    merke: "Person sicher → entschuldigen → zuhören → aufräumen → Rate oder Aufgabe an die Buchhaltung → Termin. Kein Inkasso-Ton, nie.",
  },
  // ══════════════════════════════════════════════════════════════════════════
  // NEU 24.08.2026 — Justin: „Der Kunde kommt ja mit der Erwartungshaltung
  // ‚Ich brauche eine Kreditkarte' — das müssen wir nun auch erfüllen … das
  // kann auch in die Akademie, Leitfäden und Co. kommen, damit der Ablauf klar
  // ist."
  //
  // Dies ist das Gespräch, auf das die ganze Betreuung hinarbeitet. Es ist
  // KEIN Verkaufsgespräch — der Kunde hat schon bezahlt. Es ist die Einlösung
  // des Versprechens aus Leitfaden A und B („Sie haben sich wegen der
  // Kreditkarte gemeldet"). Deshalb ist der Ton stolz, nicht werbend.
  //
  // Wortwahl bindend: KOOPERATIONSPARTNER oder Partnerbank, nie „Affiliate".
  // Die Bank darf genannt werden — ihre Leistungen SIND das Argument.
  // 09.12.2026 (E-472): nur Kunden in Deutschland (E-488); der Link kommt nach der
  // Bonitätsauswertung (E-363); die Bedingungen aus shared/fiaon-partnerbank-dkb.ts —
  // keine Aktion der Bank mehr im Text (vorher „bis zu 200 € Startguthaben“), keine
  // Aussage über alle Banken („anders geht es bei keiner Bank“), kein Bank-Satz.
  // ══════════════════════════════════════════════════════════════════════════
  {
    key: "k", stufe: "K", schrittKey: "stufe-a", gespraech: "vertrieb_antrag", situation: "Konto & Karte — der Zielanruf",
    titel: "Konto & Karte – der Anruf, auf den alles hinauslief",
    wann: "Nur Kunden mit Wohnsitz in Deutschland — in Österreich und der Schweiz gibt es diesen Anruf nicht (kein Wort zu Konto, Karte oder Partnerbank). Seit E-363 geht der Link unserer Partnerbank nach der Freigabe seiner Bonitätsauswertung automatisch per Mail raus („Ihr Link zur Karte ist da“). Dein Anruf begleitet ihn: Du erklärst den Weg — erst das Girokonto, dann die Visa-Kreditkarte.",
    ziel: "Dem Kunden sagen, dass er am Ziel ist — und ihm den Weg in der richtigen Reihenfolge erklären: erst das Girokonto, dann die Kreditkarte. Danach prüfen, ob der Link da ist, und einen Rückruf verabreden.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} — dann: „Ich rufe an, weil bei Ihnen jetzt alles zusammen ist — und ich habe gute Nachrichten.“`,
      "Was jetzt passiert ist, konkret nennen: Bonitätsauswertung liegt vor, der Link unserer Partnerbank ist in seinem Postfach. „Genau darauf haben wir hingearbeitet.“",
      "Den nächsten Schritt erklären: „Mit Ihrer Bonitätsauswertung im Rücken stellen Sie jetzt den Antrag bei unserer Partnerbank: erst für Ihr Girokonto, dann buchen Sie dort Ihre Visa-Kreditkarte dazu.“",
      "Die Reihenfolge erklären: „Zuerst eröffnen Sie ein Girokonto bei unserem Kooperationspartner, der DKB. Aus diesem Konto heraus buchen Sie dann die Kreditkarte dazu — so ist der Weg bei unserer Partnerbank.“",
      `Die Vorteile nennen (Kontoführung kostenlos ab ${DKB.geldeingangEuro} € Geldeingang im Monat oder unter ${DKB.freiBisAlter}, Visa Debitkarte dabei, Echtzeitüberweisungen in rund ${DKB.echtzeitSekunden} Sekunden, Wechselservice).`,
      `„Den Link haben Sie schon per Mail — rund ${DKB.eroeffnungMinuten} Minuten, Ausweis bereithalten fürs Video-Ident. Sobald Ihr Kartenantrag bestätigt ist, ist die Karte in der Regel in zwei bis fünf Werktagen bei Ihnen, und meist können Sie sie vorher schon mit Apple Pay nutzen.“`,
      "Rückruf verabreden: „Ich melde mich in drei Tagen kurz, ob alles geklappt hat.“ → Ergebnis „Rückruf vereinbart“ klicken.",
    ],
    phasen: [
      {
        titel: "1 · Die gute Nachricht (30 Sekunden)",
        ziel: "Der Kunde merkt, dass sich sein Geld gelohnt hat — bevor irgendetwas Neues kommt.",
        saetze: [
          BEGRUESSUNG,
          "„Ich rufe an, weil bei Ihnen jetzt alles zusammen ist: Ihre Bonitätsauswertung liegt vor, und der Link unserer Partnerbank ist in Ihrem Postfach.“",
          "„Genau darauf haben wir hingearbeitet — jetzt gehen wir den nächsten Schritt: Ihr eigenes Girokonto und Ihre Visa-Kreditkarte.“",
        ],
        hinweis: `${BEGRUESSUNG_HINWEIS} Erst die Anerkennung, dann der Weg. Wer sofort mit dem Link anfängt, macht aus einem Erfolg eine Werbemail.`,
      },
      {
        titel: "2 · Warum erst das Konto (1 Minute)",
        ziel: "Die Reihenfolge sitzt — sonst sucht er die Karte zuerst und findet sie nicht.",
        saetze: [
          "„Der Weg hat zwei Schritte: Zuerst eröffnen Sie ein Girokonto bei unserem Kooperationspartner, der DKB.“",
          "„Aus diesem Konto heraus buchen Sie danach die Visa-Kreditkarte dazu — mit einem Klick in Ihrem Banking. So ist der Weg bei unserer Partnerbank.“",
          "Wenn er fragt, warum nicht direkt: „Die Kreditkarte buchen Sie bei unserer Partnerbank aus dem Girokonto heraus dazu — deshalb kommt das Konto zuerst.“",
        ],
        hinweis: "Die Reihenfolge ist die der Partnerbank: erst das Konto, dann die Karte — immer.",
      },
      {
        titel: "3 · Was das Konto ihm bringt (1 Minute)",
        ziel: "Er sieht das Konto als Gewinn, nicht als Bedingung.",
        saetze: [
          `„Die Kontoführung kostet Sie nichts, wenn monatlich ${DKB.geldeingangEuro} Euro eingehen — und solange Sie unter ${DKB.freiBisAlter} sind, generell nicht.“`,
          "„Die Visa Debitkarte ist dabei, weltweit und mit Apple Pay oder Google Pay.“",
          `„Überweisungen kommen in rund ${DKB.echtzeitSekunden} Sekunden an, rund um die Uhr.“`,
          `Wenn er ein Konto hat: „Sie können das als Zweitkonto führen — oder mit dem Wechselservice umziehen; der informiert Ihre Vertragspartner in unter ${DKB.wechselMinuten} Minuten.“`,
        ],
        hinweis: "Nie versprechen, dass die Partnerbank ihn annimmt, und keine Aktion der Bank nennen — die wechseln. Fragt er, ob er die Karte bekommt: „Was Sie bei uns fest in der Hand haben, ist unsere Arbeit: Wir holen das Beste aus Ihrer Lage heraus und bereiten Ihren Antrag so vor, dass er so stark wie möglich bei unserer Partnerbank ankommt. Und wir bleiben mit Ihnen dran.“",
      },
      {
        titel: "4 · Den Weg prüfen (30 Sekunden)",
        ziel: "Der Link ist da, während er noch am Telefon ist.",
        saetze: [
          "„Der Link ist schon in Ihrem Postfach — schauen Sie gern kurz nach, ob die Mail da ist.“",
          `„Rechnen Sie mit rund ${DKB.eroeffnungMinuten} Minuten. Halten Sie Ihren Ausweis bereit fürs Video-Ident — genau den, den Sie bei uns schon hinterlegt haben.“`,
          "„Sobald Ihr Kartenantrag bestätigt ist, ist die Karte in der Regel in zwei bis fünf Werktagen bei Ihnen, und meist können Sie sie vorher schon mit Apple Pay nutzen.“",
        ],
        // E-IT-B (08.10.2026): Die Einladung ist meist schon automatisch raus — dann „E-Mail erneut senden“.
        hinweis: "Seit E-363 geht die Einladung nach der Freigabe der Bonitätsauswertung automatisch raus (Verträge PV-2026-10-05b: nach der ersten Zahlung). Hat er sie nicht: in der Akte im Kasten „Konto & Karte“ (Überblick oder „Sein Antrag“) → „E-Mail erneut senden“ — derselbe Link, keine neue Einladung, höchstens drei am Tag. Steht dort „An diese Adresse kommt nichts an“, erst die Adresse mit ihm prüfen und unter „Daten“ ändern. Noch keine Einladung und alle Bedingungen erfüllt: „Karte bestellen“. Für dich sind das 10 € — auszahlbar, sobald der Partner die Eröffnung bestätigt.",
      },
      {
        titel: "5 · Rückruf verabreden",
        ziel: "Wer beim Video-Ident hängen bleibt, bricht ab und sagt es niemandem.",
        saetze: [
          "„Ich melde mich in drei Tagen kurz und frage, ob alles geklappt hat. Wenn vorher etwas hakt, erreichen Sie mich direkt.“",
        ],
        hinweis: "Ergebnis klicken: „Rückruf vereinbart“ mit Datum. Ohne diesen Rückruf verlierst du die Hälfte der Eröffnungen an eine Frage, die niemand gestellt hat.",
      },
    ],
    merke: "Anerkennen → Reihenfolge erklären → Vorteile → Link → Rückruf. Erst das Konto, dann die Karte — und nur für Kunden in Deutschland.",
  },
  // ══════════════════════════════════════════════════════════════════════════
  // DAS STARTGESPRÄCH (09.12.2026, E-472): dieselben acht Schritte wie die
  // Agenda im Cockpit (shared/fiaon-onboarding-agenda.ts) und der Leitfaden
  // „Startgespräch“ (Fassung 3.1). Vorher: „Wir holen Ihre Auskunft mit Ihrer
  // Vollmacht“, „die Auskunft (149 €) bestelle ich Ihnen“ und „Die Bank
  // entscheidet ist der ehrliche Satz“ — alles drei gilt nicht mehr.
  // ══════════════════════════════════════════════════════════════════════════
  {
    key: "ob", stufe: "O", schrittKey: "stufe-a", gespraech: "onboarding", situation: "Das Startgespräch (15 Minuten)",
    titel: "Onboarding – das Startgespräch", wann: "Der Kunde hat bezahlt, die erste Rate ist gebucht. Dieses eine Gespräch ist Pflicht — danach schaltest du seinen Kundenbereich voll frei. Es läuft über das Cockpit (Onboarding-Raum oder Kalender-Klick auf den Termin) und folgt dessen acht Schritten. Steht im Vermerk „KEIN sofortiger Beginn verlangt“, führst du es erst ab dem Datum im Vermerk.",
    ziel: "Er weiß, was er als Nächstes tut: sein Ziel, einmal durch den Kundenbereich, sein Fahrplan, seine Unterlagen, seine Bonitätsauswertung, Monatsrate und Laufzeit, die Selbstauskunft — und am Ende ABSCHLIESSEN, damit sein Kundenbereich freigeschaltet ist.",
    kurz: [
      "Vorher in der Akte (60 Sekunden): Land, Paket, Wunschlimit, sein Ziel aus der Notiz des Verkaufs — und die Bonitätsauswertung: „Im Paket enthalten“ oder mit Preis? Österreich und Schweiz: kein Wort zu Konto, Karte oder Limit.",
      `Begrüßung und Sicherheit: „Guten Tag, hier ist [Vorname] von FIAON. Spreche ich mit Frau [Nachname]?“ · „Kurz zur Sicherheit: Nennen Sie mir bitte Ihre persönliche FIAON-PIN.“ · dann der Aufnahme-Satz.`,
      "„Herzlich willkommen bei FIAON — schön, dass Sie da sind! Ich habe fünfzehn Minuten für Sie eingeplant. Danach wissen Sie genau, wie es weitergeht, und Ihr Kundenbereich ist vollständig nutzbar. Vorab: Was ist Ihr Ziel — wofür möchten Sie Ihre Karte nutzen?“",
      "Tour, Fahrplan, Unterlagen: einmal gemeinsam durch fiaon.com/app — „Zuerst laden Sie Ihren Ausweis und Ihre Kontoauszüge hoch. Daraus entwickeln wir Ihre FIAON-Bonitätsauswertung.“ Am besten gleich zusammen hochladen.",
      `Bonitätsauswertung: „Sie ist in Ihrem Paket enthalten.“ — wenn die Akte „Im Paket enthalten“ zeigt (der Normalfall bei neuen Paketkunden; das Cockpit zeigt dir den passenden Satz). Zeigt sie einen Preis: Kundenpreis ${AUSWERTUNG_KUNDENPREIS} einmalig, kein Abo (einzeln ${AUSWERTUNG_EINZELPREIS}).`,
      `Monatsrate und Laufzeit: „Ihr Paket FIAON Pro kostet ${preis("pro")} im Monat — das ist eine Monatsrate, nicht einmalig. Ihr Vertrag läuft zwölf Monate, danach ist er monatlich kündbar.“ — und die nächste Fälligkeit nennen.`,
      "Abschluss: zusammenfassen, Rückruf mit Tag und Uhrzeit — „Ihr Kundenbereich ist ab jetzt vollständig freigeschaltet — herzlich willkommen!“ — und im Cockpit auf „Abschließen“ klicken. ERST DER KLICK schaltet frei.",
    ],
    phasen: [
      { titel: "1 · Begrüßung, Sicherheit und sein Ziel (2 Minuten)", ziel: "Er weiß, wer anruft und wie lange es dauert — und du kennst sein Ziel.", saetze: ["„Guten Tag, hier ist [Vorname] von FIAON. Spreche ich mit Frau [Nachname]?“", "„Kurz zur Sicherheit: Nennen Sie mir bitte Ihre persönliche FIAON-PIN.“", "„Und kurz vorab: Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet — sind Sie damit einverstanden?“", "„Herzlich willkommen bei FIAON — schön, dass Sie da sind! Ich habe fünfzehn Minuten für Sie eingeplant. Danach wissen Sie genau, wie es weitergeht, und Ihr Kundenbereich ist vollständig nutzbar. Vorab: Was ist Ihr Ziel — wofür möchten Sie Ihre Karte nutzen?“"], hinweis: `In der Akte „PIN prüfen“. PIN vergessen: Im Kundenbereich unter Mehr › Persönliche PIN setzt er sie über „PIN vergessen?“ neu. Aufnahme: Ja abwarten; bei Nein ${AUFNAHME_NEIN} und im Telefon „Ohne Aufzeichnung fortsetzen“. Österreich und Schweiz: nur nach seinem Ziel fragen. Pflichtnotiz: sein Ziel, in seinen Worten.` },
      { titel: "2 · Plattform-Tour (2 Minuten)", ziel: "Er ist den Weg einmal mit dir gegangen — dann findet er ihn wieder.", saetze: ["„Öffnen Sie gern einmal Ihren Kundenbereich unter fiaon.com/app — dann gehen wir das zusammen durch. Auf der Übersicht sehen Sie Ihren Stand, im Fahrplan Ihre Schritte, und unter ‚Unterlagen‘, was noch fehlt.“"], hinweis: "„Mein Konto“ zeigen: Adresse und Telefonnummer ändert er dort selbst. Und die Hilfe: dort steht, wie er dich erreicht." },
      { titel: "3 · Der Fahrplan (2 Minuten)", ziel: "Er könnte seinen Weg jemand anderem erklären. Wer den Weg kennt, wird nicht ungeduldig.", saetze: ["„So geht es für Sie weiter: Zuerst laden Sie Ihren Ausweis und Ihre Kontoauszüge hoch. Daraus entwickeln wir Ihre FIAON-Bonitätsauswertung.“", "„Danach bekommen Sie direkt den fertigen Link unserer Partnerbank — erst für Ihr Girokonto, dann buchen Sie dort Ihre Visa-Kreditkarte dazu.“", "„Und parallel erklären wir Ihnen jeden Eintrag Ihrer Auskunft und gehen mit Löschanträgen und Widersprüchen an, was falsch oder abgelaufen ist.“"], hinweis: "Bei FIAON Start ohne den letzten Halbsatz — dort erklären wir die Einträge. Zeiten nennst du nur mit „in der Regel“. Den zweiten Satz — den Link unserer Partnerbank — sagst du nur Kunden in Deutschland. Pflichtnotiz: bei welchem Schritt er steht und was sein nächster ist." },
      { titel: "4 · Unterlagen — am besten sofort (2 Minuten)", ziel: "Die Unterlagen sind hochgeladen — oder es steht ein Tag fest.", saetze: ["„Was ich von Ihnen brauche, sind zwei Dinge: Ihren Ausweis oder Reisepass und Ihre Kontoauszüge der letzten drei Monate. Ein Handyfoto reicht, wenn alles gut lesbar ist. Wollen wir das gleich zusammen machen? Ich bleibe dran.“"], hinweis: "Weg zeigen: „Unterlagen“ › hochladen. Die Bank-Anleitung dort zeigt, wie er den Auszug bei seiner eigenen Bank herunterlädt. Kann er gerade nicht: Tag festhalten. Fehlende Unterlagen sind der häufigste Grund, warum es nicht weitergeht." },
      { titel: "5 · Die Bonitätsauswertung (1,5 Minuten)", ziel: "Er weiß, was er bekommt — und freut sich darauf.", saetze: ["„Aus Ihren Unterlagen entwickeln wir Ihre FIAON-Bonitätsauswertung: Ihre Bonität so, wie eine Bank sie sieht — jede Ausgabe im Detail, mit Ampel, Finanzwert und Plan. Sie ist in Ihrem Paket enthalten. Und keine Sorge: Wir fragen dafür bei keiner Auskunftei an, es entsteht kein Eintrag.“", "Fragt er nach der kostenlosen Datenkopie: „Ja, die gibt es kostenlos bei der Auskunftei — legen Sie sie gern dazu, wir beziehen sie mit ein.“"], hinweis: `So sagst du es, wenn die Akte „Im Paket enthalten“ zeigt — der Normalfall bei neuen Paketkunden; das Cockpit zeigt dir dann genau diesen Satz. Zeigt sie einen Preis, nennst du den Kundenpreis: ${AUSWERTUNG_KUNDENPREIS} einmalig, kein Abo (einzeln ${AUSWERTUNG_EINZELPREIS}) — will er sie, in der Akte „Bonitätsauswertung anbieten“.` },
      { titel: "6 · Monatsrate und Laufzeit (1,5 Minuten)", ziel: "Er hat ein zweites Mal gehört, dass er monatlich zahlt — und bestätigt es selbst.", saetze: [`„Damit wir auf einer Linie sind, kurz das Formale: Ihr Paket FIAON Pro kostet ${preis("pro")} im Monat — das ist eine Monatsrate, nicht einmalig. Ihr Vertrag läuft zwölf Monate, danach ist er monatlich kündbar. Jede Rate überweisen Sie mit Ihrem Verwendungszweck, die nächste ist am [Datum] fällig. Ist das so für Sie in Ordnung?“`], hinweis: "Betrag und Datum stehen in der Akte — nennen, ruhig und ohne „nur“ oder „lediglich“. Pflichtnotiz (im Cockpit „Abo-Klarheit“): was er bestätigt hat, wörtlich." },
      { titel: "7 · Die Selbstauskunft (1 Minute)", ziel: "Er weiß, dass sie auf ihn wartet und wofür sie gut ist.", saetze: ["„In Ihrem Kundenbereich wartet noch Ihre Selbstauskunft — ein paar kurze Fragen zu Konto, Einkommen und Verträgen. Die füllen Sie in Ruhe selbst aus. Daraus sehen Sie, was Sie beantragen können.“"], hinweis: "Nichts am Telefon abfragen. Fragt er, was dabei herauskommt: „Am Ende steht in Ihrem Kundenbereich, was Sie beantragen können — bei manchen Punkten schon mit Betrag.“" },
      { titel: "8 · Nächste Schritte und Freischaltung (3 Minuten)", ziel: "Das Gespräch endet mit einer Verabredung — und sein Kundenbereich ist FREIGESCHALTET.", saetze: ["„Dann fasse ich kurz zusammen: Sie laden bis [Tag] Ihren Ausweis und Ihre Kontoauszüge hoch. Wir entwickeln daraus Ihre Bonitätsauswertung, und danach kommt Ihr Link unserer Partnerbank. Ich melde mich am [Tag] kurz bei Ihnen. Wenn vorher etwas hakt: Hilfe in Ihrem Kundenbereich, oder direkt bei mir.“", "„Ihr Kundenbereich ist ab jetzt vollständig freigeschaltet — herzlich willkommen!“"], hinweis: "Pflichtnotiz: was verabredet ist; Rückruf mit Tag und Uhrzeit eintragen. Dann im Cockpit auf „Abschließen“ klicken — ERST DAS schaltet frei. Lief das Gespräch ohne Termin (direkt am Telefon), nutze in der Akte „Startgespräch geführt ✓“ — gleiche Wirkung. Österreich und Schweiz: ohne den Satz zum Link unserer Partnerbank." },
    ],
    merke: "Ziel → Tour → Fahrplan → Unterlagen → Bonitätsauswertung → Monatsrate → Selbstauskunft → ABSCHLIESSEN. Ein Gespräch ohne Abschluss-Klick ist für das System nie passiert.",
  },
  {
    key: "cf", stufe: "Z", schrittKey: "zahlungserinnerung", gespraech: "collections", situation: "Rate überfällig — der normale Fall",
    titel: "Collections – Rate überfällig", wann: "Eine Monatsrate ist fällig oder wenige Tage überfällig. Der Kunde ist kein Härtefall — er hat es vergessen, verschoben oder eine Frage.",
    ziel: "Freundlich erinnern, den Grund hören, eine ZUSAGE MIT DATUM holen und die Zahlungsdaten frisch schicken. Ergebnis dokumentieren — die Zusage steht dann an der Rate.",
    kurz: [
      `Person sicher: ${BEGRUESSUNG} — dann: „Ich rufe wegen Ihrer Monatsrate an — die ist seit [X Tagen] offen. Ist alles in Ordnung bei Ihnen?“`,
      "Grund hören, nicht drängen: Oft ist es vergessen, ein Kontowechsel oder eine Frage zum Stand.",
      "Zusage mit Datum: „Bis wann kann ich fest mit der Rate rechnen? … [Datum] — dann trage ich das so ein und schicke Ihnen die Zahlungsdaten gleich noch einmal.“",
      `Kann er gerade nicht zahlen: ${KEIN_GELD} (${KEIN_GELD_HINWEIS})`,
      "Den Weg zeigen: „Zu jeder Rate bekommen Sie eine Zahlungsmail mit QR-Code: mit der Banking-App scannen, dann sind Betrag und Verwendungszweck schon ausgefüllt.“",
      "Abschluss: Zahlungsdaten senden, Ergebnis mit Zusagedatum klicken. Die Wiedervorlage setzt das System.",
    ],
    phasen: [
      { titel: "1 · Freundlich eröffnen (30 Sekunden)", ziel: "Er merkt: Das ist Betreuung, keine Mahnung.", saetze: [BEGRUESSUNG, "„Ich rufe wegen Ihrer Monatsrate an — die ist seit [X Tagen] offen. Ist alles in Ordnung bei Ihnen?“"], hinweis: `${BEGRUESSUNG_HINWEIS} Der Ton trägt das Gespräch: Ein zahlender Kunde mit einer vergessenen Rate ist ein KUNDE, kein Fall.` },
      { titel: "2 · Den Grund hören (1 Minute)", ziel: "Verstehen, warum — daraus folgt der richtige Weg.", saetze: ["„Verstehe. Und damit ich Sie richtig unterstütze: Woran hängt es gerade?“"], hinweis: `Vergessen → Zusage heute/morgen. Geld gerade knapp → ein realistisches Datum, lieber ehrlich als geplatzt; geht es gar nicht: ${KEIN_GELD} — ${KEIN_GELD_HINWEIS} Unzufrieden → zuhören, Stand zeigen, dann erst über Geld reden.` },
      { titel: "3 · Zusage mit Datum (1 Minute)", ziel: "Ein konkretes Datum, das er selbst genannt hat.", saetze: ["„Bis wann kann ich fest mit der Rate rechnen?“", "„[Datum] — dann trage ich das so ein. Sie bekommen die Zahlungsdaten gleich noch einmal per Mail, mit Ihrem Verwendungszweck.“"], hinweis: "SEIN Datum hält besser als deins. Teilzahlung, Aufschub oder Ratenplan sagst du nicht selbst zu — das geht als Aufgabe an die Buchhaltung." },
      { titel: "4 · Den Weg leicht machen (30 Sekunden)", ziel: "Kein zweites Vergessen.", saetze: ["„Vor jeder Rate bekommen Sie von uns eine Zahlungsmail mit QR-Code — den scannen Sie mit Ihrer Banking-App, dann sind Betrag und Verwendungszweck schon ausgefüllt. Die Daten stehen außerdem in Ihrem Kundenbereich unter Abo & Zahlungen.“"], hinweis: "Seit 19.09.2026 überweist der Kunde jede Rate selbst — die Daten stehen in der Zahlungsmail und im Kundenbereich. Fragt er nach einem früheren Einzug von seinem Konto: aufnehmen und als Aufgabe an die Buchhaltung geben, ohne eigene Zusage." },
      { titel: "5 · Abschluss und Dokumentation", ziel: "Zusage im System, Zahlungsdaten raus.", saetze: ["„Dann notiere ich [Datum]. Danke Ihnen — und wenn etwas dazwischenkommt, erreichen Sie mich direkt.“"], hinweis: "Ergebnis klicken: „zahlt am [Datum]“ — die Zusage steht dann an der Rate und die Wiedervorlage kommt automatisch. Ohne Klick war der Anruf für das System keiner." },
    ],
    merke: "Freundlich → Grund → SEIN Datum → Weg leicht machen → dokumentieren. Der Ton macht den Unterschied zwischen Betreuung und Inkasso.",
  }
];

export const leitfaden = (key: string): Leitfaden | null => LEITFAEDEN.find((l) => l.key === key) ?? null;
export const leitfadenKurzText = (l: Leitfaden): string => `${l.titel}\n\n${l.kurz.map((k, i) => `${i + 1}. ${k}`).join("\n")}\n\nMerke: ${l.merke}`;

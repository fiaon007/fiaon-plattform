// ═══════════════════════════════════════════════════════════════════════════
// DIE LEITFÄDEN — eine Quelle für Client und Server (02.09.2026)
//
// VORHER lebten Justins Leitfäden (Stufe A/B/C, Reaktivierung, Erstanruf,
// Rückruf, Startgespräch, Zahlungserinnerung) in der Gesprächs-Seite
// client/src/pages/agent/tools/gespraech.tsx. Der Copilot (Werkzeug
// anruf_vorbereiten) braucht dieselben Texte auf dem Server — ein zweiter
// Satz Leitfäden wäre die zweite Wahrheit, die AGENTS.md verbietet. Deshalb
// stehen sie jetzt hier; die Gesprächs-Seite und die Pipeline lesen sie von
// hier (Re-Export in gespraech.tsx, damit bestehende Importe halten).
//
// Diese Datei ist bewusst REIN (keine Server-Abhängigkeiten: nur die Agenda des
// Startgesprächs und reine Daten — Paketkatalog, Pakete des Antrags, Firma; siehe unten).
//
// Regeln in den Texten (Justin, 23.08.2026, Plan §13; 19.09.2026): jede
// Zahlung – die erste wie jede Rate – direkt per Überweisung; Karte und Konto
// sind Ziel, nie Zusage; keine Garantie, keine Beratung.
// ═══════════════════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════════════════
// EIN STARTGESPRÄCH, EINE QUELLE (06.09.2026, Scheibe 7 · Modul B)
//
// ── WAS VORHER WAR ─────────────────────────────────────────────────────────
// Das Startgespräch stand ZWEIMAL im Repo: hier als handgepflegte Fassung mit
// fünf Schritten (Willkommen, Ziel, Vollmacht, Unterlagen, nächste Schritte)
// und in shared/fiaon-onboarding-agenda.ts als AGENDA mit sieben Schritten,
// die das Cockpit abhakt und deren Notizen in `fiaon_termine.agenda_stand`
// landen. Zwei Fassungen desselben Gesprächs sind zwei Produkte: Wer den
// Leitfaden las, führte ein anderes Gespräch als der, der die Agenda abhakte.
// Der Pflichtschritt „Abo-Klarheit“ — der teuerste Missverstand des Hauses —
// kam im Leitfaden überhaupt nicht vor.
//
// ── WAS JETZT GILT ─────────────────────────────────────────────────────────
// Der Startgesprächs-Leitfaden wird AUS der AGENDA gebaut. Kommt dort ein
// Schritt dazu, steht er ohne weiteres Zutun im Leitfaden, im
// Gesprächs-Begleiter, in der Pipeline-Karte und im Wissen des Copilot.
// Die anderen sieben Leitfäden bleiben handgepflegt — für sie gibt es keine
// zweite Fassung, die sie einholen müsste.
//
// ── WIE DIE FELDER ZUSAMMENPASSEN ──────────────────────────────────────────
// `zweck` der Agenda ist, worum es in dem Schritt geht → `text` (der Absatz,
// den der Mitarbeiter liest). Die `punkte` sind laut Agenda ausdrücklich
// „Stichpunkte ZUM VORLESEN bzw. Vorzeigen“ → `satz` (das Zitat, das er sagt).
//
// ── WAS NICHT AUS DER AGENDA KOMMT ─────────────────────────────────────────
// Die Einwände. Die Agenda sagt, was zu tun ist — nicht, was der Kunde
// entgegnet. Sie bleiben deshalb hier von Hand gepflegt.
// ═══════════════════════════════════════════════════════════════════════════
import { AGENDA } from "./fiaon-onboarding-agenda";
// 09.12.2026 (E-472): Preise, Wunschlimits und Firmendaten für die Sätze der Team-Leitfäden — reine Daten wie die Agenda.
import { PAKETE } from "./fiaon-pakete";
import { ANTRAG_NEU_PAKETE } from "./fiaon-antrag-neu";
import { FIAON_FIRMA } from "./fiaon-firma";

// E-283 (05.10.2026): „limit" — das Limit-Gespräch (Pro/Ultra/High-End, alle drei
// Monate). Vorher fiel ein solcher Termin auf den Startgespräch-Leitfaden.
export type Art = "stufe_a" | "stufe_b" | "stufe_c" | "reaktivierung" | "erstanruf" | "rueckruf" | "startgespraech" | "zahlung" | "limit";
export interface Schritt { titel: string; text?: string; satz?: string }
export interface Einwand { frage: string; antwort: string }

/**
 * Die Schritte des Startgesprächs — abgeleitet, nicht abgeschrieben.
 *
 * Exportiert, damit ein Prüfstand die Ableitung nachrechnen kann, ohne die
 * Reihenfolge in ARTEN zu kennen.
 */
export const STARTGESPRAECH_SCHRITTE: Schritt[] = AGENDA.map((a) => ({
  titel: a.titel,
  // Zweck und Stichpunkte gehören BEIDE in `text`. `satz` bleibt leer, und das
  // ist der Punkt: Die Oberfläche setzt `satz` als Zitat (`<q>`, pipeline.tsx),
  // also als etwas, das man wörtlich sagt. Die Punkte der Agenda sind aber
  // Anweisungen an den Mitarbeiter („Fragen: Was erwarten Sie von uns?"). Wer
  // sie vorliest, liest dem Kunden seine eigene Regieanweisung vor. Die echten
  // Sätze stehen darin ohnehin schon in Anführungszeichen.
  text: [a.zweck, ...a.punkte].join(" · "),
}));

/** Die Kurzzeile der Karte — die Schrittzahl kommt aus der Agenda, nicht aus dem Kopf. */
export const STARTGESPRAECH_KURZ =
  `Bezahlter Kunde – dieselbe Agenda wie im Cockpit, ${AGENDA.length} Schritte`;

// ── DIE SÄTZE AUS DEN TEAM-LEITFÄDEN (09.12.2026, E-472, Fassung 3.1) — eine Stelle für A, B, C, Erstanruf ──
// Preise und Wunschlimits aus dem Katalog, die Firma aus shared/fiaon-firma.ts (alles reine Daten, keine Server-Abhängigkeit).
const preisText = (key: string) => ((PAKETE.find((x) => x.key === key)?.preisCents ?? 0) / 100).toFixed(2).replace(".", ",") + " €";
const startLimit = `${ANTRAG_NEU_PAKETE.find((x) => x.key === "start")?.limits[2] ?? 500} €`;
const PERSON_TEXT = "Name bestätigen lassen – erst nach seinem Ja geht es um die Sache (hat er schon bezahlt: in der Akte „PIN prüfen“). Dann der Aufnahme-Satz und still sein; bei Nein „Ohne Aufzeichnung fortsetzen“ und normal weiter.";
const PERSON_SATZ = "Guten Tag, hier ist … von FIAON. Spreche ich mit Herrn …? – Kurz vorab: Dieses Gespräch wird zur Qualitätssicherung aufgezeichnet – sind Sie damit einverstanden?";
const WEG_TEXT = "Bonitätsauswertung, jeder Eintrag erklärt (Löschanträge und Widersprüche ab FIAON Pro), danach der fertige Link unserer Partnerbank – den dritten Satz nur bei Kunden in Deutschland. Fragt er nach: „Wir bereiten alles so vor, dass Ihr Antrag so stark wie möglich ankommt.“";
const WEG_SATZ = "So gehen wir es an: Aus Ihrem Ausweis und Ihren Kontoauszügen entwickeln wir Ihre FIAON-Bonitätsauswertung – Ihre Bonität so, wie eine Bank sie sieht, mit Ampel und Plan. Dann erklären wir Ihnen jeden Eintrag Ihrer Auskunft und gehen an, was falsch oder abgelaufen ist. Und danach bekommen Sie den fertigen Link unserer Partnerbank für Ihr Konto und Ihre Visa-Kreditkarte. Wir begleiten Sie den ganzen Weg.";
const PAKET_TEXT = "Paketfinder nutzen. Das Paket folgt seinem Wunsch, nicht dem Druck; ein Betrag steht immer mit „Wunschlimit“; das Limit-Gespräch gibt es ab FIAON Pro. Jedes Paket ist ein Jahresvertrag: zwölf Monatsraten. Österreich und Schweiz: das Paket nach der Leistung, ohne Limit.";
const PAKET_SATZ = "Mit Ihrem Wunschlimit von … starten Sie im Paket …: … € im Monat, zwölf Monatsraten. Alle drei Monate buchen Sie ein Limit-Gespräch mit Ihrer festen Ansprechpartnerin – gemeinsam steuern Sie das höchstmögliche Limit an.";
const VERABREDUNG_SATZ = "Dann sprechen wir uns am … um … Uhr. Alles Wichtige steht in Ihrer Mail – und wenn etwas hakt, erreichen Sie mich direkt.";
const KARTE_WANN = "Nach Ihrer ersten Rate laden Sie Ausweis und Kontoauszüge hoch, daraus entsteht Ihre Bonitätsauswertung – und danach bekommen Sie direkt den fertigen Link unserer Partnerbank für Ihren Kartenantrag. Sobald Ihr Kartenantrag bestätigt ist, ist die Karte in der Regel in zwei bis fünf Werktagen bei Ihnen, und meist können Sie sie vorher schon mit Apple Pay nutzen.";
const KARTE_SICHER = "Was Sie bei uns fest in der Hand haben, ist unsere Arbeit: Wir holen das Beste aus Ihrer Lage heraus und bereiten Ihren Antrag so vor, dass er so stark wie möglich bei unserer Partnerbank ankommt. Und wir bleiben mit Ihnen dran.";
const SERIOES = `Gut, dass Sie fragen. FIAON ist die FIAON LTD, eingetragen in London unter der Nummer ${FIAON_FIRMA.companyNo}. Ihren Vertrag lesen Sie vor der Unterschrift komplett am Bildschirm, jede Rate überweisen Sie selbst, und jeden Schritt sehen Sie in Ihrem Kundenbereich.`;
const ZU_TEUER = `Verstehe ich. Dann starten wir mit FIAON Start: ${preisText("start")} im Monat, mit Ihrem Wunschlimit von ${startLimit}. Wenn Sie später mehr möchten, sprechen wir über das nächste Paket.`;
const KEIN_GELD_VERKAUF = "Danke, dass Sie das offen sagen – ich will Sie nicht drängen. Welcher Tag passt Ihnen besser? Dann melde ich mich an dem Tag kurz bei Ihnen.";
const KEIN_GELD_KUNDE = "Danke, dass Sie das offen sagen. Ich nehme das auf, und wir melden uns dazu bei Ihnen.";

export const ARTEN: { key: Art; label: string; kurz: string; schritte: Schritt[]; einwaende: Einwand[] }[] = [
  // ── Justins Leitfäden je Stufe (23.08.2026, Plan §13) – jede Zahlung direkt per Überweisung (seit 19.09.2026 auch jede Rate) ──
  // ── 09.12.2026 (E-472): A, B, C, Reaktivierung und Erstanruf auf dem Stand der Team-Leitfäden „Verkaufsgespräch“ und
  // „Startgespräch“ (Fassung 3.1) — Name bestätigen und Aufnahme-Satz zuerst, A = Zahlung gemeldet und zuordnen, C = Antrag
  // aufs Handy (der Kunde unterschreibt selbst am Bildschirm), kein Satz über die Bank, das Wunschlimit ist unser Ziel, keine
  // eigene Zusage zu Aufschub, Rabatt oder Raten, Konto und Karte nur für Kunden in Deutschland. Dieselbe Linie wie
  // client/src/pages/agent/academy/leitfaeden.ts.
  {
    key: "stufe_a", label: "Stufe A · Zahlung gemeldet", kurz: "Kunde hat „Ich habe überwiesen“ geklickt – danken, Zahlung zuordnen, Startgespräch sofort eintragen",
    schritte: [
      { titel: "Person sicher und Aufnahme", text: PERSON_TEXT, satz: PERSON_SATZ },
      { titel: "Danke sagen und zuordnen", text: "Die Zahlung ist gemeldet, aber noch nicht zugeordnet. Zwei Angaben aufnehmen – Tag und Bank der Überweisung, Verwendungszweck – und in die Notiz schreiben. Sein Antrag liegt fertig bei uns; mehr sagst du darüber nicht.", satz: "Danke für Ihre Überweisung! Bei uns ist sie noch nicht zugeordnet – mit zwei kurzen Angaben geht das ganz schnell: Wann und von welcher Bank haben Sie überwiesen, und mit welchem Verwendungszweck?" },
      { titel: "Startgespräch eintragen", text: "Sofort den nächsten freien Termin aus deiner Availability nennen und im Calendar eintragen – die Zeit ist dann wirklich blockiert. Steht im Vermerk „KEIN sofortiger Beginn verlangt“: erst ab dem Datum im Vermerk.", satz: "Super, danke! Sobald wir Ihre Zahlung zugeordnet haben, schalten wir umgehend Ihren Account frei. Dann geht es los mit Ihrem Startgespräch – lassen Sie uns das gleich eintragen: Ich hätte … um … Uhr. Was passt Ihnen besser?" },
      { titel: "Ergebnis festhalten", text: "Termin gebucht, Tag, Bank und Verwendungszweck der Überweisung in die Notiz – in der Akte buchen.", satz: VERABREDUNG_SATZ },
    ],
    einwaende: [
      { frage: "„Ich habe noch nicht überwiesen.“", antwort: "Kein Problem – ich schicke Ihnen den Link zu Ihrer Zahlungsseite gleich aufs Handy; dort stehen Betrag, Verwendungszweck und ein QR-Code für Ihre Banking-App. Nach Ihrer Zahlung schalten wir umgehend Ihren Account frei." },
      { frage: "„Wann bekomme ich die Karte?“ — nur Kunden in Deutschland", antwort: KARTE_WANN },
      { frage: "„Brauche ich den Termin wirklich?“", antwort: "Ja – in diesen fünfzehn Minuten klären wir alles für Ihren Start: Wir gehen Ihren Fahrplan durch, schauen, welche Unterlagen noch fehlen, und Sie wissen danach genau, was als Nächstes passiert." },
    ],
  },
  {
    key: "stufe_b", label: "Stufe B · Antrag fertig, erste Rate offen", kurz: "Antrag liegt fertig vor, erste Rate offen – Wunsch, Weg in drei Sätzen, Zahlungsseite aufs Handy",
    schritte: [
      { titel: "Person sicher und Aufnahme", text: PERSON_TEXT, satz: PERSON_SATZ },
      { titel: "Der Wunsch", text: "Seine Worte notieren und später zurückgeben. Höchstens eine zweite Frage: „Wurde Ihnen schon einmal eine Karte abgelehnt?“ Österreich und Schweiz: „Was möchten Sie an Ihrer Lage verändern?“", satz: "Herzlich willkommen bei FIAON! Ihr Antrag für … liegt fertig bei uns – bis zum Start fehlt nur noch ein Schritt, und den wollte ich gern mit Ihnen gemeinsam machen. Vorher kurz: Wofür möchten Sie Ihre Karte am liebsten nutzen?" },
      { titel: "Der Weg in drei Sätzen", text: WEG_TEXT, satz: WEG_SATZ },
      { titel: "Paket und Wunschlimit bestätigen", text: PAKET_TEXT, satz: PAKET_SATZ },
      { titel: "Zahlungsseite aufs Handy", text: "„Nachrichten“ › „Rechnung schicken“ oder in der Akte „Zahlungsdaten senden“. Bankdaten nie vorlesen – sie stehen auf seiner Zahlungsseite. Jede Rate per Überweisung mit dem Verwendungszweck. Österreich und Schweiz: „… und starten direkt mit Ihrer Bonitätsauswertung.“", satz: "Ich schicke Ihnen jetzt den Link zu Ihrer Zahlungsseite aufs Handy – dort stehen Betrag, Verwendungszweck und ein QR-Code für Ihre Banking-App. Nach Ihrer Zahlung mit Ihrem Verwendungszweck schalten wir umgehend Ihren Account frei. Passt es Ihnen gleich jetzt – oder lieber heute Abend?" },
      { titel: "Ergebnis festhalten", text: "Tag der Zahlung, Rückruf mit Uhrzeit – in der Akte buchen. Notiz: sein Ziel in seinen Worten, Paket, Wunschlimit.", satz: VERABREDUNG_SATZ },
    ],
    einwaende: [
      { frage: "„Was kostet das?“", antwort: "Das Paket … kostet … € im Monat – zwölf Monatsraten, jede überweisen Sie selbst mit Ihrem Verwendungszweck; danach ist der Vertrag monatlich kündbar." },
      { frage: "„Ich überlege noch.“", antwort: "Absolut, das gehört gut überlegt. Ich schicke Ihnen alles aufs Handy, dann sehen Sie es sich in Ruhe an. Wann darf ich Sie morgen kurz anrufen – vormittags oder nachmittags?" },
      { frage: "„Schicken Sie mir das per Mail.“", antwort: "Mache ich gleich. Damit Sie nicht suchen müssen: Darf ich Ihnen in zwei Sätzen sagen, worauf es ankommt?" },
      { frage: "„Ich habe gerade kein Geld.“", antwort: KEIN_GELD_VERKAUF },
    ],
  },
  {
    key: "stufe_c", label: "Stufe C · Lead, noch kein Antrag", kurz: "Lead aus dem Formular – Wunsch, Weg, Paket und Wunschlimit, Antrag aufs Handy (er unterschreibt selbst)",
    schritte: [
      { titel: "Person sicher und Aufnahme", text: PERSON_TEXT, satz: PERSON_SATZ },
      { titel: "Der Wunsch", text: "Seine Worte notieren. Höchstens eine zweite Frage: „Wurde Ihnen schon einmal eine Karte abgelehnt?“ Österreich und Schweiz: „Sie hatten sich bei uns gemeldet – was möchten Sie an Ihrer Lage verändern?“", satz: "Sie hatten sich bei uns gemeldet, weil Sie eine Kreditkarte möchten. Wofür möchten Sie sie am liebsten nutzen?" },
      { titel: "Der Weg in drei Sätzen", text: WEG_TEXT, satz: WEG_SATZ },
      { titel: "Paket und Wunschlimit", text: PAKET_TEXT, satz: PAKET_SATZ },
      { titel: "Antrag aufs Handy", text: "Telefonkartei › „Nachrichten“ › „Antrag schicken“. Den Vertrag liest und unterschreibt er selbst am Bildschirm – du schließt am Telefon nie etwas für ihn ab. Danach weiter wie bei Stufe B (Zahlungsseite aufs Handy).", satz: "Dann machen wir das am besten gleich zusammen: Ich schicke Ihnen jetzt Ihren persönlichen Antrag aufs Handy. Das dauert rund fünf Minuten, und ich bleibe so lange dran." },
      { titel: "Ergebnis festhalten", text: "Antrag geschickt, Paket, Wunschlimit, Tag der Zahlung – in der Akte.", satz: VERABREDUNG_SATZ },
    ],
    einwaende: [
      { frage: "„Ich wollte nur mal schauen.“", antwort: "Genau dafür ist das Gespräch da: In zwei Minuten wissen Sie, ob FIAON zu Ihnen passt. Wofür möchten Sie Ihre Karte am liebsten nutzen?" },
      { frage: "„Das klingt nach Abzocke.“", antwort: SERIOES },
      { frage: "„Ich habe kein Geld dafür.“", antwort: ZU_TEUER },
      { frage: "„Ist das ein Kredit?“", antwort: "Nein – bei uns leihen Sie sich kein Geld. Wir arbeiten mit Ihnen an Ihrer Bonität und begleiten Sie auf dem Weg zu Konto und Visa-Karte bei unserer Partnerbank." },
    ],
  },
  {
    key: "reaktivierung", label: "Reaktivierung · Rate überfällig", kurz: "Altbestand weich zurückholen – vorstellen, entschuldigen, Zahlung oder Aufgabe an die Buchhaltung (E-042a: Bonus = die Hälfte, nur Altbestand)",
    schritte: [
      { titel: "Person sicher, vorstellen", text: "Name bestätigen lassen, dann vorstellen – kein Inkasso-Ton. Der Kunde hat lange gewartet.", satz: "Guten Tag, hier ist … von FIAON. Spreche ich mit Herrn …? – Ich rufe an, um mich bei Ihnen vorzustellen. Ich weiß, Sie hatten einen echt schwierigen Start bei uns …" },
      { titel: "Entschuldigen und zuhören", text: "Ehrlich entschuldigen, dann zuhören. Was ist beim Kunden passiert? Nichts rechtfertigen.", satz: "Dafür möchte ich mich zuerst entschuldigen – das war nicht die Betreuung, die Sie verdienen. Ab heute bin ich persönlich für Sie da. Wie ist es Ihnen zwischenzeitlich ergangen?" },
      { titel: "Neustart anbieten", text: "Der Plan: Betreuung wieder aufnehmen, ein fester Termin, ab jetzt ein Ansprechpartner.", satz: "Mein Vorschlag: Wir machen einen sauberen Neustart – ich nehme Ihre Betreuung wieder auf, und wir gehen Ihre Lage gemeinsam durch." },
      { titel: "Weg A: Zahlung", text: "Wenn der Kunde kann: offene Rate per Überweisung mit Verwendungszweck. Dein Bonus (nur Altbestand): die Hälfte dieser Zahlung.", satz: "Die offene Rate sind … € – wenn Sie die in den nächsten Tagen überweisen, geht es ab dann wieder ganz normal für Sie weiter. Den Link zu Ihrer Zahlungsseite schicke ich Ihnen gleich aufs Handy." },
      { titel: "Weg B: aufnehmen, Aufgabe an die Buchhaltung", text: "Kann er gerade nicht zahlen: aufnehmen, was ihn hindert, und als Aufgabe an die Buchhaltung geben. Keine eigenen Zusagen zu Aufschub, Rabatt oder Raten (Leitfäden E-472).", satz: KEIN_GELD_KUNDE },
      { titel: "Startgespräch buchen", text: "Immer, egal ob A oder B: Termin aus deiner Availability vergeben und eintragen.", satz: "Damit wir sauber starten: Wann passt Ihnen ein kurzes Gespräch, in dem ich alles mit Ihnen durchgehe – … um … Uhr?" },
      { titel: "Ergebnis festhalten", text: "„Zahlt am …“ mit Bonusvermerk oder die Aufgabe an die Buchhaltung, dazu der Termin – in der Akte buchen.", satz: "Danke für das Gespräch – alles Besprochene steht in Ihrem Kundenbereich, und mich erreichen Sie ab jetzt direkt." },
    ],
    einwaende: [
      { frage: "„Bei euch hat sich monatelang niemand gemeldet.“", antwort: "Sie haben recht, und genau deshalb rufe ich an. Das war unser Fehler, nicht Ihrer. Ab heute haben Sie mit mir einen festen Ansprechpartner – und ich zeige Ihnen im Gespräch, was in Ihrem Bereich schon alles vorbereitet ist." },
      { frage: "„Ich will kündigen.“", antwort: "Das nehme ich gleich auf – Sie bekommen dazu eine schriftliche Bestätigung." },
      { frage: "„Ich kann gerade nicht zahlen.“", antwort: KEIN_GELD_KUNDE },
      { frage: "„Ich dachte, das wird abgebucht.“", antwort: "Bei FIAON überweisen Sie jede Rate selbst – so behalten Sie die volle Kontrolle über Ihr Konto. Bankverbindung und Verwendungszweck stehen in Ihrer Zahlungsmail und in Ihrem Kundenbereich; mit dem QR-Code geht es in Ihrer Banking-App ganz schnell." },
    ],
  },
  {
    key: "erstanruf", label: "Erstanruf", kurz: "Lead oder abgebrochener Antrag – Interesse prüfen, zum Antrag führen",
    schritte: [
      { titel: "Person sicher und Aufnahme", text: PERSON_TEXT, satz: PERSON_SATZ },
      { titel: "Ziel des Kunden", text: "Sein Ziel in seinen Worten – es bestimmt das Paket.", satz: "Sie hatten sich bei uns gemeldet – was möchten Sie an Ihrer Lage verändern? Wofür möchten Sie Ihre Karte am liebsten nutzen?" },
      { titel: "Lage klären", text: "Negativeinträge? Fristen? Was hat der Kunde schon versucht? Höchstens zwei Fragen.", satz: "Gibt es Einträge, von denen Sie wissen – oder wurde Ihnen schon einmal eine Karte abgelehnt?" },
      { titel: "FIAON in drei Sätzen", text: WEG_TEXT, satz: WEG_SATZ },
      { titel: "Paket und Wunschlimit", text: PAKET_TEXT, satz: PAKET_SATZ },
      { titel: "Heute starten", text: "Noch kein Antrag: persönlichen Antrag aufs Handy („Antrag schicken“) – er unterschreibt selbst am Bildschirm. Antrag schon fertig: Zahlungsseite aufs Handy (wie Stufe B). Ergebnis in der Akte festhalten.", satz: "Dann machen wir das am besten gleich zusammen: Ich schicke Ihnen jetzt Ihren persönlichen Antrag aufs Handy. Das dauert rund fünf Minuten, und ich bleibe so lange dran." },
    ],
    einwaende: [
      { frage: "„Das kann ich doch selbst machen.“", antwort: "Ja – die Datenkopie ist kostenlos. Der Unterschied liegt danach: Wer schreibt die Gläubiger an, wer verfolgt Fristen, wer bewertet die Antworten? Das übernimmt FIAON, und Sie sehen alles in Ihrem Kundenbereich." },
      { frage: "„Das ist mir zu teuer.“", antwort: ZU_TEUER },
      { frage: "„Bringt das überhaupt etwas?“", antwort: "Gute Frage – deshalb beginnt alles mit Ihrer Bonitätsauswertung: Sie zeigt Ihnen, wo Sie heute stehen und was der nächste Schritt ist. Bei uns ist es nicht nur ein Dokument, sondern der ganze Weg – Auswertung, Schreiben, Begleitung –, und Sie sehen jeden Schritt." },
      { frage: "„Ich muss erst mit meinem Partner sprechen.“", antwort: "Absolut, das gehört besprochen. Ich schicke Ihnen alles aufs Handy, dann sehen Sie es sich zusammen in Ruhe an. Wann darf ich Sie morgen kurz anrufen – vormittags oder nachmittags?" },
      { frage: "„Ich habe gerade keine Zeit.“", antwort: "Kein Problem. Wann passt es Ihnen besser – heute Nachmittag oder morgen früh? Ich trage mir das ein und melde mich dann." },
    ],
  },
  {
    key: "rueckruf", label: "Rückruf", kurz: "Vereinbarter Rückruf oder Zahlungszusage – anknüpfen, abschließen",
    schritte: [
      { titel: "Anknüpfen", text: "Bezug auf das letzte Gespräch (Verlauf in der Akte lesen).", satz: "Guten Tag, hier ist … von FIAON. Wir hatten vereinbart, dass ich mich heute melde – passt es gerade?" },
      { titel: "Stand abfragen", text: "Überwiesen? Entschieden? Was fehlt noch?", satz: "Konnten Sie die erste Rate schon überweisen – oder ist noch etwas offen, das wir klären sollten?" },
      { titel: "Hindernis lösen", text: "Fehlende E-Mail, falsche Nummer, Paketwechsel – direkt in der Akte erledigen.", satz: "Das bekommen wir sofort hin – ich ändere das gleich für Sie." },
      { titel: "Verbindlich werden", text: "Zahlungsdatum oder Zahlungsdaten erneut senden. Beleg erbitten, wenn überwiesen.", satz: "Wann überweisen Sie – heute oder morgen? Dann trage ich das ein und wir sprechen direkt nach dem Eingang." },
      { titel: "Ergebnis festhalten", text: "In der Akte: zahlt am …, Rückruf, nicht erreicht. Keine Notiz ohne Ergebnis.", satz: "Danke Ihnen – ich halte das fest, und Sie hören von mir, sobald der Eingang da ist." },
    ],
    einwaende: [
      { frage: "„Ich habe es noch nicht geschafft.“", antwort: "Das passiert. Soll ich Ihnen die Zahlungsdaten jetzt noch einmal per WhatsApp schicken? Dann ist es in zwei Minuten erledigt, und ich rufe morgen kurz an." },
      { frage: "„Ich habe überwiesen, aber es ist nichts passiert.“", antwort: "Danke – dann prüfen wir den Eingang. Schicken Sie mir bitte ein Foto der Überweisung; ich hinterlege es direkt bei der Zahlungsprüfung." },
      { frage: "„Ich habe es mir anders überlegt.“", antwort: "Darf ich fragen, was Sie zögern lässt? Oft ist es die Rate oder die Frage, ob es sich lohnt – beides lässt sich lösen: ein kleineres Paket oder erst einmal nur die Auskunft." },
    ],
  },
  {
    // Die Schritte kommen aus der AGENDA (oben begründet) — hier steht keine
    // zweite Fassung mehr. Wer den Ablauf ändern will, ändert die Agenda.
    key: "startgespraech", label: "Startgespräch", kurz: STARTGESPRAECH_KURZ,
    schritte: STARTGESPRAECH_SCHRITTE,
    einwaende: [
      { frage: "„Wie lange dauert das alles?“", antwort: "Sobald Ihre Unterlagen da sind, entwickeln wir Ihre Bonitätsauswertung; Schreiben an Gläubiger haben in der Regel Fristen von zwei bis vier Wochen. Sie sehen jeden Schritt mit Datum in Ihrem Kundenbereich." },
      { frage: "„Bekomme ich danach sicher eine Karte?“", antwort: KARTE_SICHER },
      { frage: "„Kostet das noch etwas extra?“ — wenn die Akte „Im Paket enthalten“ zeigt (sonst Kundenpreis)", antwort: "Ihre Bonitätsauswertung ist in Ihrem Paket enthalten. Ihre Monatsraten sehen Sie jederzeit in Ihrem Kundenbereich unter ‚Abo & Zahlungen‘." },
      { frage: "„Muss ich die Unterlagen wirklich hochladen?“", antwort: "Ja – aus Ihren Kontoauszügen entsteht Ihre Bonitätsauswertung: Ihre Bonität so, wie eine Bank sie sieht. Ohne Kontoauszug fehlt der wichtigste Teil des Bildes." },
    ],
  },
  {
    key: "zahlung", label: "Zahlungserinnerung", kurz: "Rechnung offen oder Frist abgelaufen – freundlich, klar, verbindlich",
    schritte: [
      { titel: "Freundlich anknüpfen", text: "Kein Vorwurf. Bezug auf Antrag und Paket.", satz: "Guten Tag, hier ist … von FIAON. Sie haben bei uns das Paket … beantragt – ich rufe an, weil die erste Rate noch nicht bei uns eingegangen ist." },
      { titel: "Grund erfragen", text: "Vergessen? Zahlungsdaten nicht erhalten? Zweifel? Geld fehlt?", satz: "Haben Sie die Zahlungsdaten erhalten – oder ist etwas dazwischengekommen?" },
      { titel: "Weg freimachen", text: "Zahlungsdaten per Mail oder WhatsApp erneut senden, Verwendungszweck vorlesen.", satz: "Ich schicke Ihnen die Zahlungsdaten gleich noch einmal – der Verwendungszweck lautet … Damit ordnen wir Ihre Zahlung sofort zu." },
      { titel: "Datum vereinbaren", text: "Konkretes Zahlungsdatum festhalten („zahlt am“).", satz: "Bis wann können Sie überweisen? Dann trage ich das Datum ein, und Ihr Bereich ist mit dem Eingang aktiv." },
      { titel: "Ergebnis festhalten", text: "Zahlt sofort / zahlt am … / abgelehnt – in der Akte buchen.", satz: "Vielen Dank – ich halte das fest und melde mich, sobald die Zahlung da ist." },
    ],
    einwaende: [
      { frage: "„Ich habe keine Zahlungsdaten bekommen.“", antwort: "Dann holen wir das sofort nach. Stimmt Ihre E-Mail-Adresse …? Ich schicke die Daten jetzt – oder gleich per WhatsApp, wenn Ihnen das lieber ist." },
      { frage: "„Ich habe gerade kein Geld.“", antwort: "Verstehe ich. Wann ist Ihr nächster Gehaltseingang? Dann tragen wir genau dieses Datum ein, und Sie müssen an nichts mehr denken." },
      { frage: "„Ich will das Paket doch nicht mehr.“", antwort: "Darf ich fragen, was sich geändert hat? Wenn die Rate das Problem ist, gibt es den Einstieg mit FIAON Start. Wenn es die Zweifel sind: Wir beginnen ohnehin mit Ihrer Bonitätsauswertung – die zeigt, wo Sie stehen und was der nächste Schritt ist." },
      { frage: "„Warum ruft ihr schon wieder an?“", antwort: "Weil Ihr Antrag fertig bei uns liegt – es fehlt nur noch Ihre erste Rate. Wenn Sie es nicht mehr möchten, sage ich das so in die Akte – und Sie hören nichts mehr von uns." },
    ],
  },
  // ── E-283 (05.10.2026): DAS LIMIT-GESPRÄCH ─────────────────────────────────
  // Der Kunde bucht es selbst im Kundenbereich („Limit-Erhöhung anfragen"),
  // frühestens drei Monate nach der ersten Rate und drei Monate nach dem
  // letzten GEFÜHRTEN (shared/fiaon-limit-gespraech.ts). Kein Verkauf und nie
  // eine Limit-Zusage. 09.12.2026 (E-472): ohne Satz über die Bank — sein Wunschlimit ist unser Ziel (Leitfaden
  // „Verkaufsgespräch“: „Welches Limit bekomme ich?“).
  {
    key: "limit", label: "Limit-Gespräch", kurz: "Alle drei Monate – Zahlungsnachweis, Stand der Akte, nächster Schritt zu einem höheren Limit. Keine Limit-Zusage.",
    schritte: [
      { titel: "Anknüpfen", text: "Akte vorher öffnen: Raten, Unterlagen, Vorgänge, letztes Limit-Gespräch. Der Kunde hat das Gespräch selbst gebucht – er erwartet, dass du vorbereitet bist.", satz: "Guten Tag, hier ist … von FIAON – heute ist unser Limit-Gespräch. Haben Sie gerade Zeit?" },
      { titel: "Zahlungsnachweis", text: "Die Raten der letzten Monate durchgehen: Pünktlich gezahlt ist der wichtigste Nachweis gegenüber der Bank. Ist eine Rate offen, freundlich ansprechen und die Zahlungsdaten erneut senden.", satz: "Ihre Raten sind seit … pünktlich eingegangen – genau das zählt für die Bank." },
      { titel: "Stand der Akte", text: "Was hat sich seit dem letzten Gespräch getan: Antworten auf Schreiben, erledigte Einträge, neue Post, aktueller Kontoauszug?", satz: "Seit unserem letzten Gespräch hat sich in Ihrer Akte Folgendes getan: …" },
      { titel: "Nächster Schritt zu einem höheren Limit", text: "Einen konkreten Schritt mit Datum vereinbaren: fehlende Unterlage, nächstes Schreiben, Kontoverhalten. Kein Limit nennen und nichts zusagen – sein Wunschlimit ist unser Ziel.", satz: "Als Nächstes … – damit bereiten wir den nächsten Schritt zu Ihrem Wunschlimit vor." },
      { titel: "Ergebnis festhalten", text: "Nur ein geführtes Gespräch abhaken („Gut gelaufen“) – erst dann zählt es, und das nächste Limit-Gespräch ist frühestens in drei Monaten im Kundenbereich buchbar. Kam es nicht zustande: „Nicht erschienen“ – das zählt nicht, der Kunde bucht neu. Den vereinbarten Schritt in der Akte notieren.", satz: "Ihr nächstes Limit-Gespräch buchen Sie in drei Monaten selbst in Ihrem Kundenbereich unter „Limit-Erhöhung anfragen“." },
    ],
    einwaende: [
      { frage: "„Bekomme ich jetzt ein höheres Limit?“", antwort: "Ihr Wunschlimit ist unser Ziel – darauf richten wir alles aus. Was wir heute tun: Ihre Akte so vorbereiten, dass der nächste Schritt trägt. Heute ist das …" },
      { frage: "„Warum erst in drei Monaten wieder?“", antwort: "Weil sich Ihr Zahlungsverhalten erst über Monate zeigt – drei weitere pünktliche Raten sagen der Bank mehr als jedes Gespräch. Fragen können Sie uns jederzeit über „Hilfe“ in Ihrem Bereich schreiben." },
      { frage: "„Ich habe gerade eine Rate offen.“", antwort: "Danke, dass Sie es ansprechen. Ich schicke Ihnen die Zahlungsdaten gleich noch einmal – eine pünktliche Rate ist der wichtigste Nachweis für die Bank." },
    ],
  },
];

/** Welche Lage (KundenSituation.art aus server/routes/fiaon-office-vertrieb.ts)
 *  welchen Leitfaden bekommt. Der HEUTIGE Termin schlägt die Lage (Florentine,
 *  25.08.2026: „Ich führe ein Onboarding-Gespräch, bekomme aber einen Leitfaden,
 *  der zu einem Zahlungsrückstand gehört.") — dieselbe Regel wie in der
 *  Pipeline (sitLeitfaden). Abweichung von der Pipeline, mit Grund: Für
 *  „Rückruf fällig" und „Zusage gebrochen" nimmt die Pipeline Stufe A; der
 *  Leitfaden „Rückruf" ist aber genau für „vereinbarter Rückruf oder
 *  Zahlungszusage" geschrieben und passt besser. */
export function leitfadenFuerLage(lage: string | null | undefined, terminHeuteQuelle?: string | null): Art {
  if (terminHeuteQuelle === "onboarding_call") return "startgespraech";
  if (terminHeuteQuelle === "inkasso_call") return "reaktivierung";
  // E-283: Ein Limit-Gespräch heute bekommt seinen eigenen Leitfaden.
  if (terminHeuteQuelle === "limit_gespraech") return "limit";
  switch (lage) {
    case "rate_ueberfaellig": return "reaktivierung";
    case "zusage_gebrochen":
    case "rueckruf_faellig": return "rueckruf";
    case "rechnung_offen": return "stufe_b";
    case "lead_ohne_antrag": return "stufe_c";
    case "termin_heute":
    case "alles_gut": return "startgespraech";
    default: return "stufe_a"; // bezahlt_ohne_termin, zahlung_gemeldet
  }
}

export function leitfadenVonKey(key: Art) {
  return ARTEN.find((a) => a.key === key) ?? ARTEN[0];
}

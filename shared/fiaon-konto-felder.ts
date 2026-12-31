// ═══════════════════════════════════════════════════════════════════════════
// KONTO-HILFE: JEDES FELD IM ANTRAG, EINFACH ERKLÄRT (E-690, 31.12.2026)
//
// Justin: „Anleitungen schreiben … das sie ganz genau weiß was sie wie wo machen muss und irgendwas im Portal damit sie den
//          Kunden bei JEDEN Feld helfen kann mit 1 klick“
//
// EINE Quelle für die Akte (Office und Chefbüro), das Kundenportal, den Versand und die Anleitung (PDF):
//   · je Antrag die Schritte und Felder mit dem englischen Namen aus dem Formular,
//   · was gemeint ist, was hineinkommt, woher der Wert kommt, der häufige Fehler,
//   · der fertige Hilfetext an den Kunden.
//
// WOHER DIE FELDER KOMMEN (`beleg`)
//   „amtlich“  aus der öffentlichen Vorführung des Mercury-Antrags (demo.mercury.com/onboarding) und den Hilfeseiten von
//              Mercury und Airwallex, gelesen am 31.12.2026
//   „31.12.“   so stand es am 31.12.2026 im Formular, auf den Hilfeseiten steht es nicht
//
// HARTE REGELN (scripts/pruef-e690-konto-hilfe.ts hält sie fest)
//   1. Passwort, Code, EIN, Ausweis, Geburtsdatum: nur „trägt der Kunde selbst ein“ (`quelle: "selbst"`), nie ein Wert, nie eine Frage danach.
//   2. Kein Hilfetext nennt einen Partner-Link, einen Preis, einen Bonus oder den jeweils anderen Anbieter.
//   3. Firmenadresse = US-Adresse der Gesellschaft. Wohnadresse = die echte private Adresse. Nie eine falsche Angabe.
// Rein: keine Datenbank, kein Netz.
// ═══════════════════════════════════════════════════════════════════════════
import { KONTO_PARTNER, taetigkeitPruefen, taetigkeitVorlage, usAnschriftText, usDatum, usTelefonText, type KontoAnbieter } from "./fiaon-konto-partner";

/** akte = steht in der Akte · fest = bei unseren Kunden immer gleich · kunde = weiß nur der Kunde · selbst = geheim, trägt nur der Kunde ein. */
export type KontoFeldQuelle = "akte" | "fest" | "kunde" | "selbst";
export type KontoWertSchluessel =
  | "firma" | "gruendungsdatum" | "bundesstaat" | "usTelefon" | "usAdresse" | "taetigkeit" | "wohnadresse" | "kundeName" | "kundeTelefon" | "kundeEmail";

export interface KontoHilfeFeld {
  /** Fester Schlüssel (steht im Weg und im Verlauf), je Anbieter einmal. */
  key: string;
  /** Der Name oder die Frage, wie sie im Formular steht. */
  en: string;
  /** Deutsch in wenigen Worten, je Anbieter einmal (daran erkennt der Verlauf das Feld wieder). */
  de: string;
  gemeint: string;
  eintragen: string;
  quelle: KontoFeldQuelle;
  /** Bei „akte“: welcher Wert. */
  wert?: KontoWertSchluessel;
  /** Bei „fest“: die Antwort, wie sie im Formular heißt. */
  fest?: string;
  /** Nur fürs Team: wo der Wert steht. */
  woher?: string;
  /** Nur fürs Team: was hier oft schiefgeht. */
  fehler: string;
  /** Der Text an den Kunden (Sie), ein bis zwei kurze Absätze. */
  hilfe: string[];
  /** Anderer Text, wenn der Wert in der Akte fehlt. */
  hilfeOhneWert?: string[];
  /** Der Wert aus der Akte geht zum Kopieren mit (nur Firmendaten, nie Persönliches). */
  wertMitschicken?: boolean;
  beleg: "amtlich" | "31.12.";
}
export interface KontoHilfeSchritt { key: string; titel: string; en: string; satz: string; felder: KontoHilfeFeld[] }

// ── Texte, die in beiden Anträgen gleich sind ────────────────────────────────
const PASSWORT = {
  de: "Passwort", gemeint: "Das Passwort für den Zugang.", eintragen: "Wählt der Kunde selbst.", quelle: "selbst" as const,
  fehler: "Sich das Passwort sagen lassen. Bitte nie danach fragen.",
  hilfe: ["Das Passwort wählen Sie selbst, am besten lang und nur für diesen Zugang.", "Bitte schicken Sie es niemandem, auch uns nicht."],
};
const EIN = {
  en: "Employer Identification Number (EIN)", de: "US-Steuernummer der Firma (EIN)", gemeint: "Die Steuernummer der Firma in den USA, neun Ziffern.",
  eintragen: "Die Nummer von der EIN-Bestätigung. Das PDF hing an unserer E-Mail zum Antrag.", quelle: "selbst" as const,
  woher: "Zum Vergleichen: Fahrplan, Station „EIN“.", fehler: "Die eigene Steuernummer eintragen statt der Nummer der Firma.",
  hilfe: [
    "Die EIN ist die US-Steuernummer Ihrer Gesellschaft. Sie hat neun Ziffern und sieht so aus: 00-0000000.",
    "Sie steht auf der EIN-Bestätigung der US-Steuerbehörde IRS. Das PDF hängt an unserer E-Mail zum Antrag. Ihre eigene Steuernummer gehört hier nicht hinein.",
  ],
};
const GEBURTSDATUM_HILFE = ["Bitte tragen Sie Ihr Geburtsdatum in US-Schreibweise ein: zuerst der Monat, dann der Tag, dann das Jahr.", "Ein Beispiel: Der 14. März 1980 ist 03/14/1980."];
const BRANCHE_HILFE = [
  "Wählen Sie bitte den Eintrag, der Ihre Tätigkeit am besten trifft, zum Beispiel „Marketing“, „Software“, „Consulting“, „Ecommerce“ für Onlinehandel oder „Real Estate“ für Immobilien.",
  "Sie sind unsicher? Schreiben Sie mir in einem Satz, womit Ihre Firma Geld verdient. Dann nenne ich Ihnen den passenden Eintrag.",
];
const PASS_FOTO_HILFE = [
  "Legen Sie den Reisepass flach hin und fotografieren Sie die Seite mit Ihrem Bild bei hellem Licht, ohne Spiegelung.",
  "Alle vier Ecken müssen im Bild sein und jedes Wort lesbar. Bitte machen Sie ein Farbfoto. Sie laden es direkt im Antrag hoch.",
];
const SELFIE_HILFE = [
  "Halten Sie das Handy auf Augenhöhe, mit hellem Licht von vorn. Ihr ganzes Gesicht muss zu sehen sein, ohne Sonnenbrille.",
  "Klappt es nicht gleich, versuchen Sie es an einem helleren Platz noch einmal.",
];
const ZWEI_FAKTOR_HILFE = [
  "Zur Sicherheit fragt die Seite zusätzlich nach einem sechsstelligen Code. Er kommt aus einer App auf Ihrem Handy, zum Beispiel „Google Authenticator“.",
  "Laden Sie die App, scannen Sie das Bild auf der Seite und tippen Sie den Code ein. Heben Sie die Ersatz-Codes gut auf. Bitte geben Sie Codes niemandem weiter, auch uns nicht.",
];
const WOHNADRESSE_HILFE = [
  "Gefragt ist Ihre private Wohnadresse, also dort, wo Sie wirklich wohnen. Sie darf außerhalb der USA liegen.",
  "Bitte schreiben Sie sie genau so wie auf Ihrer Meldebestätigung oder Ihrem Kontoauszug. Die US-Adresse Ihrer Gesellschaft gehört hier nicht hinein.",
];

// ═══ MERCURY: Firmenkreditkarte (die Karte läuft auf einem Mercury-Konto) ═════
const MERCURY: KontoHilfeSchritt[] = [
  {
    key: "start", titel: "Antrag starten", en: "Open account", satz: "Der Kunde öffnet den Link aus unserer E-Mail und tippt auf „Open account“.",
    felder: [
      { key: "email", en: "Email", de: "E-Mail-Adresse", gemeint: "Die Adresse für den Zugang.", eintragen: "Eine Adresse, die der Kunde jeden Tag liest.", quelle: "akte", wert: "kundeEmail",
        fehler: "Eine Adresse, die der Kunde selten öffnet. Alle Rückfragen kommen dorthin.",
        hilfe: ["Tragen Sie bitte die E-Mail-Adresse ein, die Sie täglich lesen. Dorthin kommen später auch Fragen zu Ihrem Antrag.", "Öffnen Sie danach die Bestätigungs-E-Mail und klicken Sie auf den Link darin. Sie finden sie nicht? Schauen Sie bitte auch im Spam-Ordner nach."], beleg: "31.12." },
      { key: "passwort", en: "Password", ...PASSWORT, beleg: "31.12." },
      { key: "gegruendet", en: "Is your company officially formed?", de: "Ist die Firma schon gegründet?", gemeint: "Ob es die Firma schon gibt.", eintragen: "Ja, sie ist gegründet.", quelle: "fest", fest: "Yes - I already formed a company",
        fehler: "„No“ wählen. Die Firma gibt es ja schon.",
        hilfe: ["Wählen Sie bitte „Yes - I already formed a company“. Ihre Gesellschaft ist in den USA schon eingetragen."], beleg: "amtlich" },
      { key: "rufname", en: "What is your company's name?", de: "Name auf dem Konto", gemeint: "Der Name, der später auf dem Konto steht.", eintragen: "Am einfachsten der volle Firmenname von der Gründungsurkunde.", quelle: "akte", wert: "firma", wertMitschicken: true,
        fehler: "Einen Fantasienamen eintragen, der zu keiner Unterlage passt.",
        hilfe: ["Hier steht der Name, der später auf Ihrem Konto erscheint. Am einfachsten ist der volle Name Ihrer Gesellschaft, so wie auf der Gründungsurkunde."], beleg: "amtlich" },
      { key: "besonderes", en: "Is your company any of the following?", de: "Besondere Fälle", gemeint: "Eine Liste mit besonderen Fällen, zum Beispiel Börse, Glücksspiel, Waffen oder Behörde.", eintragen: "„None of the above“, wenn wirklich nichts davon passt.", quelle: "fest", fest: "None of the above",
        fehler: "Klicken, ohne die Liste zu lesen. Die Antwort muss stimmen.",
        hilfe: ["Sie sehen eine Liste mit besonderen Fällen, zum Beispiel Firmen an der Börse, Glücksspiel, Waffen oder Behörden.", "Passt davon nichts auf Ihre Firma, wählen Sie bitte „None of the above“ (nichts davon). Passt etwas, schreiben Sie mir bitte kurz, bevor Sie weitermachen."], beleg: "amtlich" },
    ],
  },
  {
    key: "firma", titel: "Angaben zur Firma", en: "Tell us about your company", satz: "Alles genau so wie auf der Gründungsurkunde.",
    felder: [
      { key: "firmenname", en: "Legal business name", de: "Amtlicher Firmenname", gemeint: "Der Name, unter dem die Firma im US-Register steht.", eintragen: "Zeichen für Zeichen wie auf der Gründungsurkunde, mit „LLC“.", quelle: "akte", wert: "firma", wertMitschicken: true,
        fehler: "„LLC“ weglassen oder etwas anders schreiben. Dann passt der Name nicht zu Urkunde und EIN.",
        hilfe: ["Tragen Sie hier bitte den amtlichen Namen Ihrer Gesellschaft ein, Zeichen für Zeichen wie auf der Gründungsurkunde, mit „LLC“ am Ende."], beleg: "amtlich" },
      { key: "zweitname", en: "My company has a DBA (Doing Business As) or has had an official name change", de: "Zweiter Name (DBA)", gemeint: "Ein DBA ist ein zweiter Name, unter dem eine Firma auftritt.", eintragen: "Nichts. Das Häkchen bleibt leer.", quelle: "fest", fest: "Häkchen leer lassen",
        fehler: "Das Häkchen setzen, obwohl es keinen zweiten Namen gibt.",
        hilfe: ["Ein „DBA“ ist ein zweiter Name, unter dem eine Firma auftritt. Arbeitet Ihre Gesellschaft nur unter ihrem eigenen Namen, lassen Sie das Häkchen bitte leer."], beleg: "amtlich" },
      { key: "land", en: "Country of incorporation", de: "Land der Gründung", gemeint: "Das Land, in dem die Firma gegründet wurde.", eintragen: "Die USA, nicht das Wohnland des Kunden.", quelle: "fest", fest: "United States",
        fehler: "Deutschland wählen, weil der Kunde dort wohnt.",
        hilfe: ["Wählen Sie bitte „United States“. Gemeint ist das Land, in dem Ihre Firma gegründet wurde, nicht Ihr Wohnland."], beleg: "amtlich" },
      { key: "firmentelefon", en: "Phone number (with country code)", de: "Telefon der Firma", gemeint: "Die Nummer, unter der die Firma erreichbar ist.", eintragen: "Die US-Nummer mit +1. Gibt es keine, die Handynummer des Kunden mit Landesvorwahl.", quelle: "akte", wert: "usTelefon", wertMitschicken: true,
        fehler: "Die Landesvorwahl vergessen.",
        hilfe: ["Tragen Sie bitte die US-Telefonnummer Ihrer Gesellschaft ein, mit der Vorwahl +1."],
        hilfeOhneWert: ["Tragen Sie bitte eine Nummer mit Landesvorwahl ein, unter der Sie gut erreichbar sind. Ihre Handynummer passt, zum Beispiel mit +49 am Anfang und ohne die erste Null."], beleg: "amtlich" },
      { key: "website", en: "Company website (optional)", de: "Website", gemeint: "Die Internetseite der Firma, freiwillig.", eintragen: "Die eigene Seite. Gibt es keine, bleibt das Feld leer.", quelle: "kunde",
        fehler: "Eine fremde Seite eintragen, nur damit etwas dasteht.",
        hilfe: ["Haben Sie eine Internetseite für Ihre Firma, tragen Sie sie bitte ein. Wenn nicht, lassen Sie das Feld einfach leer. Es ist freiwillig."], beleg: "amtlich" },
      { key: "ein", ...EIN, beleg: "amtlich" },
      { key: "branche", en: "Industry", de: "Branche", gemeint: "Der Bereich, in dem die Firma arbeitet.", eintragen: "Der Eintrag aus der Liste, der zur Tätigkeit passt.", quelle: "kunde",
        fehler: "Eine Branche wählen, die nicht zur Beschreibung der Firma passt.", hilfe: BRANCHE_HILFE, beleg: "amtlich" },
      { key: "rechtsform", en: "Company type", de: "Rechtsform", gemeint: "Die Art der Firma.", eintragen: "Der lange Name für LLC.", quelle: "fest", fest: "Limited Liability Company",
        fehler: "„Corporation“ wählen. Das ist eine andere Firmenart.",
        hilfe: ["Wählen Sie bitte „Limited Liability Company“. Das ist der lange Name für LLC."], beleg: "amtlich" },
      { key: "beschreibung", en: "Company description", de: "Beschreibung der Firma", gemeint: "Auf Englisch: Was macht die Firma, und für wen?", eintragen: "Den fertigen englischen Text kopieren. Platz ist für 299 Zeichen.", quelle: "akte", wert: "taetigkeit", wertMitschicken: true,
        fehler: "Auf Deutsch schreiben oder nur ein Wort eintragen.",
        hilfe: ["Hier fragt das Formular auf Englisch, was Ihre Firma macht. Den Text haben wir für Sie vorbereitet. Bitte lesen Sie ihn kurz durch und kopieren Sie ihn in das Feld."], beleg: "amtlich" },
      { key: "mitarbeiter", en: "Number of employees", de: "Zahl der Mitarbeiter", gemeint: "Wie viele Menschen in der US-Firma arbeiten.", eintragen: "„Just me“, wenn der Kunde allein ist. Sonst die passende Zahl.", quelle: "fest", fest: "Just me",
        fehler: "Mitarbeiter einer anderen Firma mitzählen.",
        hilfe: ["Arbeiten Sie allein in Ihrer Gesellschaft, wählen Sie bitte „Just me“ (nur ich). Haben Sie dort Mitarbeiter, wählen Sie die passende Zahl."], beleg: "amtlich" },
      { key: "geldgeber", en: "Investors (optional)", de: "Geldgeber", gemeint: "Menschen oder Firmen, die Geld in die Firma gesteckt haben. Freiwillig.", eintragen: "Nichts, wenn es keine gibt.", quelle: "fest", fest: "leer lassen",
        fehler: "Den Kunden selbst eintragen. Er ist Inhaber, kein Geldgeber.",
        hilfe: ["Dieses Feld ist freiwillig. Gibt es in Ihrer Gesellschaft keine weiteren Geldgeber, lassen Sie es einfach leer."], beleg: "amtlich" },
    ],
  },
  {
    key: "adressen", titel: "Die zwei Adressen", en: "Company addresses", satz: "Achtung, hier wird oft verwechselt: oben die US-Adresse der Firma, unten die eigene Adresse.",
    felder: [
      { key: "firmenadresse", en: "What address did you use to form your company?", de: "Firmenadresse in den USA", gemeint: "Die „Legal address“: die Adresse aus der Gründung.", eintragen: "Die US-Adresse der Firma. Die Adresse des Registered Agent ist hier erlaubt, ein Postfach nicht.", quelle: "akte", wert: "usAdresse", wertMitschicken: true,
        fehler: "Die Wohnadresse eintragen. Hier muss eine Adresse in den USA stehen.",
        hilfe: ["Hier gehört die US-Adresse Ihrer Gesellschaft hinein, also die Adresse aus den Gründungsunterlagen. Ihre eigene Adresse kommt erst in das nächste Feld."],
        hilfeOhneWert: ["Hier gehört die US-Adresse Ihrer Gesellschaft hinein. Sie steht in Ihren Gründungsunterlagen. Ihre eigene Adresse kommt erst in das nächste Feld."], beleg: "amtlich" },
      { key: "arbeitsadresse", en: "Where do you work day-to-day?", de: "Adresse, an der gearbeitet wird", gemeint: "Die „Physical address“: der Ort, an dem der Kunde wirklich arbeitet.", eintragen: "Die echte Wohn- oder Büroadresse des Kunden, auch in Europa.", quelle: "akte", wert: "wohnadresse",
        woher: "Arbeitet der Kunde in einem Büro, gilt die Büroadresse. Bitte fragen.", fehler: "Die US-Adresse oder die Adresse des Registered Agent eintragen. Die sind hier nicht erlaubt.",
        hilfe: ["Gefragt ist der Ort, an dem Sie jeden Tag wirklich arbeiten. Arbeiten Sie von zu Hause, ist das Ihre private Adresse. Sie darf außerhalb der USA liegen.", "In die erste Zeile gehören nur Straße und Hausnummer. Bitte tragen Sie hier nicht die US-Adresse Ihrer Gesellschaft ein."], beleg: "amtlich" },
    ],
  },
  {
    key: "unterlagen", titel: "Unterlagen der Firma", en: "Company documents", satz: "Beide PDFs hingen an unserer E-Mail zum Antrag. Sie liegen auch in der Akte unter „Dokumente“.",
    felder: [
      { key: "gruendungsurkunde", en: "Upload a formation document", de: "Gründungsurkunde hochladen", gemeint: "Das Papier, mit dem der US-Staat die Firma eingetragen hat.", eintragen: "Das PDF „Certificate of Formation“ aus unserer E-Mail.", quelle: "kunde",
        fehler: "Ein Foto vom Bildschirm hochladen statt des PDFs.",
        hilfe: ["Laden Sie hier bitte die Gründungsurkunde hoch. Das PDF heißt „Certificate of Formation“ und hängt an unserer E-Mail zum Antrag.", "Speichern Sie es zuerst auf Ihrem Gerät. Danach wählen Sie es im Antrag aus."], beleg: "amtlich" },
      { key: "ein_beleg", en: "Upload an EIN document", de: "EIN-Bestätigung hochladen", gemeint: "Der Brief der US-Steuerbehörde IRS mit der EIN.", eintragen: "Das PDF mit der EIN-Bestätigung aus unserer E-Mail.", quelle: "kunde",
        fehler: "Die Gründungsurkunde ein zweites Mal hochladen.",
        hilfe: ["Laden Sie hier bitte die EIN-Bestätigung der US-Steuerbehörde IRS hoch. Auch dieses PDF hängt an unserer E-Mail zum Antrag."], beleg: "amtlich" },
    ],
  },
  {
    key: "nutzung", titel: "Wofür das Konto da ist", en: "How will you be using Mercury?", satz: "Eine ehrliche Schätzung reicht. Das steht auch so im Formular.",
    felder: [
      { key: "erstes_geld", en: "Where will your first deposits come from?", de: "Woher das erste Geld kommt", gemeint: "Die Quelle der ersten Einzahlung.", eintragen: "„Self“ = eigenes Geld, „Revenue“ = Geld von Kunden, „Investors“ = Geldgeber.", quelle: "kunde",
        fehler: "Etwas wählen, das der Kunde nicht belegen kann. Es kann ein Nachweis verlangt werden.",
        hilfe: ["Gefragt ist, woher Ihre erste Einzahlung kommt. Zahlen Sie eigenes Geld ein, wählen Sie bitte „Self“. Kommt es von Ihren Kunden, wählen Sie „Revenue“.", "Wählen Sie, was wirklich stimmt. Manchmal wird dazu ein Nachweis gewünscht, zum Beispiel ein Kontoauszug."], beleg: "amtlich" },
      { key: "verwendung", en: "How do you plan to use your account?", de: "Wofür das Konto genutzt wird", gemeint: "Was der Kunde mit dem Konto vorhat.", eintragen: "Alles, was passt: „Operating expenses“ (Ausgaben), „Receiving revenue“ (Einnahmen), „Credit cards“ (Karten).", quelle: "kunde",
        fehler: "Dinge ankreuzen, die der Kunde gar nicht vorhat.",
        hilfe: ["Kreuzen Sie bitte alles an, wofür Sie das Konto nutzen werden. Oft passen „Operating expenses“ (laufende Ausgaben), „Receiving revenue“ (Einnahmen von Kunden) und „Credit cards“ (Karten)."], beleg: "amtlich" },
      { key: "guthaben", en: "What is your expected monthly account balance (in USD)?", de: "Guthaben im Monat", gemeint: "Wie viel Geld im Schnitt auf dem Konto liegt, in US-Dollar.", eintragen: "Die ehrliche Schätzung des Kunden. „Not sure yet“ geht auch.", quelle: "kunde",
        fehler: "Eine zu hohe Zahl wählen, um besser dazustehen.",
        hilfe: ["Gefragt ist, wie viel Geld im Monat ungefähr auf dem Konto liegen wird. Eine ehrliche Schätzung reicht. Wissen Sie es noch nicht, wählen Sie bitte „Not sure yet“."], beleg: "amtlich" },
      { key: "laender", en: "Which countries will you operate in?", de: "Länder, in denen die Firma arbeitet", gemeint: "Länder mit Büro, Mitarbeitern, Lieferanten oder Geldgebern.", eintragen: "Alle Länder, in denen die Firma wirklich tätig ist.", quelle: "kunde",
        fehler: "Nur das Wohnland nennen und die USA vergessen, obwohl es dort Kunden oder Lieferanten gibt.",
        hilfe: ["Wählen Sie bitte alle Länder, in denen Ihre Firma wirklich tätig ist oder Partner hat, zum Beispiel „United States“ und „Germany“."], beleg: "amtlich" },
      { key: "zahlungen", en: "How much money do you expect to send or receive each month (in USD)?", de: "Zahlungen im Monat", gemeint: "Was im Monat ungefähr hereinkommt und hinausgeht, in US-Dollar.", eintragen: "Die ehrliche Schätzung für die ersten Monate.", quelle: "kunde",
        fehler: "In Euro rechnen statt in US-Dollar.",
        hilfe: ["Gefragt ist, wie viel Geld im Monat ungefähr hereinkommt und hinausgeht, in US-Dollar. Auch hier reicht Ihre ehrliche Schätzung für die ersten Monate."], beleg: "amtlich" },
      { key: "zahlungslaender", en: "Which countries do you expect to send or receive money from?", de: "Länder für Zahlungen", gemeint: "Woher Geld kommt und wohin es geht.", eintragen: "Nur Länder, mit denen der Kunde wirklich zu tun hat.", quelle: "kunde",
        fehler: "Vorsorglich viele Länder ankreuzen.",
        hilfe: ["Wählen Sie bitte die Länder, aus denen Geld kommt oder in die Sie Geld überweisen, zum Beispiel „United States“ und „Germany“."], beleg: "amtlich" },
    ],
  },
  {
    key: "zusatz", titel: "Zusatzfragen", en: "Additional questions", satz: "Diese Fragen kommen nicht bei jedem Kunden.",
    felder: [
      { key: "kundenart", en: "What types of customers does your business serve?", de: "Wer die Kunden sind", gemeint: "Ob die Firma an Firmen oder an Privatleute verkauft.", eintragen: "„Businesses (B2B)“ = Firmen, „Individuals (B2C)“ = Privatleute. Beides geht.", quelle: "kunde",
        fehler: "Etwas anderes wählen, als in der Beschreibung der Firma steht.",
        hilfe: ["Verkaufen Sie an Firmen, wählen Sie bitte „Businesses (B2B)“. Verkaufen Sie an Privatleute, wählen Sie „Individuals (B2C)“. Passt beides, kreuzen Sie beides an."], beleg: "amtlich" },
      { key: "mehr_details", en: "Can you tell us what your company does in more detail?", de: "Mehr zur Tätigkeit", gemeint: "Noch einmal auf Englisch, was die Firma macht, etwas genauer.", eintragen: "Den fertigen Text kopieren und ein echtes Beispiel ergänzen.", quelle: "akte", wert: "taetigkeit", wertMitschicken: true,
        fehler: "Etwas schreiben, das nicht zur ersten Beschreibung passt.",
        hilfe: ["Hier möchte das Formular etwas genauer wissen, was Ihre Firma macht. Kopieren Sie bitte den Text unten hinein.", "Ergänzen Sie dort gern ein echtes Beispiel aus Ihrer Arbeit, zum Beispiel einen typischen Auftrag. Einfache englische Sätze reichen."], beleg: "amtlich" },
      { key: "geldnachweis", en: "Proof of source of first deposit", de: "Nachweis für die erste Einzahlung", gemeint: "Ein Papier, das zeigt, woher das erste Geld kommt.", eintragen: "Eigenes Geld: Kontoauszug, nicht älter als 90 Tage. Geld von Kunden: Vertrag oder Rechnung.", quelle: "kunde",
        fehler: "Einen alten Kontoauszug hochladen.",
        hilfe: ["Hier wird ein Nachweis gewünscht, woher Ihre erste Einzahlung kommt. Bei eigenem Geld passt ein Kontoauszug mit Ihrem Namen, nicht älter als 90 Tage. Kommt das Geld von Kunden, passt ein Vertrag mit einem Kunden."], beleg: "amtlich" },
    ],
  },
  {
    key: "person", titel: "Angaben zur Person", en: "Your profile", satz: "Jetzt geht es um den Kunden selbst. Reisepass und Handy liegen bereit.",
    felder: [
      { key: "name", en: "Legal first name / Legal last name", de: "Vor- und Nachname", gemeint: "Der Name wie im Reisepass.", eintragen: "Genau wie im Reisepass, ohne Titel. Weitere Vornamen kommen in „Legal middle name“.", quelle: "akte", wert: "kundeName",
        fehler: "Einen Titel oder den Rufnamen eintragen. Dann passt der Name nicht zum Pass.",
        hilfe: ["Tragen Sie Ihren Namen bitte genau so ein, wie er im Reisepass steht, ohne Titel. Weitere Vornamen kommen in das Feld „Legal middle name“."], beleg: "amtlich" },
      { key: "rolle", en: "What is your role at the company?", de: "Rolle in der Firma", gemeint: "Welche Aufgabe der Kunde in der Firma hat.", eintragen: "„CEO“, wenn der Kunde die Firma führt.", quelle: "fest", fest: "CEO",
        fehler: "„Other“ wählen, obwohl der Kunde die Firma führt.",
        hilfe: ["Führen Sie Ihre Gesellschaft selbst, wählen Sie bitte „CEO“. Das ist die Person, die die Firma leitet."], beleg: "amtlich" },
      { key: "anteil", en: "What percentage of the business do you own?", de: "Anteil an der Firma", gemeint: "Wie viel Prozent der Firma dem Kunden gehören.", eintragen: "100, wenn dem Kunden die Firma allein gehört. Sonst der echte Anteil.", quelle: "fest", fest: "100",
        fehler: "100 eintragen, obwohl es einen zweiten Inhaber gibt.",
        hilfe: ["Gehört Ihnen die Gesellschaft allein, tragen Sie bitte 100 ein. Gibt es weitere Inhaber, tragen Sie Ihren eigenen Anteil in Prozent ein."], beleg: "amtlich" },
      { key: "handy", en: "Phone number (with country code)", de: "Eigene Handynummer", gemeint: "Die Nummer des Kunden selbst.", eintragen: "Mit Landesvorwahl und ohne die erste Null, zum Beispiel +49.", quelle: "akte", wert: "kundeTelefon",
        fehler: "Noch einmal die US-Nummer der Firma eintragen.",
        hilfe: ["Hier gehört Ihre eigene Handynummer hinein, mit Landesvorwahl und ohne die erste Null. Für Deutschland beginnt sie mit +49."], beleg: "amtlich" },
      { key: "geburtsdatum", en: "When's your birthday?", de: "Geburtsdatum", gemeint: "Das Geburtsdatum in US-Schreibweise.", eintragen: "Erst der Monat, dann der Tag, dann das Jahr. Aus dem 14. März 1980 wird 03/14/1980.", quelle: "selbst",
        fehler: "Tag und Monat vertauschen.", hilfe: GEBURTSDATUM_HILFE, beleg: "amtlich" },
      { key: "wohnadresse", en: "Where do you live?", de: "Private Wohnadresse", gemeint: "Die „Residential address“: dort, wo der Kunde wirklich wohnt.", eintragen: "Die echte private Adresse, genau wie auf dem Adressnachweis.", quelle: "akte", wert: "wohnadresse",
        fehler: "Die US-Adresse der Firma eintragen. Das ist die häufigste Falle.", hilfe: WOHNADRESSE_HILFE, beleg: "amtlich" },
      { key: "us_status", en: "What's your citizenship status in the US?", de: "Status in den USA", gemeint: "Ob der Kunde US-Bürger ist oder dauerhaft in den USA lebt.", eintragen: "„Non-Resident“, wenn beides nicht stimmt.", quelle: "fest", fest: "Non-Resident",
        fehler: "„Permanent Resident“ wählen. Das gilt nur mit Green Card.",
        hilfe: ["Sind Sie kein US-Bürger und leben Sie nicht dauerhaft in den USA, wählen Sie bitte „Non-Resident“. Das passt so, ein US-Pass ist nicht nötig."], beleg: "amtlich" },
      { key: "ausweisart", en: "Select an ID document", de: "Art des Ausweises", gemeint: "Mit welchem Ausweis sich der Kunde zeigt.", eintragen: "Der Reisepass. Er muss gültig sein.", quelle: "fest", fest: "Passport",
        fehler: "Den Personalausweis nehmen. Hier zählt der Reisepass.",
        hilfe: ["Wählen Sie bitte „Passport“ und nehmen Sie Ihren gültigen Reisepass. Der Personalausweis reicht hier nicht."], beleg: "amtlich" },
      { key: "passfoto", en: "Upload your Passport", de: "Foto vom Reisepass", gemeint: "Ein Farbfoto der Seite mit dem Bild.", eintragen: "Alle vier Ecken im Bild, hell, ohne Spiegelung. Kein PDF.", quelle: "selbst",
        fehler: "Einen Scan als PDF hochladen oder eine Ecke abschneiden.", hilfe: PASS_FOTO_HILFE, beleg: "amtlich" },
      { key: "selfie", en: "Selfie", de: "Selfie", gemeint: "Ein Bild vom Gesicht, zum Vergleich mit dem Pass.", eintragen: "Helles Licht von vorn, ganzes Gesicht, keine Sonnenbrille.", quelle: "selbst",
        fehler: "Gegenlicht oder ein halbes Gesicht.", hilfe: SELFIE_HILFE, beleg: "amtlich" },
      { key: "adressnachweis", en: "Verify your address", de: "Adressnachweis", gemeint: "Ein Papier, auf dem Name und Wohnadresse stehen.", eintragen: "Meldebestätigung, Mietvertrag, Stromrechnung oder Kontoauszug. Rechnung und Auszug nicht älter als 90 Tage.", quelle: "selbst",
        fehler: "Einen Screenshot hochladen. Es zählt nur das Original als Foto oder Scan.",
        hilfe: ["Gebraucht wird ein Papier mit Ihrem Namen und Ihrer Wohnadresse. Gut passen Meldebestätigung, Mietvertrag, Stromrechnung oder Kontoauszug, auch auf Deutsch.", "Rechnung und Auszug bitte nicht älter als 90 Tage. Fotografieren Sie das ganze Blatt. Ein Screenshot zählt nicht."], beleg: "amtlich" },
      { key: "netzwerke", en: "Social media (optional)", de: "Soziale Medien", gemeint: "Ein Profil im Internet, freiwillig.", eintragen: "Leer lassen oder zum Beispiel LinkedIn eintragen.", quelle: "fest", fest: "leer lassen",
        fehler: "Sich hier lange aufhalten. Das Feld ist freiwillig.",
        hilfe: ["Dieses Feld ist freiwillig. Sie können es leer lassen oder zum Beispiel Ihr LinkedIn-Profil eintragen."], beleg: "amtlich" },
    ],
  },
  {
    key: "danach", titel: "Nach dem Absenden", en: "In review", satz: "Der Antrag wird meist an wenigen Werktagen geprüft. Bis dahin jeden Tag in die E-Mails schauen.",
    felder: [
      { key: "zwei_faktor", en: "Two-factor authentication (2FA)", de: "Zweite Sicherung (2FA)", gemeint: "Ein sechsstelliger Code aus einer App, zusätzlich zum Passwort.", eintragen: "App laden, Bild scannen, Code eintippen, Ersatz-Codes aufheben.", quelle: "selbst",
        fehler: "Sich den Code schicken lassen. Codes bleiben immer beim Kunden.", hilfe: ZWEI_FAKTOR_HILFE, beleg: "amtlich" },
      { key: "einzahlung", en: "Schedule a deposit", de: "Einzahlung planen", gemeint: "Eine Einzahlung von einer US-Bank vormerken.", eintragen: "Nichts. Ohne US-Bank überspringen.", quelle: "fest", fest: "überspringen",
        fehler: "Hier nach einer deutschen Bank suchen.",
        hilfe: ["Diesen Schritt können Sie überspringen. Er ist für Kunden mit einer US-Bank gedacht. Sie überweisen später in Ruhe, sobald Ihr Konto offen ist."], beleg: "amtlich" },
      { key: "rueckfragen", en: "[Action Required]", de: "Rückfrage per E-Mail", gemeint: "Steht das im Betreff, wartet eine Frage auf den Kunden.", eintragen: "Noch am selben Tag antworten, von der E-Mail-Adresse aus dem Antrag.", quelle: "kunde",
        fehler: "Die E-Mail liegt im Spam-Ordner, und niemand antwortet.",
        hilfe: ["Ihr Antrag wird jetzt geprüft. Schauen Sie bitte jeden Tag in Ihre E-Mails, auch in den Spam-Ordner.", "Steht „Action Required“ im Betreff, wartet eine Frage auf Sie. Leiten Sie mir die E-Mail gern weiter, dann beantworten wir sie zusammen."], beleg: "amtlich" },
      { key: "karte", en: "Cards > Credit", de: "Kreditkarte anfordern", gemeint: "Die Karte steht im Menü „Cards“ unter „Credit“, sobald das Konto offen ist.", eintragen: "Erst einzahlen, dann im Menü auf „Cards“ und „Credit“. Der Rahmen richtet sich nach dem Guthaben.", quelle: "kunde",
        fehler: "Eine feste Zahl für den Rahmen nennen. Er richtet sich nach dem Guthaben und wird immer wieder neu berechnet.",
        hilfe: ["Ist Ihr Konto offen, gehen Sie im Menü auf „Cards“ und dann auf „Credit“. Dort finden Sie Ihre Firmenkreditkarte.", "Der Kartenrahmen richtet sich nach dem Guthaben auf dem Konto. Zahlen Sie deshalb zuerst etwas ein. Danach gehen wir die Karte gern gemeinsam durch."], beleg: "amtlich" },
    ],
  },
];

// ═══ AIRWALLEX: das US-Geschäftskonto ═════════════════════════════════════════
const AIRWALLEX: KontoHilfeSchritt[] = [
  {
    key: "start", titel: "Zugang anlegen", en: "Sign up", satz: "Der Kunde öffnet den Link aus unserer E-Mail und tippt auf „Sign up“.",
    felder: [
      { key: "email", en: "Email", de: "E-Mail-Adresse", gemeint: "Die Adresse für den Zugang.", eintragen: "Eine Adresse, die der Kunde jeden Tag liest.", quelle: "akte", wert: "kundeEmail",
        fehler: "Eine Adresse, die der Kunde selten öffnet. Alle Rückfragen kommen dorthin.",
        hilfe: ["Tragen Sie bitte die E-Mail-Adresse ein, die Sie täglich lesen. Dorthin kommen später auch Fragen zu Ihrem Antrag."], beleg: "amtlich" },
      { key: "umfang", en: "Transaction volume, company size, products", de: "Zahlungen, Größe, Produkte", gemeint: "Wie viel Geld im Monat fließt, wie viele Menschen in der Firma arbeiten und was der Kunde nutzen möchte.", eintragen: "Die ehrliche Schätzung des Kunden. Bei den Produkten passt das Geschäftskonto.", quelle: "kunde",
        fehler: "Zu hohe Zahlen wählen, um besser dazustehen.",
        hilfe: ["Hier reicht Ihre ehrliche Schätzung: wie viel Geld im Monat ungefähr über das Konto läuft und wie viele Menschen in Ihrer Gesellschaft arbeiten.", "Bei den Produkten wählen Sie bitte, was Sie wirklich nutzen möchten. Das Geschäftskonto gehört dazu."], beleg: "amtlich" },
      { key: "passwort", en: "Password", ...PASSWORT, beleg: "amtlich" },
      { key: "name", en: "Legal name", de: "Vor- und Nachname", gemeint: "Der Name wie im Reisepass.", eintragen: "Genau wie im Reisepass, ohne Titel.", quelle: "akte", wert: "kundeName",
        fehler: "Einen Titel oder den Rufnamen eintragen. Dann passt der Name nicht zum Pass.",
        hilfe: ["Tragen Sie Ihren Namen bitte genau so ein, wie er im Reisepass steht, mit allen Vornamen und ohne Titel."], beleg: "amtlich" },
      { key: "firmenname_start", en: "Business name", de: "Firmenname bei der Anmeldung", gemeint: "Der Name der Firma.", eintragen: "Der volle Name mit „LLC“. Er lässt sich im Antrag später nicht mehr ändern.", quelle: "akte", wert: "firma", wertMitschicken: true,
        fehler: "Schnell etwas eintippen. Name und Land sind danach fest.",
        hilfe: ["Tragen Sie bitte den vollen Namen Ihrer Gesellschaft ein, so wie auf der Gründungsurkunde, mit „LLC“ am Ende. Der Name lässt sich später im Antrag nicht mehr ändern."], beleg: "amtlich" },
      { key: "land", en: "Headquarters location", de: "Land der Firma", gemeint: "Das Land, in dem die Firma eingetragen ist.", eintragen: "Die USA. Das Land lässt sich später nicht mehr ändern.", quelle: "fest", fest: "United States",
        fehler: "Deutschland oder Großbritannien stehen lassen. Dann ist es der falsche Antrag.",
        hilfe: ["Wählen Sie bitte „United States“, denn dort ist Ihre Gesellschaft eingetragen. Das Land lässt sich später nicht mehr ändern.", "Fehlt diese Auswahl auf der Seite, schreiben Sie mir bitte kurz, bevor Sie weitermachen."], beleg: "amtlich" },
      { key: "handy", en: "Mobile number", de: "Eigene Handynummer", gemeint: "Die Nummer des Kunden selbst.", eintragen: "Mit Landesvorwahl und ohne die erste Null. Das Handy bereithalten, es kommt ein Code.", quelle: "akte", wert: "kundeTelefon",
        fehler: "Die US-Nummer der Firma eintragen. Dort kommt der Code nicht beim Kunden an.",
        hilfe: ["Hier gehört Ihre eigene Handynummer hinein, mit Landesvorwahl und ohne die erste Null. Für Deutschland beginnt sie mit +49.", "Halten Sie Ihr Handy bitte bereit. Gleich danach kommt ein Code."], beleg: "amtlich" },
      { key: "code", en: "6-digit code", de: "Code auf dem Handy", gemeint: "Sechs Ziffern, die aufs Handy kommen.", eintragen: "Tippt nur der Kunde ein.", quelle: "selbst",
        fehler: "Sich den Code vorlesen lassen. Codes bleiben immer beim Kunden.",
        hilfe: ["Sie bekommen einen sechsstelligen Code auf Ihr Handy. Bitte tippen Sie ihn direkt auf der Seite ein.", "Schicken Sie den Code bitte niemandem, auch uns nicht."], beleg: "amtlich" },
    ],
  },
  {
    key: "firma", titel: "Angaben zur Firma", en: "Business details", satz: "Alles genau so wie auf der Gründungsurkunde. Die Angaben werden mit dem US-Register verglichen.",
    felder: [
      { key: "firmenart", en: "Entity type", de: "Art der Firma", gemeint: "Ob es eine Firma oder etwas anderes ist.", eintragen: "Eine LLC gehört hier zu „Company“.", quelle: "fest", fest: "Company",
        fehler: "„Sole proprietorship“ wählen. Das ist ein Einzelunternehmen ohne eigene Firma.",
        hilfe: ["Wählen Sie bitte „Company“. Ihre LLC gehört in diese Gruppe."], beleg: "amtlich" },
      { key: "firmenname", en: "Legal entity name", de: "Amtlicher Firmenname", gemeint: "Der Name, unter dem die Firma im US-Register steht.", eintragen: "Zeichen für Zeichen wie auf der Gründungsurkunde, mit „LLC“.", quelle: "akte", wert: "firma", wertMitschicken: true,
        fehler: "„LLC“ weglassen oder etwas anders schreiben. Dann findet der Abgleich die Firma nicht.",
        hilfe: ["Tragen Sie hier bitte den amtlichen Namen Ihrer Gesellschaft ein, Zeichen für Zeichen wie auf der Gründungsurkunde, mit „LLC“ am Ende."], beleg: "amtlich" },
      { key: "ein", ...EIN, beleg: "amtlich" },
      { key: "firmenadresse", en: "Principal place of business address", de: "Firmenadresse in den USA", gemeint: "Die Adresse der Firma in den USA.", eintragen: "Die US-Adresse der Firma. Ein Postfach geht nicht.", quelle: "akte", wert: "usAdresse", wertMitschicken: true,
        woher: "Die Adresse des Registered Agent ist nur erlaubt, wenn die Firma im letzten Jahr gegründet wurde oder online Waren verkauft.", fehler: "Die Wohnadresse eintragen. Hier wird nur eine Adresse in den USA angenommen.",
        hilfe: ["Hier gehört die US-Adresse Ihrer Gesellschaft hinein. Straße, Stadt, Bundesstaat und Postleitzahl haben eigene Felder. Ihre Wohnadresse kommt erst später, bei den Angaben zu Ihrer Person."],
        hilfeOhneWert: ["Hier gehört die US-Adresse Ihrer Gesellschaft hinein. Sie steht in Ihren Gründungsunterlagen. Ihre Wohnadresse kommt erst später, bei den Angaben zu Ihrer Person."], beleg: "amtlich" },
      { key: "firmentelefon", en: "Phone number", de: "Telefon der Firma", gemeint: "Die Nummer, unter der die Firma erreichbar ist.", eintragen: "Die US-Nummer mit +1. Gibt es keine, die Handynummer des Kunden mit Landesvorwahl.", quelle: "akte", wert: "usTelefon", wertMitschicken: true,
        fehler: "Die Landesvorwahl vergessen.",
        hilfe: ["Tragen Sie bitte die US-Telefonnummer Ihrer Gesellschaft ein, mit der Vorwahl +1."],
        hilfeOhneWert: ["Tragen Sie bitte eine Nummer mit Landesvorwahl ein, unter der Sie gut erreichbar sind. Ihre Handynummer passt, zum Beispiel mit +49 am Anfang und ohne die erste Null."], beleg: "amtlich" },
      { key: "bundesstaat", en: "State of incorporation", de: "Bundesstaat der Gründung", gemeint: "Der US-Staat, in dem die Firma eingetragen ist.", eintragen: "Der Staat von der Gründungsurkunde.", quelle: "akte", wert: "bundesstaat", wertMitschicken: true,
        fehler: "Den Staat aus der Adresse nehmen. Gründung und Adresse können in verschiedenen Staaten liegen.",
        hilfe: ["Wählen Sie bitte den US-Bundesstaat, in dem Ihre Gesellschaft gegründet wurde. Er steht auf der Gründungsurkunde."], beleg: "amtlich" },
      { key: "gruendungsdatum", en: "Date of incorporation", de: "Tag der Gründung", gemeint: "Der Tag, an dem die Firma eingetragen wurde.", eintragen: "In US-Schreibweise: Monat, Tag, Jahr.", quelle: "akte", wert: "gruendungsdatum", wertMitschicken: true,
        fehler: "Tag und Monat vertauschen.",
        hilfe: ["Gefragt ist der Tag, an dem Ihre Gesellschaft eingetragen wurde. In den USA steht zuerst der Monat, dann der Tag, dann das Jahr."], beleg: "amtlich" },
      { key: "zweitname", en: "Trading name (optional)", de: "Zweiter Name", gemeint: "Ein zweiter Name, unter dem die Firma auftritt. Freiwillig.", eintragen: "Nichts. „Add a trading name“ braucht nur, wer unter einem zweiten Namen auftritt.", quelle: "fest", fest: "leer lassen",
        fehler: "Den Firmennamen noch einmal eintragen.",
        hilfe: ["Dieses Feld ist freiwillig. Tritt Ihre Gesellschaft nur unter ihrem eigenen Namen auf, lassen Sie es einfach leer."], beleg: "amtlich" },
      { key: "abgleich", en: "Confirm your business information", de: "Abgleich mit dem Register", gemeint: "Die Seite zeigt, ob die Angaben zum US-Register passen.", eintragen: "In Ruhe vergleichen. Mit „Go back and edit“ lässt sich etwas ändern.", quelle: "kunde",
        fehler: "Wegklicken, obwohl Name oder Nummer nicht stimmen.",
        hilfe: ["Die Seite vergleicht Ihre Angaben mit dem US-Register. Bitte prüfen Sie Name, Nummer und Adresse einmal in Ruhe.", "Stimmt etwas nicht, tippen Sie auf „Go back and edit“ und verbessern es. Sie sind unsicher? Schreiben Sie mir einfach."], beleg: "amtlich" },
    ],
  },
  {
    key: "geschaeft", titel: "Was die Firma macht", en: "Business profile", satz: "Der fertige englische Text steht unten. Der Kunde liest ihn kurz und kopiert ihn.",
    felder: [
      { key: "branche", en: "Main industry", de: "Branche", gemeint: "Der Bereich, in dem die Firma arbeitet.", eintragen: "Der Eintrag aus der Liste, der zur Tätigkeit passt.", quelle: "kunde",
        fehler: "Eine Branche wählen, die nicht zur Beschreibung passt.", hilfe: BRANCHE_HILFE, beleg: "amtlich" },
      { key: "beschreibung", en: "Products or services", de: "Beschreibung der Firma", gemeint: "Auf Englisch: Was verkauft die Firma, und für wen?", eintragen: "Den fertigen englischen Text kopieren. Mindestens 80 Zeichen.", quelle: "akte", wert: "taetigkeit", wertMitschicken: true,
        fehler: "Nur ein Wort eintragen oder auf Deutsch schreiben.",
        hilfe: ["Hier fragt das Formular auf Englisch, was Ihre Firma anbietet. Den Text haben wir für Sie vorbereitet. Bitte lesen Sie ihn kurz durch und kopieren Sie ihn in das Feld."], beleg: "amtlich" },
      { key: "website", en: "Website URL / online presence", de: "Website", gemeint: "Wo man die Firma im Internet findet.", eintragen: "Die eigene Seite. Gibt es keine, die Auswahl „ohne Website“ nehmen und die Tätigkeit gut beschreiben.", quelle: "kunde",
        fehler: "Eine fremde Seite eintragen, nur damit etwas dasteht.",
        hilfe: ["Haben Sie eine Internetseite, tragen Sie sie bitte ein. Haben Sie keine, wählen Sie auf der Seite die Auswahl für Firmen ohne Website.", "Dann ist die Beschreibung Ihrer Tätigkeit besonders wichtig. Nehmen Sie dafür bitte unseren fertigen englischen Text."], beleg: "amtlich" },
      { key: "monatsumsatz", en: "Monthly turnover", de: "Umsatz im Monat", gemeint: "Was die Firma im Monat ungefähr einnimmt.", eintragen: "Die ehrliche Schätzung für die ersten Monate, in US-Dollar.", quelle: "kunde",
        fehler: "Den Umsatz einer anderen Firma eintragen.",
        hilfe: ["Gefragt ist, wie viel Ihre Gesellschaft im Monat ungefähr einnimmt. Für eine neue Firma reicht Ihre ehrliche Schätzung für die ersten Monate."], beleg: "amtlich" },
      { key: "laender", en: "Countries or regions where your business operates", de: "Länder, in denen die Firma arbeitet", gemeint: "Länder, in denen die Firma tätig ist.", eintragen: "Alle Länder, in denen die Firma wirklich arbeitet.", quelle: "kunde",
        fehler: "Vorsorglich viele Länder ankreuzen.",
        hilfe: ["Wählen Sie bitte alle Länder, in denen Ihre Firma wirklich tätig ist, zum Beispiel „United States“ und „Germany“."], beleg: "amtlich" },
    ],
  },
  {
    key: "inhaber", titel: "Angaben zur Person", en: "Directors and beneficial owners", satz: "Gemeint sind alle, die die Firma leiten oder mindestens 25 Prozent besitzen.",
    felder: [
      { key: "inhabername", en: "Full name", de: "Name des Inhabers", gemeint: "Der Name wie im Reisepass.", eintragen: "Genau wie im Reisepass, ohne Titel.", quelle: "akte", wert: "kundeName",
        fehler: "Einen Titel oder den Rufnamen eintragen. Dann passt der Name nicht zum Pass.",
        hilfe: ["Tragen Sie bitte Ihren Namen genau so ein, wie er im Reisepass steht, mit allen Vornamen und ohne Titel."], beleg: "amtlich" },
      { key: "geburtsdatum", en: "Date of birth", de: "Geburtsdatum", gemeint: "Das Geburtsdatum in US-Schreibweise.", eintragen: "Erst der Monat, dann der Tag, dann das Jahr. Aus dem 14. März 1980 wird 03/14/1980.", quelle: "selbst",
        fehler: "Tag und Monat vertauschen.", hilfe: GEBURTSDATUM_HILFE, beleg: "amtlich" },
      { key: "staatsangehoerigkeit", en: "Nationality", de: "Staatsangehörigkeit", gemeint: "Das Land, dessen Pass der Kunde hat.", eintragen: "Wie im Reisepass, zum Beispiel „Germany“.", quelle: "kunde",
        fehler: "Das Wohnland wählen, obwohl der Pass aus einem anderen Land ist.",
        hilfe: ["Wählen Sie bitte das Land, dessen Reisepass Sie haben, zum Beispiel „Germany“ oder „Austria“."], beleg: "amtlich" },
      { key: "wohnadresse", en: "Residential address", de: "Private Wohnadresse", gemeint: "Die Adresse, an der der Kunde wirklich wohnt.", eintragen: "Die echte private Adresse, auch in Europa.", quelle: "akte", wert: "wohnadresse",
        fehler: "Die US-Adresse der Firma eintragen. Das ist die häufigste Falle.", hilfe: WOHNADRESSE_HILFE, beleg: "amtlich" },
      { key: "inhaber", en: "Ultimate Beneficial Owner (UBO)", de: "Wem die Firma gehört", gemeint: "Alle Menschen, denen mindestens 25 Prozent der Firma gehören.", eintragen: "Gehört sie dem Kunden allein, steht hier nur er, mit 100 Prozent.", quelle: "kunde",
        fehler: "Einen zweiten Inhaber vergessen.",
        hilfe: ["Gefragt sind alle Menschen, denen mindestens 25 Prozent Ihrer Gesellschaft gehören.", "Gehört sie Ihnen allein, stehen nur Sie dort, mit 100 Prozent. Gibt es weitere Inhaber, tragen Sie bitte alle ein."], beleg: "amtlich" },
      { key: "treuhand", en: "Nominee or trust", de: "Frage nach einer Treuhand", gemeint: "Ob der Kunde die Firma für jemand anderen hält.", eintragen: "„No“, wenn die Firma wirklich dem Kunden gehört.", quelle: "fest", fest: "No",
        fehler: "„No“ klicken, obwohl jemand anderes dahintersteht. Dann bitte zuerst die Leitung fragen.",
        hilfe: ["Hier wird gefragt, ob Sie die Gesellschaft für jemand anderen halten. Gehört sie wirklich Ihnen, wählen Sie bitte „No“.", "Trifft es doch zu, schreiben Sie mir bitte kurz, bevor Sie weitermachen."], beleg: "amtlich" },
    ],
  },
  {
    key: "ausweis", titel: "Ausweis und Selfie", en: "Identity verification", satz: "Am besten am Handy. Der Reisepass liegt bereit.",
    felder: [
      { key: "ausweisland", en: "ID-issuing country", de: "Land des Ausweises", gemeint: "Das Land, das den Reisepass ausgestellt hat.", eintragen: "Wie auf dem Reisepass, zum Beispiel „Germany“.", quelle: "kunde",
        fehler: "„United States“ wählen, weil die Firma dort sitzt.",
        hilfe: ["Wählen Sie bitte das Land, das Ihren Reisepass ausgestellt hat, zum Beispiel „Germany“. Hier geht es um Sie, nicht um Ihre Gesellschaft."], beleg: "amtlich" },
      { key: "ausweisart", en: "ID type", de: "Art des Ausweises", gemeint: "Mit welchem Ausweis sich der Kunde zeigt.", eintragen: "Am besten der Reisepass. Er muss gültig sein.", quelle: "fest", fest: "Passport",
        fehler: "Einen abgelaufenen Ausweis nehmen.",
        hilfe: ["Wählen Sie bitte „Passport“ und nehmen Sie Ihren gültigen Reisepass."], beleg: "amtlich" },
      { key: "passfoto", en: "Photo of your ID", de: "Foto vom Reisepass", gemeint: "Ein Farbfoto der Seite mit dem Bild.", eintragen: "Alle Ränder im Bild, scharf, ohne Spiegelung, ohne Wasserzeichen.", quelle: "selbst",
        fehler: "Eine Ecke abschneiden oder den Pass mit dem Finger verdecken.", hilfe: PASS_FOTO_HILFE, beleg: "amtlich" },
      { key: "selfie", en: "Liveness check", de: "Selfie", gemeint: "Ein kurzer Blick in die Kamera, zum Vergleich mit dem Pass.", eintragen: "Helles Licht von vorn, ganzes Gesicht, keine Sonnenbrille.", quelle: "selbst",
        fehler: "Gegenlicht oder ein halbes Gesicht.", hilfe: SELFIE_HILFE, beleg: "amtlich" },
    ],
  },
  {
    key: "absenden", titel: "Prüfen und absenden", en: "Review and submit", satz: "Nach dem Absenden lässt sich nichts mehr ändern. Deshalb vorher einmal alles gemeinsam lesen.",
    felder: [
      { key: "pruefen", en: "Review", de: "Angaben prüfen", gemeint: "Die Seite zeigt alle Angaben auf einen Blick.", eintragen: "Jede Zeile lesen. Zum Ändern links den Abschnitt wählen, dann „Save & next“.", quelle: "kunde",
        fehler: "Absenden, ohne die zwei Adressen noch einmal anzusehen.",
        hilfe: ["Bitte lesen Sie alles einmal in Ruhe durch: Firmenname, EIN, die US-Adresse der Firma und Ihre eigene Wohnadresse.", "Ändern können Sie es jetzt noch: links den Abschnitt wählen, verbessern, „Save & next“. Nach dem Absenden geht das nicht mehr."], beleg: "amtlich" },
      { key: "email_bestaetigen", en: "Verify your email", de: "E-Mail bestätigen", gemeint: "Ein Klick in einer E-Mail, damit die Adresse als echt gilt.", eintragen: "Die E-Mail öffnen und auf den Link tippen.", quelle: "kunde",
        fehler: "Die E-Mail liegt im Spam-Ordner.",
        hilfe: ["Sie haben eine E-Mail zur Bestätigung bekommen. Bitte öffnen Sie sie und tippen Sie auf den Link darin.", "Sie finden sie nicht? Schauen Sie bitte im Spam-Ordner nach und lassen Sie sie auf der Seite noch einmal senden."], beleg: "amtlich" },
      { key: "bestaetigungen", en: "Acknowledgements", de: "Häkchen am Ende", gemeint: "Der Kunde bestätigt, dass alles stimmt.", eintragen: "Liest und bestätigt nur der Kunde selbst.", quelle: "kunde",
        fehler: "Dem Kunden sagen, er soll einfach alles ankreuzen.",
        hilfe: ["Am Ende stehen ein paar Bestätigungen. Bitte lesen Sie sie in Ruhe und setzen Sie die Häkchen selbst, wenn alles stimmt. Danach tippen Sie auf „Submit“."], beleg: "amtlich" },
    ],
  },
  {
    key: "danach", titel: "Nach dem Absenden", en: "After you submit", satz: "Der Antrag wird meist an wenigen Werktagen geprüft. Bis dahin jeden Tag in die E-Mails schauen.",
    felder: [
      { key: "rueckfragen", en: "Request for information (RFI)", de: "Rückfrage", gemeint: "Eine Frage oder ein fehlendes Papier. Sie kommt per E-Mail und steht im Zugang.", eintragen: "Noch am selben Tag antworten, im eigenen Zugang.", quelle: "kunde",
        fehler: "Die Frage liegen lassen. Ohne Antwort kann der Antrag abgelehnt werden.",
        hilfe: ["Ihr Antrag wird jetzt geprüft. Schauen Sie bitte jeden Tag in Ihre E-Mails, auch in den Spam-Ordner.", "Kommt eine Frage, leiten Sie mir die E-Mail gern weiter. Dann beantworten wir sie zusammen, am besten noch am selben Tag."], beleg: "amtlich" },
      { key: "zwei_faktor", en: "Two-factor authentication (2FA)", de: "Zweite Sicherung (2FA)", gemeint: "Ein Code zusätzlich zum Passwort, aus einer App oder per SMS.", eintragen: "Richtet nur der Kunde ein.", quelle: "selbst",
        fehler: "Sich den Code schicken lassen. Codes bleiben immer beim Kunden.", hilfe: ZWEI_FAKTOR_HILFE, beleg: "amtlich" },
    ],
  },
];

export const KONTO_SCHRITTE: Readonly<Record<KontoAnbieter, readonly KontoHilfeSchritt[]>> = { mercury: MERCURY, airwallex: AIRWALLEX };

// ═══ WAS TUN, WENN … ══════════════════════════════════════════════════════════
export interface KontoWennFall { key: string; titel: string; tun: string[]; hilfe: string[]; nur?: KontoAnbieter }
export const KONTO_WENN: readonly KontoWennFall[] = [
  { key: "wenn_weiter", titel: "Der Kunde kommt nicht weiter",
    tun: ["Frag: Welche Überschrift steht ganz oben auf der Seite?", "Such das Wort hier oben in der Suche und schick die Hilfe zum Feld.", "Hilft das nicht, lass dir ein Foto von der Seite schicken und ruf an."],
    hilfe: ["Ich helfe Ihnen gern weiter. Schreiben Sie mir bitte, welche Überschrift ganz oben auf der Seite steht, und schicken Sie mir ein Foto davon.", "Bitte achten Sie darauf, dass auf dem Foto kein Passwort, kein Code und kein Ausweis zu sehen ist."] },
  { key: "wenn_rueckfrage", titel: "Es kommt eine Rückfrage",
    tun: ["Lass dir die E-Mail weiterleiten und lies genau, welches Papier gefragt ist.", "Gründungsurkunde und EIN-Bestätigung liegen in der Akte unter „Dokumente“.", "Der Kunde antwortet selbst, am besten noch heute."],
    hilfe: ["Eine Rückfrage ist ganz normal. Leiten Sie mir die E-Mail bitte weiter, dann sage ich Ihnen genau, was gebraucht wird.", "Antworten Sie danach bitte noch am selben Tag. Dann geht die Prüfung schnell weiter."] },
  { key: "wenn_ausweis", titel: "Die Ausweisprüfung klappt nicht",
    tun: ["Ist der Reisepass gültig? Sind alle vier Ecken zu sehen?", "Steht der Name im Antrag genau wie im Pass?", "Handy statt Rechner nehmen, helles Licht, keine Spiegelung."],
    hilfe: ["Meist liegt es nur am Licht. Bitte versuchen Sie es noch einmal so: Reisepass flach hinlegen, helles Licht ohne Spiegelung, alle vier Ecken im Bild.", "Nehmen Sie am besten Ihr Handy und wischen Sie vorher einmal über die Linse."] },
  { key: "wenn_code", titel: "Der Code kommt nicht an",
    tun: ["Stimmt die Handynummer, mit Landesvorwahl und ohne die erste Null?", "Kurz warten, dann auf der Seite einen neuen Code anfordern.", "Nie nach dem Code fragen."],
    hilfe: ["Prüfen Sie bitte zuerst, ob Ihre Handynummer stimmt: mit Landesvorwahl und ohne die erste Null, zum Beispiel mit +49 am Anfang.", "Warten Sie danach kurz und fordern Sie den Code noch einmal an. Schicken Sie den Code bitte niemandem, auch uns nicht."] },
  { key: "wenn_adresse", titel: "Eine Adresse wird nicht angenommen",
    tun: ["Welches Feld ist es? Firma = US-Adresse. Person = Wohnadresse.", "Kein Postfach. Straße und Hausnummer allein in die erste Zeile."],
    hilfe: ["Es gibt zwei Adressen, und sie werden leicht verwechselt. Bei der Firma steht die US-Adresse Ihrer Gesellschaft. Bei Ihrer Person steht Ihre private Wohnadresse.", "In die erste Zeile gehören nur Straße und Hausnummer. Stadt und Postleitzahl haben eigene Felder. Ein Postfach geht nicht."] },
  { key: "wenn_us_geschaeft", titel: "Es wird ein Beleg für Geschäft in den USA verlangt",
    tun: ["Passend sind: Rechnung oder Vertrag mit einem Kunden, Partner oder Lieferanten in den USA, oder ein Mietvertrag für ein US-Büro.", "Nur echte Papiere. Gibt es noch nichts, sag der Leitung Bescheid."],
    hilfe: ["Gewünscht ist ein Papier, das Ihr Geschäft in den USA zeigt. Gut passt eine Rechnung oder ein Vertrag mit einem Kunden, Partner oder Lieferanten in den USA.", "Haben Sie so etwas schon? Schreiben Sie mir bitte, was da ist. Dann wählen wir gemeinsam das Passende aus."] },
  { key: "wenn_abgesendet", titel: "Etwas Falsches ist schon abgesendet",
    tun: ["Keinen zweiten Antrag anlegen.", "Der Kunde schreibt dem Support von der E-Mail-Adresse aus dem Antrag. Hilf ihm beim Text."],
    hilfe: ["Das lässt sich klären. Schreiben Sie mir bitte, was falsch eingetragen ist.", "Bitte legen Sie keinen zweiten Antrag an. Wir formulieren die Korrektur gemeinsam, und Sie schicken sie von Ihrer E-Mail-Adresse an den Support."] },
  { key: "wenn_stille", titel: "Nach dem Absenden kommt keine Nachricht",
    tun: ["Posteingang und Spam-Ordner ansehen lassen.", "Nach sieben Werktagen ohne Nachricht fragt der Kunde beim Support nach, von seiner eigenen E-Mail-Adresse."],
    hilfe: ["Schauen Sie bitte einmal in Ihren Posteingang und in den Spam-Ordner. Manchmal wartet dort schon eine Frage auf Sie.", "Ist nichts da, schreiben Sie mir bitte kurz. Dann fragen wir gemeinsam nach."] },
];

// ═══ SUCHEN UND FINDEN ════════════════════════════════════════════════════════
export interface KontoHilfeZiel { key: string; en: string | null; de: string; hilfe: string[]; feld: KontoHilfeFeld | null }
/** Ein Feld oder einen Fall („wenn_…“) nach Schlüssel finden. Unbekannt → null. */
export function kontoHilfeZiel(anbieter: KontoAnbieter, key: unknown): KontoHilfeZiel | null {
  const k = String(key ?? "").trim().toLowerCase();
  const fall = KONTO_WENN.find((f) => f.key === k && (!f.nur || f.nur === anbieter));
  if (fall) return { key: fall.key, en: null, de: fall.titel, hilfe: fall.hilfe, feld: null };
  for (const s of KONTO_SCHRITTE[anbieter]) { const f = s.felder.find((x) => x.key === k); if (f) return { key: f.key, en: f.en, de: f.de, hilfe: f.hilfe, feld: f }; }
  return null;
}
const schlicht = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss");
/** Trifft das Suchwort dieses Feld? (englischer oder deutscher Name, Bedeutung, feste Antwort) */
export function kontoFeldPasst(f: KontoHilfeFeld, suche: string): boolean {
  const heu = schlicht(`${f.en} ${f.de} ${f.gemeint} ${f.fest ?? ""}`);
  return schlicht(suche).split(/\s+/).filter(Boolean).every((w) => heu.includes(w));
}

// ═══ WERTE AUS DER AKTE (rein) ════════════════════════════════════════════════
export interface KontoWert { wert: string | null; hinweis: string | null }
export type KontoWerte = Record<KontoWertSchluessel, KontoWert>;
const s = (v: unknown): string => String(v ?? "").trim();
const LAND_EN: Record<string, string> = { DE: "Germany", AT: "Austria", CH: "Switzerland", LI: "Liechtenstein" };

export function kontoWerte(ein: {
  firma: unknown; gesellschaft?: Record<string, any> | null; plus?: Record<string, any> | null; bundesstaatName?: string | null;
  firmaAkte?: Record<string, any> | null; ansprechpartner?: Record<string, any> | null; email?: unknown; taetigkeitDe?: unknown; personNamen?: string[];
}): KontoWerte {
  const g = ein.gesellschaft ?? {}, p = ein.plus ?? {}, fa = ein.firmaAkte ?? {}, ap = ein.ansprechpartner ?? {};
  const wert = (w: unknown, fehlt: string, hinweis: string | null = null): KontoWert => (s(w) ? { wert: s(w), hinweis } : { wert: null, hinweis: fehlt });
  // Die eigene US-Adresse geht vor. Ohne sie gilt die Adresse des Registered Agent (bei der Gründungsadresse erlaubt).
  const us = usAnschriftText(p.usAdresse), agent = usAnschriftText(p.agentAdresse);
  // Straße und Ort in der Akte sind nur bei Privatpersonen die Wohnadresse. Bei einer Firma wäre es ihr Sitz.
  const privat = s(fa.art) === "privat" && !!s(fa.strasse) && !!s(fa.ort);
  const land = s(fa.land).toUpperCase();
  const wohnung = privat ? [s(fa.strasse), [s(fa.plz), s(fa.ort)].filter(Boolean).join(" "), LAND_EN[land] ?? s(fa.land)].filter(Boolean).join(", ") : null;
  const gespeichert = taetigkeitPruefen(p.taetigkeitEn, { firma: s(ein.firma), personNamen: ein.personNamen });
  const taetigkeit = gespeichert.ok && gespeichert.zeichen <= 299 ? gespeichert.text : taetigkeitVorlage({ firma: ein.firma, taetigkeitDe: ein.taetigkeitDe, bundesstaatName: ein.bundesstaatName });
  return {
    firma: wert(g.name, "Der Firmenname steht noch nicht in der Akte."),
    gruendungsdatum: wert(usDatum(g.gegruendetAm), "Steht auf der Gründungsurkunde.", "US-Schreibweise: Monat, Tag, Jahr"),
    bundesstaat: wert(ein.bundesstaatName, "Steht auf der Gründungsurkunde."),
    usTelefon: wert(usTelefonText(p.usTelefon), "Noch keine US-Nummer. Dann die Handynummer des Kunden mit Landesvorwahl."),
    usAdresse: us ? { wert: us, hinweis: null } : wert(agent, "Steht in den Gründungsunterlagen.", "Adresse des Registered Agent"),
    taetigkeit: { wert: taetigkeit, hinweis: `${taetigkeit.length} Zeichen` },
    wohnadresse: wert(wohnung, "Weiß nur der Kunde. Bitte fragen.", "Bitte mit dem Kunden abgleichen"),
    kundeName: wert([s(ap.vorname), s(ap.nachname)].filter(Boolean).join(" "), "Steht im Reisepass.", "Mit dem Reisepass vergleichen"),
    kundeTelefon: wert(ap.telefon, "Weiß nur der Kunde."),
    kundeEmail: wert(ein.email, "Weiß nur der Kunde."),
  };
}

// ═══ DIE NACHRICHT AN DEN KUNDEN (rein) ═══════════════════════════════════════
export interface KontoHilfeNachricht { betreff: string; preheader: string; titel: string; anrede: string; vorne: string; absaetze: string[]; kopie: string | null; schluss: string; gruss: string; whatsapp: string; text: string }
/** Dieselben Sätze für WhatsApp und E-Mail. `kunde` = „Herr Muster“ (leer erlaubt), `absender` = Name der Person, die schickt. */
export function kontoHilfeNachricht(e: { anbieter: KontoAnbieter; ziel: KontoHilfeZiel; kunde: string; absender: string; werte: KontoWerte }): KontoHilfeNachricht {
  const P = KONTO_PARTNER[e.anbieter], f = e.ziel.feld;
  const w = f?.wert && f.quelle === "akte" ? e.werte[f.wert].wert : null;
  const absaetze = f?.hilfeOhneWert && !w ? f.hilfeOhneWert : e.ziel.hilfe;
  const kopie = f?.wertMitschicken && w ? w : null;
  const anrede = `Guten Tag${e.kunde ? ` ${e.kunde}` : ""},`;
  const vorne = e.ziel.en ? `hier ist die Hilfe zu Ihrem Antrag bei ${P.name}, Feld „${e.ziel.en}“ (${e.ziel.de}):` : `hier ist die Hilfe zu Ihrem Antrag bei ${P.name}:`;
  const gruss = `${e.absender}\nFIAON Global`, schluss = "Ist noch etwas unklar? Antworten Sie einfach auf diese E-Mail.";
  const mitte = [vorne, ...absaetze, ...(kopie ? [`Zum Kopieren:\n${kopie}`] : [])];
  return {
    betreff: e.ziel.en ? `Hilfe zum Feld „${e.ziel.en}“` : "Hilfe zu Ihrem Antrag", preheader: absaetze[0], titel: e.ziel.en ? e.ziel.de : "Hilfe zu Ihrem Antrag",
    anrede, vorne, absaetze, kopie, schluss, gruss,
    whatsapp: [anrede, ...mitte, "Ist noch etwas unklar? Schreiben Sie mir einfach hier.", gruss].join("\n\n"),
    text: [anrede, ...mitte, schluss, `Herzliche Grüße\n${gruss}`].join("\n\n"),
  };
}

// ═══ VERLAUF ══════════════════════════════════════════════════════════════════
export const KONTO_HILFE_VERLAUF = "konto_hilfe";
export type KontoHilfeWeg = "whatsapp" | "mail" | "selbst";
const WEG_TEXT: Record<KontoHilfeWeg, string> = { whatsapp: "per WhatsApp geschickt", mail: "per E-Mail geschickt", selbst: "in WhatsApp geöffnet" };
/** Der Anfang der Zeile im Verlauf, an dem das Feld wiedererkannt wird. */
const verlaufVorne = (a: KontoAnbieter, de: string) => `Konto-Hilfe ${KONTO_PARTNER[a].name}: „${de}“ `;
export const kontoHilfeVerlaufText = (a: KontoAnbieter, ziel: KontoHilfeZiel, weg: KontoHilfeWeg): string => `${verlaufVorne(a, ziel.de)}${WEG_TEXT[weg]}.`;
export interface KontoHilfeGeschickt { am: string; weg: KontoHilfeWeg; von: string | null }
/** Verlaufszeilen (neueste zuerst) → je „anbieter:feld“ die letzte Hilfe. */
export function kontoHilfeGeschickt(zeilen: { text: string; am: string; von: string | null }[]): Record<string, KontoHilfeGeschickt> {
  const aus: Record<string, KontoHilfeGeschickt> = {};
  for (const a of ["mercury", "airwallex"] as KontoAnbieter[]) {
    const ziele = [...KONTO_SCHRITTE[a].flatMap((x) => x.felder.map((f) => ({ key: f.key, de: f.de }))), ...KONTO_WENN.map((f) => ({ key: f.key, de: f.titel }))];
    for (const z of ziele) {
      const treffer = zeilen.find((v) => v.text.startsWith(verlaufVorne(a, z.de)));
      if (!treffer) continue;
      const weg = (Object.keys(WEG_TEXT) as KontoHilfeWeg[]).find((k) => treffer.text.includes(WEG_TEXT[k])) ?? "mail";
      aus[`${a}:${z.key}`] = { am: treffer.am, weg, von: treffer.von };
    }
  }
  return aus;
}

/** Was die Akte vom Server bekommt (GET …/konto-hilfe). */
export interface KontoHilfeStand {
  dran: boolean; dranSatz: string | null; mercuryFrei: boolean; kunde: string; absender: string; werte: KontoWerte;
  kanal: { weg: "whatsapp" | "mail" | null; satz: string }; waNummer: string | null; geschickt: Record<string, KontoHilfeGeschickt>;
  /** Welcher Antrag zuerst zu sehen ist: der mit der jüngsten Mail, solange seine Station nicht erledigt ist. */
  start: KontoAnbieter;
}

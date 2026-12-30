// ═══════════════════════════════════════════════════════════════════════════
// MAIL-EREIGNISSE — die eine Wahrheit über jede Mail im Haus
//
// DER FEHLER, DEN DAS ABSTELLT
// Auf /admin/events stand bei rund zehn Ereignissen „MAKE-ZWEIG FEHLT". Diese
// Behauptung kam aus einer einzigen Zeile:
//
//     makeBranchReady: !/Vorgesetzten-TODO/i.test(e.description)
//
// Die Plattform hat also geprüft, ob in UNSERER EIGENEN Beschreibung das Wort
// „Vorgesetzten-TODO" steht — ein Notizzettel, den frühere Pakete hinterlassen
// haben — und daraus eine Aussage über die Einrichtung des Vorgesetzten
// gemacht. 23 von 33 Beschreibungen enthalten den String. In Wahrheit waren
// alle 21 Zweige aktiv. Die Plattform hat den Vorgesetzten zu Unrecht
// beschuldigt, und er hat es geglaubt, weil es dastand.
//
// AB HIER GILT: Die Plattform BEHAUPTET nichts über Zustellung. Sie WEISS es
// (ein Testversand kam nachweislich bei Brevo an) oder sie sagt „noch nicht
// geprüft" — eine Aussage über den eigenen Kenntnisstand, nicht über jemand
// anderen.
//
// WARUM DIESE DATEI DIE VORHANDENE REGISTRY BENUTZT
// `server/make-events-registry.ts` trägt seit Monaten Label, Beschreibung und
// Beispiel-Payload je Ereignis. Eine zweite Liste mit denselben 33 Einträgen
// wäre die dritte Kopie derselben Wahrheit — und in vier Wochen die falsche.
// Diese Datei ERGÄNZT deshalb: Gruppe, Zielgruppe, Rechte, Zustandsregeln,
// und sie verbindet alles mit dem, was die Datenbank über Vorlage und
// Verifikation weiß.
// ═══════════════════════════════════════════════════════════════════════════

import { sqlPool } from "./db-pool";
import { MAKE_EVENT_REGISTRY, type MakeEventDef } from "../make-events-registry";
import type { MakeEventType } from "../make-webhook";

type Lauf = typeof sqlPool;

export type Zielgruppe = "kunde" | "mitarbeiter";
export type Gruppe = "zahlung" | "termin" | "konto" | "dokumente" | "team" | "lead";
/** Wer darf dieses Ereignis von Hand auslösen? */
// ── „inkasso" GEHÖRT DAZU (11.08.2026) ─────────────────────────────────────
// Der Vorgesetzte: „Wenn der Inkasso-Mitarbeiter auf ‚senden' klickt … es geht
// nicht!" Nach dem Beheben der Rollenprüfung öffnete sich das Menü — LEER.
// Kein einziges Ereignis war für diese Rolle freigegeben.
//
// Ein Sende-Menü ohne Auswahl ist so nutzlos wie ein verschlossenes.
export type Rolle = "admin" | "vertriebsleiter" | "agent" | "onboarding" | "inkasso";

export interface EventZusatz {
  gruppe: Gruppe;
  zielgruppe: Zielgruppe;
  rollen: Rolle[];
  /**
   * Kurzsatz für das Sende-Menü: WAS geht WANN an WEN raus. Der Vorgesetzte und
   * das Team lesen das im Zweifel unter Zeitdruck am Telefon.
   */
  klartext: string;
  /**
   * 18.09.2026: `false` = die Mail braucht Angaben, die nur ihr eigener Auslöser
   * kennt (Termin, Grund, Auftragsakte, Löschdatum …). Sie steht dann NICHT im
   * allgemeinen Sende-Menü, und die Menü-Routen lehnen sie ab. Gemessen: Die
   * Menüs boten Terminbestätigungen ohne Termin, Sperrmails ohne Grund und
   * Löschbestätigungen an Kunden an, die nie gelöscht wurden.
   */
  vonHand?: false;
  /**
   * Felder, ohne die die Mail keinen Sinn ergibt. `mailSenden` lehnt ab, wenn
   * eines davon nach dem Zusammenbau leer ist — auf JEDEM Weg, nicht nur im Menü.
   */
  pflichtFelder?: string[];
  /**
   * Im allgemeinen Sende-Menü nur für diese Rollen. Alle anderen senden über den
   * eigenen Knopf der Mail (z. B. Konto & Karte: der prüft die drei
   * Bedingungen und merkt den Versand für die 10 € vor).
   */
  menueNur?: Rolle[];
}

/**
 * Was die Registry an fachlicher Einordnung NICHT trägt.
 *
 * Ereignisse ohne Eintrag sind Mitarbeiter-Mails der Gruppe „team", die nur
 * der Vorgesetzte auslöst — die sichere Vorgabe.
 */
const ZUSATZ: Partial<Record<MakeEventType, EventZusatz>> = {
  // 06.09.2026 — Kundenbereich /app (Scheibe 6): Kundenmails, keine Team-Mails.
  app_login_link: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    klartext: "Anmelde-Link ohne Passwort — geht automatisch, wenn der Kunde ihn unter /app/login anfordert (60 Minuten, einmalig). Von Hand nur, wenn der Kunde am Telefon nicht hineinkommt.",
  },
  app_monatsbericht: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter"],
    klartext: "Der Monatsbericht aus dem Kundenbereich — am Monatsanfang für den Vormonat, nur wenn fiaon_settings.app_bericht_mail auf 'an' steht.",
    // 18.09.2026: Monat und Bericht kennt nur der Monatslauf (fiaon-monatsbericht.ts).
    vonHand: false, pflichtFelder: ["monat_text", "bericht_url"],
  },
  // E-484 (06.11.2026): Plan-Nummer, Stand und Abrechnungen kennt nur der Auszahlungsplan — nicht aus dem Sende-Menü.
  agent_auszahlungsplan_stand: {
    gruppe: "team", zielgruppe: "mitarbeiter", rollen: ["admin"],
    klartext: "Sammelmitteilung eines Auszahlungsplans an den Empfänger — alle zehn ausgeführten Teilbeträge und zum Schluss, automatisch.",
    vonHand: false, pflichtFelder: ["plan_nummer", "stand_anzahl", "gesamt_anzahl"],
  },
  // ── „WILLKOMMEN" IST NICHT „ZUGANG" (18.09.2026) ──────────────────────────
  // VORHER: rollen admin, vertriebsleiter, agent, onboarding und der Satz
  //   „Begrüßung mit dem Weg ins Konto. Geht automatisch nach der
  //   Zahlungsbuchung". Beides falsch: Die Mail geht beim E-Mail-Schritt des
  //   Antrags raus, und sie hat keinen Knopf. Wer sie einem zahlenden Kunden
  //   „mit dem Zugang" schickte, schickte „Sie erhalten gleich Ihre
  //   Zahlungsdaten".
  // NACHHER: nur noch die Verwaltung, nur an Kunden ohne Zahlung
  //   (fiaon-versand.ts). Der Zugang ist zugang_link.
  welcome: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Antrag eingegangen — geht automatisch beim E-Mail-Schritt des Antrags. Kein Zugang, keine Zahlungsdaten. Von Hand nur an Kunden, die noch nicht bezahlt haben; für den Weg in den Bereich gibt es „Zugang zum Bereich“.",
  },
  zugang_link: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding", "inkasso"],
    klartext: "Der Weg in den Kundenbereich: Knopf zur Anmeldung und Link „Passwort festlegen“. Nur an bezahlte Kunden — wenn der Kunde nicht hineinkommt.",
  },
  bereich_freigeschaltet: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Nach dem geführten Startgespräch: Der Bereich ist vollständig freigeschaltet, mit Knopf hinein. Geht automatisch, wenn das Onboarding das Gespräch abschließt.",
    vonHand: false,
  },
  payment_details: {
    // Das Forderungsmanagement braucht genau diese Mail am häufigsten:
    // „Ich schicke Ihnen die Daten gleich noch zu."
    gruppe: "zahlung", zielgruppe: "kunde",
    rollen: ["admin", "vertriebsleiter", "agent", "inkasso"],
    klartext: "Bankverbindung, Betrag und Verwendungszweck. Geht nach dem Antrag automatisch raus.",
  },
  antrag_erinnerung: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter"],
    klartext: "Antrag begonnen, nicht beendet — Erinnerung mit Link genau an den abgebrochenen Schritt (E-023).",
  },
  abo_verlaengerung_frage: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "inkasso"],
    klartext: "Zwölfte Rate bezahlt — möchten Sie bleiben? Ohne Antwort endet das Abo (E-024).",
  },
  payment_reminder: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter"],
    klartext: "Erinnerung an eine offene Zahlung, gestuft nach Alter der Rechnung.",
  },
  claim_received: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Bestätigung, dass die Zahlungsmeldung angekommen ist — noch keine Freischaltung.",
  },
  payment_confirmed: {
    // Wer die Zahlung einholt, darf ihren Eingang auch bestätigen.
    gruppe: "zahlung", zielgruppe: "kunde",
    rollen: ["admin", "vertriebsleiter", "inkasso"],
    klartext: "Das Geld ist da, das Konto ist offen. Geht bei der Buchung automatisch raus — von Hand nur an Kunden mit gebuchter Zahlung.",
  },
  abo_payment_reminder: {
    // ── DIE WICHTIGSTE MAIL DES FORDERUNGSMANAGEMENTS ────────────────────
    // Sie war nur für „admin" freigegeben — also für niemanden, der
    // tatsächlich anruft. Der Mensch, dessen ganze Arbeit darin besteht,
    // offene Raten einzuholen, konnte die Rate-Erinnerung nicht verschicken.
    gruppe: "zahlung", zielgruppe: "kunde",
    rollen: ["admin", "vertriebsleiter", "inkasso"],
    klartext: "Monatliche Rate fällig oder überfällig, in drei Mahnstufen. "
      + "Enthält Betrag, Bankdaten und den Verwendungszweck der Rate.",
  },
  // E-406 B1 (19.10.2026): Maras persönliche Mail an Tag 1–3 nach der Fälligkeit — nur automatisch, einmal je Rate
  // (Merker in fiaon_mara_rate_erinnerung). Von Hand gibt es dafür die Raten-Erinnerung oben.
  mara_rate_erinnerung: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Mara an Tag 1–3 nach der Fälligkeit: freundlich, ohne Druck — zahlen, kurz antworten oder Rückruf wählen. Geht nur automatisch.",
    vonHand: false, pflichtFelder: ["termin_link", "verwendungszweck", "betrag"],
  },
  nicht_erreicht_termin: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent"],
    // E-401 (5/6): Automatisch geht sie ab dem SECHSTEN Versuch; nach dem zweiten schickt Mara nicht_erreicht_zweimal.
    klartext: "Terminlink nach erfolglosen Anrufen — der Kunde wählt selbst eine Uhrzeit.",
  },
  // E-401 (5/6, 19.10.2026): Maras Mail nach dem 2. Fehlversuch — nur automatisch (einmal je 30 Tage, Merker
  // in fiaon_nicht_erreicht_nachfass). Von Hand gibt es dafür die „Terminlink-Mail“ oben.
  nicht_erreicht_zweimal: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Mara nach dem 2. erfolglosen Anruf: kurze Mail mit dem persönlichen Terminlink — geht nur automatisch.",
    vonHand: false, pflichtFelder: ["termin_link"],
  },
  // E-406 C2 (19.10.2026): Maras Zusammenfassung nach dem Anruf — nur automatisch, nach dem Häkchen beim Ergebnis
  // (Zahlungszusage, Rückruf, Zusammenfassung der Notiz). Merker in fiaon_mara_nacharbeit.
  mara_nacharbeit: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Mara nach dem Anruf: Zahlungszusage, Rückruf oder kurze Zusammenfassung — geht nur automatisch, nach dem Häkchen beim Ergebnis.",
    vonHand: false,
  },
  termin_bestaetigung: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Bestätigung nach einer Buchung, mit Storno-Link.",
    // 18.09.2026: Datum, Uhrzeit und Storno-Link kennt nur die Buchung selbst.
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "storno_link"],
  },
  // E-188 (17.09.2026): Die Bestätigung gehört zu einer Buchung — von Hand
  // sendet sie nur die Verwaltung (Prüfversand aus dem Mailwerk).
  global_termin: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Bestätigung für das Erstgespräch zu FIAON Global — an das Unternehmen, mit Kalenderdatei und Storno-Link.",
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "storno_link", "kalender_url"],
  },
  // E-458 Nr. 11 (29.10.2026): vor und nach dem Global-Gespräch — gehören zu einem Termin, gehen nur automatisch
  // (fiaon-global-gespraech.ts) bzw. nach dem Eintrag „nicht erreicht“.
  global_termin_erinnerung: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Erinnerung am Vortag an das Unternehmen — wer anruft, unter welcher Nummer, Knopf zum Verschieben.",
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "storno_link", "betreuer_name"],
  },
  global_termin_kurz: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: kurze Erinnerung eine Stunde vor dem Gespräch.",
    vonHand: false, pflichtFelder: ["termin_uhrzeit", "storno_link"],
  },
  global_nicht_erreicht: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: „Wir haben Sie nicht erreicht“ — einmal je Gespräch, mit Link für eine neue Zeit.",
    vonHand: false, pflichtFelder: ["wann_satz", "link_kalender"],
  },
  // E-476 Nachbesserung (Gutachten Lead-Sicht, Mangel 3): unsere Absage eines Global-Gesprächs — nie die Privat-Vorlage.
  global_termin_absage: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Wir müssen das Gespräch verschieben — Business-Rahmen, Knopf „Neue Zeit wählen“ (persönlicher Link).",
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "neu_buchen_link"],
  },
  // E-476 Scheibe 4 (05.11.2026): Justins Lead-Mails aus js@ und die Info-Mail im Business-Rahmen — nie aus dem Sende-Menü.
  global_lead_willkommen: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Justins Willkommen an einen neuen Business-Lead (js@, mit seinem Terminlink) — nur automatisch.",
    vonHand: false,
  },
  global_lead_nachfass: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Justins Nachfass N1–N3 im selben Faden (js@) — nur automatisch, Stopp bei Termin oder Antwort.",
    vonHand: false,
  },
  // E-667 (30.12.2026): EIN Plan für alle offenen Prüfungsseiten (server/lib/fiaon-pruef-erinnerung.ts).
  global_pruef_erinnerung: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Erinnerung an die offene Prüfung (täglich, dazu wenige Minuten nach dem Verlassen der Seite mit dem Schritt, der noch fehlt) — nur automatisch, Stopp bei Start, Antwort oder Abmeldung.",
    vonHand: false,
  },
  global_info: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Info-Mail nach dem Anruf — nur über den Knopf im Firmen-Cockpit (Business-Rahmen, Antworten an Justin).",
    vonHand: false,
  },
  termin_absage: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Absage durch den Mitarbeiter — der Kunde erfaehrt es sofort, mit Link auf eine neue Zeit.",
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "neu_buchen_link"],
  },
  termin_erinnerung: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "24 Stunden vor dem Gespräch.",
    vonHand: false, pflichtFelder: ["termin_datum", "termin_uhrzeit", "storno_link"],
  },
  // ── NEU 24.08.2026 ────────────────────────────────────────────────────
  // VORHER: Es gab dieses Ereignis nicht. Wer „Nicht erschienen" meldete,
  //   hatte keine Mail, die er dem Kunden schicken konnte — auch nicht von
  //   Hand.
  // NACHHER: Steht im Sende-Menü. Die Rolle „onboarding" darf sie auslösen,
  //   weil genau diese Rolle den No-Show meldet.
  // GRUND: Auftrag des Inhabers vom 24.08.2026.
  // 18.09.2026: „agent" dazu. Der Kalender meldet „Termin kam nicht zustande"
  // für JEDEN Mitarbeiter (fiaon-termin.ts) und schickt dabei genau diese Mail
  // bzw. bei „abgesagt" die Einladung — für die Rolle agent lehnte mailSenden
  // beide ab, und der Kunde bekam nichts. Das Versandzentrum bot beide dem
  // Vertrieb längst an (artenFuerRolle); zwei Rechte-Listen für dieselbe Mail.
  // Datum und Uhrzeit sind Pflicht: 67 von 76 verschickten gingen mit
  // „am  um  Uhr" raus (Messung 18.09.2026).
  termin_verpasst: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    klartext: "Der Termin ist nicht zustande gekommen — der Kunde wählt selbst eine neue Uhrzeit. Nennt Datum und Uhrzeit des verpassten Termins.",
    pflichtFelder: ["termin_datum", "termin_uhrzeit"],
  },
  onboarding_einladung: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    klartext: "Einladung zum 15-minütigen Startgespräch für bezahlte Kunden.",
  },
  // 19.09.2026 (E-194): „sepa_einrichten" ist weg — GoCardless ist beendet, jede Rate wird überwiesen.
  // NEU 24.08.2026: Der Weg zum Girokonto bei unserem Kooperationspartner —
  // Voraussetzung für die Kreditkarte. Geht NUR, wenn alle drei Bedingungen
  // erfüllt sind (fiaon-konto-karte.ts); der Server prüft das noch einmal
  // selbst, nicht nur die Oberfläche. Bewusst „Kooperationspartner", nie
  // „Affiliate" — Justins ausdrückliche Vorgabe.
  // 18.09.2026: Aus dem allgemeinen Sende-Menü ging sie an der Prüfung der
  // drei Bedingungen (kartenStand().bereit) und an der Vormerkung für die 10 €
  // vorbei. Das Team sendet über den eigenen Knopf in der Akte; im allgemeinen
  // Menü steht sie nur noch für die Verwaltung (Nachversand, 05.09.).
  // E-IT-B (08.10.2026): „inkasso“ dazu — erneut senden darf jeder, der an die Akte darf (darfAnKunde;
  // Forderungsmanagement bei offener Rate). Das Menü bleibt bei „admin“ und geht über denselben Weg
  // (karteEinladungErneut, fiaon-mail.ts) — der Knopf steht im Kasten „Konto & Karte“ der Akte.
  konto_karte_einladung: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding", "inkasso"],
    klartext: "Der Weg zum kostenlosen Girokonto bei unserem Kooperationspartner — Voraussetzung für die Kreditkarte.",
    menueNur: ["admin"],
  },
  // 18.09.2026: „onboarding" dazu — das Versandzentrum bot die Bitte dieser
  // Rolle an, das Sende-Menü lehnte sie ab.
  number_update_request: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    klartext: "Bitte an den Kunden, seine Rufnummer selbst zu berichtigen — mit Link zum Formular und zu einem Termin.",
  },
  // E-184 (11.09.2026): Zustimmungen gibt nur der Kunde — der Betreuer schickt den Weg dorthin.
  zustimmung_link: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    klartext: "Bitte an den Kunden, AGB/Datenschutz, Bonitätsprüfung und Vertrag selbst zu bestätigen — mit dem Link auf die Zustimmungsseite (30 Tage gültig).",
  },
  // E-188 (17.09.2026): FIAON Global. Alle drei entstehen aus der Auftragsakte und gehen
  // automatisch bzw. aus /chef/s/global-auftraege — von Hand aus einer Kundenakte wären sie
  // ohne Vertrag, Rechnung und Stichtag unvollständig. Deshalb nur die Verwaltung (Prüfversand).
  global_auftrag: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Auftrag unterschrieben — Vertrag und Rechnung als PDF, Knopf zur Zahlungsseite. Geht automatisch nach der Unterschrift.",
    vonHand: false, pflichtFelder: ["anrede_zeile", "zahlungsseite_url"],
  },
  global_start: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: Zahlung eingegangen — Ansprechpartner, Unterlagenliste, Startgespräch. Geht automatisch nach der Buchung, sobald die Start-Aufgabe vergeben ist.",
    vonHand: false, pflichtFelder: ["anrede_zeile", "ansprechpartner"],
  },
  global_stichtag: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "FIAON Global: der im Startgespräch vereinbarte Stichtag für Gesellschaft und EIN, in Textform.",
    vonHand: false, pflichtFelder: ["anrede_zeile", "stichtag_text"],
  },
  // E-188 „Mein Auftrag": Alle vier entstehen aus der Auftragsakte und tragen einen signierten Link —
  // ausgelöst werden sie im Auftrag selbst (/agent/global/<ref>) bzw. vom Tageslauf, nicht aus dem Sende-Menü.
  global_etappe: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: eine neue Etappe im Auftrag, mit dem nächsten Schritt. Geht aus dem Auftrag, wenn „dem Kunden mitteilen“ gesetzt ist.",
  },
  global_frist: {
    gruppe: "termin", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: Erinnerung aus dem Pflichtenkalender, rund einen Monat und rund eine Woche vor dem Termin. Geht automatisch.",
  },
  global_dokument: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: FIAON hat ein Dokument im Dokumentenraum bereitgestellt. Das Dokument reist nie als Anhang.",
  },
  // E-467 (30.10.2026): „Neu für Sie" gebündelt per Mail — nur aus dem Lauf global_neuigkeiten_mail, nie von Hand.
  global_neuigkeiten: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: was im Kundenportal neu ist, gebündelt in einer Mail — höchstens eine je Auftrag und Stunde. Geht automatisch.",
  },
  // Querschnitt 17.09.2026: Beide entstehen aus der Auftragsakte (Token, Sprache, zuständige Person) —
  // von Hand aus einer Kundenakte fehlte ihnen der Link. Der Zugang geht über den Knopf im Office bzw.
  // die Leitungs-Seite raus, die Erinnerung über den Lauf global_zahlung_takt.
  global_zahlung_erinnerung: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["anrede_zeile", "zahlungsseite_url"],
    klartext: "FIAON Global: ruhige Erinnerung an die offene Überweisung — am 3. und 7. Tag nach dem Auftrag, je einmal. Knopf zur Zahlungsseite, keine Bankdaten im Text.",
  },
  global_zugang: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: frischer Link zu „Mein Auftrag“ (30 Tage) — Firmenkunden haben kein Passwort.",
  },
  // E-423 (22.10.2026): der persönliche Zugang — nur über die eigenen Auslöser (Konto, Code, Link), nie aus dem Sende-Menü.
  global_zugang_einladung: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: Einladung „Zugang einrichten“ — nach der Annahme eines Vertrags oder aus Chefbüro › Global › Kundenzugänge. Link sieben Tage, einmal.",
  },
  global_login_code: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: sechsstelliger Code bei jeder Anmeldung, beim Einrichten und nach einem neuen Passwort — zehn Minuten gültig.",
  },
  global_unterschrift_code: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: sechsstelliger Code zum digitalen Unterschreiben eines Dokuments im Portal — zehn Minuten gültig, fordert der Kunde selbst an.",
  },
  // E-526 (17.11.2026): der persönliche Link zum Gründungsbogen — nur über die gemeinsame Seite bzw. Chefbüro › Gründungsbögen.
  global_gruendungsbogen_zugang: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: persönlicher Link eines Gesellschafters zum Gründungsbogen (Angaben, Reisepass, Unterschrift) — 14 Tage gültig, geht nur an die hinterlegte Adresse.",
  },
  global_passwort_neu: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false,
    klartext: "FIAON Global: „Passwort vergessen“ — Link zum Festlegen eines neuen Passworts, 60 Minuten, einmal.",
  },
  // E-282 (05.10.2026): Die Vertragsbestätigung des neuen Antrags entsteht aus der Vertragsannahme und trägt
  // das Vertrags-PDF — aus einer Kundenakte oder dem Sende-Menü wäre sie eine Bestätigung ohne Vertrag. Die
  // Pflichtfelder kennt nur ihr eigener Weg (vertragBestaetigungSenden); jeder andere Weg lehnt damit ab.
  // Querprüfung 08.10.2026: Eingangsbestätigung der Kündigungsseite — nur ihr eigener Auslöser kennt Eingang und Erklärung.
  kuendigung_eingegangen: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["eingang_text", "zeitpunkt_text", "erklaerung_text"],
    klartext: "Kündigungsseite: Eingangsbestätigung mit Datum und Uhrzeit, gewünschtem Zeitpunkt und der Erklärung — geht sofort nach jedem angenommenen Antrag (§ 312k BGB).",
  },
  vertrag_unterschreiben: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["link_url", "paket"],
    klartext: "Bestellung ohne /antrag-neu (Betreuer-Anlage, alter Antrag): der Vertrag zum Lesen und Unterschreiben — persönlicher Link, danach die Vertragsbestätigung mit PDF. Lauf alle 10 Minuten.",
  },
  vertrag_bestaetigen_bitte: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["link_url", "paket", "bestellt_text"],
    klartext: "Bestand ohne Vertragsnachweis: bitte den bestehenden Vertrag mit „Zahlungspflichtig bestellen“ bestätigen (EuGH C-400/22). Entwurf für LEXR — geht erst nach Justins „go“.",
  },
  vertrag_bestaetigung: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["anrede_zeile", "angenommen_datum", "angenommen_uhrzeit", "beginn_satz"],
    klartext: "Neuer Antrag: Vertrag angenommen — Bestätigung mit dem Vertrag als PDF (Leistungsbeschreibung, Widerrufsbelehrung, Nachweis). Geht automatisch nach der Annahme; der Nachhol-Lauf versucht es bis zu fünfmal.",
  },
  lead_followup: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter"],
    klartext: "Nachfassen bei einem Lead, der noch keinen Antrag gestellt hat.",
  },
  lead_application_link: {
    gruppe: "lead", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent"],
    klartext: "Direktlink zum Antrag für einen Lead am Telefon.",
  },
  // 18.09.2026: Der Knopf „Anfordern" an den Unterlagen (fiaon-telefonie.ts)
  // schickt diese Mail — für jeden, der den Kunden betreut. Mit „admin" allein
  // lehnte mailSenden jeden Klick des Teams ab (gemessen: 1 Versand in 30 Tagen).
  // Den Hinweis, WAS fehlt, kennt nur dieser Auslöser — im Menü steht sie nicht.
  // E-IT-D (08.10.2026, 4b): nach der Freigabe in der Akte — der Server sendet, kein Menü (vonHand: false).
  finanzauswertung_bereit: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding"],
    vonHand: false, pflichtFelder: ["auswertung_url"],
    klartext: "Die freigegebene FIAON Finanz- und Bonitätsauswertung liegt im Bereich des Kunden — PDF im Anhang (E-357), Knopf „Auswertung ansehen“, keine Zahlen im Text. Geht automatisch mit der Freigabe in der Akte.",
  },
  // E-357 (14.10.2026): an den Mitarbeiter, sobald der Entwurf fertig ist — direkt über den Motor, kein Menü.
  finanzauswertung_mitarbeiter: {
    gruppe: "team", zielgruppe: "mitarbeiter", rollen: ["admin"],
    vonHand: false, pflichtFelder: ["kunde", "nummer", "akte_url"],
    klartext: "„Die Bonitätsauswertung für Ihren Kunden … ist da“ — an Betreuer und Ersteller, mit PDF und Link zur Akte. Geht automatisch, sobald der Entwurf fertig ist.",
  },
  documents_change_request: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding", "inkasso"],
    klartext: "Bitte, ein Dokument im Bereich hochzuladen — mit dem Hinweis, was fehlt. Geht über „Anfordern“ an den Unterlagen.",
    vonHand: false, pflichtFelder: ["hinweis"],
  },
  // ── DIE BONITÄTSAUSKUNFT (24.09.2026, E-240) ──────────────────────────────
  // Alle drei entstehen jetzt im Liefer-Weg (server/lib/fiaon-auskunft-lieferung.ts)
  // und tragen, was nur er kennt: Unterschriftslink, Auskunfteien des Landes,
  // die antwortende Auskunftei. Aus dem Sende-Menü wären sie ohne Knopf bzw.
  // ohne Namen — deshalb vonHand: false. Die klartext-Sätze stimmen jetzt mit
  // dem überein, was die Mail sagt (vorher: „Bitte um die Bonitätsauskunft").
  schufa_requested: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Nach der Zahlung einer Auskunft: Die Anfragen an die Auskunfteien des Landes sind angelegt — bitte Vollmacht und Anfragen unterschreiben (Vollmacht-Weg). Im Einkauf (E-241): die Bitte, den Beschaffungsauftrag kurz zu bestätigen. Geht automatisch, einmal je Bestellung.",
    vonHand: false, pflichtFelder: ["anrede", "unterschrift_url", "unterschrift_satz", "auskunfteien"],
  },
  schufa_approved: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Die Datenkopie einer Auskunftei ist eingegangen — die Auswertung beginnt. Geht automatisch, wenn im Vorgang „Selbstauskunft“ das Ergebnis eingetragen wird.",
    vonHand: false, pflichtFelder: ["anrede", "auskunftei"],
  },
  schufa_rejected: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Eine Auskunftei hat eine Rückfrage — mit dem Satz des Mitarbeiters. Geht automatisch mit dem Ergebnis „abgelehnt“ im Vorgang „Selbstauskunft“.",
    vonHand: false, pflichtFelder: ["anrede", "grund", "auskunftei"],
  },
  // WERBUNG (E-240): Das Angebot der Bonitätsauskunft. Rollen: das System (Takt)
  // und jeder Mitarbeiter mit Kundenkontakt — nach einem Gespräch, in dem der
  // Kunde es wollte. Nicht im allgemeinen Menü: Preis, Kauflink und Abmeldelink
  // baut auskunftAngebotNutzlast; der Aufrufer gibt sie als `zusatz` mit. Die Tür
  // (make-webhook.ts) lehnt bei Werbesperre auch den Handversand ab.
  // E-487 (09.11.2026): Maras Mail „Ihr Vorsorge-Überblick“ — nie von Hand aus einem Menü; nur der Takt nach Justins Freigabe.
  vorsorge_ueberblick: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Werbung (FIAON-eigene Leistung): Maras Einladung zum Vorsorge-Überblick mit persönlichem Link (30 Tage) — dort auf Wunsch ein Termin beim Vorsorge-Partner. Nur nach Freigabe im Mailwerk, je Mensch einmal, nur bezahlt, Deutschland, ungekündigt, ohne Sperre.",
    vonHand: false, pflichtFelder: ["link", "abmelde_url"],
  },
  // E-617 (21.12.2026): die eine Erinnerung dazu.
  vorsorge_erinnerung: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Werbung (FIAON-eigene Leistung): Maras eine Erinnerung an die Themenseite, sieben Tage nach der Einladung, nur ohne Termin und ohne „kein Interesse“. Nur nach Freigabe im Mailwerk.",
    vonHand: false, pflichtFelder: ["link", "abmelde_url"],
  },
  // E-655 (28.12.2026): die Einladung im großen Kreis.
  vorsorge_bonitaet: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Werbung: Maras Einladung „Bonität stärken“ an Kunden, Antragsteller und Leads in Deutschland, mit persönlichem Link (30 Tage) zu einem kostenlosen Gespräch beim Partner. Keine Kreditvermittlung. Nur nach Freigabe im Mailwerk, je Mensch einmal, nie bei Abmeldung, Stopp, Sperre oder Kündigung.",
    vonHand: false, pflichtFelder: ["anrede", "link", "abmelde_url"],
  },
  auskunft_angebot: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin", "vertriebsleiter", "agent", "onboarding", "inkasso"],
    klartext: "Werbung: das Angebot der Bonitätsauskunft (Preis je Paketstand, Auskunfteien je Land, Knopf zum Beauftragen). Nie an Käufer, nie bei Werbe- oder Vertriebssperre oder Kündigung; automatisch nur an Kunden ab dem 02.09.2026 (§ 7 Abs. 3 UWG).",
    vonHand: false, pflichtFelder: ["kauf_url", "upload_url", "abmelde_url", "preis_text"],
  },
  // 26.09.2026 (E-243): Der Kundenpreis-Link — nur das System (die Route kundenpreis in
  // fiaon-auskunft-kauf.ts) schickt ihn, auf Anforderung des Kunden. Kauflink, Preis und
  // Sätze kennt nur sie; im Sende-Menü stünde die Mail ohne Knopf.
  auskunft_kundenpreis: {
    gruppe: "dokumente", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Der Link zum Kundenpreis der Bonitätsauskunft — geht automatisch, wenn ein Kunde mit laufendem Paket ihn auf /bonitaet-antrag anfordert. Selbst angefordert, keine Werbung.",
    vonHand: false, pflichtFelder: ["anrede", "kauf_url", "preis_text", "weg_satz", "knopf_text", "leistung_satz"],
  },
  // 26.09.2026 (E-244): Die Zahlungserinnerung der Auskunft — nur der Lauf auskunft_erinnerung schickt sie
  // (Stufe, Belehrung ja/nein und Marke an der Bestellung kennt nur er). Von Hand gibt es sie nicht:
  // Der Betreuer ruft an oder schickt die Zahlungsseite aus der Akte.
  auskunft_zahlung_erinnerung: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Zahlungserinnerung an eine bestellte, nicht bezahlte Bonitätsauskunft — Tag 1, 4, 10, 18, danach wöchentlich. Nie bei „Zahlung gemeldet“. Geht automatisch.",
    vonHand: false, pflichtFelder: ["anrede", "stufe", "bestellt_am"],
  },
  // 18.09.2026: Das ist die ENTSPERRUNG („Ihr Zugang ist wieder frei") — sie
  // geht beim Freischalten in der Akte. Aus dem Menü an einen Kunden, der nie
  // gesperrt war, wäre sie falsch; die erste Freischaltung ist bereich_freigeschaltet.
  account_activated: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Das gesperrte Konto ist wieder freigeschaltet. Geht beim Entsperren in der Akte.",
    vonHand: false,
  },
  account_suspended: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Das Konto ist gesperrt — mit Grund.",
    vonHand: false, pflichtFelder: ["grund"],
  },
  payment_cancelled: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Die Bestellung wurde storniert.",
    vonHand: false, pflichtFelder: ["grund"],
  },
  payment_reactivated: {
    gruppe: "zahlung", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Eine abgelaufene Bestellung bekommt eine neue Frist.",
    vonHand: false, pflichtFelder: ["faellig_am"],
  },
  profile_query: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Rückfrage zu den Profilangaben.",
    vonHand: false, pflichtFelder: ["hinweis"],
  },
  gdpr_deleted: {
    gruppe: "konto", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Bestätigung einer Löschung nach DSGVO.",
    vonHand: false, pflichtFelder: ["geloescht_am"],
  },
  // ── Bewerbungen (E-177, 11.09.2026) ──────────────────────────────────────
  // Zielgruppe „kunde": ein Mensch von draußen, gesiezt. Rolle nur „admin":
  // Die Knöpfe liegen in der Bewerbungsliste des Chefbüros, nicht im
  // Sende-Menü der Akte — dort hätte die Mail keine Bewerbung, aus der sie
  // ihren Inhalt nimmt.
  bewerbung_zusage: {
    gruppe: "team", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Zusage an einen Bewerber — von Hand aus der Bewerbungsliste; der Zugangslink folgt mit der Mitarbeiter-Einladung.",
    vonHand: false, pflichtFelder: ["bereich"],
  },
  bewerbung_absage: {
    gruppe: "team", zielgruppe: "kunde", rollen: ["admin"],
    klartext: "Absage an einen Bewerber — von Hand aus der Bewerbungsliste, freundlich und ohne Fristen.",
    vonHand: false, pflichtFelder: ["bereich"],
  },
};

const VORGABE_ZUSATZ: EventZusatz = {
  gruppe: "team", zielgruppe: "mitarbeiter", rollen: ["admin"],
  klartext: "Interne Mail an einen Mitarbeiter.",
};

export interface Parameter {
  name: string;
  beispiel: unknown;
}

export interface MailEvent extends MakeEventDef, EventZusatz {
  parameter: Parameter[];
  /** Was die Datenbank weiß — nicht, was wir vermuten. */
  brevoTemplateId: number | null;
  brevoTemplateName: string | null;
  verifiziertAm: string | null;
  geprueftAm: string | null;
  pruefErgebnis: string | null;
  /**
   * Der EINZIGE Verifikationsstatus im Haus.
   *   bestaetigt      Ein Testversand kam nachweislich bei Brevo an.
   *   nicht_bestaetigt Geprüft, aber nichts angekommen.
   *   ungeprueft      Wir wissen es nicht — und sagen das auch so.
   */
  verifikation: "bestaetigt" | "nicht_bestaetigt" | "ungeprueft";
}

/** Alle Ereignisse mit allem, was wir über sie wissen. */
export async function mailEvents(lauf: Lauf = sqlPool): Promise<MailEvent[]> {
  const stand = new Map<string, any>();
  const rows = (await lauf`SELECT * FROM fiaon_mail_events`) as any[];
  for (const r of rows) stand.set(String(r.event), r);

  return MAKE_EVENT_REGISTRY.map((e) => {
    const z = ZUSATZ[e.type] ?? VORGABE_ZUSATZ;
    const s = stand.get(e.type);
    const verifiziertAm = s?.verifiziert_am ?? null;
    const geprueftAm = s?.geprueft_am ?? null;
    return {
      ...e,
      ...z,
      parameter: Object.entries(e.example).map(([name, beispiel]) => ({ name, beispiel })),
      brevoTemplateId: s?.brevo_template_id ?? null,
      brevoTemplateName: s?.brevo_template_name ?? null,
      verifiziertAm: verifiziertAm ? new Date(verifiziertAm).toISOString() : null,
      geprueftAm: geprueftAm ? new Date(geprueftAm).toISOString() : null,
      pruefErgebnis: s?.pruef_ergebnis ?? null,
      verifikation: verifiziertAm ? "bestaetigt" : geprueftAm ? "nicht_bestaetigt" : "ungeprueft",
    };
  });
}

/** Ein einzelnes Ereignis. */
export async function mailEvent(event: string, lauf: Lauf = sqlPool): Promise<MailEvent | null> {
  return (await mailEvents(lauf)).find((e) => e.type === event) ?? null;
}

/** Ereignisse, die diese Rolle von Hand auslösen darf. */
export async function eventsFuerRolle(rolle: Rolle, lauf: Lauf = sqlPool): Promise<MailEvent[]> {
  return (await mailEvents(lauf)).filter((e) => !e.deprecated && e.rollen.includes(rolle));
}

/**
 * Darf diese Rolle das Ereignis aus dem ALLGEMEINEN Sende-Menü schicken?
 * (18.09.2026)
 *
 * Eine Regel für Anzeige UND Versand: Das Menü (GET /agent/mail/:personId)
 * filtert damit, die Menü-Routen lehnen damit ab. Sonst zeigt das Menü, was
 * die Route ablehnt — oder schickt, was es nicht zeigt. Die eigenen Auslöser
 * einer Mail (Terminbuchung, Entsperren, „Anfordern", Konto-&-Karte-Knopf)
 * rufen mailSenden direkt und sind davon nicht betroffen.
 */
export function imMenue(
  e: Pick<MailEvent, "label" | "vonHand" | "menueNur">, rolle: string,
): { ja: boolean; grund: string | null } {
  if (e.vonHand === false) {
    return { ja: false, grund: `„${e.label}“ braucht Angaben, die nur ihr eigener Auslöser kennt — aus dem Sende-Menü geht sie nicht.` };
  }
  if (e.menueNur && !e.menueNur.includes(rolle as Rolle)) {
    return { ja: false, grund: `„${e.label}“ geht über ihren eigenen Knopf in der Akte — dort werden die Voraussetzungen geprüft.` };
  }
  return { ja: true, grund: null };
}

/** Brevo-Vorlage zuordnen. */
export async function templateZuordnen(
  event: string, templateId: number | null, templateName: string | null, lauf: Lauf = sqlPool,
): Promise<void> {
  await lauf`
    INSERT INTO fiaon_mail_events (event, brevo_template_id, brevo_template_name, updated_at)
    VALUES (${event}, ${templateId}, ${templateName}, NOW())
    ON CONFLICT (event) DO UPDATE
      SET brevo_template_id = EXCLUDED.brevo_template_id,
          brevo_template_name = EXCLUDED.brevo_template_name,
          updated_at = NOW()
  `;
}

/**
 * Das Ergebnis einer Zweig-Prüfung festhalten.
 *
 * `verifiziert_am` wird bei einem Misserfolg NICHT gelöscht: Ein Zweig, der
 * gestern nachweislich funktioniert hat, ist heute nicht plötzlich weg, nur
 * weil eine einzelne Prüfung ins Leere lief (Brevo braucht manchmal länger als
 * unser Fenster). Der Misserfolg steht als `pruef_ergebnis` daneben.
 */
export async function verifikationSpeichern(
  event: string, bestaetigt: boolean, ergebnis: string, lauf: Lauf = sqlPool,
): Promise<void> {
  await lauf`
    INSERT INTO fiaon_mail_events (event, verifiziert_am, geprueft_am, pruef_ergebnis, updated_at)
    VALUES (${event}, ${bestaetigt ? new Date() : null}, NOW(), ${ergebnis}, NOW())
    ON CONFLICT (event) DO UPDATE
      SET verifiziert_am = ${bestaetigt ? new Date() : sqlPool`fiaon_mail_events.verifiziert_am`},
          geprueft_am = NOW(),
          pruef_ergebnis = EXCLUDED.pruef_ergebnis,
          updated_at = NOW()
  `;
}

/**
 * Der Klartext zum Verifikationsstatus.
 *
 * Bei „nicht bestätigt" werden BEIDE möglichen Ursachen genannt. Genau das
 * hat gefehlt: Die alte Meldung behauptete „Make-Zweig fehlt" und schickte den
 * Vorgesetzter in die falsche Richtung, während in Wahrheit die Brevo-Vorlage
 * nicht aktiv war.
 */
export function verifikationsText(e: MailEvent): string {
  if (e.verifikation === "bestaetigt") {
    return `Zweig bestätigt am ${new Date(e.verifiziertAm!).toLocaleString("de-DE", {
      timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    })} Uhr — ein Testversand ist nachweislich bei Brevo angekommen.`;
  }
  if (e.verifikation === "nicht_bestaetigt") {
    return "Nicht bestätigt — die Testmail kam bei Brevo nie an. Zwei mögliche Ursachen: "
      + "der Make-Zweig für dieses Ereignis fehlt oder ist inaktiv, ODER das Brevo-Template "
      + "ist nicht aktiv beziehungsweise nicht zugeordnet. Beides sieht von hier aus gleich aus.";
  }
  return "Noch nicht geprüft. Mit „Zweig prüfen“ geht ein Testversand raus, und wir sehen bei Brevo nach, ob er ankommt.";
}

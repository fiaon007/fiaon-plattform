// ═══════════════════════════════════════════════════════════════════════════
// VORLAGEN: FIAON GLOBAL — „MEIN AUFTRAG" (je deutsch und englisch; E-467: dazu global_neuigkeiten)
// (E-188, 17.09.2026)
//
// E-556 Runde 5 (09.12.2026), vorher → nachher: die Datenzeile „Paket“ / „Package“ → „Leistung“ / „Service“. Seit E-509 gibt es
// EIN Produkt; die Zahlungserinnerung, die Zugangs- und die Etappen-Mail gehen auch an dessen Kunden („Paket: FIAON Global · Ihre
// US-Gesellschaft …“). Für Aufträge der Paket-Zeit steht in der Zeile weiter der Paketname. Den Fuß (GLOBAL_ROLLEN) entscheidet Justin.
//
// Die Mails des Bereichs, in dem ein Firmenkunde nach dem Kauf seinen Auftrag
// führt (/business/auftrag/<ref>): Zugang, neue Etappe, Erinnerung aus dem
// Pflichtenkalender, neues Dokument. Schreibregeln wie in global.ts — gesiezt,
// ein Gedanke je Absatz, Zahlen im Datenkasten, Kopf „FIAON Global", im Fuß der
// Rollensatz aus shared/fiaon-global.ts. Dazu, was für DIESE vier gilt:
//
// · JEDE führt mit EINEM Knopf zu „Mein Auftrag" ({{params.mein_auftrag_url}}).
//   Der Link trägt ein frisches Token (30 Tage, globalMeinAuftragUrl); ein
//   Auftrag läuft länger — deshalb bringt jede Mail ihren eigenen Link mit, und
//   `global_zugang` stellt auf Anforderung jederzeit einen neuen aus.
// · KEIN Dokument als Anhang. Pass, Gründungsurkunde und EIN-Brief reisen nicht
//   per Mail; `global_dokument` sagt nur, DASS etwas bereitliegt.
// · `global_frist` ist INFORMATION: ein allgemein bekannter Termin mit dem Satz,
//   dass Steuerberater bzw. US-CPA die geltenden Fristen bestätigen. Der
//   Abstand steht in Worten („in rund einem Monat"), nie als Ziffer mit Tagen;
//   kein Betrag, kein Steuersatz.
// · Kein Ergebnis, das ein Institut entscheidet. Die Etappentexte kommen aus
//   shared/fiaon-global-bereich.ts und sind dort gegen die Wortwand geprüft.
//
// ── ZWEI SPRACHEN, EIN EREIGNIS ───────────────────────────────────────────
// Jede Vorlage ist ein Paar {de, en}. Die Sprache steht in der Akte
// (fiaon_global_auftraege.vertrag_sprache) und reist als `sprache` in der
// Nutzlast; der Motor nimmt die englische Fassung, wenn es sie gibt
// (mailRendern, VORLAGEN_EN). Die englische Hälfte trägt `sprache: "en"` für
// den Rahmen des Gerüsts (Hilfszeile, Pflichtlinks) — kennt das Gerüst das Feld
// noch nicht, ist es wirkungslos, der Text der Mail ist trotzdem englisch.
// Wer eine Vorlage ändert, ändert BEIDE Hälften; scripts/pruef-global-bereich.ts
// vergleicht Platzhalter und Knöpfe der Paare.
//
// ── DIESE MAILS GEHEN NIE ÜBER MAKE ───────────────────────────────────────
// Wie global.ts: Direktversand über den Motor (globalMailSenden in
// server/lib/fiaon-global-auftrag.ts), Protokoll in fiaon_mail_log — der Link
// zu „Mein Auftrag" steht dort NICHT im Klartext.
//
// Nutzlast: die des Bestellwegs (anrede_zeile, firma, paket, antrag_id,
// ansprechpartner, mein_auftrag_url, email, sprache), dazu je Ereignis:
//   global_etappe:   etappe_marke, etappe_titel, etappe_text, etappe_weiter
//   global_frist:    frist_titel, frist_datum, frist_abstand, frist_hinweis
//   global_dokument: dokument_art, dokument_name
// ═══════════════════════════════════════════════════════════════════════════
import type { MailBaustein } from "../geruest";
import { GLOBAL_ROLLEN } from "@shared/fiaon-global";
import { GLOBAL_NEUIGKEITEN_WOERTER } from "@shared/fiaon-global-neuigkeiten";

export type GlobalBereichSprache = "de" | "en";

const KOPF = "FIAON Global";
// Die Fußnote der Etappen-Mail (Institut-Satz bei den Paketen, Garantie beim Individualangebot) setzt der Server:
// GLOBAL_ETAPPE_FUSSNOTE in shared/fiaon-global-bereich.ts → etappenMail (E-271).

/** Der englische Rahmen des Gerüsts (Feld `sprache`, Querschnitt-Teil von E-188) — siehe Kopf. */
const RAHMEN_EN = { sprache: "en" } as unknown as Partial<MailBaustein>;

const PAARE: Record<string, Record<GlobalBereichSprache, MailBaustein>> = {

  // Der Zugang zu „Mein Auftrag": wenn der Kunde ihn selbst anfordert (POST
  // /global/zugang — etwa nach einem abgelaufenen Link) oder wenn die zuständige
  // Person ihn aus dem Office schickt. Ein Passwort gibt es für Firmenaufträge nicht.
  global_zugang: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      betreff: "Ihr Zugang zu „Mein Auftrag“ — {{params.paket}}",
      preheader: "Ihr persönlicher Link: Stand, Vertrag, Rechnung, Dokumente und Termine zu Ihrem Auftrag.",
      titel: "Ihr Zugang zu „Mein Auftrag“",
      absaetze: [
        "{{params.anrede_zeile}}, hier ist Ihr persönlicher Link zu „Mein Auftrag“ für <b>{{params.firma}}</b>. Dort sehen Sie den Stand Ihres Auftrags, Vertrag und Rechnung, Ihren Dokumentenraum und Ihren Pflichtenkalender.",
        "Der Link gehört zu genau diesem Auftrag. Er gilt dreißig Tage — danach fordern Sie auf der Seite mit Ihrer E-Mail-Adresse jederzeit einen neuen an. Haben Sie Ihren persönlichen Zugang schon eingerichtet, melden Sie sich einfach mit E-Mail-Adresse und Passwort an. Bitte geben Sie den Link nur an Personen weiter, die Ihren Auftrag sehen dürfen.",
        "Sie haben diesen Link nicht angefordert? Dann ist nichts zu tun.",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Leistung", wert: "{{params.paket}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Mein Auftrag öffnen", url: "{{params.mein_auftrag_url}}" },
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.fiaon,
      betreff: "Your access to “My order” — {{params.paket}}",
      preheader: "Your personal link: status, contract, invoice, documents and dates for your order.",
      titel: "Your access to “My order”",
      absaetze: [
        "{{params.anrede_zeile}}, here is your personal link to “My order” for <b>{{params.firma}}</b>. There you can see the status of your order, the contract and the invoice, your document room and your compliance calendar.",
        "The link belongs to this order only. It is valid for thirty days — after that you can request a new one on the page at any time with your email address. If you have already set up your personal access, simply sign in with your email address and password. Please share the link only with people who are allowed to see your order.",
        "You did not request this link? Then there is nothing to do.",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Service", wert: "{{params.paket}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Open My order", url: "{{params.mein_auftrag_url}}" },
    },
  },

  // Eine neue Etappe — von Hand aus dem Office (POST …/etappe mit mitteilen) oder beim Abschluss.
  // `etappe_weiter` ist nie leer: der persönliche Satz der zuständigen Person, der nächste
  // Schritt — oder der Hinweis, wo der Stand steht. Der TITEL ist fest: Das Gerüst setzt ihn im
  // Textteil in Großbuchstaben (mailText), und aus „{{params.etappe_titel}}" würde dabei ein
  // Platzhalter, den die Nutzlast nicht kennt — der Titel bliebe leer. Die Etappe steht im Betreff,
  // in der Marke und im ersten Absatz.
  global_etappe: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      marke: "{{params.etappe_marke}}",
      betreff: "Ihr Auftrag {{params.paket}}: {{params.etappe_titel}}",
      preheader: "Der Stand Ihres Auftrags und der nächste Schritt.",
      titel: "Neuer Stand in Ihrem Auftrag",
      absaetze: [
        "{{params.anrede_zeile}}, in Ihrem Auftrag für <b>{{params.firma}}</b> gibt es einen neuen Stand: <b>{{params.etappe_titel}}</b>.",
        "{{params.etappe_text}}",
        "{{params.etappe_weiter}}",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Leistung", wert: "{{params.paket}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Mein Auftrag öffnen", url: "{{params.mein_auftrag_url}}" },
      // E-271: Die Fußnote setzt der Server (etappenMail) — Institut-Satz bei den Paketen, Garantie beim Individualangebot.
      // Fehlt der Wert, entfällt die Fußnote (Motor: Fußnote aus einem einzigen Platzhalter).
      fussnote: "{{params.fussnote_text}}",
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.fiaon,
      marke: "{{params.etappe_marke}}",
      betreff: "Your order {{params.paket}}: {{params.etappe_titel}}",
      preheader: "The status of your order and the next step.",
      titel: "A new status in your order",
      absaetze: [
        "{{params.anrede_zeile}}, there is a new status in your order for <b>{{params.firma}}</b>: <b>{{params.etappe_titel}}</b>.",
        "{{params.etappe_text}}",
        "{{params.etappe_weiter}}",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Service", wert: "{{params.paket}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Open My order", url: "{{params.mein_auftrag_url}}" },
      fussnote: "{{params.fussnote_text}}",
    },
  },

  // Der Pflichtenkalender erinnert — rund einen Monat und rund eine Woche vor dem Termin
  // (Tageslauf global_tageslauf, je Marke genau einmal). Information, keine Auskunft im Einzelfall.
  global_frist: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.partner,
      marke: "Pflichtenkalender",
      betreff: "Pflichtenkalender: {{params.frist_titel}} — {{params.frist_datum}}",
      preheader: "Ein Termin aus Ihrem Pflichtenkalender rückt näher.",
      titel: "Ein Termin rückt näher",
      absaetze: [
        "{{params.anrede_zeile}}, in Ihrem Pflichtenkalender für <b>{{params.firma}}</b> steht ein Termin, der {{params.frist_abstand}} fällig ist: <b>{{params.frist_titel}}</b> am <b>{{params.frist_datum}}</b>.",
        "{{params.frist_hinweis}}",
        "Diese Erinnerung ist eine Information und ersetzt keine steuerliche oder rechtliche Auskunft. Ist der Termin bereits erledigt, genügt eine kurze Nachricht über „Mein Auftrag“.",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Termin", wert: "{{params.frist_titel}}" },
        { label: "Fällig am", wert: "{{params.frist_datum}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Pflichtenkalender öffnen", url: "{{params.mein_auftrag_url}}" },
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.partner,
      marke: "Compliance calendar",
      betreff: "Compliance calendar: {{params.frist_titel}} — {{params.frist_datum}}",
      preheader: "A date from your compliance calendar is approaching.",
      titel: "A date is approaching",
      absaetze: [
        "{{params.anrede_zeile}}, your compliance calendar for <b>{{params.firma}}</b> shows a date that is due {{params.frist_abstand}}: <b>{{params.frist_titel}}</b> on <b>{{params.frist_datum}}</b>.",
        "{{params.frist_hinweis}}",
        "This reminder is for information only and is not tax or legal advice. If the matter has already been dealt with, a short message via “My order” is enough.",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Date", wert: "{{params.frist_titel}}" },
        { label: "Due on", wert: "{{params.frist_datum}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Open the compliance calendar", url: "{{params.mein_auftrag_url}}" },
    },
  },

  // FIAON hat ein Dokument in den Dokumentenraum gelegt, das der Kunde sehen darf
  // (Gründungsurkunde, EIN-Bestätigung, Operating Agreement …). Nie als Anhang.
  global_dokument: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      marke: "Dokumentenraum",
      betreff: "Neues Dokument in Ihrem Dokumentenraum — {{params.dokument_art}}",
      preheader: "FIAON hat ein Dokument für Sie bereitgestellt.",
      titel: "Ein neues Dokument liegt für Sie bereit",
      absaetze: [
        "{{params.anrede_zeile}}, in Ihrem Dokumentenraum für <b>{{params.firma}}</b> liegt ein neues Dokument: <b>{{params.dokument_art}}</b> ({{params.dokument_name}}).",
        "Aus Gründen der Vertraulichkeit reist es nicht mit dieser E-Mail. Sie öffnen es unter „Mein Auftrag“ — der Knopf unten führt dorthin.",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Dokument", wert: "{{params.dokument_art}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Dokument öffnen", url: "{{params.mein_auftrag_url}}" },
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.fiaon,
      marke: "Document room",
      betreff: "New document in your document room — {{params.dokument_art}}",
      preheader: "FIAON has provided a document for you.",
      titel: "A new document is ready for you",
      absaetze: [
        "{{params.anrede_zeile}}, there is a new document in your document room for <b>{{params.firma}}</b>: <b>{{params.dokument_art}}</b> ({{params.dokument_name}}).",
        "For reasons of confidentiality it does not travel with this email. You open it under “My order” — the button below takes you there.",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Document", wert: "{{params.dokument_art}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Open the document", url: "{{params.mein_auftrag_url}}" },
    },
  },
  // E-338 (12.10.2026): FIAON hat im Gesprächsfaden geantwortet. Wie beim Dokument reist der Inhalt NICHT mit —
  // die Mail sagt nur, dass eine Antwort bereitliegt, und führt ins Portal.
  global_nachricht: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      marke: "Ihre Anfragen",
      betreff: "Antwort auf Ihre Anfrage — {{params.firma}}",
      preheader: "Ihr Ansprechpartner hat Ihnen geantwortet.",
      titel: "Ihr Ansprechpartner hat geantwortet",
      absaetze: [
        "{{params.anrede_zeile}}, zu Ihrem Auftrag für <b>{{params.firma}}</b> liegt eine Antwort von {{params.ansprechpartner}} für Sie bereit.",
        "Aus Gründen der Vertraulichkeit steht sie nicht in dieser E-Mail. Sie lesen sie unter „Mein Auftrag“ — der Knopf unten führt dorthin.",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Antwort lesen", url: "{{params.mein_auftrag_url}}" },
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.fiaon,
      marke: "Your requests",
      betreff: "Reply to your request — {{params.firma}}",
      preheader: "Your contact has replied.",
      titel: "Your contact has replied",
      absaetze: [
        "{{params.anrede_zeile}}, there is a reply from {{params.ansprechpartner}} about your order for <b>{{params.firma}}</b>.",
        "For reasons of confidentiality it is not included in this email. You read it under “My order” — the button below takes you there.",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Read the reply", url: "{{params.mein_auftrag_url}}" },
    },
  },
  // E-467 (30.10.2026): „Neu für Sie" auch per Mail — gebündelt aus dem Lauf global_neuigkeiten_mail
  // (server/lib/fiaon-global-neuigkeiten-mail.ts). Die Punkte kommen fertig aus der Quelle des Fensters im Portal
  // (globalNeuigkeitenBauen → globalNeuigkeitenMailInhalt): Titel fett, Satz darunter, ohne Werte (keine EIN, keine
  // Nummer, keine Adresse in der Mail). Der Titel ist der des Fensters.
  global_neuigkeiten: {
    de: {
      bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.de.fiaon,
      marke: "Ihr Portal",
      betreff: "Neu in Ihrem Portal: {{params.neuigkeit_titel}}",
      preheader: "Seit Ihrem letzten Besuch ist in Ihrem Portal etwas für Sie bereit.",
      titel: GLOBAL_NEUIGKEITEN_WOERTER.de.titel,
      absaetze: [
        "{{params.anrede_zeile}}, in Ihrem Portal für <b>{{params.firma}}</b> ist Neues für Sie bereit:",
        "{{params.neuigkeiten_html}}",
        "{{params.weitere_satz}}",
        "Alle Einzelheiten finden Sie im Portal — der Knopf unten führt dorthin.",
      ],
      daten: [
        { label: "Auftrag", wert: "{{params.antrag_id}}" },
        { label: "Ihr Ansprechpartner", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Portal öffnen", url: "{{params.mein_auftrag_url}}" },
    },
    en: {
      ...RAHMEN_EN, bereich: "business", kopfSatz: KOPF, rechtsSatz: GLOBAL_ROLLEN.en.fiaon,
      marke: "Your portal",
      betreff: "New in your portal: {{params.neuigkeit_titel}}",
      preheader: "Since your last visit, something is ready for you in your portal.",
      titel: GLOBAL_NEUIGKEITEN_WOERTER.en.titel,
      absaetze: [
        "{{params.anrede_zeile}}, there is something new for you in your portal for <b>{{params.firma}}</b>:",
        "{{params.neuigkeiten_html}}",
        "{{params.weitere_satz}}",
        "You will find all the details in your portal — the button below takes you there.",
      ],
      daten: [
        { label: "Order", wert: "{{params.antrag_id}}" },
        { label: "Your contact", wert: "{{params.ansprechpartner}}" },
      ],
      knopf: { text: "Open portal", url: "{{params.mein_auftrag_url}}" },
    },
  },
};

const haelfte = (s: GlobalBereichSprache): Record<string, MailBaustein> =>
  Object.fromEntries(Object.entries(PAARE).map(([event, paar]) => [event, paar[s]]));

/** Die deutschen Fassungen — sie stehen unter dem Ereignisnamen im Verzeichnis des Motors. */
export const GLOBAL_BEREICH_VORLAGEN: Record<string, MailBaustein> = haelfte("de");
/** Die englischen Fassungen — der Motor nimmt sie, wenn die Nutzlast `sprache: "en"` trägt. */
export const GLOBAL_BEREICH_VORLAGEN_EN: Record<string, MailBaustein> = haelfte("en");
/** Beide Hälften nebeneinander — für den Prüfstand. */
export const GLOBAL_BEREICH_PAARE = PAARE;

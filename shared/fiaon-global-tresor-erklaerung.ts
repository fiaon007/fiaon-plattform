// ═══════════════════════════════════════════════════════════════════════════════
// E-592 (17.12.2026, Justin): „Zu JEDEM Dokument ein Erklär-Knopf — was es genau ist und wofür es ist.“
// EINE Quelle für die Erklärungen im Tresor des Kundenportals (client/src/components/global/TresorKarten.tsx).
//   · globalDokumentErklaerung: erst der Titel/Dateiname (genaue Dokumente wie IRS Notice CP 575), sonst die Art.
//   · archiv = gehört ins eingeklappte „Archiv & Vorlagen“ (Mustervorlagen, ersetzte Fassungen) — nie gelöscht, nur nach hinten.
//   · globalTresorOhneDoppelte: dieselbe Datei (gleicher Name, gleiche Größe) erscheint nur einmal — nichts wird gelöscht.
// Kundensprache: gesiezt, ruhig, ohne Interna (kein Anbietername des Registered Agent, kein „bis zu“, nie „garantiert“).
// Prüfstand: scripts/pruef-tresor-erklaerung.ts
// ═══════════════════════════════════════════════════════════════════════════════

export type TresorSprache = "de" | "en";

export interface DokErklaerung {
  /** stabiler Schlüssel der Erklärung (für Prüfstand und Symbol) */
  schluessel: string;
  /** kurzer Name des Dokumenttyps („Gründungsurkunde“) */
  typ: string;
  /** Was ist das? — ein Satz */
  was: string;
  /** Wofür brauchen Sie es? — ein Satz */
  wofuer: string;
  /** gehört ins Archiv (Mustervorlage, ersetzte Fassung) */
  archiv: boolean;
}

type P = { de: string; en: string };
interface Regel { schluessel: string; muster?: RegExp; typ: P; was: P; wofuer: P; archiv?: boolean }

// ── 1 · GENAUE DOKUMENTE (nach Titel oder Dateiname) — Reihenfolge zählt: das Genauere zuerst ──
const NACH_TITEL: Regel[] = [
  { schluessel: "muster_oa", muster: /muster-operating|basic operating agreement/,
    typ: { de: "Mustervorlage (Archiv)", en: "Template (archive)" },
    was: { de: "Eine allgemeine Mustervorlage für ein Operating Agreement, die der Registered Agent zu jeder Gründung mitliefert. Sie ist nicht unterschrieben.", en: "A general operating agreement template that the registered agent supplies with every formation. It is not signed." },
    wofuer: { de: "Nur zur Vollständigkeit Ihrer Akte. Verbindlich ist allein Ihr eigenes, von Ihnen unterschriebenes Operating Agreement.", en: "Kept only to complete your file. The binding document is your own operating agreement, signed by you." },
    archiv: true },
  { schluessel: "ersetzt", muster: /ersetzt durch|superseded/,
    typ: { de: "Frühere Fassung (Archiv)", en: "Earlier version (archive)" },
    was: { de: "Eine frühere Fassung, die inzwischen durch eine vollständigere Ausgabe ersetzt wurde.", en: "An earlier version that has since been replaced by a more complete edition." },
    wofuer: { de: "Bleibt zur Nachvollziehbarkeit in Ihrer Akte. Für Banken und Partner nutzen Sie bitte die aktuelle Fassung.", en: "Kept in your file for the record. For banks and partners, please use the current version." },
    archiv: true },
  { schluessel: "cp575", muster: /cp ?575/,
    typ: { de: "IRS Notice CP 575", en: "IRS Notice CP 575" },
    was: { de: "Das amtliche Schreiben der US-Steuerbehörde (IRS), mit dem Ihrer Gesellschaft die Steuernummer (EIN) zugeteilt wurde.", en: "The official letter from the US tax authority (IRS) assigning your company its tax number (EIN)." },
    wofuer: { de: "Der stärkste Nachweis Ihrer EIN. Banken und Zahlungsdienste verlangen genau dieses Schreiben – etwa bei der Eröffnung des Geschäftskontos („EIN letter“).", en: "The strongest proof of your EIN. Banks and payment providers ask for exactly this letter – for example when opening your business account (“EIN letter”)." } },
  { schluessel: "ein_fax", muster: /irs-fax|ein-mitteilung|mitteilung der us-steuerbeh|irs_fax|fax:/,
    typ: { de: "EIN-Mitteilung der IRS", en: "EIN notice from the IRS" },
    was: { de: "Die erste Nachricht der US-Steuerbehörde, dass Ihre EIN erteilt ist. Sie kommt per Fax – einige Tage vor dem förmlichen Schreiben CP 575.", en: "The first message from the US tax authority confirming that your EIN has been issued. It arrives by fax – a few days before the formal CP 575 letter." },
    wofuer: { de: "Belegt Ihre EIN, bis das Schreiben CP 575 vorliegt. Danach gilt vor allem das CP 575.", en: "Proves your EIN until the CP 575 letter arrives. After that, the CP 575 is the main proof." } },
  { schluessel: "ein_blatt", muster: /ein-best[äa]tigung|ein-bestaetigung|ein confirmation/,
    typ: { de: "Ihre EIN auf einen Blick", en: "Your EIN at a glance" },
    was: { de: "Unser Übersichtsblatt zu Ihrer Steuernummer: EIN, Gesellschaft, Registernummer und Datum – auf einer Seite.", en: "Our summary sheet for your tax number: EIN, company, registration number and date – on one page." },
    wofuer: { de: "Zum schnellen Nachschlagen und Weitergeben. Maßgeblich ist das Schreiben der US-Steuerbehörde.", en: "For quick reference and sharing. The letter from the US tax authority is what counts." } },
  { schluessel: "gruendungsmappe", muster: /gr[üu]ndungsmappe|formation folder/,
    typ: { de: "Ihre Gründungsmappe", en: "Your formation folder" },
    was: { de: "Alle Unterlagen Ihrer Gesellschaft in einer Datei: Urkunde, Operating Agreement, Beschlüsse und – sobald erteilt – die EIN.", en: "All of your company’s documents in one file: certificate, operating agreement, resolutions and – once issued – the EIN." },
    wofuer: { de: "Ideal zum Weitergeben an Bank, Steuerberater oder Geschäftspartner – alles vollständig und geordnet.", en: "Ideal for passing on to your bank, tax adviser or business partners – complete and in order." } },
  { schluessel: "certificate", muster: /certificate of formation|formation document/,
    typ: { de: "Gründungsurkunde", en: "Certificate of Formation" },
    was: { de: "Die amtliche Urkunde des Bundesstaats mit Eintragungsstempel – der Geburtsschein Ihrer Gesellschaft.", en: "The official state certificate with its filing stamp – your company’s birth certificate." },
    wofuer: { de: "Belegt, dass Ihre LLC rechtsgültig besteht. Fragen Banken nach „Articles of Incorporation“ oder „Articles of Organization“, ist genau dieses Dokument gemeint.", en: "Proves that your LLC legally exists. When banks ask for “Articles of Incorporation” or “Articles of Organization”, this is the document they mean." } },
  { schluessel: "articles", muster: /articles of organi[sz]ation/,
    typ: { de: "Gründungsurkunde", en: "Articles of Organization" },
    was: { de: "Die amtlich eingetragenen Articles of Organization – die Gründungsurkunde Ihrer LLC.", en: "The officially filed Articles of Organization – your LLC’s formation certificate." },
    wofuer: { de: "Belegt, dass Ihre LLC rechtsgültig besteht. Banken verlangen sie bei jeder Kontoeröffnung.", en: "Proves that your LLC legally exists. Banks ask for it whenever you open an account." } },
  { schluessel: "oa_unterschrieben", muster: /operating agreement.*(unterschrieben|signed|unterzeichnet(?!.*nicht))/,
    typ: { de: "Ihr Operating Agreement (unterschrieben)", en: "Your operating agreement (signed)" },
    was: { de: "Der Gesellschaftsvertrag Ihrer LLC, von Ihnen unterschrieben.", en: "Your LLC’s company agreement, signed by you." },
    wofuer: { de: "Regelt, wem die Gesellschaft gehört und wer sie vertritt. Banken verlangen ihn als Nachweis Ihrer Eigentümerschaft.", en: "Sets out who owns the company and who represents it. Banks ask for it as proof of ownership." } },
  { schluessel: "oa", muster: /operating agreement/,
    typ: { de: "Operating Agreement", en: "Operating agreement" },
    was: { de: "Der Gesellschaftsvertrag Ihrer LLC – die Grundordnung Ihrer Gesellschaft.", en: "Your LLC’s company agreement – the constitution of your company." },
    wofuer: { de: "Regelt Eigentum, Vertretung und Entscheidungen. Die von Ihnen unterschriebene Fassung ist die verbindliche.", en: "Covers ownership, representation and decisions. The version you signed is the binding one." } },
  { schluessel: "ir_organizer", muster: /initial resolutions des organizers|übergabe durch den organizer|handover by the organizer/,
    typ: { de: "Übergabe durch den Organizer", en: "Handover by the organizer" },
    was: { de: "Die Erklärung des Gründungsbeauftragten (Organizer), mit der er die Gesellschaft nach der Eintragung an Sie als Mitglied übergibt.", en: "The statement in which the organizer hands the company over to you as its member after registration." },
    wofuer: { de: "Schließt die Gründung formell ab: Ab hier handeln nur noch Sie für Ihre Gesellschaft.", en: "Formally completes the formation: from here on, only you act for your company." } },
  { schluessel: "ir", muster: /initial resolutions|gr[üu]ndungsbeschl/,
    typ: { de: "Gründungsbeschlüsse", en: "Initial resolutions" },
    was: { de: "Die ersten Beschlüsse Ihrer Gesellschaft nach der Gründung.", en: "Your company’s first resolutions after formation." },
    wofuer: { de: "Halten fest, wer die Gesellschaft führt und dass sie Konten eröffnen darf – sie gehören in jede vollständige Gründungsakte.", en: "Record who manages the company and that it may open accounts – they belong in every complete formation file." } },
  { schluessel: "membership", muster: /membership certificate|mitglied(schafts)?urkunde/,
    typ: { de: "Mitgliedschaftsurkunde", en: "Membership certificate" },
    was: { de: "Die Urkunde über Ihre Anteile an der LLC – vergleichbar mit einem Anteilsschein.", en: "The certificate of your interest in the LLC – comparable to a share certificate." },
    wofuer: { de: "Weist nach, dass Ihnen die Gesellschaft gehört – hilfreich gegenüber Banken und Partnern.", en: "Shows that you own the company – helpful with banks and partners." } },
  { schluessel: "ss4", muster: /ss-4|ss4/,
    typ: { de: "Antrag auf die EIN (Form SS-4)", en: "EIN application (Form SS-4)" },
    was: { de: "Das Formular, mit dem die Steuernummer Ihrer Gesellschaft bei der US-Steuerbehörde beantragt wurde.", en: "The form used to apply for your company’s tax number with the US tax authority." },
    wofuer: { de: "Belegt den Antrag. Seit der Erteilung der EIN dient es nur noch Ihrer Ablage.", en: "Documents the application. Now that the EIN has been issued, it is kept for your records." } },
  { schluessel: "irs_brief", muster: /correction letter|berichtigung/,
    typ: { de: "Brief an die US-Steuerbehörde", en: "Letter to the US tax authority" },
    was: { de: "Unser Schreiben an die US-Steuerbehörde, mit dem eine Angabe zu Ihrer Gesellschaft berichtigt wird.", en: "Our letter to the US tax authority correcting a detail about your company." },
    wofuer: { de: "Sorgt dafür, dass die Daten bei der Behörde stimmen. Zur Ablage – Sie müssen nichts tun.", en: "Makes sure the authority’s records are correct. For your records – nothing for you to do." } },
  { schluessel: "telefon", muster: /esim|telefonnummer|phone number/,
    typ: { de: "Ihre US-Telefonnummer", en: "Your US phone number" },
    was: { de: "Die Zugangsdaten Ihrer US-Telefonnummer als eSIM.", en: "The access details for your US phone number as an eSIM." },
    wofuer: { de: "Damit Banken und Behörden Sie unter einer US-Nummer erreichen und Bestätigungscodes ankommen.", en: "So that banks and authorities can reach you on a US number and verification codes arrive." } },
  { schluessel: "befugnisse", muster: /befugnisse|ergänzung zu ihrem auftrag|ergaenzung/,
    typ: { de: "Ergänzung zu Ihrem Auftrag", en: "Addendum to your order" },
    was: { de: "Die Ergänzung, in der Sie festlegen, was wir für Ihre Gesellschaft erledigen dürfen.", en: "The addendum in which you set out what we may handle for your company." },
    wofuer: { de: "Erlaubt uns, Anträge und Meldungen für Sie einzureichen – so müssen Sie sich um nichts selbst kümmern.", en: "Allows us to file applications and reports for you – so you don’t have to handle anything yourself." } },
  { schluessel: "vollmacht", muster: /vollmacht|power of attorney/,
    typ: { de: "Vollmacht", en: "Power of attorney" },
    was: { de: "Eine Vollmacht, mit der wir in einer bestimmten Sache für Sie handeln dürfen.", en: "A power of attorney allowing us to act for you in a specific matter." },
    wofuer: { de: "So erledigen wir Anträge und Meldungen für Sie – ohne dass Sie selbst tätig werden müssen.", en: "This is how we handle applications and filings for you – without you having to act yourself." } },
];

// ── 2 · NACH ART (wenn kein genaues Dokument passt) ──
const NACH_ART: Record<string, Omit<Regel, "muster">> = {
  reisepass: { schluessel: "reisepass", typ: { de: "Reisepass", en: "Passport" }, was: { de: "Ihr Reisepass als Scan oder Foto.", en: "Your passport as a scan or photo." }, wofuer: { de: "Weist Ihre Identität nach – für die Gründung, die US-Steuerbehörde und jede Kontoeröffnung.", en: "Proves your identity – for the formation, the US tax authority and every account opening." } },
  personalausweis: { schluessel: "personalausweis", typ: { de: "Ausweis", en: "Identity card" }, was: { de: "Ihr Personalausweis bzw. Ihre Identitätskarte.", en: "Your national identity card." }, wofuer: { de: "Ergänzt den Nachweis Ihrer Identität – etwa für Banken und Kartenherausgeber.", en: "Supports proof of your identity – for example for banks and card issuers." } },
  adressnachweis: { schluessel: "adressnachweis", typ: { de: "Adressnachweis", en: "Proof of address" }, was: { de: "Ein aktuelles Dokument mit Ihrer Wohnanschrift.", en: "A recent document showing your home address." }, wofuer: { de: "Banken prüfen damit Ihre Anschrift – üblich ist ein Dokument der letzten drei Monate.", en: "Banks use it to verify your address – usually from the last three months." } },
  registerauszug: { schluessel: "registerauszug", typ: { de: "Handelsregisterauszug", en: "Register extract" }, was: { de: "Der Auszug Ihres Unternehmens aus dem Handelsregister.", en: "Your company’s extract from the commercial register." }, wofuer: { de: "Zeigt, dass Ihr bestehendes Unternehmen eingetragen ist und wer es vertritt.", en: "Shows that your existing business is registered and who represents it." } },
  gesellschafterliste: { schluessel: "gesellschafterliste", typ: { de: "Gesellschafterliste", en: "Shareholder list" }, was: { de: "Die Liste der Gesellschafter Ihres Unternehmens.", en: "The list of your company’s shareholders." }, wofuer: { de: "Belegt die Eigentümer – Banken verlangen das zur Prüfung der wirtschaftlich Berechtigten.", en: "Documents the owners – banks need it to verify the beneficial owners." } },
  namenswunsch: { schluessel: "namenswunsch", typ: { de: "Namenswunsch", en: "Preferred name" }, was: { de: "Ihr Wunschname für die US-Gesellschaft.", en: "Your preferred name for the US company." }, wofuer: { de: "Grundlage für die Namensprüfung und die Anmeldung beim Bundesstaat.", en: "The basis for the name check and the state filing." } },
  taetigkeitsbeschreibung: { schluessel: "taetigkeit", typ: { de: "Beschreibung der Tätigkeit", en: "Business description" }, was: { de: "Die Beschreibung, was Ihre Gesellschaft tut.", en: "The description of what your company does." }, wofuer: { de: "Banken und Behörden fragen danach – so sind alle Angaben einheitlich.", en: "Banks and authorities ask for it – this keeps every answer consistent." } },
  gruendungsurkunde: { schluessel: "gruendungsurkunde", typ: { de: "Gründungsurkunde", en: "Formation certificate" }, was: { de: "Die amtliche Gründungsurkunde Ihrer US-Gesellschaft.", en: "The official formation certificate of your US company." }, wofuer: { de: "Belegt, dass Ihre Gesellschaft rechtsgültig besteht – Banken verlangen sie bei jeder Kontoeröffnung.", en: "Proves that your company legally exists – banks ask for it whenever you open an account." } },
  ein_brief: { schluessel: "ein_brief", typ: { de: "EIN-Bestätigung", en: "EIN confirmation" }, was: { de: "Eine Bestätigung der Steuernummer (EIN) Ihrer Gesellschaft.", en: "A confirmation of your company’s tax number (EIN)." }, wofuer: { de: "Belegt Ihre EIN gegenüber Banken, Zahlungsdiensten und Geschäftspartnern.", en: "Proves your EIN to banks, payment providers and business partners." } },
  operating_agreement: { schluessel: "oa_art", typ: { de: "Operating Agreement", en: "Operating agreement" }, was: { de: "Der Gesellschaftsvertrag Ihrer LLC.", en: "Your LLC’s company agreement." }, wofuer: { de: "Regelt Eigentum und Vertretung – Banken verlangen ihn als Nachweis Ihrer Eigentümerschaft.", en: "Covers ownership and representation – banks ask for it as proof of ownership." } },
  itin_bescheid: { schluessel: "itin", typ: { de: "ITIN-Bescheid", en: "ITIN notice" }, was: { de: "Der Bescheid der US-Steuerbehörde über Ihre persönliche US-Steuernummer (ITIN).", en: "The US tax authority’s notice of your personal US tax number (ITIN)." }, wofuer: { de: "Ihr Nachweis der ITIN – für private US-Konten, Karten und US-Steuererklärungen.", en: "Your proof of the ITIN – for personal US accounts, cards and US tax returns." } },
  bank_unterlage: { schluessel: "bank_unterlage", typ: { de: "Unterlage für die Bank", en: "Bank document" }, was: { de: "Eine Unterlage für eine Bank oder einen Kartenherausgeber.", en: "A document for a bank or card issuer." }, wofuer: { de: "Gehört zu einem Antrag, den wir für Sie vorbereiten.", en: "Part of an application we are preparing for you." } },
  vollmacht: { schluessel: "vollmacht", typ: { de: "Vollmacht", en: "Power of attorney" }, was: { de: "Eine Vollmacht, mit der wir in einer bestimmten Sache für Sie handeln dürfen.", en: "A power of attorney allowing us to act for you in a specific matter." }, wofuer: { de: "So erledigen wir Anträge und Meldungen für Sie – ohne dass Sie selbst tätig werden müssen.", en: "This is how we handle applications and filings for you – without you having to act yourself." } },
  weisung: { schluessel: "weisung", typ: { de: "Ihre Weisung", en: "Your instruction" }, was: { de: "Ihre schriftliche Weisung an uns in einer bestimmten Sache.", en: "Your written instruction to us on a specific matter." }, wofuer: { de: "Hält fest, was Sie entschieden haben – klar und nachvollziehbar.", en: "Records what you decided – clearly and on file." } },
  bank_vertrag: { schluessel: "bank_vertrag", typ: { de: "Bankunterlage", en: "Bank document" }, was: { de: "Ein Vertrag oder eine Unterlage zu Ihrem Konto.", en: "An agreement or document relating to your account." }, wofuer: { de: "Ihre Ablage zur Bankverbindung Ihrer Gesellschaft.", en: "Your records for your company’s banking." } },
  karten_unterlage: { schluessel: "karte", typ: { de: "Kartenunterlage", en: "Card document" }, was: { de: "Ein Kartenantrag oder die Zusage eines Kartenherausgebers.", en: "A card application or a card issuer’s approval." }, wofuer: { de: "Belegt Ihre Karten und deren Bedingungen.", en: "Documents your cards and their terms." } },
  kapital_vertrag: { schluessel: "kapital", typ: { de: "Finanzierungsvertrag", en: "Financing agreement" }, was: { de: "Ein Kredit- oder Finanzierungsvertrag Ihrer Gesellschaft.", en: "A credit or financing agreement of your company." }, wofuer: { de: "Regelt Betrag, Laufzeit und Raten Ihrer Finanzierung.", en: "Sets out the amount, term and instalments of your financing." } },
  einkommensnachweis: { schluessel: "einkommen", typ: { de: "Einkommensnachweis", en: "Proof of income" }, was: { de: "Ein Nachweis Ihres Einkommens, etwa eine Gehaltsabrechnung.", en: "Proof of your income, such as a payslip." }, wofuer: { de: "Kartenherausgeber und Banken prüfen damit Ihren Rahmen.", en: "Card issuers and banks use it to assess your limit." } },
  kontoauszug: { schluessel: "kontoauszug", typ: { de: "Kontoauszug", en: "Bank statement" }, was: { de: "Ein Auszug eines Ihrer Konten.", en: "A statement from one of your accounts." }, wofuer: { de: "Zeigt Banken Ihre Umsätze und Ihren Bestand.", en: "Shows banks your turnover and balance." } },
  steuer: { schluessel: "steuer", typ: { de: "Steuerunterlage", en: "Tax document" }, was: { de: "Eine Unterlage zu den Steuern Ihrer Gesellschaft oder zu Ihren eigenen.", en: "A document relating to your company’s taxes or your own." }, wofuer: { de: "Gehört in Ihre Steuerakte – wir halten sie für die Meldungen bereit.", en: "Belongs in your tax file – we keep it ready for the filings." } },
  jahresbericht: { schluessel: "jahresbericht", typ: { de: "Jahresbericht", en: "Annual report" }, was: { de: "Die jährliche Meldung Ihrer Gesellschaft beim Bundesstaat.", en: "Your company’s annual report to the state." }, wofuer: { de: "Hält Ihre Gesellschaft im Register aktiv.", en: "Keeps your company active in the register." } },
  post: { schluessel: "post", typ: { de: "Eingegangene Post", en: "Incoming mail" }, was: { de: "Ein Brief, der an Ihre Gesellschaft in den USA zugestellt und für Sie eingescannt wurde.", en: "A letter delivered to your company in the US and scanned for you." }, wofuer: { de: "Damit Sie Behördenpost sofort sehen – wir kümmern uns um das Weitere.", en: "So you see official mail at once – we take care of the rest." } },
  info: { schluessel: "info", typ: { de: "Infomaterial", en: "Information" }, was: { de: "Ein Leitfaden oder eine Erklärung von uns.", en: "A guide or explanation from us." }, wofuer: { de: "Zum Nachlesen – kurz und verständlich.", en: "For reference – short and clear." } },
  sonstiges: { schluessel: "sonstiges", typ: { de: "Dokument", en: "Document" }, was: { de: "Ein weiteres Dokument zu Ihrem Auftrag.", en: "A further document relating to your order." }, wofuer: { de: "Liegt sicher in Ihrer Akte – jederzeit abrufbar.", en: "Kept safely in your file – available at any time." } },
};

/** Vertrag, Rechnung und Nachweise des Angebots (keine Tresor-Dokumente, aber dieselben Karten). */
export const TRESOR_ERKLAERUNG_FEST: Record<"vertrag" | "rechnung" | "nachweis", Omit<Regel, "muster">> = {
  vertrag: { schluessel: "vertrag", typ: { de: "Ihr Vertrag", en: "Your contract" }, was: { de: "Ihr Vertrag mit FIAON Global als PDF – mit allen Anlagen.", en: "Your contract with FIAON Global as a PDF – with all annexes." }, wofuer: { de: "Regelt alles, was wir für Sie erledigen. Bewahren Sie ihn gut auf.", en: "Sets out everything we do for you. Please keep it safe." } },
  rechnung: { schluessel: "rechnung", typ: { de: "Rechnung", en: "Invoice" }, was: { de: "Eine Rechnung zu Ihrem Auftrag.", en: "An invoice for your order." }, wofuer: { de: "Für Ihre Buchhaltung und Ihren Steuerberater.", en: "For your accounts and your tax adviser." } },
  nachweis: { schluessel: "nachweis", typ: { de: "Nachweis", en: "Evidence" }, was: { de: "Ein Nachweis oder eine Sicherheit zu Ihrem Angebot.", en: "Evidence or collateral relating to your offer." }, wofuer: { de: "Gehört zur Prüfung Ihrer Finanzierung.", en: "Part of the review of your financing." } },
};

const ausRegel = (r: Omit<Regel, "muster">, s: TresorSprache): DokErklaerung =>
  ({ schluessel: r.schluessel, typ: r.typ[s], was: r.was[s], wofuer: r.wofuer[s], archiv: r.archiv === true });

/** Die Erklärung zu einem Dokument: erst nach Titel/Dateiname, sonst nach Art, sonst „Dokument“. */
export function globalDokumentErklaerung(d: { art?: unknown; titel?: unknown; name?: unknown }, s: TresorSprache = "de"): DokErklaerung {
  const text = `${String(d.titel ?? "")} ${String(d.name ?? "")}`.toLowerCase();
  const r = NACH_TITEL.find((x) => x.muster && x.muster.test(text));
  if (r) return ausRegel(r, s);
  return ausRegel(NACH_ART[String(d.art ?? "")] ?? NACH_ART.sonstiges, s);
}

export function tresorErklaerungFest(k: keyof typeof TRESOR_ERKLAERUNG_FEST, s: TresorSprache = "de"): DokErklaerung {
  return ausRegel(TRESOR_ERKLAERUNG_FEST[k], s);
}

/** Alle Texte (Prüfstand: Wortwand, Länge, beide Sprachen). */
export function tresorErklaerungAlle(): { schluessel: string; de: string[]; en: string[] }[] {
  const alle = [...NACH_TITEL, ...Object.values(NACH_ART), ...Object.values(TRESOR_ERKLAERUNG_FEST)];
  return alle.map((r) => ({ schluessel: r.schluessel, de: [r.typ.de, r.was.de, r.wofuer.de], en: [r.typ.en, r.was.en, r.wofuer.en] }));
}

/**
 * Dieselbe Datei nur einmal zeigen (gleicher Dateiname UND gleiche Größe) — nichts wird gelöscht.
 * Behalten wird das „wichtigere“ Stück: mit Unterschrift-Vorgang oder Rückfrage zuerst, dann mit Titel, dann von FIAON, dann das ältere.
 */
export function globalTresorOhneDoppelte<T extends { id?: unknown; name?: unknown; groesse?: unknown; titel?: unknown; von?: unknown; unterschrift?: unknown; abgelehnt?: unknown }>(liste: T[]): T[] {
  const gewicht = (d: T) => (d.unterschrift || d.abgelehnt ? 8 : 0) + (d.titel ? 4 : 0) + (d.von === "fiaon" ? 2 : 0);
  const beste = new Map<string, T>();
  for (const d of liste) {
    const name = String(d.name ?? "").trim().toLowerCase(); const g = Number(d.groesse ?? 0);
    if (!name || !g) { beste.set(`id:${String(d.id)}`, d); continue; }
    const k = `${name}|${g}`;
    const da = beste.get(k);
    if (!da || gewicht(d) > gewicht(da)) beste.set(k, d);
  }
  const behalten = new Set(beste.values());
  return liste.filter((d) => behalten.has(d));
}

/** „… (MUSTER VENTURES LLC)“ am Ende weglassen — das Portal gehört ohnehin zu dieser Gesellschaft. Andere Klammern bleiben. */
export function tresorKurzTitel(t: string): string {
  return String(t ?? "").replace(/\s*\((?:[^()]*\b(?:LLC|L\.L\.C\.|Inc\.?|Corp\.?))\)\s*$/i, "").trim() || String(t ?? "");
}

/**
 * E-592: In welche Gruppe des Tresors gehört ein Dokument? Die Gründungspapiere stehen zusammen unter „Ihre US-Gesellschaft“ —
 * auch wenn sie als „Sonstiges“ oder „Infomaterial“ abgelegt sind (Beschlüsse, Übergabe, Mitgliedschaft, Gründungsmappe, US-Nummer).
 * Sonst gilt die Mappe nach Art (`kategorie` vom Server). Reiter und Gruppen zählen mit DIESER Zuordnung.
 */
const ZUR_GESELLSCHAFT = new Set(["certificate", "articles", "cp575", "ein_fax", "ein_blatt", "oa_unterschrieben", "oa", "ir", "ir_organizer", "membership", "gruendungsmappe", "telefon"]);
export function globalTresorGruppe(d: { art?: unknown; titel?: unknown; name?: unknown; kategorie?: unknown }): string {
  const e = globalDokumentErklaerung(d);
  if (!e.archiv && ZUR_GESELLSCHAFT.has(e.schluessel)) return "gesellschaft";
  return String(d.kategorie ?? "") || "sonstiges";
}

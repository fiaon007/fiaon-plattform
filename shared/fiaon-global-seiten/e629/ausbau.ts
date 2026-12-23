// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — AUSBAU DER SEITEN NAH AN SEITE 1 (23.12.2026, E-629)
//
// Justin (23.12.2026): „Titel nach echten Suchwörtern + starke Hauptseite ‚Firma in den USA gründen‘ … Seiten nah an Seite 1
// ausbauen: ITIN, LLC auflösen, Florida, GmbH oder LLC“.
// Diese Datei trägt nur die ZUSÄTZLICHEN Abschnitte und Fragen; eingehängt werden sie in den Seiten selbst (leistungen.ts,
// wissen-gruendung.ts, wissen.ts). Die englische Schwester ist en/e629/ausbau.ts: gleiche Blöcke, gleiche Reihenfolge, gleiche ids.
// Alle Beträge kommen aus fakten.ts. Quellen, geprüft am 23.12.2026:
//   · Form W-7 (Zeilen, Ausnahmen, Anschrift, Bearbeitungszeit): IRS, Instructions for Form W-7
//   · Einordnung der GmbH in den USA: 26 CFR § 301.7701-2(b)(8) — auf der Liste steht nur die Aktiengesellschaft
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalBlock, GlobalQuelle } from "../typen";
import { STAAT, MARKT } from "../fakten";

type Frage = { f: string; a: string };
const FL = STAAT.florida; const DE = STAAT.delaware; const WY = STAAT.wyoming;

export const QUELLE_CFR7701: GlobalQuelle = { titel: "26 CFR § 301.7701-2 — Einordnung ausländischer Rechtsformen", url: "https://www.law.cornell.edu/cfr/text/26/301.7701-2" };

// ── Die beiden PDF-Checklisten als Baustein (eine Quelle, mehrere Seiten) ─────
export const CHECKLISTE_GRUENDUNG: GlobalBlock = { typ: "checkliste", id: "checkliste", h2: "Checkliste zum Mitnehmen: US-Gründung 2027", lead: "Alle Schritte, Unterlagen und Fristen auf zwei Seiten, zum Ausdrucken und Abhaken.", welche: "us-gruendung" };
export const CHECKLISTE_5472: GlobalBlock = { typ: "checkliste", id: "sammelliste", h2: "Sammelliste zum Mitnehmen: Form 5472", lead: "Was Sie über das Jahr aufheben, auf zwei Seiten mit Feldern zum Ausfüllen.", welche: "form-5472" };

// ── /business/us-firmengruendung ────────────────────────────────────────────
export const GRUENDUNG_BLOECKE: GlobalBlock[] = [
  {
    typ: "tabelle", id: "staatenvergleich", h2: "Bundesstaat wählen: Delaware, Florida, Wyoming",
    lead: "Eine US-Firma entsteht immer in einem Bundesstaat. Gebühren, Fristen und Bearbeitungszeit legt dieser Staat fest.",
    kopf: ["", "Delaware", "Florida", "Wyoming"],
    zeilen: [
      ["Gründungsgebühr des Staats", DE.gruendung, FL.gruendung, WY.gruendung],
      ["Jährlich an den Staat", `${DE.jahr}, ${DE.jahrName}`, `${FL.jahr}, ${FL.jahrName}`, `${WY.jahr}, Annual Report`],
      ["Frist", DE.jahrFrist, "1. Januar bis 1. Mai", WY.jahrFrist],
      ["Eintragung", "mit Express in der Regel ein bis zwei Werktage", "oft rund zwei Wochen (Stand Oktober 2026)", "oft am selben Tag, sonst rund drei Werktage (Stand Oktober 2026)"],
      ["Passt zu", "Beteiligungen, Investoren, Verträge mit großen US-Partnern", "Kunden, Projekte und Termine in Florida", "schlanke Gesellschaft mit niedrigen laufenden Gebühren"],
    ],
    fuss: ["Wer in einem weiteren Bundesstaat Büro, Lager oder Mitarbeiter hat, registriert die Gesellschaft dort zusätzlich."],
  },
  {
    typ: "karten", id: "vertiefen", h2: "Alle Bundesstaaten und Kosten im Einzelnen", spalten: 3,
    karten: [
      { tag: "Alle Staaten", titel: "Vor- und Nachteile je Bundesstaat", text: "Karte, Gebühren, Steuern und Fristen aller Bundesstaaten und der Hauptstadt.", pfad: "/business/bundesstaaten" },
      { tag: "Entscheidung", titel: "Den Bundesstaat wählen", text: "Welche Fragen den Ausschlag geben und wann ein zweiter Staat hinzukommt.", pfad: "/business/wissen/bundesstaat-waehlen" },
      { tag: "Anleitung", titel: "LLC selbst gründen", text: "Der Weg Schritt für Schritt, mit Formularen und amtlichen Stellen.", pfad: "/business/wissen/llc-gruenden" },
    ],
  },
  {
    typ: "tabelle", id: "drei-jahre", h2: "Was eine Firma in den USA in drei Jahren kostet",
    lead: "Die Tabelle zeigt nur Kosten Dritter: Bundesstaat, Registered Agent und US-Steuerberater. Unser Honorar steht oben auf dieser Seite.",
    kopf: ["Posten", "Jahr 1", "Jahr 2", "Jahr 3"],
    zeilen: [
      ["Delaware, Gebühren des Staats", DE.gruendung, DE.jahr, DE.jahr],
      ["Florida, Gebühren des Staats", FL.gruendung, FL.jahr, FL.jahr],
      ["Wyoming, Gebühren des Staats", WY.gruendung, WY.jahr, WY.jahr],
      ["Registered Agent", MARKT.agent.replace(" im Jahr", ""), MARKT.agent.replace(" im Jahr", ""), MARKT.agent.replace(" im Jahr", "")],
      ["US-Steuerberater für Form 5472", "erst im Folgejahr", MARKT.cpa5472.replace(" im Jahr", ""), MARKT.cpa5472.replace(" im Jahr", "")],
      ["Steuernummer EIN", "ohne Gebühr der IRS", "entfällt", "entfällt"],
    ],
    fuss: [
      "Staatsgebühren nach den amtlichen Gebührenordnungen. Registered Agent und US-Steuerberater sind marktübliche Spannen, keine amtlichen Werte.",
      "In Ihrem Mandat sind Staatsgebühr, Registered Agent und die erste jährliche US-Meldung im ersten Jahr enthalten.",
    ],
  },
  CHECKLISTE_GRUENDUNG,
  {
    typ: "text", id: "us-gmbh", h2: "„US-GmbH gründen“: Was damit gemeint ist",
    absaetze: [
      "Eine GmbH nach deutschem Recht gibt es in den USA nicht. Wer nach einer „US-GmbH“ oder „amerikanischen GmbH“ sucht, meint in der Regel die LLC. Auch sie haftet nur mit ihrem eigenen Vermögen. Ein Mindestkapital und einen Notartermin verlangt sie nicht.",
      "Im Namen steht deshalb „LLC“ und nicht „GmbH“. Den Gesellschaftsvertrag ersetzt das Operating Agreement, den Handelsregisterauszug eine Bescheinigung des Bundesstaats, je nach Staat Certificate of Good Standing oder Certificate of Status genannt. Geführt wird sie von einem Manager oder von den Gesellschaftern selbst, den Members.",
    ],
  },
];

export const GRUENDUNG_FRAGEN: Frage[] = [
  { f: "Wie viel Kapital brauche ich, um eine Firma in den USA zu gründen?", a: `Ein Mindestkapital verlangt die LLC nicht. An den Bundesstaat gehen bei der Gründung ${WY.gruendung} (Wyoming), ${DE.gruendung} (Delaware) oder ${FL.gruendung} (Florida). Jedes weitere Jahr kostet beim Staat ${WY.jahr} (Wyoming), ${DE.jahr} (Delaware) oder ${FL.jahr} (Florida). Hinzu kommen der Registered Agent und ein US-Steuerberater.` },
  { f: "Was ist eine US-GmbH?", a: "Das Wort steht umgangssprachlich für die LLC. Eine GmbH nach deutschem Recht lässt sich in den USA nicht gründen. Die LLC beschränkt die Haftung ebenso auf das Vermögen der Gesellschaft, kommt aber ohne Notar und ohne Mindestkapital aus." },
  { f: "Brauche ich ein Visum, um in den USA eine Firma zu gründen?", a: "Für die Gründung nicht. Wer in den USA für die eigene Gesellschaft arbeiten will, braucht einen Aufenthaltsstatus, der das erlaubt, zum Beispiel das E-2-Visum. Die Gesellschaft allein begründet kein Aufenthaltsrecht." },
];

// ── /business/wissen/itin-beantragen ────────────────────────────────────────
export const ITIN_BLOECKE: GlobalBlock[] = [
  {
    typ: "tabelle", id: "form-w7", h2: "Form W-7 Zeile für Zeile",
    lead: "Das Formular hat eine Seite. Die wichtigsten Felder nach der Anleitung der IRS:",
    kopf: ["Feld", "Was hineingehört"],
    zeilen: [
      ["Art des Antrags", "Erstantrag oder Erneuerung. Bei einer Erneuerung stehen die bisherige ITIN und der damalige Name in Zeile 6f."],
      ["Grund a bis h", "Mindestens ein Kästchen. „b“ steht für Ausländer mit US-Steuererklärung, „h“ für eine Ausnahme mit genauer Bezeichnung, etwa „Exception 1a-Partnership Income“."],
      ["Zeile 1a", "Der Name genau wie im Reisepass und wie später auf der US-Steuererklärung"],
      ["Zeile 2", "Die Postanschrift. Dorthin gehen der Bescheid und Ihre Originale zurück."],
      ["Zeile 3", "Die Wohnanschrift im Ausland, auch wenn sie mit Zeile 2 übereinstimmt"],
      ["Zeile 4", "Das Geburtsdatum in der Reihenfolge Monat, Tag, Jahr, dazu der Geburtsort"],
      ["Zeile 6a und 6b", "Die Staatsangehörigkeit ausgeschrieben und die Steuernummer Ihres Wohnsitzlands"],
      ["Zeile 6d", "Reisepass mit Nummer, Ausstellerstaat, Ablaufdatum und Tag der Einreise. Ohne frühere Einreise lautet der Eintrag „Never entered the United States“."],
      ["Unterschrift", "Im Original, vom Antragsteller selbst"],
    ],
    fuss: ["Kein Feld bleibt leer: Was nicht zutrifft, erhält den Eintrag „N/A“."],
  },
  {
    typ: "tabelle", id: "ausnahmen", h2: "Die fünf Ausnahmen: ITIN ohne Steuererklärung",
    lead: "Greift eine Ausnahme, stellen Sie den Antrag jederzeit und ohne US-Steuererklärung. Der Steuerabzug oder die Meldung muss in das laufende Steuerjahr fallen.",
    kopf: ["Ausnahme", "Für wen", "Nachweis zum Antrag"],
    zeilen: [
      ["1 · Passive Einkünfte", "Gesellschafter einer Personengesellschaft mit US-Erträgen; Empfänger von Mieten, Lizenzen, Dividenden oder Renten", "Auszug aus dem Gesellschaftsvertrag mit EIN und Ihrem Namen oder ein Schreiben der abzugspflichtigen Stelle"],
      ["2 · Andere Einkünfte", "Honorare und Löhne mit Abkommensvorteil, Stipendien, Spielgewinne", "Schreiben oder Vertrag der auszahlenden Stelle, bei Abkommensvorteil dazu Form 8233 oder W-8BEN"],
      ["3 · Hypothek", "Eigentümer einer US-Immobilie mit Hypothekendarlehen", "Kaufvertrag oder ein vergleichbarer Beleg über das Darlehen"],
      ["4 · Verkauf einer US-Immobilie", "Verkäufer und Käufer, wenn ein Ausländer verkauft und Steuer einbehalten wird", "Form 8288, 8288-A oder 8288-B und der Kaufvertrag oder die Abrechnung"],
      ["5 · T.D. 9363", "Vertreter einer ausländischen Corporation mit elektronischer Meldepflicht", "Schreiben des Arbeitgebers auf Firmenpapier"],
    ],
    fuss: ["Nach der Anleitung der IRS zu Form W-7. Welche Ausnahme zutrifft, prüft ein US-Steuerberater vor dem Antrag."],
  },
  {
    typ: "text", id: "aus-deutschland", h2: "ITIN aus Deutschland beantragen: Wohin der Antrag geht",
    absaetze: [
      "Sie müssen für den Antrag nicht in die USA reisen. Form W-7 geht mit allen Anlagen per Post an: Internal Revenue Service, ITIN Operation, P.O. Box 149342, Austin, TX 78714-9342. Für Kurierdienste nennt die IRS eine eigene Anschrift: ITIN Operation, Mail Stop 6090-AUSC, 3651 S. Interregional, Hwy 35, Austin, TX 78741-0000.",
      "Die beglaubigte Kopie des Reisepasses stammt von der Behörde, die ihn ausgestellt hat, und trägt deren Stempel. Nach Angabe der IRS kann auch eine Botschaft oder ein Konsulat eine solche Kopie ausstellen; das Angebot unterscheidet sich je Land. Certifying Acceptance Agents arbeiten auch außerhalb der USA.",
      "Wer ohnehin in die USA reist, kann den Reisepass in ausgewählten IRS-Büros prüfen lassen, den Taxpayer Assistance Centers. Der Termin ist vorab telefonisch zu vereinbaren, den Pass bekommen Sie im Termin zurück.",
    ],
    nach: "Eine Fristverlängerung für die Steuererklärung können Sie auch ohne ITIN beantragen.",
  },
];

export const ITIN_FRAGEN: Frage[] = [
  { f: "Wo beantrage ich eine ITIN aus Deutschland?", a: "Per Post bei der ITIN-Stelle der IRS in Austin, Texas, oder über einen Certifying Acceptance Agent, der Ihren Reisepass prüft und den Antrag einreicht. Eine Reise in die USA ist nicht nötig." },
  { f: "Welche Unterlagen gehören zum ITIN-Antrag?", a: "Form W-7 mit Unterschrift im Original, die US-Steuererklärung oder der Nachweis einer Ausnahme und der Reisepass im Original oder als Kopie der ausstellenden Behörde. Der Reisepass genügt allein als Nachweis von Identität und Staatsangehörigkeit." },
  { f: "Was ist der Unterschied zwischen ITIN und EIN?", a: "Die ITIN gehört zu einer Person, die EIN zu einer Gesellschaft. Eine LLC braucht eine EIN; ihr Gesellschafter braucht eine ITIN nur bei einem eigenen steuerlichen Grund." },
];

// ── /business/wissen/llc-oder-gmbh ──────────────────────────────────────────
export const LLC_GMBH_BLOECKE: GlobalBlock[] = [
  {
    typ: "tabelle", id: "entsprechungen", h2: "Deutsche und amerikanische Rechtsformen",
    lead: "Keine Rechtsform hat im anderen Land ein genaues Gegenstück. Diese Formen kommen einander am nächsten:",
    kopf: ["Deutschland", "USA", "Wesentlicher Unterschied"],
    zeilen: [
      ["GmbH", "LLC", "LLC ohne Notar und Mindestkapital, Gesellschaftsvertrag frei gestaltbar"],
      ["UG (haftungsbeschränkt)", "LLC", "LLC ohne Pflicht zur Rücklage"],
      ["AG", "Corporation", "Corporation ohne gesetzliches Mindestkapital, Leitung durch ein Board of Directors"],
      ["KG", "Limited Partnership (LP)", "beide mit mindestens einem voll haftenden Gesellschafter"],
      ["OHG", "General Partnership", "beide mit persönlicher Haftung aller Gesellschafter"],
      ["Einzelunternehmen", "Sole Proprietorship", "beide ohne eigene Rechtspersönlichkeit"],
    ],
  },
  {
    typ: "text", id: "einordnung-usa", h2: "Wie die USA eine deutsche GmbH einordnen",
    absaetze: [
      "Für die US-Steuer zählt nicht der Name der Rechtsform. Die US-Verordnung führt eine Liste ausländischer Formen, die immer als Corporation gelten. Für Deutschland steht dort nur die Aktiengesellschaft. Die GmbH steht nicht darauf.",
      "Eine GmbH kann deshalb mit Form 8832 wählen, wie die USA sie behandeln: als Corporation oder als durchlässige Einheit. Ohne Wahl gilt eine GmbH, bei der kein Gesellschafter persönlich haftet, als Corporation. Die Wahl wirkt nur in den USA; in Deutschland bleibt die GmbH eine Kapitalgesellschaft.",
      "Umgekehrt ordnet das deutsche Finanzamt eine LLC nach dem Typenvergleich ein, je nach Gesellschaftsvertrag als Personen- oder als Kapitalgesellschaft. Beide Länder können zu verschiedenen Ergebnissen kommen. Diese Frage gehört vor der Gründung zu einem Steuerberater.",
    ],
  },
  {
    typ: "fuerwider", id: "abwaegung", h2: "LLC für das US-Geschäft: Vorteile und Nachteile",
    lead: "Aus Sicht eines Unternehmens, das bereits eine GmbH führt:",
    plus: { titel: "Vorteile", punkte: [
      "Eintragung ohne Notar und ohne Mindestkapital",
      "Haftung des US-Geschäfts vom Geschäft in Deutschland getrennt",
      "US-Kunden und Plattformen erhalten einen Vertragspartner vor Ort",
      "Operating Agreement ohne Beurkundung änderbar",
    ] },
    minus: { titel: "Nachteile", punkte: [
      "Jährliche Meldung an die IRS mit Form 5472, auch ohne Umsatz",
      "Laufende Kosten für Bundesstaat, Registered Agent und US-Steuerberater",
      "Zusätzliche Meldung in Deutschland nach § 138 AO",
      "Steuerliche Einordnung in zwei Ländern zu klären",
    ] },
  },
];

export const LLC_GMBH_FRAGEN: Frage[] = [
  { f: "Welche US-Rechtsform entspricht der GmbH?", a: "Am nächsten kommt ihr die LLC. Beide beschränken die Haftung auf das Vermögen der Gesellschaft und haben Gesellschafter statt Aktionäre. Die LLC entsteht aber ohne Notar und ohne Mindestkapital." },
  { f: "Ist eine GmbH in den USA eine Corporation?", a: "Steuerlich in der Regel ja, solange sie nichts anderes wählt. Mit Form 8832 kann eine GmbH beantragen, dass die USA sie als durchlässige Einheit behandeln. Für die Aktiengesellschaft gibt es diese Wahl nicht." },
  { f: "Kann eine GmbH ohne US-Gesellschaft in den USA verkaufen?", a: "Ja, der Verkauf über die Grenze ist auch mit der GmbH möglich. Dann haftet die GmbH selbst aus den US-Verträgen. Mit Lager, Büro oder Mitarbeitern in den USA entstehen dort eigene Steuer- und Meldepflichten; dann kommt eine Zweigniederlassung oder eine LLC in Betracht." },
];

// ── /business/florida ───────────────────────────────────────────────────────
export const FLORIDA_BLOECKE: GlobalBlock[] = [
  {
    typ: "etappen", id: "schritte", h2: "Florida LLC gründen: die sechs Schritte",
    lead: "Zuständig ist die Division of Corporations. Ihr öffentliches Register heißt Sunbiz.",
    etappen: [
      { titel: "Namen prüfen", text: "Der Name muss sich von jedem eingetragenen Namen im Register unterscheiden und den Zusatz „LLC“, „L.L.C.“ oder „Limited Liability Company“ tragen." },
      { titel: "Registered Agent benennen", text: "Der Registered Agent hat eine Straßenanschrift in Florida und nimmt das Amt schriftlich an. Ein Postfach genügt nicht." },
      { titel: "Articles of Organization einreichen", text: `Das Formular nennt Name, Hauptsitz, Postanschrift und Registered Agent. Die Gebühr beträgt ${FL.gruendung}.` },
      { titel: "Operating Agreement unterzeichnen", text: "Der Gesellschaftsvertrag bleibt bei der Gesellschaft; eingereicht wird er nicht. Institute verlangen ihn häufig." },
      { titel: "EIN beantragen", text: "Die Steuernummer der Gesellschaft beantragen Sie nach der Eintragung mit Form SS-4 bei der IRS." },
      { titel: "Annual Report eintragen", text: `Der erste Annual Report ist im Jahr nach der Gründung fällig, zwischen 1. Januar und 1. Mai. Er kostet ${FL.jahr}.` },
    ],
  },
  {
    typ: "tabelle", id: "delaware-oder-florida", h2: "Delaware oder Florida: der direkte Vergleich",
    lead: "Beide Bundesstaaten sind bei Gründern aus Europa gefragt. Sie lösen verschiedene Aufgaben.",
    kopf: ["Kriterium", "Florida", "Delaware"],
    zeilen: [
      ["Gründungsgebühr", FL.gruendung, DE.gruendung],
      ["Jährlich an den Staat", FL.jahr, DE.jahr],
      ["Jahresbericht einer LLC", "ja, mit Namen und Anschrift einer leitenden Person", "nein, nur die feste Jahressteuer"],
      ["Eintragung", "oft rund zwei Wochen (Stand Oktober 2026), kein Express", "mit Express in der Regel ein bis zwei Werktage"],
      ["Geschäft vor Ort", "passt, wenn Kunden, Büro oder Lager in Florida liegen", "zusätzliche Registrierung in Florida nötig"],
      ["Investoren", "möglich, seltener gewünscht", "der gewohnte Staat amerikanischer Investoren"],
    ],
    fuss: ["Eine Delaware-LLC mit Büro oder Lager in Florida registriert sich dort zusätzlich und zahlt in beiden Bundesstaaten."],
  },
];

export const FLORIDA_FRAGEN: Frage[] = [
  { f: "Delaware oder Florida — was passt besser?", a: "Florida passt, wenn Ihr Geschäft dort stattfindet. Delaware passt, wenn amerikanische Investoren einsteigen sollen oder die Gesellschaft Beteiligungen hält. Wer in Florida arbeitet und in Delaware gründet, registriert sich zweimal." },
  { f: "Kann ich eine Florida LLC online gründen?", a: "Ja. Die Division of Corporations nimmt die Articles of Organization online entgegen. Eine Reise nach Florida ist dafür nicht nötig." },
];

// ── /business/wissen/llc-retten-oder-aufloesen ──────────────────────────────
export const AUFLOESEN_BLOECKE: GlobalBlock[] = [
  {
    typ: "tabelle", id: "kosten", h2: "LLC auflösen: Was die Auflösung kostet",
    lead: "Zur Gebühr des Bundesstaats kommen die offenen Jahre und die Schlusserklärung bei der IRS.",
    kopf: ["Posten", "Florida", "Wyoming", "Delaware"],
    zeilen: [
      ["Auflösung beim Bundesstaat", "25 $", "60 $", "220 $"],
      ["Offene Jahresgebühren", `je offenem Jahr ${FL.jahr}, bei Verzug zusätzlich 400 $`, `je offenem Jahr ${WY.jahr}`, `je offenem Jahr ${DE.jahr}, bei Verzug zusätzlich 200 $ und Zinsen`],
      ["Laufendes Jahr", "kein anteiliger Betrag", "kein anteiliger Betrag", "die volle Jahressteuer wird mit der Löschung fällig"],
      ["Schlusserklärung mit Form 5472", MARKT.cpa5472.replace(" im Jahr", ""), MARKT.cpa5472.replace(" im Jahr", ""), MARKT.cpa5472.replace(" im Jahr", "")],
      ["EIN-Konto schließen", "ohne Gebühr, per Brief", "ohne Gebühr, per Brief", "ohne Gebühr, per Brief"],
    ],
    fuss: ["Staatsgebühren nach Gesetz und Gebührenordnung. Der Betrag für die Schlusserklärung ist eine marktübliche Spanne je Steuerjahr."],
  },
  {
    typ: "fuerwider", id: "behalten-oder-aufloesen", h2: "LLC behalten oder auflösen: die Abwägung",
    plus: { titel: "Für das Behalten spricht", punkte: [
      "Konto, Händlerkonto oder Verträge laufen auf die LLC",
      "Geschäft in den USA ist in absehbarer Zeit geplant",
      "Die Gesellschaft hat eine Zahlungshistorie, die Sie weiter nutzen",
      "Alle Meldungen an Bundesstaat und IRS sind auf dem Stand",
    ] },
    minus: { titel: "Für das Auflösen spricht", punkte: [
      "Seit mehr als einem Jahr kein Geschäft und kein Plan dafür",
      "Laufende Kosten ohne Gegenwert",
      "Form 5472 bleibt jedes Jahr Pflicht, auch ohne Umsatz",
      "Der Bundesstaat hat die LLC bereits von Amts wegen aufgelöst",
    ] },
  },
];

export const AUFLOESEN_FRAGEN: Frage[] = [
  { f: "Kann ich meine LLC aus dem Ausland auflösen?", a: "Ja. Die Unterlagen gehen an den Bundesstaat und an die IRS, eine Reise in die USA ist dafür nicht nötig. Behalten Sie eine Postanschrift, bis die IRS das Konto der EIN geschlossen hat." },
  { f: "Was passiert, wenn ich meine LLC nicht weiterführe?", a: "Der Bundesstaat löst sie nach einiger Zeit von Amts wegen auf. Die Meldungen an die IRS bleiben trotzdem offen, und für jede fehlende Form 5472 kann die IRS 25.000 $ festsetzen. Eine geordnete Auflösung beendet die Pflichten beim Bundesstaat und bei der IRS." },
];

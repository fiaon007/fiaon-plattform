// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 72 — „OPERATING AGREEMENT“ (E-629, 23.12.2026)
//
// Suchfrage: Was ist ein Operating Agreement, ist es Pflicht und was gehört hinein? Belegt an den LLC-Gesetzen von sieben
// Bundesstaaten; alle Quellen am 23.12.2026 geöffnet. Die drei Staaten, in denen FIAON gründet, stehen immer zuerst.
//
// Woher die Aussagen kommen:
// · Delaware: 6 Del. C. §§ 18-101(9), 18-201(d), 18-302(f), 18-305, 18-402, 18-504, 18-702/704, 18-801(a)(4), 18-1101.
// · Florida: §§ 605.0102(45), .0105, .0106, .0107, .0201, .0401, .0404, .0407, .04073, .0410, .0701 (Fassung 2026).
// · Wyoming: W.S. 17-29-102, -110, -112, -401, -404 (Ausschüttung zu gleichen Teilen!), -407, -410, -701.
// · New York: LLC Law § 417, amtlich gelesen beim Department of State. Kalifornien: Corp. Code §§ 17701.02, .10, .13.
//   Missouri: RSMo § 347.081. Maine: 31 M.R.S. §§ 1502, 1531.
// · Institute: 31 CFR 1020.220 und 1010.230. ITIN: Anleitung zu Form W-7, Ausnahme 1(a). E-Signatur: 15 U.S.C. § 7001.
// · Deutschland: BFH, Beschluss vom 18.05.2021, I B 75/20 (Typenvergleich am konkreten Operating Agreement); §§ 2, 3, 53 GmbHG.
//
// Bewusst NICHT übernommen: das BMF-Schreiben vom 19.03.2004 (Seite nicht zu öffnen) — der Typenvergleich ist deshalb nur
// über den BFH belegt. Unterlagen fürs Konto im Einzelnen stehen in us-bankkonto-unterlagen, die Rechtsformfrage in llc-oder-gmbh.
// Schwester: en/e629/operating-agreement.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q } from "../fakten";

const S = "2026-12-23";
const P = EIN_PRODUKT.de;

/** Eigene Quellen dieses Beitrags (geöffnet am 23.12.2026). */
const QUELLEN: Record<string, GlobalQuelle> = {
  de: { titel: "Delaware Code, Title 6, Chapter 18 — Limited Liability Company Act", url: "https://delcode.delaware.gov/title6/c018/index.html" },
  fl: { titel: "Florida Statutes 2026, Chapter 605 — Limited Liability Companies", url: "https://www.flsenate.gov/Laws/Statutes/2026/Chapter605/All" },
  wy: { titel: "Wyoming Statutes, Title 17, Chapter 29 — Limited Liability Company Act", url: "https://wyoleg.gov/statutes/compress/title17.pdf" },
  ny: { titel: "New York Department of State — Gründung einer LLC, mit § 417 zum Operating Agreement", url: "https://dos.ny.gov/forming-limited-liability-company-new-york" },
  ca: { titel: "California Corporations Code § 17701.02 — Begriff des Operating Agreement", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=CORP&sectionNum=17701.02" },
  mo: { titel: "Missouri Revised Statutes § 347.081 — Operating Agreement", url: "https://revisor.mo.gov/main/OneSection.aspx?section=347.081" },
  me: { titel: "Maine Revised Statutes, Title 31, § 1531 — Gründung und LLC Agreement", url: "https://legislature.maine.gov/statutes/31/title31sec1531.html" },
  bfh: { titel: "Bundesfinanzhof — Beschluss vom 18. Mai 2021, I B 75/20, Einordnung einer US-LLC", url: "https://www.bundesfinanzhof.de/en/entscheidungen/entscheidungen-online/decision-detail/STRE202150148/" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/operating-agreement",
  art: "wissen",
  seo: {
    titel: "Operating Agreement der LLC: Pflicht, Inhalt — FIAON Global",
    beschreibung: "Operating Agreement einer US-LLC: Wo es Pflicht ist, welche Klauseln hineingehören, was ohne Regelung gilt und wie Sie es ändern und aufbewahren.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 72",
  auge: "Wissen · Operating Agreement",
  h1: "Operating Agreement.",
  h1b: "Der Gesellschaftsvertrag Ihrer US-LLC.",
  lead: "Das Operating Agreement ist der Gesellschaftsvertrag einer US-LLC. Es regelt, wem die Gesellschaft gehört, wer sie leitet, wie Gewinne verteilt werden und wer sie im Todesfall weiterführt. Diese Seite zeigt, wo das Gesetz ein Operating Agreement verlangt, welche Klauseln hineingehören und was in Delaware, Florida und Wyoming gilt, wenn eine Regelung fehlt.",
  ziffern: [
    { wert: "7 Staaten", label: "im Vergleich: Pflicht, Form und Fundstelle im Gesetz" },
    { wert: "12 Klauseln", label: "mit Inhalt und typischer Lücke" },
    { wert: "25 %", label: "Beteiligung: Ab hier identifizieren US-Institute jeden Eigentümer" },
  ],
  blick: [
    ["Was es ist", "Gesellschaftsvertrag der LLC, auch bei nur einem Gesellschafter"],
    ["Pflicht zur Schriftform", "In New York; nicht in Delaware, Florida und Wyoming"],
    ["Einreichung", "Keine; das Dokument bleibt bei der Gesellschaft"],
    ["Notar", "In Delaware, Florida und Wyoming nicht vorgeschrieben"],
    ["Ohne Regelung", "Es gilt das LLC-Gesetz des Bundesstaats, und das unterscheidet sich"],
    ["Änderung", "Ohne eigene Klausel nur mit Zustimmung aller Gesellschafter"],
    ["Mit FIAON Global", "Gehört zu den Gründungsunterlagen, die wir einholen"],
  ],
  kurz: "Ein Operating Agreement ist der Gesellschaftsvertrag einer LLC: Es hält Eigentum, Leitung, Gewinnverteilung und Nachfolge fest. Beim Register wird es nicht eingereicht. New York schreibt die Schriftform vor; Delaware, Florida und Wyoming verlangen sie nicht. Fehlt eine Regelung, gilt dort das Gesetz des Bundesstaats. Auch eine LLC mit einem Gesellschafter braucht das Dokument in der Praxis, weil es zeigt, wem sie gehört.",
  bloecke: [
    {
      typ: "text", id: "was", h2: "Was ein Operating Agreement regelt",
      absaetze: [
        "Das Operating Agreement ordnet das Verhältnis der Gesellschafter („Members“) untereinander und zu ihrer LLC. Delaware nennt es Limited Liability Company Agreement. In Delaware, Florida und Wyoming kann auch ein einzelner Gesellschafter ein wirksames Operating Agreement schließen.",
        "Die Gründungsurkunde ist ein anderes Dokument. Sie heißt in Delaware Certificate of Formation, in Florida und Wyoming Articles of Organization, und sie wird beim Bundesstaat eingereicht. Delaware verlangt darin nur den Namen der LLC und den Registered Agent mit Anschrift. Wem die Gesellschaft gehört, steht dort nicht. Das zeigt erst das Operating Agreement.",
        "Auch vom Gesellschaftsvertrag einer GmbH unterscheidet es sich. Für die GmbH verlangt das Gesetz einen Notar, einen Mindestinhalt und ein Stammkapital (§§ 2 und 3 GmbHG). Eine Änderung braucht drei Viertel der abgegebenen Stimmen und wieder den Notar (§ 53 GmbHG). Das Operating Agreement kommt ohne diese Vorgaben aus. Umso mehr hängt davon ab, was die Gesellschafter selbst hineinschreiben.",
        "Der Umfang richtet sich nach der Zahl der Gesellschafter:",
      ],
      punkte: [
        "Single-Member LLC: Ein Gesellschafter hält alle Anteile. Das Dokument belegt Eigentum und Vertretung und benennt einen Nachfolger. Es zeigt außerdem, dass Inhaber und Gesellschaft getrennte Personen sind.",
        "Multi-Member LLC: Mehrere Gesellschafter teilen sich die LLC. Hinzu kommen Stimmrechte, Gewinnverteilung, Nachschüsse, Ausstieg und ein Weg aus dem Patt.",
        "US-Steuer: Die Single-Member LLC gilt ohne andere Wahl als „disregarded entity“, die Multi-Member LLC als Partnerschaft. Das Operating Agreement sollte dazu passen.",
      ],
    },
    {
      typ: "tabelle", id: "pflicht", h2: "Wo ein Operating Agreement Pflicht ist",
      lead: "Jeder Bundesstaat hat ein eigenes LLC-Gesetz. FIAON Global gründet in Delaware, Florida und Wyoming. Die übrigen vier Staaten zeigen, wie verschieden die Regeln sind.",
      kopf: ["Bundesstaat", "Verlangt das Gesetz es?", "Form", "Fundstelle"],
      zeilen: [
        ["Delaware", "Ein Vertrag muss bestehen: vor, bei oder nach der Einreichung", "Schriftlich, mündlich oder stillschweigend", "6 Del. C. §§ 18-101, 18-201"],
        ["Florida", "Nein; ohne ihn gilt das Gesetz", "Schriftlich, mündlich oder stillschweigend", "Fla. Stat. §§ 605.0102, 605.0105"],
        ["Wyoming", "Nein; ohne ihn gilt das Gesetz", "Schriftlich, mündlich oder stillschweigend", "W.S. 17-29-102, 17-29-110"],
        ["New York", "Ja, spätestens neunzig Tage nach Einreichung der Articles", "Nur schriftlich", "LLC Law § 417"],
        ["Kalifornien", "Nein; ein schriftliches Exemplar gehört aber zu den Unterlagen der LLC", "Schriftlich, mündlich oder stillschweigend", "Corp. Code §§ 17701.02, 17701.13"],
        ["Missouri", "Ja, die Gesellschafter nehmen eines an", "Dort nicht festgelegt", "RSMo § 347.081"],
        ["Maine", "Ein Vertrag muss bestehen: vor, bei oder nach der Einreichung", "Schriftlich, mündlich oder stillschweigend", "31 M.R.S. §§ 1502, 1531"],
      ],
      fuss: [
        "New York: Das Gesetz nennt keine Folge für den Fall, dass das Dokument fehlt. Eingereicht wird es auch dort nicht.",
        "Delaware und Maine: Ein stillschweigender Vertrag erfüllt das Gesetz. Sein Inhalt lässt sich im Streitfall aber nur schwer belegen.",
      ],
    },
    {
      typ: "text", id: "wer", h2: "Wer das Operating Agreement sehen will",
      absaetze: [
        "Auch ohne gesetzliche Schriftform fragen mehrere Stellen nach dem Dokument. Sie wollen wissen, wem die Gesellschaft gehört und wer für sie unterzeichnet.",
      ],
      punkte: [
        "US-Institute bei der Eröffnung eines Geschäftskontos: Sie prüfen, ob die Gesellschaft besteht. Sie identifizieren jeden Eigentümer ab 25 % und eine Person, die die Gesellschaft kontrolliert (31 CFR 1020.220 und 1010.230).",
        "Die US-Steuerbehörde IRS: Gesellschafter einer Multi-Member LLC können damit ihren ITIN-Antrag begründen. Der Auszug zeigt die EIN der LLC und die Beteiligung (Anleitung zu Form W-7).",
        "US-Einwanderungsbehörde und Konsulat: Bei L-1 und E-2 kommt es darauf an, wem die US-Gesellschaft gehört und wer sie kontrolliert.",
        "Finanzämter in Deutschland: Sie prüfen, ob die LLC einer Kapitalgesellschaft oder einer Personengesellschaft gleicht. Maßgeblich sind das Recht des Bundesstaats und der konkrete Vertrag. Der Bundesfinanzhof hat dafür 2021 die Regeln eines Operating Agreement zu Leitung, Haftung, Übertragung, Ausschüttung und Einlagen ausgewertet (I B 75/20).",
        "Käufer und neue Gesellschafter: Sie lesen darin, welche Zustimmung eine Übertragung braucht.",
      ],
      nach: "Die deutsche Einordnung folgt nicht der US-Steuer. Eine Klausel zur Übertragung oder Ausschüttung kann deshalb in Deutschland steuerliche Folgen haben. Lassen Sie den Entwurf von einem Steuerberater mit eigener Zulassung lesen, bevor Sie unterzeichnen.",
    },
    {
      typ: "tabelle", id: "klauseln", h2: "Operating Agreement: Klauseln und typische Lücken",
      lead: "Diese zwölf Punkte gehören in ein vollständiges Dokument. Bei einem einzigen Gesellschafter fallen Stimmen und Übertragung kürzer aus.",
      kopf: ["Klausel", "Was hineingehört", "Typische Lücke"],
      zeilen: [
        ["Gesellschaft", "Name wie im Register, Bundesstaat, Datum, Zweck, Registered Agent", "Der Name weicht vom Register ab"],
        ["Gesellschafter", "Name, Anschrift und Beteiligung in Prozent", "Anteile fehlen oder ergeben zusammen keine hundert Prozent"],
        ["Einlagen", "Betrag, Datum, Geld oder Sachwert, Nachschüsse", "Einlage und Darlehen sind nicht getrennt"],
        ["Leitung", "Durch die Gesellschafter oder durch benannte Manager", "In Florida genügt das Wort „Managing Member“ nicht für eine Leitung durch Manager"],
        ["Vertretung", "Wer unterzeichnet und wann zwei Unterschriften nötig sind", "Keine Vertretung bei Krankheit oder Reise"],
        ["Stimmen", "Gewicht der Stimmen, Mehrheiten, einstimmige Beschlüsse", "Zwei gleiche Hälften ohne Weg aus dem Patt"],
        ["Gewinn", "Verteilung, Zeitpunkt der Ausschüttung, Rücklagen", "Verteilung nicht genannt; dann gilt das Gesetz"],
        ["Steuern", "US-Einordnung, Zuständigkeit für Erklärungen und Unterlagen", "Text für eine Partnerschaft, obwohl es nur einen Gesellschafter gibt"],
        ["Übertragung", "Zustimmung, Vorkaufsrecht, Bewertung der Anteile", "Kein Verfahren für den Preis"],
        ["Tod und Krankheit", "Nachfolger mit Namen, Übergang der Leitung", "Kein Nachfolger benannt"],
        ["Änderung", "Nötige Mehrheit, Schriftform, Nummer und Datum der Fassung", "Mündliche Änderungen sind nicht ausgeschlossen"],
        ["Auflösung", "Auslöser, Verantwortlicher, Reihenfolge der Zahlungen", "Verweis auf das Recht eines anderen Bundesstaats"],
      ],
      fuss: [
        "Nicht alles ist verhandelbar: In Delaware, Florida und Wyoming bleibt der Grundsatz von Treu und Glauben bestehen, auch wenn das Dokument etwas anderes sagt.",
      ],
    },
    {
      typ: "tabelle", id: "ohne", h2: "Was ohne eigene Regelung gilt",
      lead: "Fehlt eine Klausel, füllt das LLC-Gesetz die Lücke. Bei Leitung und Gewinn kommen die drei Bundesstaaten zu verschiedenen Ergebnissen.",
      kopf: ["Frage", "Delaware", "Florida", "Wyoming"],
      zeilen: [
        ["Wer leitet?", "Die Gesellschafter; mehr als die Hälfte der Gewinnanteile genügt", "Die Gesellschafter; Stimmen nach Gewinnanteil", "Die Gesellschafter mit gleichen Rechten"],
        ["Wie wird ausgeschüttet?", "Nach dem Wert der Einlagen", "Nach dem Wert der Einlagen", "Zu gleichen Teilen je Gesellschafter"],
        ["Wer stimmt einer Änderung zu?", "Alle Gesellschafter", "Alle Gesellschafter", "Alle Gesellschafter"],
        ["Wann wird ein Erwerber Gesellschafter?", "Mit Zustimmung aller", "Mit Zustimmung aller", "Mit Zustimmung aller"],
        ["Was gilt, wenn der letzte Gesellschafter stirbt?", "Auflösung, wenn die Nachfolge nicht binnen neunzig Tagen geregelt ist", "Auflösung nach neunzig Tagen ohne Gesellschafter", "Auflösung nach neunzig Tagen ohne Gesellschafter"],
        ["Was sagt das Gesetz zu Unterlagen?", "Verzeichnis der Gesellschafter; elektronische Bücher sind zulässig", "Operating Agreement und Änderungen am Hauptbüro, Steuer- und Finanzunterlagen der letzten drei Jahre", "Gesellschafter dürfen die Unterlagen der LLC einsehen"],
      ],
      fuss: [
        "Beispiel: Ein Gesellschafter bringt 90.000 $ ein, der andere 10.000 $. Werden 20.000 $ ausgeschüttet, erhält der erste in Delaware und Florida 18.000 $, in Wyoming 10.000 $. Das gilt nur, solange nichts anderes vereinbart ist; in Wyoming kann auch die Verteilung in der US-Steuererklärung der LLC zählen.",
      ],
    },
    {
      typ: "fuerwider", id: "nutzen", h2: "Schriftliches Operating Agreement: Nutzen und Grenzen",
      lead: "Ein schriftliches Dokument lohnt sich auch dort, wo das Gesetz es nicht verlangt. Einiges leistet es aber nicht.",
      plus: {
        titel: "Das leistet die schriftliche Fassung",
        punkte: [
          "Sie belegt Eigentum und Vertretung gegenüber Instituten, Behörden und Käufern.",
          "Sie ersetzt die Regeln des Gesetzes durch Ihre eigenen.",
          "Sie benennt, wer die LLC nach Tod oder Krankheit weiterführt.",
          "Sie gibt den Gesellschaftern bei Streit einen gemeinsamen Maßstab.",
        ],
      },
      minus: {
        titel: "Das leistet sie nicht",
        punkte: [
          "Sie ersetzt weder die Eintragung noch den Jahresbericht beim Bundesstaat.",
          "Sie ändert die US-Steuereinordnung nicht; dafür gibt es Form 8832.",
          "Gegenüber Dritten, die auf das Register vertraut haben, geht in Florida und Wyoming die eingereichte Urkunde vor.",
          "Ein veralteter Stand belegt die falschen Anteile.",
        ],
      },
    },
    {
      typ: "etappen", id: "ablauf", h2: "Operating Agreement in sieben Schritten",
      lead: "Der richtige Zeitpunkt liegt rund um die Gründung: Dann sind sich die Gesellschafter einig, und die ersten Stellen fragen danach.",
      etappen: [
        { titel: "Bundesstaat bestimmen", dauer: "Vor der Gründung", text: "Er legt fest, welches LLC-Gesetz gilt und welche Regeln Ihre Klauseln ersetzen." },
        { titel: "Eckdaten sammeln", dauer: "Vor der Gründung", text: "Notieren Sie Gesellschafter, Anteile, Einlagen, Leitung und Nachfolger. Namen und Anschriften stehen genau so im Dokument wie im Pass und im Register." },
        { titel: "Lücken schließen", dauer: "Vor der Unterschrift", text: "Gehen Sie die zwölf Klauseln durch. Vergleichen Sie bei Leitung, Gewinn und Nachfolge, was das Gesetz sonst vorsieht." },
        { titel: "Steuerliche Folgen klären", dauer: "Vor der Unterschrift", text: "Ein Steuerberater im Wohnsitzland liest den Entwurf mit Blick auf Übertragung, Ausschüttung, Leitung und Haftung." },
        { titel: "Unterzeichnen", dauer: "Mit der Eintragung", text: "Alle Gesellschafter unterzeichnen mit Datum, bei Bedarf auch der Manager. Eine elektronische Unterschrift ist nach US-Bundesrecht nicht allein wegen ihrer Form unwirksam (15 U.S.C. § 7001)." },
        { titel: "Aufbewahren", dauer: "Auf Dauer", text: "Legen Sie das Dokument zu Gründungsurkunde und EIN-Bescheid, dazu alle früheren Fassungen. Florida verlangt das geltende Dokument und seine Änderungen am Hauptbüro der LLC." },
        { titel: "Aktuell halten", dauer: "Bei jeder Änderung", text: "Neue Gesellschafter, Anteile, Manager oder Namen halten Sie in einem nummerierten Nachtrag („Amendment“) fest. Alle, deren Zustimmung nötig ist, unterzeichnen." },
      ],
    },
    {
      typ: "paket", id: "mandat", h2: "Operating Agreement im Mandat",
      lead: `Das Operating Agreement gehört zu den Unterlagen, die wir mit der Gründung in Delaware, Florida oder Wyoming einholen. Sie nennen uns die Angaben zu Eigentum und Leitung. ${P.karteLead}`,
      paket: "global_struktur",
    },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Diese Seite erklärt die Grundlagen. Klauseln für mehrere Gesellschafter, Erbfälle oder Beteiligungen formuliert ein Anwalt mit eigener Zulassung.",
        "Die Gesetze der Bundesstaaten ändern sich. In Delaware gelten Änderungen grundsätzlich auch für bestehende LLCs (6 Del. C. § 18-1106). Prüfen Sie Ihr Dokument deshalb von Zeit zu Zeit.",
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Verwandte Beiträge",
      lead: "Das Operating Agreement steht zwischen Gründung, Konto und Steuer. Diese Beiträge gehen dort weiter.",
      eintraege: [
        { pfad: "/business/wissen/llc-gruenden", tag: "Gründung" },
        { pfad: "/business/wissen/llc-oder-gmbh", tag: "Rechtsform" },
        { pfad: "/business/wissen/us-bankkonto-unterlagen", tag: "Unterlagen" },
        { pfad: "/business/wissen/us-llc-wohnsitz-deutschland", tag: "Wohnsitz Deutschland" },
      ],
    },
  ],
  fragen: [
    { f: "Was ist ein Operating Agreement?", a: "Es ist der Gesellschaftsvertrag einer US-LLC. Darin steht, wem die Gesellschaft gehört, wer sie leitet, wie Gewinne verteilt werden, wer Anteile übernehmen darf und wer sie im Todesfall weiterführt. Das Dokument bleibt bei der Gesellschaft. In Delaware heißt es Limited Liability Company Agreement." },
    { f: "Ist ein Operating Agreement Pflicht?", a: "Das hängt vom Bundesstaat ab. New York verlangt ein schriftliches Operating Agreement spätestens neunzig Tage nach Einreichung der Articles. Auch Missouri verlangt eines. Delaware und Maine setzen einen Vertrag voraus, der auch mündlich oder stillschweigend bestehen kann. Florida und Wyoming verlangen keinen." },
    { f: "Braucht eine Single-Member LLC ein Operating Agreement?", a: "In Delaware, Florida und Wyoming schreibt das Gesetz keine schriftliche Fassung vor. In der Praxis brauchen Sie eine: US-Institute und Behörden wollen sehen, wem die LLC gehört und wer unterzeichnet. Außerdem regelt das Dokument die Nachfolge. Fehlt sie, wird eine LLC ohne Gesellschafter nach neunzig Tagen in der Regel aufgelöst." },
    { f: "Muss ein Operating Agreement notariell beurkundet werden?", a: "Nein, in Delaware, Florida und Wyoming genügt die Unterschrift der Gesellschafter. Das ist der große Unterschied zur GmbH, deren Gesellschaftsvertrag notarielle Form braucht. Verlangt eine Stelle im Ausland eine beglaubigte Unterschrift, lässt sich diese gesondert einholen." },
    { f: "Wo wird das Operating Agreement eingereicht?", a: "Nirgends. Beim Bundesstaat reichen Sie nur die Gründungsurkunde ein, also Certificate of Formation oder Articles of Organization. Das Operating Agreement bewahren Sie bei den Unterlagen der Gesellschaft auf und legen es vor, wenn ein Institut, eine Behörde oder ein Käufer danach fragt." },
    { f: "Was ist der Unterschied zwischen Operating Agreement und Articles of Organization?", a: "Die Articles of Organization gründen die LLC, werden beim Bundesstaat eingereicht und enthalten nur wenige Angaben. Das Operating Agreement regelt das Innere: Eigentum, Leitung, Gewinn und Nachfolge. Widersprechen sich beide, gilt in Florida und Wyoming unter den Gesellschaftern das Operating Agreement." },
    { f: "Wie ändere ich ein Operating Agreement?", a: "Mit einem schriftlichen Nachtrag, dem Amendment. Welche Mehrheit nötig ist, sagt das Operating Agreement selbst. Schweigt es, müssen in Delaware, Florida und Wyoming alle Gesellschafter zustimmen. Geben Sie jeder Fassung Nummer und Datum. Ändern sich auch Angaben in der Gründungsurkunde, kommt eine Einreichung beim Bundesstaat hinzu." },
    { f: "Was passiert ohne Operating Agreement?", a: "Dann gilt das LLC-Gesetz des Bundesstaats. In Delaware und Florida richtet sich die Ausschüttung nach dem Wert der Einlagen, in Wyoming erhält jeder Gesellschafter den gleichen Teil. Für neue Gesellschafter und Änderungen ist die Zustimmung aller nötig. Nach außen fehlt ein Beleg, wem die LLC gehört." },
  ],
  paket: "global_struktur",
  weiter: ["/business/us-firmengruendung", "/business/us-geschaeftskonto", "/business/ein-itin", "/business/bundesstaaten"],
  quellen: [
    QUELLEN.de,
    QUELLEN.fl,
    QUELLEN.wy,
    QUELLEN.ny,
    QUELLEN.ca,
    QUELLEN.mo,
    QUELLEN.me,
    Q.smllc,
    Q.cdd,
    QUELLEN.bfh,
  ],
};

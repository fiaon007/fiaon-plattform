// ═══════════════════════════════════════════════════════════════════════════
// Privat-Ratgeber: Was seit dem 1. Januar 2027 verjährt ist (01.01.2027, E-698)
// ═══════════════════════════════════════════════════════════════════════════
// Löst „Warum der 31. Dezember 2026 jetzt zählt“ vom 27.10.2026 ab (alte Adresse → 301, fiaon-ratgeber-neufassungen.ts).
// Quellen am 01.01.2027 im Wortlaut gelesen: §§ 187, 195, 197, 199, 203, 204, 212, 214, 217, 497 BGB, §§ 167, 339, 692, 694, 700 ZPO,
// § 37a BDSG (gesetze-im-internet.de), Justiz NRW „Hinweise zur Verjährung von Ansprüchen“.
// Der 31.12.2026 war ein Donnerstag: § 193 BGB verschiebt nichts. Neubeginn nach § 212 BGB läuft ab dem Folgetag, nicht ab Jahresende.
import type { RatgeberNeufassung } from "../fiaon-ratgeber-neufassungen";

export const VERJAEHRUNG_2027: RatgeberNeufassung = {
  alterSlug: "verjaehrung-bei-inkasso-warum-der-31-dezember-2026-jetzt-zaehlt",
  slug: "verjaehrung-2027-welche-forderungen-seit-januar-verjaehrt-sind",
  titel: "Seit 1. Januar 2027 verjährt: Welche Forderungen aus 2023 Sie ablehnen dürfen",
  untertitel: "Rechnungen und Beiträge aus 2023 sind im Regelfall mit dem Jahreswechsel verjährt. Sie müssen sich aber darauf berufen. Und es gibt fünf Fälle, in denen die Frist noch läuft.",
  teaser: "Inkassobrief zu einer Rechnung aus 2023? So prüfen Sie in sechs Schritten, ob sie seit dem 1. Januar 2027 verjährt ist, und was Sie dann schreiben.",
  keyword: "Verjährung 2027",
  schlagworte: ["Verjährung 2027", "Inkasso", "Forderung verjährt", "Mahnbescheid", "§ 214 BGB", "SCHUFA"],
  metaTitel: "Verjährung 2027: Forderungen aus 2023 prüfen",
  metaBeschreibung: "Forderungen aus 2023 sind seit dem 1. Januar 2027 im Regelfall verjährt. Mit Tabelle, Rechenbeispiel, fünf Ausnahmen und einem Mustertext für Ihre Antwort.",
  faq: [
    { frage: "Welche Forderungen sind seit dem 1. Januar 2027 verjährt?", antwort: "Im Regelfall alle, die 2023 fällig wurden und für die der Gläubiger Sie damals kannte. Die Frist von drei Jahren beginnt mit dem Schluss des Jahres 2023 und endet mit dem 31. Dezember 2026 (§§ 195, 199 BGB). Ausnahmen gibt es bei Mahnbescheid, Zahlung oder Anerkenntnis, Verhandlungen, Verbraucherkrediten und Titeln." },
    { frage: "Muss ich auf eine verjährte Forderung überhaupt antworten?", antwort: "Auf einen Inkassobrief sollten Sie einmal schriftlich antworten und sich auf die Verjährung berufen. Auf einen Mahnbescheid vom Gericht müssen Sie reagieren: Ohne Widerspruch kann ein Vollstreckungsbescheid folgen, auch wenn die Forderung verjährt war." },
    { frage: "Ich habe nach dem 1. Januar gezahlt. Bekomme ich das Geld zurück?", antwort: "In der Regel nicht. Was auf einen verjährten Anspruch gezahlt wurde, kann nicht zurückgefordert werden, auch wenn Sie von der Verjährung nichts wussten (§ 214 Abs. 2 BGB). Prüfen Sie deshalb vor der ersten Überweisung." },
    { frage: "Der Mahnbescheid kam erst im Januar 2027. Ist das zu spät?", antwort: "Nicht unbedingt. Ging der Antrag noch im Dezember beim Gericht ein und wird der Bescheid demnächst zugestellt, zählt der Tag des Eingangs (§ 167 ZPO). Widersprechen Sie fristgerecht und lassen Sie sich das Datum des Antrags nennen." },
    { frage: "Stoppt eine Mahnung die Verjährung?", antwort: "Nein. Eine Mahnung und ein Inkassobrief hemmen die Verjährung nicht, auch nicht per Einschreiben. Das Gesetz verlangt dafür zum Beispiel eine Klage oder einen zugestellten Mahnbescheid (§ 204 BGB)." },
    { frage: "Verschwindet mein SCHUFA-Eintrag, wenn die Forderung verjährt ist?", antwort: "Nicht von selbst. Für gespeicherte Einträge gelten eigene Fristen, die mit der Verjährung nichts zu tun haben. Ob ein Eintrag zu Recht dort steht, sehen Sie in der kostenlosen Datenkopie nach Art. 15 DSGVO." },
  ],
  inhalt: `Ein Inkassobüro verlangt 348 Euro: zwölf Monatsbeiträge für ein Fitnessstudio, das Sie 2023 zuletzt von innen gesehen haben. Dazu Zinsen und Gebühren. Viele zahlen so einen Brief, weil sie ihre Ruhe wollen.

Im Januar 2027 ist das oft ein Fehler. Forderungen aus dem Jahr 2023 sind im Regelfall mit dem 31. Dezember 2026 verjährt. Seit dem 1. Januar 2027 dürfen Sie die Zahlung verweigern, auch wenn die Rechnung damals richtig war.

Von selbst passiert das nicht. Sie müssen sich auf die Verjährung berufen, und Sie sollten vorher wissen, ob die Frist bei Ihnen wirklich abgelaufen ist. Beides geht mit Unterlagen, die Sie zu Hause haben.

## Welche Jahrgänge jetzt verjährt sind

Die normale Frist beträgt drei Jahre (§ 195 BGB). Sie beginnt erst mit dem Schluss des Jahres, in dem die Forderung entstanden ist und der Gläubiger wusste, wer ihm das Geld schuldet (§ 199 Abs. 1 BGB). Deshalb enden so viele Fristen an Silvester.

| Forderung fällig geworden im Jahr | Frist beginnt mit Ablauf des | Frist endet mit Ablauf des | Stand heute |
|---|---|---|---|
| 2021 | 31. Dezember 2021 | 31. Dezember 2024 | verjährt |
| 2022 | 31. Dezember 2022 | 31. Dezember 2025 | verjährt |
| 2023 | 31. Dezember 2023 | 31. Dezember 2026 | seit 1. Januar 2027 verjährt |
| 2024 | 31. Dezember 2024 | 31. Dezember 2027 | noch nicht verjährt |
| 2025 | 31. Dezember 2025 | 31. Dezember 2028 | noch nicht verjährt |

Es kommt auf das Jahr an, in dem der Gläubiger das Geld verlangen konnte. Das Datum der Mahnung spielt keine Rolle. Wurde eine Rechnung vom Dezember 2023 erst im Januar 2024 fällig, gehört sie ins Jahr 2024 und verjährt ein Jahr später.

Kannte der Gläubiger Sie nicht und konnte er Ihren Namen auch nicht ohne Weiteres herausfinden, beginnt die Frist später. Nach zehn Jahren ist in den meisten Fällen trotzdem Schluss (§ 199 Abs. 4 BGB).

Den Ablauftag für Ihre Rechnung nennt Ihnen der [Verjährungs-Prüfer](/werkzeuge/verjaehrung).

## Das Beispiel nachgerechnet

Zurück zum Fitnessstudio. Der Vertrag lief von Juli 2023 bis Juni 2024, der Beitrag war jeden Monat fällig: zwölf Mal 29 Euro, zusammen 348 Euro. Das Inkassobüro verlangt alles in einer Summe. Für die Verjährung zählt aber jeder Beitrag einzeln.

- **Juli bis Dezember 2023:** sechs Beiträge, 174 Euro. Verjährt seit dem 1. Januar 2027.
- **Januar bis Juni 2024:** sechs Beiträge, 174 Euro. Diese Forderung läuft noch bis zum 31. Dezember 2027.

Wer hier nur „verjährt“ schreibt, liegt zur Hälfte falsch. Wer die ganze Summe überweist, zahlt 174 Euro, die niemand mehr durchsetzen könnte. Mit der Hauptforderung verjähren auch die Zinsen und Nebenkosten, die an ihr hängen (§ 217 BGB). Verlangen Sie deshalb eine Aufstellung, in der jeder Monat mit Betrag und Fälligkeit steht.

## Fünf Fälle, in denen die Frist noch läuft

Bevor Sie sich auf die Verjährung berufen, gehen Sie diese Liste durch. Trifft ein Punkt zu, sieht die Rechnung anders aus.

- **Der Mahnbescheid wurde im Dezember beantragt.** Ein zugestellter Mahnbescheid hemmt die Verjährung (§ 204 Abs. 1 Nr. 3 BGB). Kommt er demnächst nach dem Antrag, zählt schon der Tag, an dem der Antrag beim Gericht einging (§ 167 ZPO). Ein Antrag vom 30. Dezember kann also reichen, auch wenn der gelbe Umschlag erst im Januar bei Ihnen liegt. Die Justiz in Nordrhein-Westfalen meldet zum Jahresende Hochbetrieb in ihren Mahnabteilungen; an einzelnen Tagen gehen dort Tausende Anträge ein. Rechnen Sie in den nächsten Wochen mit Post.
- **Sie haben etwas gezahlt oder die Schuld anerkannt.** Eine Rate, eine Zinszahlung oder ein Schreiben, in dem Sie die Schuld anerkennen, startet die Frist neu (§ 212 Abs. 1 BGB). Die neuen drei Jahre laufen dann ab dem Tag danach. Ein Beispiel: Am 14. März 2025 haben Sie 20 Euro überwiesen. Die Frist endet jetzt am 14. März 2028.
- **Sie haben verhandelt.** Solange beide Seiten über die Forderung sprechen, steht die Uhr. Nach dem Ende der Gespräche bleiben dem Gläubiger mindestens drei Monate (§ 203 BGB).
- **Es geht um einen Verbraucherkredit.** Bei einem Ratenkredit ist die Verjährung ab dem Verzug gehemmt, längstens zehn Jahre (§ 497 Abs. 3 BGB). Die Tabelle oben hilft Ihnen hier nicht.
- **Es gibt einen Titel.** Steht die Forderung in einem rechtskräftigen Urteil oder Vollstreckungsbescheid, verjährt sie erst nach dreißig Jahren (§ 197 Abs. 1 BGB).

Eine Mahnung fehlt in dieser Liste mit Absicht. Mahnungen und Inkassobriefe halten die Frist nicht an, egal wie viele kommen.

## So lehnen Sie die Zahlung ab

1. **Sehen Sie sich den Umschlag an.** Gelb und vom Gericht heißt: Es läuft eine Frist von zwei Wochen. Lesen Sie dann zuerst den nächsten Abschnitt.
2. **Suchen Sie das Fälligkeitsdatum.** Es steht auf der Rechnung oder im Vertrag. Fehlt es im Inkassobrief, fragen Sie schriftlich danach.
3. **Prüfen Sie Ihre Zahlungen seit 2024.** Haben Sie irgendwann eine Rate überwiesen oder eine Vereinbarung unterschrieben? Suchen Sie im Kontoauszug nach dem Namen des Gläubigers und des Inkassobüros.
4. **Fragen Sie nach einem Titel.** Gibt es einen, muss das Inkassobüro ihn benennen können: Gericht, Aktenzeichen, Datum.
5. **Schreiben Sie die Einrede.** Zwei Absätze genügen, der Mustertext steht gleich darunter.
6. **Heben Sie alles auf.** Brief, Antwort, Sendebeleg. Alte Forderungen werden gern weiterverkauft, und dann schreibt Ihnen das nächste Büro.

Ein Text, den Sie übernehmen können:

> Zu Ihrem Aktenzeichen [Nummer]: Ich berufe mich auf die Verjährung und verweigere die Zahlung (§ 214 Abs. 1 BGB). Die Forderung erkenne ich nicht an. Falls Ihnen ein Titel vorliegt, senden Sie mir bitte eine Kopie. Andernfalls bestätigen Sie mir bitte schriftlich, dass Sie den Vorgang geschlossen haben.

Betrifft die Verjährung nur einen Teil, nennen Sie die Monate und den Betrag, auf die sich Ihre Einrede bezieht. Beim Formulieren hilft Ihnen der Helfer für die [Inkasso-Antwort](/werkzeuge/inkasso-antwort).

Überweisen Sie nichts, um guten Willen zu zeigen. Was Sie auf eine verjährte Forderung zahlen, bekommen Sie nicht zurück, auch wenn Sie von der Verjährung nichts wussten (§ 214 Abs. 2 BGB).

## Wenn der gelbe Umschlag kommt

Ein Mahnbescheid sieht nach Urteil aus, ist aber keines. Das Gericht hat nicht geprüft, ob die Forderung besteht, und der Bescheid muss das auch sagen (§ 692 Abs. 1 ZPO). Ob sie verjährt ist, prüft dort ebenfalls niemand für Sie.

Sie haben zwei Wochen ab Zustellung, um zu widersprechen. Das Formular liegt bei. Kreuzen Sie an, dass Sie dem Anspruch insgesamt oder zum Teil widersprechen, und schicken Sie es ans Gericht zurück. Was auf dem Formular wohin gehört, zeigt Ihnen der Helfer zum [Mahnbescheid](/werkzeuge/mahnbescheid).

Haben Sie die zwei Wochen verpasst, widersprechen Sie trotzdem sofort. Solange der Vollstreckungsbescheid noch nicht verfügt ist, zählt Ihr Widerspruch (§ 694 ZPO). Ist er schon da, bleiben zwei Wochen für den Einspruch (§§ 700, 339 ZPO).

Das ist der Punkt, an dem aus einer verjährten Forderung wieder eine echte wird. Wer den Umschlag liegen lässt, kann am Ende dreißig Jahre lang für 174 Euro haften, die er nie hätte zahlen müssen.

## Was die Verjährung für Ihre SCHUFA bedeutet

Die Angst vor einem Eintrag ist der häufigste Grund, warum Menschen alte Forderungen doch bezahlen. Das Gesetz setzt hier Grenzen. Ohne Titel und ohne Ihr Anerkenntnis darf eine offene Forderung nur dann in einen Auskunftei-Score einfließen, wenn Sie mindestens zweimal schriftlich gemahnt wurden, die erste Mahnung mindestens vier Wochen zurückliegt, Sie vorher auf eine mögliche Meldung hingewiesen wurden und Sie die Forderung nicht bestritten haben (§ 37a Abs. 3 BDSG). Für Verträge, die wegen Zahlungsrückstand fristlos gekündigt werden können, gilt eine eigene Regel.

Ihr schriftlicher Widerspruch hat also Gewicht. Schreiben Sie ihn, bevor die zweite Mahnung kommt, und bewahren Sie den Nachweis auf.

Steht schon ein Eintrag in Ihrer Auskunft, löscht ihn die Verjährung nicht. Für ihn gelten eigene Speicherfristen. Wie beides zusammenhängt, lesen Sie im Beitrag [Verjährung und SCHUFA-Eintrag](/ratgeber/schufa-eintrag-verjaehrung).

## Was FIAON dabei übernimmt

Wer einen alten Inkassobrief hat, hat oft drei. FIAON macht daraus eine geordnete Akte: Sie fordern Ihre kostenlose Datenkopie bei SCHUFA, KSV1870 oder CRIF an, FIAON erklärt Ihnen jeden Eintrag darin, bereitet die passenden Schreiben vor und versendet sie. Fristen und Antworten sehen Sie in Ihrem Kundenbereich. Den [Antrag](/antrag) füllen Sie in rund fünf Minuten aus.

Wollen Sie wissen, wie Ihre Lage insgesamt aussieht, zeigt es die [Bonitätsauswertung](/bonitaetsauskunft): mit Haushaltsrechnung, Ampel und einem Plan, was zuerst dran ist.

## Was nicht geht

Eine Forderung aus 2024 oder 2025 wird durch den Jahreswechsel nicht verjährt. Ist sie berechtigt, bleibt sie offen, und ein realistischer [Ratenplan](/werkzeuge/ratenplan) ist der bessere Weg als Schweigen.

FIAON verspricht keine Löschung und führt keine Prozesse. Läuft eine Gerichtsfrist und Sie sind unsicher, holen Sie sich noch in derselben Woche anwaltlichen Rat oder gehen Sie zu einer anerkannten Schuldnerberatung.

## Das Wichtigste in drei Sätzen

Forderungen, die 2023 fällig wurden, sind im Regelfall seit dem 1. Januar 2027 verjährt, und Sie dürfen die Zahlung verweigern. Prüfen Sie vorher, ob ein Mahnbescheid, eine Zahlung, Verhandlungen, ein Kredit oder ein Titel die Frist verlängert haben. Kommt Post vom Gericht, widersprechen Sie innerhalb von zwei Wochen, denn die Verjährung prüft dort niemand von sich aus.

## Quellen

- [Bürgerliches Gesetzbuch § 195, regelmäßige Verjährungsfrist (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__195.html)
- [Bürgerliches Gesetzbuch § 199, Beginn und Höchstfristen (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__199.html)
- [Bürgerliches Gesetzbuch § 197, dreißigjährige Frist (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__197.html)
- [Bürgerliches Gesetzbuch § 203, Hemmung bei Verhandlungen (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__203.html)
- [Bürgerliches Gesetzbuch § 204, Hemmung durch Rechtsverfolgung (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__204.html)
- [Bürgerliches Gesetzbuch § 212, Neubeginn der Verjährung (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__212.html)
- [Bürgerliches Gesetzbuch § 214, Wirkung der Verjährung (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__214.html)
- [Bürgerliches Gesetzbuch § 217, Nebenleistungen (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__217.html)
- [Bürgerliches Gesetzbuch § 497, Verzug beim Verbraucherdarlehen (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bgb/__497.html)
- [Zivilprozessordnung § 167, Rückwirkung der Zustellung (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/zpo/__167.html)
- [Zivilprozessordnung § 692, Inhalt des Mahnbescheids (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/zpo/__692.html)
- [Zivilprozessordnung § 694, Widerspruch (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/zpo/__694.html)
- [Zivilprozessordnung § 339, Einspruchsfrist (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/zpo/__339.html)
- [Bundesdatenschutzgesetz § 37a, Scoring (Abruf 01.01.2027)](https://www.gesetze-im-internet.de/bdsg_2018/__37a.html)
- [Justiz Nordrhein-Westfalen: Hinweise zur Verjährung von Ansprüchen (Abruf 01.01.2027)](https://www.justiz.nrw/JM/online_verfahren_projekte/agm/Aktuelles_Im_Mahnverfahren/verjaehrung)`,
};

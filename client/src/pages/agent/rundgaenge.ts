// ═══════════════════════════════════════════════════════════════════════════
// DIE RUNDGÄNGE — was jeder Raum über sich selbst erzählt
//
// Justin (24.08.2026): „Jede Seite soll eine Einführung geben und genauestens
// beschreiben, wofür was ist, wie was geht — und mach es realitätsnah.“
//
// ── WIE DIESE TEXTE GESCHRIEBEN SIND ───────────────────────────────────────
// Nicht als Beschriftung („Hier siehst du deine Kunden“), sondern als das,
// was ein erfahrener Kollege am ersten Tag neben dir sagen würde: wofür der
// Raum da ist, was die Zahl bedeutet, und was man damit MACHT. Jeder Schritt
// beantwortet drei Fragen — Was ist das? Wofür brauche ich es? Was tue ich
// jetzt damit?
//
// Der `tipp` ist bewusst knapp und aus dem Alltag. Wenn ein Schritt keinen
// echten Praxishinweis hat, bleibt er leer — erfundene Weisheit ist schlimmer
// als keine.
//
// ── WÄHLER (ziel) ──────────────────────────────────────────────────────────
// Findet der Wähler nichts (leerer Raum, Element noch nicht geladen), zeigt
// der Rundgang die Karte einfach mittig ohne Scheinwerfer. Ein Rundgang darf
// nie an einem fehlenden Element hängen bleiben.
//
// Kunden werden gesiezt, Mitarbeiter geduzt — auch hier.
// ═══════════════════════════════════════════════════════════════════════════
import type { RundgangSchritt } from "@/components/agent/Rundgang";
// E-556 (08.12.2026): Die Global-Schritte holen Produktname und feste Sätze aus der einen Quelle (Sprachleitfaden E-510,
// shared/fiaon-global-saetze.ts) — nie abgetippt. Die Datei bindet nur zwei Blätter ein (Firmendaten, Preisquelle): kein Kreis.
import { FESTE_SAETZE, WEITERE_SAETZE } from "@shared/fiaon-global-saetze";
// 26.09.2026 (E-243) · E-252 (28.09.2026): Die Auskunft-Preise stehen nicht mehr im Rundgang — der
// Auskunft-Rundgang ist auf einen Satz je Schritt gekürzt; die Preise zeigt die Seite selbst.

// ── E-556 (08.12.2026): Bausteine für die Global-Schritte ──────────────────
/** Der erste Satz eines festen Wortlauts (z. B. S2 ohne „Jede Unterlage …“) — geholt, nicht abgetippt. */
const ersterSatz = (t: string): string => `${t.split(". ")[0].replace(/\.$/, "")}.`;
/** „Ihre US-Gesellschaft — mit aktiver Betreuung“ — das eine Produkt seit E-509/E-510 (13.11.2026). */
const GL_PRODUKT = WEITERE_SAETZE.PRODUKTNAME.de;
/** Konto, Karte, Finanzierung: der erste Satz von S2 (so steht er im Team-Leitfaden). */
const GL_ANTRAG = ersterSatz(FESTE_SAETZE.S2.de);
/** Finanzierung (Deutschland, Österreich, Schweiz — Österreich seit E-576): S5-C — E-556 Runde 2, statt „Die Bank/Das Institut entscheidet“ (Team-Leitfaden Abschnitt 9). */
const GL_FINANZ = FESTE_SAETZE["S5-C"].de;
/** Steuern: S10. */
const GL_STEUER = FESTE_SAETZE.S10.de;
// E-576 (17.12.2026): „Österreich: S17“ (GL_AT) entfällt — Klienten aus Österreich hören dieselben Sätze wie in Deutschland.
/** Schweiz, Konto und Karte: KONTO-CH. */
const GL_CH = WEITERE_SAETZE["KONTO-CH"].de;
/** „Alle Beträge sind Endpreise.“ — der erste Satz von HONORAR-SCHLUSS (statt „Festpreis“/„Einmalpreis“). */
const GL_ENDPREIS = ersterSatz(WEITERE_SAETZE["HONORAR-SCHLUSS"].de);
/** Statt „Team vor Ort“: UEBERGANG-EINREICHUNG. */
const GL_EINREICHUNG = WEITERE_SAETZE["UEBERGANG-EINREICHUNG"].de;
/** Der Honorarrechner — derselbe Pfad wie verkaufPfad() in shared/fiaon-global-verkauf.ts (dort hängt der Vertragsmotor
 *  dran, darum hier nicht eingebunden). */
const GL_HONORARRECHNER = "fiaon.com/business/start";

export const RUNDGANG_PIPELINE: RundgangSchritt[] = [
  {
    titel: "Hier verdienst du dein Geld.",
    text: "Die Pipeline ist dein Arbeitsraum für alles, was gerade Geld bringt: Menschen, die "
      + "sich gemeldet haben, die einen Antrag offen haben, die eine Zahlung angekündigt haben — "
      + "und seit dem 08.09. auch deine eigenen Kunden, deren nächste Rate fällig geworden ist. "
      + "Du arbeitest sie von oben nach unten ab — die Reihenfolge macht das System, nicht du. "
      + "Sie heißt Hitze. Ganz oben steht nur, was genau JETZT eine Uhrzeit hat: ein Termin in den "
      + "nächsten 15 Minuten, ein Rückruf, der gerade fällig ist. Direkt danach die Sofort-Spur: jeder "
      + "Antrag und jede Zahlungsmeldung der letzten 24 Stunden, die seither niemand angerufen hat — der "
      + "neueste zuerst, die Karte sagt „Neu · Antrag vor 12 Min“. Wer zahlt, zahlt fast immer in den "
      + "ersten drei Tagen; der erste Tag entscheidet. Danach Zusagen und Termine von heute, fällige "
      + "Rückrufe und das frischeste Ereignis — Minuten schlagen Tage. Eine gestern fällige Rate steht deshalb neben einem "
      + "gestrigen Antrag, eine drei Wochen alte Rate hinter beiden. Das ist Absicht: Wird eine "
      + "Rate in den ersten Tagen angesprochen, zahlen 18,6 %; nach der fünften Mahnstufe nur "
      + "noch 3,4 %. Leads ohne Antrag kommen erst, wenn nichts Heißes mehr da ist. "
      // E-IT-A (08.10.2026) mitgezogen: Rotation in „Wieder dran".
      + "Rechts unter „Wieder dran“ rotiert die Liste: Innerhalb gleicher Dringlichkeit steht vorn, wen am längsten "
      + "niemand versucht hat — wen du gerade bearbeitet hast (heute oder am vorigen Werktag), steht am nächsten Tag "
      + "nicht wieder oben, auch nicht mit frischem Antrag — er rückt hinter alle, die nicht gerade dran waren. Nach vorn "
      + "holt ihn nur eine feste Zeit: Termin heute, fälliger Rückruf, eine Zusage, deren Tag seither erreicht ist.",
    tipp: "Wer morgens die Pipeline leerarbeitet und erst danach in andere Räume geht, hat den besten Monat.",
  },
  {
    // 08.09.2026 mitgezogen (E-165): der neue Grund, aus dem jemand hier steht.
    titel: "„Rate fällig“ heißt: dein Kunde, nicht dein Schuldner.",
    text: "Steht auf der Karte „Rate fällig seit X Tagen“, ist das ein Mensch, der schon einmal "
      + "bezahlt hat und dessen nächste Rate jetzt dran ist. Bis zum 08.09. tauchte er in keiner "
      + "Liste auf — 213 solcher Kunden mit zusammen 16.943 € lagen still. Jetzt kommt er zu dir, "
      + "und zwar zu dir persönlich, weil du sein Betreuer bist.",
    tipp: "Der Leitfaden dazu ist der weiche Reaktivierungs-Weg, kein Inkasso-Ton. Holst du die Rate zurück, gehören dir 50 % davon.",
  },
  {
    ziel: ".pi-fokus-karte",
    titel: "Die Karte oben ist dein nächster Anruf.",
    text: "Sie zeigt dir, wer dran ist, in welcher Lage der Mensch steckt und was dich das Gespräch "
      + "wert ist: den Vertragswert über zwölf Raten und deine Provision daraus. Der Satz darunter "
      + "sagt dir in einem Zug, warum genau dieser Mensch jetzt oben steht. Die kleine Zeile über dem Namen "
      + "sagt, wie heiß er ist — „Antrag vor 12 Min · noch ohne Anruf“ ist das Beste, was dir passieren kann. "
      // E-391 (16.10.2026) mitgezogen: Die große Karte wählt über beide Reihen.
      + "Sie kommt aus BEIDEN Reihen, der dringendste Mensch zuerst: eine Uhrzeit jetzt, ein Antrag von heute, "
      + "„Zahlung prüfen“, ein Termin heute oder ein fälliger Rückruf schlagen einen Lead ohne Antrag — egal, ob links oder rechts.",
    tipp: "Lies den Satz einmal laut, bevor du wählst. Dann weißt du im ersten Moment des Gesprächs, worum es geht. "
      + "Tippst du selbst eine Karte an, bleibt sie oben; während eines Anrufs und bei offener Akte wechselt die große Karte nicht.",
  },
  {
    // E-567 (21.12.2026): Vorher Knopf „Starten“ → nachher „Akte öffnen“ (so heißt er jetzt).
    ziel: ".pi-starten",
    titel: "„Akte öffnen“ — dort passiert alles.",
    text: "Früher standen hier sieben Knöpfe nebeneinander. Jetzt gibt es einen: „Akte öffnen“. Er öffnet die "
      + "Kundenakte. Darin findest du anrufen, die Unterlagen, den Termin, den Versand und am Ende "
      + "das Ergebnis — alles an einer Stelle, in der richtigen Reihenfolge für genau diese Lage.",
    tipp: "Die Akte bleibt während des Telefonats offen — und das Telefon bleibt dran, auch wenn du im Office die Seite wechselst. Ändert sich etwas — Adresse, E-Mail, Paket — trägst du es sofort ein.",
  },
  {
    // E-567 (21.12.2026): die neue Akte (Cockpit) — Kopf mit allen Wegen und „Als Nächstes“. Ohne `ziel`: steht nur in der offenen Akte.
    titel: "Die Akte zeigt dir zuerst den einen nächsten Schritt.",
    text: "Oben stehen Name, Stand und alle Wege zum Kunden: Anrufen, WhatsApp, E-Mail, Termin. In der dunklen Karte "
      + "„Als Nächstes“ steht genau ein Schritt – mit dem passenden Knopf.",
  },
  {
    // E-567 (21.12.2026): die vier Zahlen im Kopf der Akte. Ohne `ziel`.
    titel: "Vier Zahlen, ein Blick.",
    text: "Stufe, Bezahlt, Bonität, Unterlagen. Tipp eine Zahl an: Stufe öffnet den Leitfaden, Bezahlt das Geld, Bonität die Ampel, "
      + "Unterlagen die Dokumente. A heißt Zahlung gemeldet, B Antrag ohne Zahlung, C noch kein Antrag.",
  },
  {
    // E-567 (21.12.2026): die fünf Reiter der Akte. Ohne `ziel`.
    titel: "Fünf Reiter – alles hat seinen Platz.",
    text: "Überblick, Antrag & Daten, Geld, Gespräche & Mails, Dokumente. Wechsle ruhig hin und her: Was du halb getippt hast, "
      + "bleibt stehen. Der Zurück-Knopf im Browser führt zum vorigen Reiter.",
  },
  {
    // E-567 (21.12.2026): „Ergebnis eintragen“ im Überblick. Ohne `ziel`.
    titel: "Nach dem Gespräch: Ergebnis eintragen.",
    text: "Im Überblick unter „Ergebnis eintragen“. Unter den meisten Knöpfen steht, wann der Mensch wieder dran ist. Ein Tipp – fertig.",
  },
  {
    // E-580 (17.12.2026, Meeting 14.12.): „Nicht mehr kontaktieren“ in der Akte (ohne `ziel`: sie steht erst in einer offenen Akte).
    titel: "Will jemand keinen Kontakt mehr? „Nicht mehr kontaktieren“ mit Grund.",
    text: "Oben in der Akte, unter dem Kopf, steht „Nicht mehr kontaktieren“. Wähl den Grund (zum Beispiel keine Rückmeldung, psychische "
      + "Belastung) und schreib ihn in einem Satz dazu. Danach steht dort rot der Grund mit Datum und deinem Namen: Der Mensch fällt aus "
      + "Anruflisten und Nachschub, bekommt keine werbenden Mails und keine WhatsApp mehr. Gelöscht oder deaktiviert wird niemand — Verträge, "
      + "Rechnungen und Zahlungen laufen weiter.",
    tipp: "Aufheben kann nur die Leitung, mit Grund. Bei einem zahlenden Kunden bleibt er in deinen Listen (nur keine Werbung mehr).",
  },
  {
    // 11.09.2026 (E-184, Team-Feedback 3): Zustimmungen gibt nur der Kunde — der Weg dorthin per Mail oder WhatsApp.
    titel: "Zustimmungen gibt nur der Kunde — du schickst ihm den Weg.",
    text: "Fehlen AGB/Datenschutz, Bonitätsprüfung oder die Vertragsannahme, zeigt die Akte die Vertragslücke mit zwei "
      + "Knöpfen: „Zustimmungs-Link per E-Mail senden“ und „Per WhatsApp“. Der Link gilt 30 Tage; der Verlauf sagt "
      + "ehrlich, ob die Mail rausging. Bestätigt der Kunde, stellt das Haus die erste Rechnung von selbst und schickt "
      + "die Zahlungsdaten in deinem Namen — die Zahlungsdaten selbst kannst du immer senden, auch vor der Zustimmung.",
    // E-244 (26.09.2026): Knopf „Zahlungspflichtig annehmen" + Bestellübersicht auch über den Link.
    tipp: "Am Telefon: WhatsApp drücken, Nachricht abschicken, Kunde klickt die Kästchen. Fehlt die Vertragsannahme und steht "
      + "das Paket fest, heißt sein Knopf „Zahlungspflichtig annehmen“ – darüber sieht er Paket, Leistung, Monatsrate, zwölf "
      + "Monate Laufzeit, Gesamtbetrag und Kündigung. Steht kein Paket fest, kann er über den Link nur AGB und Bonitätsprüfung "
      + "bestätigen – den Vertrag schließt ihr dann über den Antrag.",
  },
  {
    // E-244 (26.09.2026, § 312j BGB): Justin: „ändere den Knopf auf zahlungspflichtig annehmen".
    titel: "Der Klick, der zahlt.",
    text: "Im Schritt „Vertrag“ sieht der Kunde seine Angaben (mit „Angaben ändern“ – ohne neue Prüfung zurück), darunter die "
      + "Bestellübersicht: Paket, Leistung, Rate, zwölf Monate fest, Gesamtbetrag, Überweisung, Kündigung. Erst „Zahlungspflichtig "
      + "annehmen“ schließt den Vertrag; „Weiter zum Vertrag“ in Schritt 5 bindet noch nicht. Die Haken allein reichen nicht: Bricht "
      + "der Kunde vor dem Knopf ab, steht in der Akte „Es fehlt: Zustimmung zum Vertrag“ — schick ihm dann den Zustimmungslink. Die "
      + "Bonitätsauskunft gehört nicht zum Paket: Das Paket wertet sie aus, beschaffen tun wir sie nur als Zusatz.",
    tipp: "Fragt der Kunde am Telefon, was er annimmt: genau die Zeilen der Übersicht vorlesen – nichts dazu versprechen.",
  },
  {
    // 24.08.2026, mit dem WhatsApp-Knopf zusammen angelegt. Justin: „Sowas muss
    // unbedingt mit aufgenommen werden für die Einführung — denke da IMMER mit."
    // Es gibt kein Ziel-Element, das immer da ist (der Knopf erscheint nur bei
    // offener Zahlung und vorhandener Nummer). Ohne `ziel` steht die Karte
    // mittig und erklärt trotzdem — besser als ein Scheinwerfer auf nichts.
    titel: "Zahlungsdaten auch per WhatsApp.",
    text: "Viele Menschen sagen im Gespräch „schicken Sie mir das bitte per WhatsApp“. Frag ruhig "
      + "selbst danach: „Darf ich Ihnen die Zahlungsdaten per WhatsApp UND per E-Mail schicken?“ Steht "
      + "eine Zahlung offen, findest du in der Akte einen grünen Knopf „Per WhatsApp“. Er öffnet "
      + "WhatsApp — am Rechner im Browser, am Telefon in der App — mit der fertigen Nachricht samt "
      + "Empfänger, IBAN und Verwendungszweck. Abschicken musst du selbst.",
    tipp: "Beides zu schicken zahlt sich aus: Die Mail ist der Beleg, WhatsApp wird gelesen. Jeder Versand steht danach im Verlauf der Akte.",
  },
  {
    // 25.08.2026, mit den Gesprächsangaben zusammen angelegt (AGENTS.md: keine
    // sichtbare Änderung ohne Abgleich mit den Rundgängen). Rückmeldung von
    // Daniel und Florentine aus dem Plattformtest.
    // E-567 (21.12.2026): Reiter „Sein Antrag“ → „Antrag & Daten“.
    titel: "Was du im Gespräch erfährst, gehört in die Akte.",
    text: "Im Reiter „Antrag & Daten“ steht oben rechts „Angaben nachtragen“. Dort trägst du ein, was "
      + "der Mensch dir am Telefon erzählt: Beruf, Einkommen, Miete, feste Ausgaben, offene "
      + "Verpflichtungen und wofür er den Rahmen braucht. Was im Monat übrig bleibt, rechnet das "
      + "System selbst aus — du siehst es schon beim Tippen.",
    tipp: "Zwei Minuten, die sich beim nächsten Anruf auszahlen: Der Kunde muss nichts wiederholen, und du weißt vor dem Wählen, worüber ihr sprecht.",
  },
  {
    // 08.10.2026 (E-IT-G, Punkt 14) mitgezogen: Geburtsdatum in drei Feldern, Speichern nur geänderter Felder,
    // Hinweis bei zwei Geburtsdaten. Ohne `ziel` — das Formular steht nur in der geöffneten Akte.
    // E-567 (21.12.2026): Reiter „Daten“ → „Antrag & Daten“.
    titel: "Stammdaten: Geburtsdatum in drei Feldern, gespeichert wird nur, was du änderst.",
    text: "Im Reiter „Antrag & Daten“ öffnet „Kunde bearbeiten“ das Formular — auch über jedes „… fehlt – jetzt nachtragen“ und über die "
      + "Vertragslücke. Das Geburtsdatum hat drei Felder: Tag · Monat · Jahr. Tipp einfach 17 11 63 — die Felder springen von selbst "
      + "weiter, „63“ wird sichtbar zu 1963, und darunter steht zum Gegenlesen „17. November 1963 · 62 Jahre“. Du kannst auch "
      + "„17.11.1963“ am Stück eintippen oder einfügen. Wäre der Kunde danach unter 18 oder über 94, fragt die Akte „stimmt das?“ — "
      + "nach „Stimmt so“ darfst du speichern. Gespeichert wird nur, was du geändert hast; das Geburtsdatum landet an der Person UND "
      + "an allen Bestellungen, mit altem und neuem Wert im Verlauf. Geht etwas nicht, sagt dir „Nicht gespeichert“ genau, warum.",
    tipp: "Steht oben „Geburtsdatum weicht ab“, tragen Person und Bestellungen verschiedene Daten — etwa weil der Kunde im Antrag "
      + "ein anderes angegeben hat (der Antrag überschreibt die Akte nicht). Lass dir den Ausweis zeigen und übernimm das richtige mit "
      + "einem Klick. Steht dort „Eine Bestellung trägt einen anderen Namen“, erst klären — womöglich zwei Menschen. Ein halb "
      + "gelöschtes Datum löscht nichts; ganz entfernen kann nur die Leitung. Auch „+ Kunde anlegen“ nimmt das Geburtsdatum in "
      + "denselben drei Feldern."
      // E-401 (4/6, 19.10.2026) mitgezogen: Anschrift, E-Mail und Telefon ändert Mara selbst (angaben_aendern).
      + " Schreibt der Kunde Mara seine neue Anschrift oder Nummer (von seiner gespeicherten Mail-Adresse oder Nummer), steht sie "
      + "schon drin — mit Vermerk „Mara hat einen Änderungswunsch bearbeitet“. Eine neue E-Mail-Adresse gilt erst nach seinem Klick "
      + "auf den Bestätigungslink."
      // E-401 Nachbesserung (19.10.2026): Absender-Prüfung, Stopp-Knopf, nur seine eigenen Angaben.
      + " Eine Mail ändert nur etwas, wenn Gmail bestätigt, dass sie wirklich von seiner Adresse kommt. Gilt die neue Anschrift erst "
      + "später oder gehört sie jemand anderem (Mutter, Sohn), ändert Mara nichts. War er es nicht, stoppt er die Änderung mit "
      + "dem Knopf in der Hinweis-Mail — dann steht „ACHTUNG“ in der Akte.",
  },
  {
    // 21.09.2026 (E-202): die Boni-Ampel im Kopf der Akte. Ohne `ziel` — sie
    // steht nur in der geöffneten Akte, nicht auf der Pipeline selbst.
    // E-567 (21.12.2026): Vorher „oben in der Akte … neben Stufe und Mandat“ → nachher die Zahl „Bonität“ im Kopf der Akte.
    titel: "Die Zahl „Bonität“: die Boni-Ampel.",
    text: "Jeder Kunde hat die Zahl „Bonität“ — FIAONs eigene Einschätzung seiner Lage aus fünf Teilen: "
      + "Adresse, Einkommen, Ausgaben, Schulden und SCHUFA, je bis 20 Punkte. Grün heißt „Gute Lage“, Gelb „Machbar“, "
      + "Rot „Erst aufräumen“ — vor dem Antrag gibt es Arbeit, genau dafür ist FIAON da. Tippst du sie an, siehst du jeden Teil "
      + "mit seiner Herkunft: aus dem Kontoauszug, aus der SCHUFA, aus dem Antrag oder „Annahme“, wenn noch nichts vorliegt. "
      + "Belege schlagen Angaben; ein harter Befund (etwa harte SCHUFA-Einträge oder mehr Ausgaben als Einnahmen) hält sie von Grün fern, zwei machen sie rot.",
    tipp: "„geschätzt“ hinter der Zahl heißt: Die Unterlagen fehlen noch — Kontoauszüge, Ausweis, Auskunft. Und nie eine Farbe als Zusage verkaufen: Über die Karte entscheidet die Bank.",
  },
  {
    // 05.10.2026 (E-282): die persönliche FIAON-PIN. Ohne `ziel` — Kennung und
    // Knopf stehen nur in der geöffneten Akte, nicht auf der Pipeline selbst.
    titel: "Am Telefon sicher sein: „PIN prüfen“.",
    text: "Kunden legen im neuen Antrag eine vierstellige persönliche FIAON-PIN fest; ändern können sie sie jederzeit in ihrem Bereich "
      + "unter „Mehr → Persönliche PIN“. Oben in der Akte, neben den Marken unter dem Namen, steht „PIN festgelegt“ oder „Keine PIN“ "
      + "und daneben der Knopf „PIN prüfen“. Willst du sicher sein, dass wirklich der Kunde am Telefon ist, drückst du ihn, lässt dir "
      + "die vier Ziffern nennen und tippst „Prüfen“. Du siehst nur das Ergebnis — „PIN stimmt“, „stimmt nicht“ mit den restlichen "
      + "Versuchen oder „gesperrt bis“ —, nie die PIN selbst. Nach fünf Fehlversuchen ist die Prüfung 15 Minuten gesperrt, und jede "
      + "Prüfung steht mit deinem Namen im Verlauf. Eine PIN gilt erst ab der ersten Zahlung — vorher steht dort „PIN gilt ab 1. Zahlung“. "
      // 05.10.2026 (E-283) mitgezogen: die Zeile zum Limit-Gespräch in der Akte.
      + "Bei Pro, Ultra und High-End steht außerdem „Limit-Gespräch: ab … / jetzt buchbar / gebucht …“.",
    tipp: "Frag nie nach der PIN einer Bankkarte — die vergibt allein die Bank. Hat der Kunde seine FIAON-PIN vergessen, tippt er in seinem Bereich auf „PIN vergessen?“ und legt über den Anmelde-Link eine neue fest.",
  },
  {
    ziel: ".pi-trenner",
    titel: "Darunter stehen die, die danach kommen.",
    text: "Deine Arbeitsliste hat immer genau sechs Plätze: zwei Menschen, die eine Zahlung gemeldet "
      + "haben, zwei mit offenem Antrag und zwei Neukunden. Sobald du einen abschließt, rückt der "
      + "nächste nach. So arbeitest du nie an einem Berg, sondern immer an sechs Namen.",
    // 25.08.2026 mitgezogen: Der unberührte Vorrat ist seitdem unsichtbar.
    tipp: "Deine sechs kommen aus dem gemeinsamen Kundenpool — niemand besitzt einen Kunden, bevor das Mandat steht. Wen du anrufst, der bleibt bei dir; was du drei Tage liegen lässt, geht zurück in den Pool. "
      // E-391 (16.10.2026) mitgezogen: Leads ohne Antrag sperren den A/B-Nachschub nicht mehr.
      + "Liegt im Pool ein neuer A- oder B-Kunde, kommt er auch dann zu dir, wenn deine Plätze voll mit Leads ohne Antrag sind.",
  },
  {
    ziel: ".pi-kar",
    titel: "Wischen, tippen, nach vorn holen.",
    text: "Die Karten kannst du mit dem Finger oder der Maus zur Seite ziehen. Tippst du auf eine, "
      + "rückt sie nach vorn und wird dein nächster Fall. Du bestimmst die Reihenfolge innerhalb "
      + "deiner sechs — welche sechs es sind, bestimmt das System.",
  },
  {
    ziel: ".pi-legende",
    titel: "Die Leitfäden sagen dir, wie du das Gespräch führst.",
    text: "Jede Lage hat ihren eigenen Gesprächsweg: „Zahlung gemeldet“ führst du anders als einen "
      + "Neukunden. Klick den Leitfaden auf, der zu deinem Fall gehört — dort stehen der Einstieg, "
      + "die Fragen und die Sätze für die häufigsten Einwände.",
    tipp: "Am Anfang den Leitfaden offen lassen. Nach zwei Wochen brauchst du ihn nur noch bei Einwänden.",
  },
  {
    // 25.08.2026 mitgezogen: der Gesprächs-Modus (§10).
    titel: "Während du telefonierst, denkt die Akte mit.",
    text: "Sobald ein Anruf läuft, erscheint oben in der Akte der Gesprächs-Modus: genau EIN Schritt, "
      + "passend zur Lage des Kunden — bei einem Neukunden etwa „Interesse prüfen“, dann „Daten aufnehmen“. "
      + "Hak ihn ab, und der nächste kommt. Nach dem Auflegen übernimmt die Daumen-Frage.",
    tipp: "Du musst dir nie merken, was als Nächstes dran ist — es steht immer genau eine Sache da.",
  },
  {
    // E-386 (16.10.2026): Partner-Termin im Überblick — erscheint nur mit aktivem Partner, deshalb ohne Scheinwerfer.
    // E-567 (21.12.2026): Die Karte steht jetzt im Reiter „Gespräche & Mails“.
    titel: "Partner-Termin: Gespräch zu Vorsorge und Absicherung festhalten.",
    text: "Wünscht der Kunde ein kostenloses Gespräch mit einem Partner von FIAON, wählst du im Reiter „Gespräche & Mails“ in der Karte „Partner-Termin“ "
      + "das Thema, liest den Einwilligungstext wörtlich vor, hakst sein Ja ab und wählst einen freien Termin. "
      + "Speichern übermittelt sofort an den Partner, der Kunde bekommt eine Bestätigung.",
    tipp: "Wir fragen nur, worüber er sprechen möchte — wir empfehlen nichts. In die Notiz gehört nichts zu Schulden, Einkommen oder Gesundheit.",
  },
  {
    // 07.09.2026 mitgezogen (E-154): die Karte „Mein FIAON“ im Überblick der Akte.
    // E-567 (21.12.2026): ziel „.kbk“ entfernt (zeigte ins Leere); Reiter „Antrag“ → „Antrag & Daten“.
    titel: "Was dein Kunde in seinem Bereich sieht, siehst du hier.",
    text: "Die Karte „Mein FIAON“ zeigt seinen Weg (Schritt x von 11), seine Vorgänge, Ansprüche, "
      + "die Vollmacht und den letzten Monatsbericht — dieselben Daten wie auf seinem Bildschirm. "
      + "Sagt er dir am Telefon „bei mir steht 5 von 11“, kannst du es bestätigen, ohne den Raum zu wechseln. "
      + "Der Knopf „Girokonto eröffnet“ trägt die Kontoeröffnung mit Datum ein; er sieht den Schritt sofort. "
      + "Die 10 € Kontoprovision entstehen davon nicht — die kommen nur mit der Bestätigung des Partners.",
    // 07.09.2026 nachgeschärft: „daneben“ zeigte auf die Kopfzeile der Leitung —
    // die sieht ein Betreuer gar nicht (LeitungsZeile rendert nur mit
    // darfVerschieben). Der Knopf, den JEDER Mitarbeiter hat, steht im Reiter
    // „Antrag“ und heißt „Portal ansehen als <Vorname>“.
    tipp: "Im Reiter „Antrag & Daten“ steht „Portal ansehen als …“ — damit liest du in seinem Portal mit. Nur bei deinen eigenen Kunden, nur lesend, 30 Minuten.",
  },
  {
    // E-408 Scheibe 2 (20.10.2026): die Karte „ARAS“ im Überblick der Akte. Ohne `ziel` — sie steht nur in der geöffneten Akte.
    // Akte-Steuerung (20.10.2026 abends): „ARAS anrufen lassen“ öffnet einen kurzen Chat statt der Maske.
    // E-567 (21.12.2026): Vorher „Unten im Überblick“ → nachher Reiter „Gespräche & Mails“.
    titel: "ARAS ruft für dich an.",
    text: "Im Reiter „Gespräche & Mails“ steht die Karte „ARAS“ — unsere KI-Kollegin am Telefon. „ARAS anrufen lassen“ öffnet einen kurzen Chat: "
      + "ARAS schlägt aus der Akte vor, worum es geht, fragt höchstens dreimal nach und zeigt dir den Auftrag als Karte (Ziel · Sagen · "
      + "Fragen · Nicht versprechen · Achten auf · Wann). „Passt“ plant den Anruf ein. Geht es gerade nicht, sagt der Chat in einem Satz "
      + "warum und bietet an, dass Mara schreibt. „Offenes an ARAS abgeben“: alles Offene in einem Anruf.",
    tipp: "Schreibst du etwas, das ARAS nicht sagen darf, schlägt sie dir eine bessere Formulierung vor. Kündigung, Widerruf, Beschwerde und Erstattung klärt sie nie — da verbindet sie zu dir.",
  },
  {
    // E-408 Scheibe 3 (22.10.2026): der Block „Ja zum Anruf“ in der Karte „ARAS“. Ohne `ziel` — er steht nur in der geöffneten Akte.
    titel: "Darf FIAON ihn anrufen?",
    text: "In der Karte „ARAS“ steht der Block „Ja zum Anruf“: ob er uns das Anrufen erlaubt hat, seit wann und woher — "
      + "Antrag-Kästchen, WhatsApp oder im Gespräch mit einem Kollegen. Sagt er es dir am Telefon, trägst du es mit "
      + "„Ja zum Anruf eintragen“ ein: Häkchen „Der Kunde hat mir gerade im Gespräch gesagt …“, dann „Eintragen“. "
      + "„Mara fragt nach dem Ja“ lässt Mara ihn per WhatsApp fragen — nur, wenn er in den letzten 24 Stunden geschrieben "
      + "hat; sonst steht darunter, warum nicht. „Ja widerrufen“ nimmt es zurück.",
    tipp: "Nur eintragen, was er dir wirklich selbst gesagt hat — der Eintrag ist der Nachweis, mit dem FIAON und ARAS ihn anrufen dürfen.",
  },
  {
    // 12.10.2026 (E-330): die Karte „FIAON Bonitätsauswertung“ im Überblick der Akte. Ohne `ziel` — sie steht
    // nur bei Kunden mit bezahlter Buchung und nur in der geöffneten Akte.
    // 14.10.2026 (Justin): „Die Bonitätsauskunft ist IMMER Pflicht, bevor es für den Kunden weitergeht!“
    titel: "Die Bonität ist Pflicht — du entwickelst sie, ein Klick je Kunde.",
    text: "Hat dein Kunde bezahlt, steht im Überblick der Akte die Karte „FIAON Bonitätsauswertung“. Sind Ausweis und "
      + "Kontoauszug hochgeladen, heißt sie „Startklar“ (E-352: Lücken oder ein ungeprüfter Ausweis stehen als Vorbehalt im Bericht; "
      + "einen ungelesenen Auszug liest der Klick zuerst): Ein Klick auf „Bonität jetzt entwickeln“, "
      + "und in ein bis drei Minuten steht der Entwurf da — Ampel für sieben Bereiche, FIAON-Finanzwert, Plan mit Fristen, PDF. "
      + "Du prüfst das PDF und gibst frei („Freigeben & an den Kunden“) — der Kunde bekommt es sofort mit Mail und PDF, "
      + "du bekommst vorher selbst eine Mail mit dem PDF. Fehlt etwas, sagt die Karte was — anfordern oder den Ausweis bestätigen geht im Reiter „Dokumente“.",
    tipp: "Pflicht für jeden Kunden, bevor es für ihn weitergeht — unter Dokumente steht bei der Bonitätsauskunft, ob sie erfüllt ist. Jede Auswertung kostet: einmal je Kunde, nicht auf Vorrat. Eine neue Fassung bietet die Karte erst an, wenn neue Unterlagen da sind.",
  },
  {
    // 09.09.2026 (E-168, Team-Feedback): Nicht erreicht = nicht heute, später rechts.
    // E-IT-A (08.10.2026, Justin) mitgezogen: die eine Wiedervorlage-Regel.
    titel: "Jedes Ergebnis sagt dir, wann der Mensch wieder dran ist.",
    text: "Nach dem Klick steht in der Meldung „Wieder dran am Mi 15.10. · Grund“. Die Regel ist für alle gleich: "
      + "„Zahlt sofort“ — nach 3 Werktagen (Mo–Fr) „Zahlung prüfen“, falls kein Geld kam. „Zahlt am …“ — am Werktag "
      + "danach „Zusage prüfen“. „Erreicht – Sonstiges“ — nach 3 Werktagen. „Nicht erreicht“ und „Mailbox“ — der "
      + "Abstand wächst: 2, 3, dann 5 Werktage, dann 7 Tage, ab dem 6. Fehlversuch 14 Tage Pause (mit Terminlink-Mail), "
      // E-401 (5/6, 19.10.2026): Mara fasst nach dem 2. Fehlversuch selbst nach.
      + "ab dem 9. ruht der Mensch. Nach dem 2. Fehlversuch schickt Mara ihm von selbst EINE kurze Mail mit seinem "
      + "Terminlink (8–20 Uhr, nicht bei Sperre, Global, Forderungsmanagement oder wenn schon ein Termin steht) — die "
      + "Meldung sagt es dir. Wer gerade einen Antrag oder eine Zahlungsmeldung geschickt hat (bis 3 Tage), kommt "
      + "bis zum 5. Fehlversuch schon am nächsten Werktag wieder in die Liste — dort aber hinten, hinter allen, die länger "
      + "niemand versucht hat. Stufe A (Zahlung gemeldet) wartet höchstens 3 Werktage, auch wenn du „in 1 Woche“ wählst; "
      + "ab dem 9. Fehlversuch bekommt zusätzlich die Leitung eine Aufgabe. Ist nach 3 Werktagen kein Geld da, kommt "
      + "dazu EINE Aufgabe „Zahlung gemeldet, nicht da — anrufen und klären“: Erreichst du den Kunden und trägst das "
      + "Ergebnis ein (auch aus der Pipeline) oder ist die Zahlung gebucht, ist sie von selbst erledigt; ab dem 9. "
      + "Fehlversuch übernimmt sie die Leitung. Buchst du denselben Anruf zweimal (Telefon "
      + "und Akte), zählt er einmal. "
      // E-401 (3/6, 19.10.2026) mitgezogen: Mara sucht die gemeldete Zahlung selbst.
      + "Schreibt der Kunde „habe bezahlt“, sieht Mara vorher selbst auf dem Konto nach und sagt ihm, ob das Geld da ist — der Vermerk steht in der Akte. "
      // E-401 Nachbesserung (19.10.2026): nur der Name ist kein Fund.
      + "Passt nur der Name des Zahlers (keine Referenz), sagt Mara nur „wir prüfen“ — ein Mensch ordnet zu.",
    tipp: "Über den Ergebnis-Knöpfen der Akte („anderes Ergebnis“) wählst du „nach Regel“, „in 1 Woche“ oder „in 2 Wochen“ — unter jedem Knopf steht, wann der Mensch danach wieder dran ist. Bei Stufe A sind „1 Woche“ und „2 Wochen“ ausgegraut.",
  },
  {
    // E-406 C2 (19.10.2026): Nach dem Anruf macht Mara die Nacharbeit (server/lib/fiaon-mara-nacharbeit.ts).
    // Ohne `ziel`: Die Zeile steht nur, wenn Mara für diesen Kunden etwas schicken kann.
    titel: "Neu: Mara schickt die Zusammenfassung.",
    text: "Unter den Ergebnis-Knöpfen steht das Häkchen „Mara schickt die Zusammenfassung“ — mit einer Zeile, WAS rausgeht. "
      + "„Zahlt sofort/am …“: Betrag, Tag und seine Zahlungsseite. „Rückruf vereinbart“: Tag und Uhrzeit. „Erreicht – Sonstiges“: "
      + "eine kurze Zusammenfassung deiner Notiz (verspricht er Unterlagen: der Upload-Link). Mara schickt 8–20 Uhr, sonst am Morgen. "
      + "Der Vermerk steht in der Akte.",
    tipp: "Passt es nicht, nimm das Häkchen raus. Falsch geklickt? „Irrtümlich?“ am Eintrag nimmt die wartende Mail zurück. Bei Global, Sperre, Kündigung, Beschwerde oder ohne Adresse schickt Mara nichts — die Zeile sagt warum.",
  },
  {
    // E-IT-A (08.10.2026): „heute erledigt · pausiert" am Kopf der rechten Spalte.
    // Ohne `ziel`: Die Zeile erscheint erst, wenn die Liste geladen ist.
    titel: "Wer pausiert, ist nicht verloren.",
    text: "Unter „Wieder dran“ steht „heute erledigt X · Y pausiert“. Pausiert sind deine Menschen, die die Regel gerade "
      + "bewusst zurückhält — nach „zahlt sofort“, nach Fehlversuchen, nach einer Zusage. Ein Klick auf „pausiert“ zeigt "
      + "jeden mit Datum und Grund; „Heute wieder dran“ holt ihn sofort zurück. Dasselbe steht in der Akte oben als "
      + "„Wieder dran am …“ mit demselben Knopf.",
    tipp: "Ruft dich ein pausierter Kunde zurück oder willst du ihn heute sprechen: Akte öffnen, „Heute wieder dran“ — der Verlauf hält fest, wer es gesetzt hat.",
  },
  {
    // 07.09.2026 (Justin, abends): zwei Spalten.
    ziel: ".pi-spalten",
    titel: "Links neu, rechts wieder dran.",
    text: "Unter deiner Fokus-Karte stehen zwei Reihen. Links „Neu für dich“: Menschen, die noch NIE "
      + "jemand angerufen hat — neuer Antrag, kein einziger Versuch. Rechts „Wieder dran“: alle, die "
      + "schon einmal Kontakt hatten und heute wieder etwas brauchen — nicht erreicht und fällig, Zahlung "
      + "oder Zusage prüfen (einmal, nicht jeden Tag), Rückruf vereinbart, Termin heute, Rate fällig, Wiedervorlage. "
      + "Wer in den letzten 20 Stunden schon versucht wurde, steht dort nicht noch einmal. Schließt du einen ab, "
      + "rückt der nächste nach. Links steht zuerst, wer laut Antrag JETZT erreichbar sein will (8–12, 12–15, "
      + "15–18, 18–20 Uhr) — „Flexibel“ oder keine Angabe zählt immer. Wer außerhalb seines Fensters liegt, "
      + "rückt erst nach, wenn niemand Passendes mehr da ist; die Karte zeigt das Fenster unten. Neue Anträge "
      + "erscheinen von selbst: Die Liste lädt jede Minute neu — nur nicht während eines Anrufs und nicht, "
      + "solange eine Akte offen ist. "
      // E-391 (16.10.2026) mitgezogen: die Kopfzeile links.
      + "Steht links kein A oder B mehr, sagt die Reihe „Alle neuen A/B sind angerufen — 12 A/B warten rechts.“: "
      + "Du warst schnell, die nächsten A/B stehen rechts.",
    tipp: "Links: Wen rufe ich heute zum ersten Mal an? Rechts: Welche Fälle brauchen mich noch einmal? Die Karte rechts sagt, warum sie dort liegt — und wann der Mensch angerufen werden will.",
  },
  {
    // E-IT-B (08.10.2026): Konto & Karte erneut senden — der Kasten steht nur, wenn eine Einladung
    // existiert, deshalb ohne `ziel` (Rundgang-Pflegepflicht: kein Scheinwerfer auf ein fehlendes Element).
    // E-567 (21.12.2026): Reiter „Sein Antrag“ / „Daten“ → „Antrag & Daten“.
    titel: "Hat der Kunde den Link zur Karte nicht? Schick ihn erneut — mit einem Klick.",
    text: "Im Überblick und im Reiter „Antrag & Daten“ steht der Kasten „Konto & Karte“: wann die Einladung zuerst ging "
      + "(meist automatisch nach der ersten Zahlung), wann zuletzt erneut und von wem, an welche Adresse und was daraus "
      + "wurde — zugestellt, geöffnet, Link geklickt oder nicht angekommen. „E-Mail erneut senden“ schickt DIESELBE "
      + "Einladung mit demselben Link noch einmal — es entsteht keine neue, und die 10 € bleiben, wem sie gehören. "
      + "Bevor es rausgeht, fragt die Seite nach: Adresse mit dem Kunden abgeglichen? Höchstens drei am Tag, mindestens "
      + "15 Minuten Abstand. Jeder Versand steht mit deinem Namen im Verlauf.",
    tipp: "Steht dort rot „An diese Adresse kommt nichts an“, bringt ein erneuter Versand nichts: Frag nach der richtigen "
      + "Adresse, ändere sie unter „Antrag & Daten“ und sende dann erneut. Hat er sich nur abgemeldet und will die Post an DIESE "
      + "Adresse, drück „An die Leitung: Sperre prüfen“ und schreib seinen Wunsch dazu — die Leitung hebt die Sperre von "
      + "Hand auf, danach geht „erneut senden“. Automatisch heben wir nie etwas auf. Ein „vorübergehend abgewiesen“ "
      + "(Postfach voll) ist kein Hindernis. Gekündigt mit laufendem Vertrag, Einstufung −1 oder Storno: nur auf "
      + "ausdrücklichen Wunsch des Kunden — der Grund steht neben dem Knopf.",
  },
  {
    // 07.09.2026 (Justin): Kündigung in der Akte.
    // 27.09.2026 (E-245): Unbezahlte Bestellung — ihre offenen Raten fallen mit weg und kommen nicht zurück.
    // E-567 (21.12.2026): Reiter „Antrag“ → „Antrag & Daten“.
    titel: "Kündigen und reaktivieren kannst du selbst — im Reiter „Antrag & Daten“.",
    text: "Sagt ein Kunde am Telefon, er will raus, drückst du „Kündigung durchsetzen“ und schreibst seinen Satz dazu. "
      + "Ab da kommen keine Zahlungsmails mehr, nur die Bestätigung; die letzte Rate bleibt fällig, spätere entfallen "
      + "(Kulanz-Haken: sofort Schluss, offene Raten entfallen). "
      // E-396 (19.10.2026): Jahresvertrag — läuft bis zum Ende der zwölf Monate, Kulanz nur nach Zahlung.
      + "Beim Jahresvertrag (ab 03.09.2026, angenommen per Knopf oder Unterschrift) ist es anders: Die Kündigung ist sofort "
      + "gebucht, der Vertrag läuft aber bis zum Ende der zwölf Monate, und die Raten laufen weiter. Der Kunde bekommt das "
      + "Enddatum und das Angebot: Zahlt er die offene Rechnung, endet der Vertrag aus Kulanz — das System macht das selbst. "
      + "Sofort beenden geht dort nur bei Widerruf oder wichtigem Grund (Grund wählen). War die Bestellung nie bezahlt, wird sie storniert — "
      + "mit allen offenen Raten, es bleibt keine Forderung. Überlegt er es sich im Gespräch anders, drückst du "
      + "„Kündigung zurücknehmen“ — die Raten kommen zurück, das Konto läuft weiter (Raten einer nie bezahlten "
      + "Bestellung bleiben storniert). Beides steht im Verlauf und der Kunde sieht es in seinem Bereich. "
      // E-IT-B (08.10.2026): der nie gebuchte Antrag aus dem Kündigungsformular.
      + "Steht dort „Kündigungsantrag vom … liegt vor, ist aber nicht gebucht“, hat der Kunde über das Formular "
      + "gekündigt, gebucht ist es noch nicht — es zählt erst nach „Jetzt buchen“. Der Satz daneben sagt, welches Paket "
      + "gebucht wird; gebucht wird immer zum Eingangstag des Antrags, nie zu heute. Kam nach dem Antrag ein neues Paket "
      + "oder ist das Paket nicht eindeutig, entscheidet die Leitung (sie bucht oder schließt den Antrag ohne Kündigung). "
      // Querprüfung 08.10.2026: Antrag ohne passendes Geburtsdatum (Strang b × g).
      + "Kam der Antrag ohne passendes Geburtsdatum, steht „Identität noch nicht geprüft“ dabei: Gebucht wird erst, "
      + "wenn die Aufgabe „Kündigung – Identität prüfen“ erledigt ist — oder mit deinem Satz, wie du die Identität "
      + "geprüft hast (Rückruf, Ausweis). Der Satz steht im Verlauf und erledigt die Aufgabe.",
    tipp: "Kein Geld anfassen: Rückerstattungen entscheidet weiter nur die Geschäftsführung.",
  },
  {
    // E-IT-E (08.10.2026): zusammengeführte Personen und der Dubletten-Knopf der Leitung.
    // Kein „ziel": Band und Knopf erscheinen nur unter Bedingungen (Rundgang-Pflege, Regel 2).
    titel: "Zwei Akten, ein Mensch — und wer danach betreut.",
    text: "Öffnest du einen Kunden über einen alten Link (WhatsApp, Anruf, Termin) und er wurde inzwischen mit "
      + "einer zweiten Akte zusammengeführt, geht die gemeinsame Akte auf — oben steht dann, in welche Person er "
      + "aufgegangen ist, wann und von wem. Die Leitung führt Doppelte über „Dubletten zusammenführen“ zusammen: "
      + "Vor dem Klick steht dort, wer danach betreut. Gefragt wird nur, wenn BEIDE Akten einen aktiven Betreuer "
      + "haben; ist nur auf einer Seite jemand eingetragen, übernimmt er automatisch.",
    tipp: "Ausgeschiedene, gesperrte oder Test-Konten zählen nicht als Betreuer — die Liste zeigt sie mit dem Zusatz in Klammern.",
  },
];

export const RUNDGANG_BESTAND: RundgangSchritt[] = [
  {
    titel: "Das hier ist dein Vermögen.",
    text: "Im Bestand stehen deine Mandate — die Menschen, die du zur Zahlung gebracht hast und die "
      + "du seitdem begleitest. Jeder von ihnen zahlt zwölf Raten, und an jeder bankbestätigten Rate "
      + "verdienst du mit. Anders als die Pipeline leert sich dieser Raum nie: Er wächst.",
    tipp: "Ein Kunde, der bleibt, ist mehr wert als zwei neue. Deshalb lohnt sich hier jeder Anruf.",
  },
  {
    ziel: ".be-kopf-zahlen",
    titel: "Was dein Bestand dir monatlich zahlt.",
    text: "Die Summe aller Monatsraten deiner Mandate, multipliziert mit deinem Provisionssatz. "
      + "Das ist kein Versprechen, sondern die Rechnung für den Fall, dass alle pünktlich zahlen — "
      + "und genau deshalb lohnt es sich, hinter offenen Raten her zu sein.",
  },
  {
    ziel: ".be-chips",
    // 24.08.2026 nachgezogen: Mit „Bereit für Konto & Karte" sind es vier statt
    // drei. Ein Rundgang, der „drei Filter" sagt und vier zeigt, ist der
    // schnellste Weg, dass ihm niemand mehr glaubt (AGENTS.md).
    // E-IT-B (08.10.2026): „Bereit für Konto & Karte“ heißt jetzt „Konto & Karte nachfassen“.
    titel: "Die Filter, die dir den Tag sortieren.",
    text: "„Überfällig“ zeigt dir, wo Geld fehlt. „Termin fällig“ zeigt, mit wem du heute sprichst. "
      + "„Konto & Karte nachfassen“ zeigt die, bei denen die Einladung unserer Partnerbank nicht ankam oder "
      + "nach fünf Tagen nicht geklickt ist — der Anruf, auf den die ganze Betreuung hinausläuft. Gekündigte und "
      // E-567 (21.12.2026): Die übrigen Filter liegen hinter „Mehr Filter“ (bestand.tsx, FILTER mit mehr: true).
      + "Gesperrte stehen dort nicht. „Alle“ ist dein ganzer Bestand. Die übrigen Filter liegen hinter „Mehr Filter“: "
      + "Bezahlt mit offenem oder erledigtem Startgespräch, Nicht bezahlt, Girokonto beantragt, Girokonto möglich.",
  },
  {
    // E-567 (21.12.2026): Vorher „Eine Karte je Mensch“ → nachher eine Zeile; antippen öffnet rechts die Akte, Hörer und Umschlag in der Zeile.
    ziel: ".be-karte",
    titel: "Eine Zeile je Mensch.",
    text: "Zeile antippen öffnet rechts die Akte; Hörer und Umschlag stehen direkt in der Zeile — anrufen oder eine E-Mail schreiben. "
      + "Name, Monatsrate, wie viele Raten schon bezahlt sind, wann du zuletzt gesprochen hast. "
      + "Jede Rate zahlt der Kunde per Überweisung — die Zahlungsdaten bekommt er mit jeder "
      + "Zahlungsmail, und sie stehen in seinem Kundenbereich.",
    tipp: "Seit 19.09.2026 gibt es keine Lastschrift mehr: Jede Rate zahlt der Kunde per Überweisung (Daten in der Zahlungsmail und im Kundenbereich). "
      + "Fragt ein Kunde nach einer Rückbuchung: Bereits per Lastschrift eingezogene Beträge erstattet FIAON; die Rate überweist er dann selbst.",
  },
  {
    // 24.08.2026, mit der Konto-&-Karte-Funktion zusammen angelegt (AGENTS.md:
    // keine sichtbare Änderung ohne Abgleich mit den Rundgängen). Kein `ziel`:
    // Der Hinweis erscheint nur auf Karten, deren Kunde wirklich bereit ist —
    // bei allen anderen läge der Scheinwerfer auf nichts.
    // 21.09.2026 (E-206) nachgezogen: ab der ersten Rate, automatisch.
    titel: "Konto & Karte — worauf alles hinausläuft.",
    // 14.10.2026 (E-363, Justin: „Kartenlink erst nach Bonität“).
    text: "Fast jeder kommt mit dem Satz „Ich brauche eine Kreditkarte“. Seit dem 14.10. geht die Einladung unserer "
      + "Partnerbank automatisch raus, sobald seine erste Zahlung gebucht ist UND seine FIAON-Bonitätsauswertung freigegeben "
      + "ist (Antrag vollständig vorausgesetzt) — die Mail heißt „Ihr Link zur Karte ist da“. Also: Ausweis und Kontoauszüge "
      + "anfordern, im Überblick „Bonität jetzt entwickeln“, prüfen, freigeben — dann kommt der Link. Wer den Link schon "
      + "hat oder einen Vertrag in der Fassung PV-2026-10-05b, bekommt ihn wie zugesagt nach der ersten Zahlung. "
      // E-IT-B (08.10.2026): erneut senden statt Nachversand über „Karte bestellen“.
      + "Hat er den Link nicht, schickst du ihn in der Akte mit „E-Mail erneut senden“ noch einmal — derselbe Link, "
      + "keine neue Einladung. Auf jeder Karte steht, wie es um seine Einladung steht (nicht angekommen, nicht "
      + "geklickt, bereit, wartet auf die Widerrufsfrist). Erst das Konto, dann die Karte: "
      + "Die Kreditkarte gibt es nur als Zubuchung aus dem fertigen Banking heraus.",
    tipp: "Ruf nach der Einladung kurz an und begleite ihn durch den Antrag. Die 10 € je bestätigter Eröffnung bekommst du als sein Betreuer — auch wenn die Automatik die Mail geschickt hat.",
  },
  {
    // 11.09.2026 (E-175/E-178): Auskunft und Kontoauszug werden gelesen — der
    // Betreuer sieht das Ergebnis im Reiter „Dokumente“, nicht nur die Datei.
    titel: "Unter „Dokumente“ steht, was Auskunft und Kontoauszug SAGEN.",
    text: "Eine hochgeladene Bonitätsauskunft wird gelesen: Ampel, Score, jeder Posten mit Löschfrist und "
      + "Rechtsgrundlage, dazu die Auswertung als PDF und das fertige Schreiben an die Auskunftei. Ein "
      + "Kontoauszug wird Buchung für Buchung erfasst und gegen den Kontostand geprüft: Einnahmen, Ausgaben, "
      + "Einkommen, feste Zahlungen mit Tag im Monat, Warnungen. Beides steht im Reiter „Dokumente“ direkt "
      + "unter der Datei — und der Kunde sieht dieselben Zahlen in seinem Bereich. Aufklappbar darunter: "
      + "„Kontoauszug im Detail“ — jede Einkommensquelle mit Tag, alle Ausgaben bis zur einzelnen Buchung, "
      + "die größten Kostenpunkte und was sich sofort optimieren lässt.",
    tipp: "Vor dem Anruf einmal reinschauen: Wer weiß, was jeden Monat abgeht, wovon der Kunde lebt und an welchem Tag das Geld kommt, führt ein anderes Gespräch — und legt die Rate auf die Tage danach.",
  },
  {
    // E-IT-C (08.10.2026): Unterlagen — eine Datei ist ein Datensatz. Hinzufügen statt Ersetzen,
    // „Weitere Unterlagen“, Stand je Unterlage; Ausweisbilder liest keine KI.
    ziel: '[data-fiaon="unterlagen-akte"]',
    titel: "Unterlagen: jede Datei einzeln — nichts wird mehr ersetzt.",
    text: "Je Unterlage siehst du den Stand (liegt vor, fehlt, wird geprüft, bitte neu) und jede Datei mit "
      + "Seiten, Größe, Datum und was beim Lesen herauskam. „Hinzufügen“ legt dazu — der fehlende Monat, die "
      + "Rückseite —, „Alles ersetzen“ tauscht mit Grund aus, „Entfernen“ nimmt eine Datei heraus und fragt nach dem "
      // Querprüfung 08.10.2026: Grund-Art beim Entfernen, Frist, Leitungsknopf.
      + "Grund: „falsche Person“ oder „nicht benötigt“ löscht den Inhalt sofort, „veraltet oder ersetzt“ hält die Datei "
      + "90 Tage im Archiv, danach wird ihr Inhalt gelöscht. Die Leitung kann eine entfernte Datei vorher „endgültig "
      + "löschen“. Was der Kunde selbst entfernt, ist sofort gelöscht. Bei Ausweis und „Weitere Unterlagen“ "
      + "wählst du erst die Art. „Geprüft“ setzt du, wenn du hingesehen hast: Danach entfernt der Kunde dort nichts "
      + "mehr selbst. Unterlagen aus der Zeit vor dem 08.10. stehen auf „liegt vor“ mit dem Hinweis, sie einmal "
      + "anzusehen und „Geprüft“ zu setzen. "
      // E-391 (16.10.2026, Florentine): auch die „Bisherige Unterlage“ hat jetzt „Entfernen“.
      + "Auch eine „Bisherige Unterlage“ nimmst du mit „Entfernen“ heraus — mit denselben Gründen. Ist danach kein "
      + "Ausweis mehr da, gilt er wieder als ungeprüft (Freigabe, Sichtprüfung und Prüfurteil sind zurückgenommen). "
      + "„Neu lesen“ stößt Prüfung und Auswertung sofort an — eine schon "
      + "ausgewertete Auskunft wertet nur dieser Knopf neu aus. Bis 50 MB je Datei, auch iPhone-Fotos (HEIC). "
      + "„Weitere Unterlagen“ nimmt Aufenthaltstitel, Einkommensnachweis, Bescheide und Sonstiges — deine Notiz dort ist intern, der Kunde sieht sie nicht. "
      // 14.10.2026 (Florentine): Kontoauszüge, die der Kunde unter „Weitere → Sonstiges“ hochlud.
      + "Liegt eine Datei in der falschen Unterlage (z. B. Kontoauszüge unter „Weitere“), legst du sie mit „Umordnen“ an die richtige Stelle — "
      + "danach wird sie dort gebunden und neu gelesen wie ein Upload.",
    tipp: "Ausweisfotos liest keine KI — schau sie selbst an. Reisepass: die Datenseite genügt (ein nur gewählter Reisepass als Foto steht auf „wird geprüft“, bis du hingesehen hast). Personalausweis: vorn und hinten. Ein Aufenthaltstitel zählt nur zusammen mit dem Reisepass.",
  },
  {
    // E-406 B2 (19.10.2026): Maras Vorprüfung — erscheint nur, wenn eine Unterlage gelesen wurde (darum ohne Ziel).
    titel: "Neu: „Vorprüfung“ an der Unterlage.",
    text: "Kommt eine Unterlage, liest Mara sie vor und schreibt eine Zeile darunter, z. B. „Kontoauszug · erkannt · lesbar · vollständig · "
      + "Name passt“. Rot heißt: falsche Art, unvollständig oder nicht lesbar. Bei Ausweisfotos steht „Foto — bitte selbst ansehen“.",
    tipp: "Die Vorprüfung gibt nie frei. Erst wenn du hingesehen hast, setzt du „Geprüft“ — dann geht die Aufgabe „Unterlagen eingegangen“ von selbst zu.",
  },
  {
    // E-IT-D (08.10.2026, 4b/4c): Die Auswertung für den Kunden und das Anfordern mit einem Klick.
    // Kein ziel: Der Block steht nur im Reiter „Dokumente“ — der Rundgang zeigt die Karte mittig.
    titel: "Unter „Dokumente“: die FIAON Finanz- und Bonitätsauswertung.",
    text: "Im Paket enthalten: eine Auswertung für den Kunden mit Ampel je Bereich, FIAON-Finanzwert (100–999, eigene "
      + "Berechnung — kein SCHUFA-Score), Plan mit Euro-Wirkung und PDF. Der Knopf „Auswertung erzeugen“ wird aktiv, sobald "
      + "Ausweis UND Kontoauszug hochgeladen sind; was nicht vollständig ist, steht als Vorbehalt im Bericht. Fehlt etwas, steht der genaue Grund dabei („es fehlen August und "
      + "September“) und „Beim Kunden anfordern“ schickt ihm mit einem Klick eine Mail (im offenen 24-Stunden-Fenster auch "
      + "WhatsApp) mit einem Upload-Link ohne Anmeldung — 14 Tage gültig. Ging er an die falsche Adresse, macht ihn "
      + "„Link zurückziehen“ sofort ungültig. Ein Foto vom Ausweis bestätigst du von Hand; war das ein Irrtum, "
      + "nimmt „Bestätigung zurücknehmen“ sie mit Grund zurück. "
      + "Nach dem Entwickeln: PDF ansehen, prüfen und freigeben — das macht, wer die Auswertung entwickelt hat (oder Betreuer/Leitung), "
      + "solange der Entwurf nicht veraltet ist. Kein Vier-Augen mehr (E-358). Dafür steht automatisch die Aufgabe „Bonitätsauswertung … prüfen "
      + "und übergeben“ bei dir, die sich mit Freigabe oder Verwerfen von selbst erledigt; der Kunde bekommt sofort Mail und PDF.",
    tipp: "Die Auskunft-Kachel sagt jetzt, wo eine bezahlte Auskunft steht („wartet auf die Auftragsbestätigung“) — im Gespräch um den Klick in der Mail bitten. Der Haken im Antrag heißt „Einwilligung Datenübermittlung“: Das ist keine Bestellung.",
  },
  // E-567 (21.12.2026): Schritt „Der Filter „Nicht erreicht“ ist dein Nachschlagewerk.“ gestrichen — den Filter gibt es im
  // Bestand nicht (bestand.tsx, FILTER: Alle, Überfällig, Termin fällig, Konto & Karte nachfassen + „Mehr Filter“).
];

export const RUNDGANG_CALENDAR: RundgangSchritt[] = [
  {
    titel: "Alle deine Termine — nicht nur Startgespräche.",
    text: "Im Kalender steht jede Verabredung, die du mit einem Menschen hast: Vertriebsgespräche, "
      + "Rückrufe, Zahlungsgespräche und Startgespräche. Manche hast du selbst eingetragen, andere "
      + "hat der Kunde über seinen Terminlink gebucht.",
  },
  {
    ziel: ".ca-arten",
    titel: "Die Farbe sagt dir, welche Art es ist.",
    // E-567 (21.12.2026): Vorher Blau/Grün/Braun/Bernstein → nachher die Punktfarben des neuen Kalenders.
    text: "Der Punkt am Termin sagt dir die Art: Graphit ist FIAON Global, Grau ein Vertriebsgespräch — der Mensch hat noch "
      + "nicht bezahlt. Grün-Oliv ist ein Startgespräch (Onboarding) nach der Zahlung, Braun ein Rückruf, Rosé geht um eine "
      + "Zahlung, Violett ist ein Limit-Gespräch. Wer das vorher weiß, geht anders ins Gespräch. "
      // 17.09.2026 (E-188) mitgezogen: die Marke „FIAON Global" und ihr Sprung ins Firmen-Cockpit.
      + "Steht auf einer Karte „FIAON Global“, hat ein Unternehmen über fiaon.com/business ein "
      // E-556 (08.12.2026): Vorher „wo Firma, Paketwunsch und Verlauf liegen“ → nachher seine Angaben aus der Anfrage.
      + "Erstgespräch gebucht: 30 Minuten, du rufst an — und „Zur Akte“ führt dich ins "
      + "Firmen-Cockpit, wo Firma, seine Angaben aus der Anfrage und der Verlauf liegen. "
      // 29.10.2026 (E-458 Nr. 11) mitgezogen: Erinnerungen und Ergebnis-Pflicht beim Global-Gespräch.
      // E-567 (21.12.2026): „fragt die Karte“ → „fragt die Akte rechts“.
      + "Das Unternehmen bekommt am Vortag und eine Stunde vorher eine Erinnerung. Ist das Gespräch vorbei, fragt die Akte rechts "
      + "nach dem Ergebnis: „Stattgefunden“, „Nicht erreicht“ (das Unternehmen bekommt einmal eine Mail mit dem Link für eine "
      + "neue Zeit) oder „Verschoben“. "
      // 17.12.2026 (E-580) mitgezogen: Verschieben öffnet gleich das Feld mit der alten Zeit, Fehler stehen im Fenster.
      + "„Verschoben“ (und „Verschieben“ im Termin) öffnet gleich das Feld mit der bisherigen Zeit — du änderst nur Tag oder Uhrzeit "
      + "und speicherst. Klappt es nicht (zum Beispiel liegt zu der Zeit schon ein Termin), steht der Grund rot im Fenster. "
      + "Auch ein Termin auf „nicht erschienen — offen“ lässt sich verschieben, wenn der Kunde eine neue Zeit nennt. "
      + "Ohne Eintrag bekommst du eine halbe Stunde nach dem Ende die Aufgabe „Ergebnis fehlt“, "
      + "am nächsten Werktag um 9 Uhr erfährt es die Leitung — „verpasst“ setzt das System nicht mehr von selbst. "
      // 09.11.2026 (E-490 F6) mitgezogen: der Haken „schon persönlich angeschrieben“ (Nachbesserung: auch keine WhatsApp).
      + "Wurde das Unternehmen schon persönlich angeschrieben, setz bei „Nicht erreicht“ den Haken „Kunde schon persönlich angeschrieben — "
      + "keine Mail und keine WhatsApp“: Dann geht keine zweite Nachricht raus (auch nicht auf WhatsApp), und im Verlauf steht, dass es "
      + "schon persönlich angeschrieben wurde. "
      // 05.10.2026 (E-283) mitgezogen: Support heißt jetzt auch im Kalender so, dazu das Limit-Gespräch.
      + "„Support“ ist ein Hilfegespräch mit einem Bestandskunden nach dem Startgespräch. Das "
      + "Limit-Gespräch (Violett): Kunden mit Pro, Ultra oder High-End buchen es alle drei Monate selbst in ihrem Bereich — "
      + "Raten, Stand der Akte, ein konkreter nächster Schritt, nie ein Limit zusagen. Danach als erledigt abhaken, "
      + "nur dann zählt es; „kam nicht zustande“ zählt nicht.",
    // 24.09.2026 (E-236) mitgezogen: Mara trägt Rückrufe selbst ein.
    // E-567 (21.12.2026): „blauer Punkt“ → „ein Ring“.
    tipp: "Auf jeder Terminkarte steht außerdem, ob der Kunde selbst gebucht hat oder ob du den Termin eingetragen hast. "
      + "„von Mara“ (im Wochenraster ein Ring) heißt: Mara hat den Rückruf per WhatsApp oder E-Mail mit dem Kunden "
      + "vereinbart — die Notiz darunter sagt, worum es geht. „über Maras Link“: der Kunde hat selbst über Maras Terminlink gebucht. "
      // E-395 (19.10.2026) mitgezogen: Mara trägt auch Termine ein, die der Kunde in einer Mail nennt.
      // E-401 (2/6, 19.10.2026) mitgezogen: ebenso auf WhatsApp.
      + "Nennt ein Kunde in einer Mail oder per WhatsApp einen Termin, den er mit uns hat (passt zu deiner Notiz oder „mit Ihrem Berater“), "
      + "trägt Mara ihn ebenfalls mit „von Mara“ ein — der Beleg steht in der Notiz. Deshalb: Vereinbarte Zeiten immer mit Uhrzeit notieren.",
  },
  {
    ziel: ".ca-knopf",
    titel: "Termin anlegen — und der Platz ist weg.",
    text: "Trägst du hier einen Termin ein, ist der Zeitpunkt für alle anderen blockiert: Kein "
      + "zweiter Kunde kann sich über seinen Link auf dieselbe Zeit buchen. Das gilt in beide "
      + "Richtungen — hat ein Kunde eine Zeit genommen, bekommst du sie nicht mehr angeboten.",
    // 05.10.2026 (E-283) mitgezogen: die Art „Limit-Gespräch“ beim Anlegen.
    tipp: "Ein Limit-Gespräch kannst du jederzeit selbst eintragen: „Termin anlegen“ → Art „Limit-Gespräch“. "
      + "Für dich gilt die Drei-Monats-Regel nicht, nur für die Buchung im Kundenbereich.",
  },
  {
    // 12.11.2026 (E-498): von Hand vereinbarte Zeiten (Zoom, Treffen vor Ort) sperrten die Buchungsseiten bisher nicht.
    ziel: ".ca-sperren-knopf",
    titel: "Zeit blockieren — für Termine, die nicht im System stehen.",
    text: "Hast du etwas von Hand vereinbart (Zoom, Treffen vor Ort, privat), steht es in deinem Handy-Kalender, aber nicht hier — "
      + "und die Buchungsseiten würden die Zeit weiter anbieten. „Zeit blockieren“ sperrt sie: von–bis, auf Wunsch mit einer kurzen Notiz. "
      + "Danach bieten der Global-Kalender, die Terminlinks und Mara diese Zeit nicht mehr an. Es geht keine Mail raus, und es entsteht "
      + "kein Termin mit Kunde. Mit „Freigeben“ ist die Zeit sofort wieder buchbar.",
    tipp: "Plane Anfahrt und Puffer mit ein — gesperrt ist genau die Zeit, die du einträgst. Steht in der Zeit schon ein gebuchter Termin, "
      + "sagt dir das System es beim Sperren; der Termin bleibt bestehen, bis du ihn verschiebst oder absagst. Im Kalender-Abo erscheint "
      + "die Sperre als „Belegt“ — ohne deine Notiz.",
  },
  {
    // 29.09.2026 (E-263): Justin — „mit 1 Klick in mein Google oder Apple Kalender".
    // E-567 (21.12.2026): Knopf „In meinen Kalender“ → „Im Handy-Kalender“ mit Schalter Meine/Team.
    ziel: ".ca-abo",
    titel: "Deine Termine im Handy-Kalender.",
    text: "„Im Handy-Kalender“ richtet ein Abo ein — mit dem Schalter „Meine | Team“ wählst du deine Termine oder die des Teams. iPhone/Mac mit einem Tipp, Google über „per URL hinzufügen“, "
      + "Outlook über „Link kopieren“. Danach kommen neue Termine von selbst, verschobene ändern sich, abgesagte "
      + "verschwinden — nichts steht doppelt. Ein zweiter Klick zeigt, wann dein Kalender zuletzt abgerufen hat.",
    // Gegenprüfung 29.09.2026: Abo ODER Mail-Knopf — beides zusammen ergibt denselben Termin zweimal.
    tipp: "Google holt ein Abo nur alle paar Stunden, Apple nach Minuten — was gerade ansteht, zeigt immer dieser Calendar. "
      + "Mit Abo keinen Termin zusätzlich über den Knopf in der Termin-Mail eintragen, sonst steht er doppelt (die Mail "
      + "lässt die Knöpfe dann ohnehin weg). Google: beim FIAON-Kalender einmal „Benachrichtigung 10 Minuten vorher“ setzen. "
      + "Im Kalender steht keine Telefonnummer — angerufen wird über das FIAON-Telefon in der Akte.",
  },
  {
    ziel: ".ca-reiter",
    titel: "Tag oder Woche.",
    // 25.08.2026 mitgezogen: Der Kalender öffnet jetzt auf HEUTE (Florentine).
    // E-567 (21.12.2026): Vorher „Karte mit Anrufen-Knopf“ → nachher antippen öffnet den Termin; Klick rechts, Enter/Doppelklick Akte.
    text: "Der Kalender öffnet auf dem heutigen Tag — zuerst deine Termine, darunter das Überfällige "
      + "zum Aufräumen. Die Wochenansicht ist zum Planen da; am Handy siehst du sie als Liste, "
      + "Tag für Tag — antippen öffnet den Termin mit allen Knöpfen. Am Rechner öffnet ein Klick den Termin rechts, "
      + "Enter oder ein Doppelklick öffnet die Akte des Kunden.",
  },
  {
    // 25.08.2026 mitgezogen: Terminart beim Anlegen (Florentine Punkt 6).
    titel: "Beim Anlegen sagst du, worum es geht.",
    text: "Rückruf, Zahlung, Vertrieb oder Onboarding — die Art steht danach im Termin, und der "
      + "passende Leitfaden öffnet sich im Gespräch von selbst. Ein Rückruf braucht eine kurze "
      + "Begründung: Sie steht im Termin, damit du beim Klingeln weißt, warum du anrufst.",
    tipp: "Sagst DU einen Termin ab, wird diese Zeit dem Kunden nicht wieder angeboten — du hast ja abgesagt, weil du sie nicht kannst.",
  },
  {
    // 16.11.2026 (E-516, Florentine + Justin): der Teamkalender.
    // E-567 (21.12.2026): Vorher „Hell … gelb schraffiert … Klick öffnet die Akte“ → nachher weiß/grau schraffiert, Blatt rechts.
    ziel: ".ca-bereich",
    titel: "„Team\u201c zeigt die Termine aller Kollegen.",
    text: "Mit „Ich | Team\u201c schaltest du um. Im Team siehst du oben, wer gerade frei ist (und bis wann), wer im Termin sitzt und "
      + "wer seine Zeit geblockt hat. Darunter am Tag eine Spalte je Person, in der Woche eine Zeile je Person — mit Uhrzeit, Kunde "
      + "und Art. Weiß ist Arbeitszeit, grau schraffiert ist geblockt. Ein Klick auf einen Termin öffnet rechts ein Blatt mit "
      + "„Akte öffnen“ und „Übernehmen“. Fällt ein Kollege aus, drückst du „Übernehmen\u201c: Der Termin liegt dann bei dir — still, der Kunde bekommt "
      + "keine Mail, die Uhrzeit bleibt, und der Kunde bleibt bei seinem Betreuer. Im Verlauf steht, wer von wem übernommen hat.",
    tipp: "Kurzfristige Anfrage? Erst oben schauen, wer „frei bis …\u201c hat — dann gibt es keine Doppelbuchung. "
      + "„Im Handy-Kalender\u201c mit dem Schalter auf „Team\u201c legt dir die Termine der Kollegen als eigenen Kalender aufs Handy. "
      // 16.11.2026 (E-517): Für Kollegen eintragen.
      + "Einen Termin für eine Kollegin trägst du mit „Termin für Kollegen eintragen\u201c ein — oder du klickst in ihrer Spalte auf eine "
      + "freie Stelle: Person, Kunde, Art, dann eine ihrer FREIEN Zeiten. Der Kunde bekommt die Bestätigung mit ihrem Namen "
      + "(ein Unternehmen aus dem Firmen-Cockpit im FIAON-Global-Rahmen), sein Betreuer bleibt derselbe, und sie bekommt die übliche Meldung.",
  },
];

export const RUNDGANG_ONBOARDING: RundgangSchritt[] = [
  {
    // 28.08.2026, mit der Notiz-Prüfung (P1) zusammen angelegt.
    // E-567 (21.12.2026): Vorher „FEHLT NOCH“ → nachher rot unten im Cockpit, der erste offene Schritt klappt auf (befunde/onboarding.json).
    titel: "Eine Notiz statt sechs Kästchen.",
    text: "Im Gesprächs-Cockpit gibt es oben EIN Notizfeld: Du tippst während des Telefonats mit, "
      + "klickst \u201eNotiz prüfen & abhaken\u201c — und die Prüfung erkennt, welche Gesprächspunkte "
      + "deine Notiz belegt, hakt sie ab und füllt ihre Pflichtnotizen. Was fehlt, steht rot unten im "
      + "Cockpit – und der erste offene Schritt klappt von selbst auf. Dann klärst du es im Gespräch, ergänzt die Notiz und "
      + "prüfst erneut. Sind alle Punkte belegt, schließt EIN Klick ab.",
    tipp: "Schreib ganze Sätze, keine Stichwort-Fetzen — die Prüfung (und der nächste Kollege) versteht dann beides.",
  },
  {
    titel: "Fünfzehn Minuten, die über den Kunden entscheiden.",
    text: "Hier führst du die Startgespräche: Der Mensch hat bezahlt, sein Konto wartet auf die "
      + "Freischaltung. In diesem Gespräch erklärst du ihm, was jetzt passiert, prüfst seine "
      + "Unterlagen und schaltest ihn frei. Wer dieses Gespräch gut führt, hat einen Kunden, der bleibt.",
    tipp: "Pünktlichkeit wird gemessen. Ruf lieber zwei Minuten zu früh an als eine Minute zu spät.",
  },
  {
    // E-567 (21.12.2026): Ziel als Wähler-Liste (am Handy mit offener Akte ist die Karte versteckt); Text mit
    // „Gespräch führen“ und der Grund-Wahl bei „Kunde nicht erschienen“ (befunde/onboarding.json).
    ziel: ".ob-fokus-innen, .r-onboarding-akte-innen",
    titel: "Dein nächstes Startgespräch.",
    text: "Die dunkle Karte zeigt, wer als Nächstes dran ist – mit Countdown. „Gespräch führen“ öffnet das Cockpit, "
      + "„Kunde nicht erschienen“ fragt erst nach dem Grund.",
  },
  {
    // E-567 (21.12.2026): Kacheln als Filter, Liste links / Akte rechts, Handy-Klappe „Sammelversand & Betreuer“,
    // „nicht erschienen“ hängt am gewählten Grund (befunde/onboarding.json).
    ziel: ".ob-block",
    titel: "Wartende, Termine, Erledigte.",
    text: "Die Kacheln oben sind Filter. Unter „Heute erledigt“ holt „Auch frühere“ die erledigten Gespräche der letzten 30 Tage, „Nur heute“ führt zurück. Links die Liste, rechts alles zum gewählten Termin. "
      + "Wer bezahlt hat und noch keinen Termin hat, steht bei den Wartenden — dort schickst du "
      + "mit einem Klick die Einladung, und der Kunde wählt seine Zeit selbst. Erscheint jemand "
      + "nicht, meldest du das; was er bekommt, hängt am gewählten Grund. "
      // 11.09.2026 (E-184, Team-Feedback 4): Leitung sieht alle, Sammelversand mit Vorschau.
      + "Als Vertriebsleitung siehst du hier die Wartenden aller Mitarbeiter: Der Filter „Kein Startgespräch "
      + "gebucht“ steht voreingestellt, ein Auswahlfeld zeigt jeden Betreuer mit Anzahl. Setze Haken oder nimm "
      + "„Alle offenen einladen“ — erst zeigt dir eine Vorschau, wer die Einladung bekommt und wer warum "
      + "übersprungen wird (zum Beispiel, weil er in den letzten 7 Tagen schon eine bekam), dann sendest du. "
      + "Jede Einladung steht danach in der Akte des Kunden. Am Handy liegen Sammelversand und Betreuer hinter "
      + "„Sammelversand & Betreuer“.",
  },
  {
    // P10 (01.09.2026): Termin-Haken ≠ Onboarding-Abschluss.
    titel: "Termin bestätigt heißt noch nicht abgeschlossen.",
    text: "Seit dem 01.09. gilt: Der Kalender-Haken „stattgefunden“ schaltet das Konto des "
      + "Kunden frei — aber der Kunde bleibt unter „Zu dokumentieren“, bis du im Cockpit "
      + "die Pflicht-Agenda mit Notizen abgeschlossen hast. Erst dieser dokumentierte Abschluss "
      + "bucht auch deine Onboarding-Vergütung. So ist ein Gespräch erst fertig, wenn der "
      + "nächste Kollege lesen kann, was besprochen wurde.",
    tipp: "Direkt nach dem Telefonat die Notiz ins Cockpit — zwei Minuten, und Doku plus Vergütung sind erledigt.",
  },
  {
    // 07.09.2026 mitgezogen (E-154): der Schritt „Ansprüche prüfen“ vor dem Abschluss.
    titel: "Das Gespräch endet mit einer Liste, nicht mit „schön, dass wir gesprochen haben“.",
    text: "Vor dem Abschluss steht jetzt „Ansprüche prüfen“: zehn Fragen zu Konto, Einkommen und "
      + "Verträgen, eine nach der anderen. Jede Antwort ist sofort gespeichert — auch wenn das Gespräch "
      + "abbricht. Was schon im Antrag steht, liest du vor und lässt es nur bestätigen. Am Ende steht in "
      + "deiner Akte und in seinem Bereich dieselbe Liste dessen, was er beantragen kann. Der Schritt hakt "
      + "sich von selbst ab, sobald alle Fragen beantwortet sind.",
    tipp: "Wortlaut fürs Ende: „Das können Sie beantragen. Über den Betrag entscheidet die Stelle.“ — nichts versprechen.",
  },
];

export const RUNDGANG_COLLECTIONS: RundgangSchritt[] = [
  {
    // P15/P16 (01.09.2026): Suche + sichtbare Zusagen.
    // E-567 (21.12.2026): Vorher „Oben gibt es jetzt eine Kundensuche“ → nachher steht sie über der Liste.
    titel: "Suchen statt scrollen — und Zusagen im Blick.",
    text: "Über der Liste steht die Kundensuche (Name, Telefon in jedem Format, E-Mail oder "
      + "Referenz) — sie findet auch Kunden, die gerade eine Zusage gegeben haben. Und das "
      + "vierte Fenster „Zusagen offen“ zeigt jeden, der ein Zahlungsdatum genannt hat: "
      + "Eine Zusage ist eine Stufe (Zahlung ausstehend), kein Verschwinden.",
    tipp: "Ruft ein Kunde zurück, such ihn hier — auch wenn er nicht in der Tagesliste steht.",
  },
  {
    titel: "Geld zurückholen — freundlich, nicht als Inkasso.",
    // 27.09.2026 (E-245): Stornierte Raten zählen nirgends mehr als offen.
    text: "Hier stehen die offenen Raten deiner eigenen Kunden. Diese Menschen haben schon einmal "
      + "bezahlt und sind in Rückstand geraten — das ist kein Vergehen, sondern meistens ein "
      + "vergessener Dauerauftrag oder ein enger Monat. Der Ton entscheidet, ob der Kunde bleibt. "
      + "Raten, die mit einem Storno, einer Kündigung oder einer Erstattung entfallen sind, stehen "
      + "hier nicht — dort gibt es nichts zurückzuholen.",
    tipp: "Einsteigen mit „ist mir aufgefallen, ich wollte kurz nachfragen“ — nie mit „Sie haben nicht bezahlt“.",
  },
  // E-406 B1 (19.10.2026): Mara-Inkasso, erste Stufe — kein Element auf dieser Seite, deshalb ohne `ziel`.
  {
    titel: "Tag 1–3: Mara schreibt zuerst.",
    text: "Ist eine Rate seit 1 bis 3 Tagen offen, schickt Mara dem Kunden EINE freundliche Mail: jetzt zahlen, "
      + "kurz antworten oder einen Rückruf wählen. Ohne Druck, nur 10–18 Uhr, nie am Tag einer Rechnung oder Mahnung. "
      + "In der Akte steht dann „Mara: freundliche Mail zur Rate …“.",
    tipp: "Wählt der Kunde einen Rückruf, steht der Termin in deinem Kalender. Ruf pünktlich an — ein Termin wirkt 6-mal besser. "
      + "Schreibt er Mara, wann er zahlt, steht seine Rate unter „Zusagen offen“.",
  },
  {
    // E-567 (21.12.2026): jetzt vier Kacheln mit Zahl — dazu „Zusagen offen“ (Namen aus collections.tsx).
    ziel: ".co-fenster",
    titel: "Überfällig, heute, nächste sieben Tage, Zusagen.",
    text: "Oben stehen vier Kacheln mit Zahl: „Überfällig“, „Heute fällig“, „Nächste 7 Tage“ und „Zusagen offen“. Ein Klick "
      + "filtert die Liste. Fang immer bei „Überfällig“ an — dort liegt das Geld, das schon fehlt. „Nächste 7 Tage“ "
      + "ist für den ruhigen Nachmittag: ein kurzer Anruf vorher verhindert die Hälfte der "
      + "Rückstände. „Zusagen offen“ zeigt jeden, der ein Zahlungsdatum genannt hat.",
  },
  {
    // E-567 (21.12.2026): Vorher „Die Bänder oben …“ → nachher Zeile antippen, rechts Fall mit Hinweisen und Akte.
    ziel: ".co-karte",
    titel: "Eine Zeile je Mensch, nicht je Rate.",
    text: "Hat jemand mehrere Raten offen, siehst du trotzdem nur eine Zeile — sonst rufst du "
      + "denselben Menschen dreimal an. Antippen zeigt rechts den Fall mit den Hinweisen und darunter die Akte.",
  },
];

export const RUNDGANG_DASHBOARD: RundgangSchritt[] = [
  {
    titel: "Dein Tag auf einen Blick.",
    text: "Das Dashboard informiert, es arbeitet nicht. Es sagt dir, was heute ansteht und wo du "
      + "stehst — gearbeitet wird in der Pipeline, im Bestand und im Kalender.",
  },
  {
    // E-567 (21.12.2026): Vorher „Die drei Zahlen, die zählen“ → nachher die Karte „Als Nächstes“ und darunter die Kacheln.
    ziel: ".st-kachel",
    titel: "Als Nächstes und die Kacheln.",
    text: "Oben steht die dunkle Karte „Als Nächstes“: dein nächster Termin oder das Wichtigste, das jetzt dran ist — mit dem "
      + "passenden Knopf. Darunter die Kacheln: Termine heute, Aufgaben fällig, Anliegen offen und dein Bestand. Jede Kachel "
      + "führt dich mit einem Klick dorthin, wo du etwas damit machen kannst.",
  },
  {
    // E-406 A (19.10.2026): „Heute dran“ — eine Liste aus allen Orten mit Arbeit, vom Server gerechnet (ohne KI).
    ziel: ".st-heute",
    titel: "„Heute dran“ ist dein Tagesplan.",
    text: "Hier steht alles, was heute zu tun ist: Aufträge, Rückrufe, Termine, Raten, Zahlungsmeldungen, Ausweise, "
      + "Anliegen, frische Kunden aus der Pipeline und bezahlte Bonitätsauswertungen. Das Wichtigste steht oben: zuerst "
      + "Termine mit Uhrzeit, dann frisches Geld, dann Fälle mit Frist. Wie viele Einträge du bekommst, richtet sich nach "
      + "deiner Arbeitszeit — ein voller Tag sind 25. „Öffnen“ bringt dich direkt an die richtige Stelle. Abhaken musst du "
      + "nichts: Ist die Rate bezahlt, der Auftrag zu oder der Termin geführt, zählt es von selbst als erledigt. Was heute "
      + "nicht mehr passt, steht unter „Rückstau“ — es geht nicht verloren.",
    tipp: "„ohne Betreuer – heute für dich“ heißt: Dieser Kunde hat keinen festen Betreuer. Für heute gehört er auf deine Liste. "
      + "„in Vertretung für …“ heißt: Der Kollege arbeitet heute nicht – seinen Termin oder Fall mit Frist machst du.",
  },
  {
    // E-567 (21.12.2026): „Jetzt dran“ ist jetzt ein Reiter — links die Liste, rechts die Einzelheiten mit Anrufen und Akte.
    ziel: ".st-block",
    titel: "„Jetzt dran“ ist deine Startliste.",
    text: "„Jetzt dran“ ist ein Reiter: links die Liste, rechts die Einzelheiten mit Anrufen und Akte. Zuerst die Termine von "
      + "heute in ihrer Reihenfolge, danach die Rückrufe, die du zugesagt hast, dann die Zahlungszusagen. Wer diese Liste von "
      + "oben nach unten abarbeitet, hat am Abend nichts vergessen.",
    tipp: "Zugesagte Rückrufe sind Versprechen. Sie stehen deshalb bewusst vor allem anderen, was du dir selbst vorgenommen hast.",
  },
  {
    // E-IT-B (08.10.2026): „Bereit für Konto & Karte“ → „Konto & Karte – nachfassen“. Die Gruppe steht nur,
    // wenn es Fälle gibt — deshalb ohne `ziel`.
    titel: "Konto & Karte – nachfassen.",
    text: "Unten in „Jetzt dran“ stehen deine Kunden, bei denen die Einladung unserer Partnerbank nicht ankam "
      + "(Adresse prüfen, dann in der Akte erneut senden) oder seit fünf Tagen nicht geklickt ist (anrufen und durch "
      + "den Antrag begleiten). Gekündigte und Gesperrte stehen hier nicht — die bekommen keinen Link aus einer Liste. "
      + "Die Kachel oben zählt genau diese Fälle.",
  },
  {
    // 24.09.2026 (E-236): Mara handelt selbst — der Block zeigt, was neu von ihr kommt.
    // E-567 (21.12.2026): Ziel bleibt „.st-mara-block“ — ohne neue Mara-Termine trägt die Kachel „Termine heute“ diese Klasse
    // (schreibtisch.tsx), der Schritt zeigt dann dorthin. Eine Wähler-Liste wäre falsch: die Kachel steht im Dokument vor Maras Block.
    ziel: ".st-mara-block",
    titel: "Neu von Mara.",
    text: "Hier stehen die Rückrufe, die Mara in den letzten 72 Stunden per WhatsApp oder E-Mail für dich vereinbart hat, "
      + "und Termine, die Kunden über Maras Terminlink gewählt haben — mit "
      + "Uhrzeit, Name und der Notiz, worum es geht. "
      // E-395/E-401 (19.10.2026) mitgezogen: auch Termine, die der Kunde selbst genannt hat (Mail oder WhatsApp).
      + "Dazu Termine, die ein Kunde per Mail oder WhatsApp genannt hat und die zu deiner Notiz passen — Mara hat sie eingetragen, der Beleg steht in der Notiz. "
      // E-401 Nachbesserung (19.10.2026): kein zweiter Termin, keine Zeit außerhalb deiner Arbeitszeit ohne Beleg.
      + "Steht schon ein Termin, trägt Mara keinen zweiten ein — sie nennt dem Kunden den, der steht. "
      + "Du bekommst dazu auch eine Mail. „Gesehen“ blendet den "
      + "Eintrag auf diesem Gerät aus; der Termin selbst bleibt im Kalender. "
      + "Gibt es gerade nichts Neues von Mara, zeigt dieser Schritt auf die Kachel „Termine heute“ — dort landen ihre Termine.",
    tipp: "Ruf pünktlich an: Mara hat dem Kunden genau diese Uhrzeit bestätigt.",
  },
  {
    // 24.09.2026 (E-240): Die Karte „Neu von Mara“ (components/AufgabenErinnerung.tsx)
    // hängt am Office-Rahmen, nicht an einer Seite — der Rahmen hat keinen eigenen
    // Rundgang, deshalb steht sie hier neben Maras Terminen. Ohne Karte (nichts
    // ungelesen) zeigt der Rundgang diesen Schritt mittig.
    // E-567 (22.12.): Liste statt Einzelziel — ohne Karte zeigt der Schritt auf den Telefonknopf (dort erscheint
    // sie), ohne Telefon auf den Rundgang-Knopf unten rechts. So zeigt er nie ins Leere (vorher bei Konten ohne Karte).
    ziel: ".fi-auf, .fi-telefonknopf, .ru-knopf",
    titel: "Maras Aufgaben kommen zu dir.",
    text: "Legt Mara eine Aufgabe für dich an — ein Kunde hat geschrieben oder will auf WhatsApp einen Menschen "
      + "sprechen —, erscheint unten rechts über dem Telefonknopf die Karte „Neu von Mara“, auf jeder Seite im Office. "
      + "Oben steht die neueste mit Kunde und Maras Zusammenfassung, darunter bis zu vier weitere. „Öffnen“ bringt dich "
      + "in die Akte und zählt diese eine Aufgabe als gesehen. „Später“ blendet die Karte aus, ohne etwas als gesehen "
      + "zu zählen. Danach ruht die Karte, bis die nächste neue kommt — alle ungelesenen stehen weiter unter Tasks. "
      + "Ein roter Punkt heißt: dringend. Rollst du nach unten, wird die Karte am Rechner zu einer kleinen Kapsel. Ein Klick öffnet sie wieder."
      // E-244 (26.09.2026): „Kunde hat geschrieben" schließt sich, sobald die Antwort draußen ist.
      + " Hat Mara für einen Kunden einen Mail-Entwurf vorbereitet („Kunde hat geschrieben — bitte antworten“), schließt sich die "
      + "Aufgabe von selbst, sobald die Antwort auf genau diese Mail draußen ist: wenn du sendest oder „Übernommen“ wählst, wenn die "
      + "Leitung sie im Postfach freigibt oder wenn Mara sie selbst sendet. Bei Rückrufwunsch, Beschwerde, bestrittener Forderung, "
      + "Widerruf, rechtlichen Fragen oder Zahlungsunfähigkeit bleibt sie offen („Antwort gesendet — bitte selbst nachfassen“). "
      // E-401 (6/6, 19.10.2026): die 24-Stunden-Regel — ein abgelegter Entwurf schließt die Aufgabe ebenso.
      + "Liegt Maras Entwurf 24 Stunden und ist nicht mehr nötig (der Kunde schrieb danach, Kündigung, Gespräch oder Zahlung "
      + "gebucht), legt Mara ihn ab — dann schließt sich die Aufgabe ebenso; sonst schreibt Mara ihn einmal neu. "
      + "Schreibt der Kunde danach erneut, öffnet sie sich wieder."
      // E-IT-F (08.10.2026): Öffnen führt in die Akte MIT der Leiste dieses Auftrags; Arbeit in der Akte erledigt ihn.
      + " „Öffnen“ bringt dich in die Akte — unten steht dann eine schmale Leiste mit genau diesem Auftrag: „Erledigt“ "
      + "schließt ihn, „Nächster Auftrag“ öffnet gleich den nächsten Kunden. Erfasst du in der Akte ein Gesprächsergebnis "
      + "oder antwortest auf WhatsApp, erledigt sich der Auftrag meist von selbst — die Leiste zeigt es an.",
    // Gegenlesen 24.09.2026: Der Knopf zeigt den ZUSTAND („Ton an"), nicht die Handlung —
    // vorher verwies der Tipp auf einen Knopf „Ton aus", den man bei eingeschaltetem Ton nicht findet.
    tipp: "Trifft eine neue Aufgabe ein, während du arbeitest, klingt ein leiser Doppelton — nie während eines Gesprächs. Ein Tipp auf „Ton an“ unten in der Karte schaltet ihn ab.",
  },
];

// ── /agent/aufgaben (E-IT-F, 08.10.2026) — Tasks mit der Auftragsliste ─────
// Neu: Die Seite hatte bis heute keinen Rundgang. Seit E-IT-F stehen Aufträge als
// Liste Kunde · Art · Eingang · Status da, „Erledigt" geht mit einem Klick, viele
// Aufträge erledigen sich durch die Arbeit in der Akte selbst, und Erledigtes steht
// im Reiter „Erledigt" (mit „Wieder öffnen"). Die Liste und ihre Knöpfe erscheinen
// nur, wenn es Aufträge gibt — deshalb dort kein `ziel` (Rundgang-Pflegepflicht).
export const RUNDGANG_TASKS: RundgangSchritt[] = [
  {
    titel: "Alles, was dir zugewiesen ist.",
    text: "„Zu tun“ sind die Aufgaben der Verwaltung mit Frist. „Aufträge“ kommen von Justin und von Mara — "
      + "aus Kundenmails, WhatsApp und dem System. „Hinweise“ sind nur zum Lesen. „Erledigt“ sammelt beides, "
      + "was du oder das System abgeschlossen habt.",
  },
  {
    ziel: '[data-reiter="auftraege"]',
    titel: "Aufträge: nur, was wirklich offen ist.",
    text: "Hier steht jeder offene Auftrag in einer Zeile: Kunde, Art, Eingang und Status. Dringende stehen oben, "
      + "darin die ältesten zuerst — so kommt auch der Rückstand dran. „Dringend“ (rot) heißt seit dem 19.10.: echte Frist — "
      // E-567 (21.12.2026): Vorher „Oben rechts … „Neueste zuerst““ → nachher der Schalter oben in der Liste.
      + "Kündigung und Widerruf, Beschwerde, Löschantrag, Eskalation, WhatsApp heikel. Oben in der Liste schaltest du zwischen "
      + "„Älteste zuerst“ und „Neueste zuerst“ um; die Wahl merkt sich dein Gerät.",
    tipp: "Der Eingang steht immer dabei („Eingang: 08.10. 14:32“). Steht daneben „neue Nachricht …“, hat der Kunde inzwischen noch einmal geschrieben.",
  },
  {
    // E-567 (21.12.2026): Vorher „klappt den Auftrag auf“ → nachher öffnet er rechts (Handy: ganzer Bildschirm) mit allen Knöpfen.
    titel: "Ein Klick auf die Zeile öffnet den Auftrag.",
    text: "Ein Klick auf die Zeile öffnet den Auftrag rechts (am Handy ganzer Bildschirm, „‹ Aufträge“ führt zurück) – mit Erledigt, "
      + "Erledigt mit Satz, Rückfrage an Justin, Notiz schreiben, An Justin zurückgeben, Akte öffnen. Dort siehst du auch den ganzen "
      + "Text, die Schritte („Strecke“), eine Frage von Justin und die Zeitleiste. „Akte öffnen“ öffnet den Kunden direkt — ohne dass "
      + "ein laufendes Gespräch abbricht. Hängt eine Kundenmail an der Aufgabe, steht dort „E-Mail ansehen“: Kundenmail, Anhänge und Maras Antwort auf einen Blick.",
  },
  {
    // E-553 (08.12.2026): Team-PDF an der Aufgabe. Ohne `ziel`: der Knopf steht nur an Aufträgen mit PDF.
    // E-567 (21.12.2026): Vorher „im aufgeklappten Auftrag“ → nachher im geöffneten Auftrag.
    titel: "Neu: „PDF öffnen“ — dein persönlicher Plan direkt am Auftrag.",
    text: "Hängt Justin dir einen Tagesplan oder eine Anleitung als PDF an, öffnest du es im geöffneten Auftrag mit „PDF öffnen“. "
      + "Das PDF öffnet im neuen Tab, die Aufgabe bleibt offen — so arbeitest du Punkt für Punkt ab und meldest danach „Erledigt“.",
    tipp: "Das PDF siehst nur du. Kommt „Nicht gefunden“, hat Justin es zurückgezogen oder ersetzt, oder der Auftrag kam von jemand anderem zu dir — dann hängt Justin dein PDF neu an.",
  },
  {
    // E-567 (21.12.2026): Vorher „der nächste klappt auf … in der aufgeklappten Zeile“ → nachher „gewählt“ und „Erledigt mit Satz“.
    titel: "„Erledigt“ — ein Klick, dann der nächste.",
    text: "„Erledigt“ schließt den Auftrag sofort; die Zeile verschwindet, danach ist der nächste offene Auftrag "
      + "gewählt. Einen Satz schickst du mit „Erledigt mit Satz“ mit. Pflicht ist er nur, wenn es "
      + "eine Frage gab, bei Kündigung, Widerruf, Beschwerde oder Löschantrag und bei Lage-Aufträgen wie „E-Mail unzustellbar“ "
      + "— dann öffnet sich das Feld von selbst.",
    tipp: "Statt selbst zu tippen: die Schnell-Gründe über dem Feld antippen („Kunde informiert“, „Kündigung gebucht und bestätigt“, "
      + "„Neue E-Mail-Adresse eingetragen“ …). Freitext geht weiterhin.",
  },
  {
    titel: "Neu: Häkchen „damit erledigt“ beim Gesprächsergebnis.",
    text: "In der Akte stehen unter den Ergebnis-Knöpfen die offenen Aufträge dieses Kunden, die bei dir liegen — jeweils mit einem "
      + "Häkchen. Hake an, was das Gespräch erledigt hat, dann wähle „Erreicht …“. Die angehakten Aufträge gehen mit zu; bei Kündigung, "
      + "Widerruf, Beschwerde und Lage-Aufträgen nur mit einer Notiz zum Gespräch. So zählt jeder Anruf.",
  },
  {
    titel: "Neu: „Daraus einen Termin machen?“",
    text: "Steht in deiner Notiz ein Tag mit Uhrzeit („telefoniert am Montag 11 Uhr mit Justin“, „Rückruf morgen 14:30“), erscheint "
      + "nach dem Speichern unten eine Karte. „Ja, eintragen“ setzt den Termin in den Kalender — bei dem Kollegen, den die Notiz nennt, "
      + "sonst bei dir — und der Kunde bekommt eine Bestätigung. „Nein, danke“ lässt alles, wie es ist.",
    tipp: "Das klappt in der Akte, auf der Kundenkarte und am Telefon. Steht für die Zeit schon ein Termin, kommt keine Frage.",
  },
  {
    // E-406 C2 (19.10.2026): Nach dem Anruf macht Mara die Nacharbeit (server/lib/fiaon-mara-nacharbeit.ts).
    // Ohne `ziel`: Die Zeile steht nur, wenn Mara für diesen Kunden etwas schicken kann.
    titel: "Neu: Mara schickt die Zusammenfassung.",
    text: "Unter den Ergebnis-Knöpfen steht das Häkchen „Mara schickt die Zusammenfassung“ — mit einer Zeile, WAS rausgeht. "
      + "„Zahlt sofort/am …“: Betrag, Tag und seine Zahlungsseite. „Rückruf vereinbart“: Tag und Uhrzeit. „Erreicht – Sonstiges“: "
      + "eine kurze Zusammenfassung deiner Notiz (verspricht er Unterlagen: der Upload-Link). Mara schickt 8–20 Uhr, sonst am Morgen. "
      + "Der Vermerk steht in der Akte.",
    tipp: "Passt es nicht, nimm das Häkchen raus. Falsch geklickt? „Irrtümlich?“ am Eintrag nimmt die wartende Mail zurück. Bei Global, Sperre, Kündigung, Beschwerde oder ohne Adresse schickt Mara nichts — die Zeile sagt warum.",
  },
  {
    titel: "Viele Aufträge erledigen sich selbst.",
    text: "Erfasst du in der Akte ein Gesprächsergebnis („erreicht“, „Rückruf vereinbart“), erledigst du einen Rückruf, "
      + "führst einen Termin, antwortest selbst auf WhatsApp, forderst eine Unterlage an oder schickst den Kartenlink, "
      + "schließt das System die passenden Aufträge dieses Kunden, die bei DIR liegen — mit dem Satz „Automatisch erledigt durch …“ in der "
      + "Zeitleiste. Bei einer Unterlage nur der Auftrag, der genau diese Unterlage nennt. Ein Rückrufwunsch erledigt sich nur durch "
      + "ein Gespräch, nicht durch eine WhatsApp-Zeile. Heikles (Kündigung, Widerruf, Beschwerde, Bestreiten, Löschwunsch, Erstattung — "
      + "auch in einer Mail-Übergabe), Geld, eine bezahlte Auskunft, „Rate: E-Mail unzustellbar“ und Vorgänge schließt nie "
      + "das System, nur du — mit einem Satz. „Erledigt“ bei „Kunde hat geschrieben“ verwirft Maras wartenden Entwurf (wie „Übernommen“).",
    tipp: "„Nicht erreicht“ schließt nichts — der Versuch steht im Verlauf. Arbeitet ein Kollege an deinem Kunden (Gespräch, Kartenlink, Unterlage), steht bei dir nur ein Hinweis „… – bitte prüfen“.",
  },
  {
    titel: "Seit dem 19.10. schließen auch diese Tatsachen.",
    text: "Kündigung gebucht oder Vertrag beendet (nur reine Kündigungs-Fälle — Widerruf, Beschwerde und Erstattung bleiben offen), "
      + "Unterlage geprüft („Unterlagen eingegangen“), Maras Antwort ist raus („Kunde hat geschrieben“, wenn nur die Antwort fehlte — per Mail "
      + "und auf WhatsApp bei „Mara war unsicher“ oder einer Technik-Panne, nie bei einem WhatsApp-Anliegen), "
      + "Mara hat den Kartenlink geschickt (Mail oder WhatsApp), eine neue E-Mail-Adresse ist gespeichert („Mail unzustellbar“), der Kunde ist archiviert oder ein Testkonto. "
      + "Ein Gesprächsergebnis „erreicht“ erledigt außerdem den offenen Rückruf-Wunsch in deiner Rückruf-Liste.",
    tipp: "Eine Erstattung schließt nie das System. Und was du selbst wieder geöffnet hast, schließt kein Ereignis mehr.",
  },
  {
    // E-406 B2 (19.10.2026): „Unterlagen eingegangen“ geht an die Person, die Unterlagen prüft — nicht mehr an Justin.
    // E-567 (21.12.2026): Knopf „Kunde öffnen“ → „Akte öffnen“.
    titel: "„Unterlagen eingegangen“ kommt zu der Person, die prüft.",
    text: "Lädt ein Kunde etwas hoch (im Kundenbereich oder über den Link aus Maras Mail), landet die Aufgabe unter „Zu tun“ bei der Person "
      + "aus der Leitung, die Unterlagen prüft — eine Aufgabe je Kunde und Tag, mit Maras "
      + "Vorprüfung im Text (Art, lesbar, Name). „Akte öffnen“, ansehen, in der Akte „Geprüft“ setzen: Dann ist die Aufgabe von selbst erledigt.",
    tipp: "Fehlen Ausweis oder Kontoauszug, erinnert Mara den Kunden selbst (höchstens zweimal). Du musst nicht extra anfordern.",
  },
  {
    ziel: '[data-reiter="erledigt"]',
    titel: "Erledigt — und wieder öffnen.",
    text: "Hier stehen deine erledigten Aufgaben und die Aufträge der letzten 30 Tage, jeweils mit „von …“, "
      + "„automatisch durch …“ oder „Beim Hausputz erledigt: …“ (der einmalige Aufräum-Lauf, immer mit Grund). War etwas zu früh zu, "
      + "holt „Wieder öffnen“ den Auftrag zurück in die Liste. Öffnet das System "
      + "einen Auftrag wieder — etwa weil der Kunde noch einmal schreibt —, steht er als „Wieder offen“ mit Grund in der Liste.",
  },
];

export const RUNDGANG_GEHALT: RundgangSchritt[] = [
  {
    titel: "Was du verdienst — und woraus es entsteht.",
    text: "Dein Geld kommt aus mehreren Quellen: aus jeder bankbestätigten Rate deiner Mandate, "
      + "aus Startgesprächen mit SCHUFA-Abschluss, aus zurückgeholten Raten des Altbestands und "
      + "aus den Boni. Hier siehst du, wie sich das zusammensetzt.",
  },
  {
    ziel: ".gh-bausteine",
    titel: "Die Bausteine deiner Provision.",
    text: "Der Grundsatz gilt je Rate, nicht je Abschluss: Du verdienst zwölfmal an einem Kunden, "
      + "nicht einmal. Mit dem Zertifikat der Academy steigt dein Satz — das ist der schnellste "
      + "Hebel, den du selbst in der Hand hast.",
  },
  {
    ziel: ".gh-boni",
    titel: "Die Boni sind erreichbar, nicht theoretisch.",
    text: "Sie hängen an der Größe deines Bestands. Wer stetig Mandate holt und seine Kunden hält, "
      + "läuft von selbst hinein — sie sind ausdrücklich nicht für einen einzelnen guten Monat "
      + "gedacht, sondern für den, der bleibt.",
  },
];


export const RUNDGANG_WALLET: RundgangSchritt[] = [
  {
    titel: "Deine Auszahlungen, offen einsehbar.",
    text: "Im Wallet siehst du, was für dich zusammengekommen ist, was schon ausgezahlt wurde und was noch "
      + "aussteht. Jede Zeile lässt sich nachvollziehen — welcher Kunde, welche Rate, welcher Betrag. "
      + "Es gibt hier keine Sammelposten, hinter denen man nichts erkennt.",
  },
  {
    ziel: ".wa-block",
    titel: "Was schon bestätigt ist — und was noch nicht.",
    text: "Eine Provision entsteht, wenn die Zahlung bei FIAON bankbestätigt eingegangen ist, nicht schon beim "
      + "Abschluss. Deshalb stehen manche Beträge als offen: Das Geld ist unterwegs oder die Bestätigung fehlt "
      + "noch. Was bestätigt ist, geht in die nächste Abrechnung.",
    tipp: "Wenn dir eine Zeile fehlt, prüf zuerst im Bestand, ob die Rate wirklich schon eingegangen ist.",
  },
  {
    // 08.09.2026 mitgezogen (E-166, Justin): Auszahlungstag und Vorgemerktes.
    titel: "Ab dem 15. wird ausgebucht — du musst nichts beantragen.",
    text: "Alles, was bestätigt ist, geht ab dem 15. jeden Monats automatisch in die Auszahlung. Du kannst "
      + "trotzdem jederzeit anfordern, auch wenn eine ältere Anforderung noch offen ist. „Vorgemerkt“ heißt: "
      + "Der Betrag ist dir fest zugesagt — Gehalt zum Beispiel — und wird am genannten Tag frei. Bis dahin "
      + "siehst du ihn, kannst ihn aber noch nicht anfordern.",
    tipp: "Ohne IBAN im Profil bleibt dein Guthaben stehen. Trag sie einmal ein, dann läuft es von selbst.",
  },
];

/**
 * E-484 (06.11.2026) mitgezogen: die Karte „Dein Auszahlungsplan“ unter „Auszahlung“. NICHT in RUNDGANG_WALLET — der
 * Schritt erreicht nur, wer die Karte gerade wirklich sieht: wallet.tsx hängt ihn an, solange die Plan-Karte auf dem
 * Bildschirm steht (Endprüfung E-484). Ohne Ziel: bedingt Sichtbares bekommt kein ziel (Rundgang-Pflege).
 */
export const RUNDGANG_WALLET_PLAN: RundgangSchritt = {
  titel: "Dein Auszahlungsplan.",
  text: "Die Karte „Dein Auszahlungsplan“ zeigt den zugesagten Betrag, was schon überwiesen ist, was unterwegs ist und was "
    + "noch offen ist. Die Buchhaltung überweist jeden Teilbetrag einzeln; die Gutschrift dauert je Überweisung 1–3 "
    + "Bankarbeitstage. Alle zehn ausgeführten Teilbeträge kommt eine Sammelmail mit den Abrechnungen — einzelne Mails je "
    + "Teilbetrag gibt es nicht. Die Teilbeträge stehen nicht im Verlauf darunter, sondern gesammelt in der Karte — und sie "
    // E-567 (21.12.2026): Vorher „Guthaben & Provisionen“ / „Provisionen je Rate“ → nachher „Guthaben“ / Liste „Provisionen“.
    + "zählen nicht als Verdienst: nicht in den Kacheln unter „Guthaben“, nicht in der Liste „Provisionen“, "
    + "nicht im Monatsziel.",
  tipp: "Neue Provisionen laufen daneben ganz normal über dein Guthaben — der Plan ändert daran nichts.",
};

// ═══════════════════════════════════════════════════════════════════════════
// FIAON BANKING › AUSZAHLUNGSPLAN (E-484, 06.11.2026) — /buchhaltung?reiter=auszahlungsplan
// Je Empfänger ein eigener Plan mit eigener Uhr. Ziele nur auf Teile, die immer stehen
// (Takt-Platte, Zur Freigabe, Bei der Buchhaltung, Je Empfänger, Ausgeführt). Der Knopf
// „Teilbetrag auslösen“ steht nur bei einem laufenden Plan — fehlt er, steht die Karte mittig.
// Keine Namen, keine Beträge: Die stehen nur in den Daten.
// ═══════════════════════════════════════════════════════════════════════════
export const RUNDGANG_AUSZAHLUNGSPLAN: RundgangSchritt[] = [
  {
    titel: "Große Beträge in kleinen Schritten.",
    text: "Ein Auszahlungsplan zahlt einen zugesagten Betrag in festen Teilbeträgen aus — je Empfänger ein eigener Plan "
      + "mit eigener Uhr. Angelegt hat ihn der Inhaber mit TAN: Empfänger, Betrag je Teil, Konto und Wartezeit stehen fest. "
      + "Du wählst hier nichts aus — du löst aus und gibst frei.",
  },
  {
    ziel: ".bk-plan-takt",
    titel: "Die Uhr.",
    text: "Für jeden Plan eine eigene Zeile mit eigener Uhr. Steht dort „Bereit“, kann der nächste Teilbetrag raus; sonst "
      + "zählt die Uhr bis zur nächsten Möglichkeit herunter. Ob es geht, entscheidet der Server, nicht dein Browser — auch "
      + "zwei Klicks gleichzeitig ergeben nur einen Auftrag.",
    tipp: "Auslösen, sobald „Bereit“ dasteht — die Wartezeit beginnt erst mit dem Klick.",
  },
  {
    ziel: ".bk-plan-ausloesen",
    titel: "Teilbetrag auslösen.",
    text: "Ein Klick legt genau einen Zahlungsauftrag an: den nächsten Teilbetrag dieses Plans, an das Konto aus dem Plan. "
      + "Danach ist der Knopf für die Wartezeit gesperrt, und darunter steht der neue Auftrag mit „Mit TAN freigeben“.",
  },
  {
    ziel: ".bk-plan-freigabe",
    titel: "Freigeben mit TAN.",
    text: "Die TAN kommt per Mail, gilt 5 Minuten und passt nur zu diesem einen Teilbetrag. Du kannst die Freigabe auch "
      + "dem Inhaber überlassen — ist seine Hinweis-Mail im Plan eingeschaltet, bekommt er nach deiner Auslösung eine Mail. "
      + "Mit der Freigabe geht der Auftrag automatisch an die Buchhaltung.",
    tipp: "Stimmt in der TAN-Mail etwas nicht — Betrag, Empfänger, Konto —, gib die TAN nicht ein und lehne ab.",
  },
  {
    ziel: ".bk-plan-buchhaltung",
    titel: "Bei der Buchhaltung.",
    text: "Hier liegt, was freigegeben ist und auf die Bestätigung der Buchhaltung wartet. Sie überweist per SEPA und "
      + "bestätigt über ihren Link; die Bank-Referenz trägt sie ein, wenn sie sie zur Hand hat. Erst ihre Bestätigung bucht aus.",
    tipp: "Ein Warnpunkt heißt: länger als 2 Bankarbeitstage offen. Dann „Erneut an die Buchhaltung“ drücken.",
  },
  {
    ziel: ".bk-plan-leute",
    titel: "Je Empfänger.",
    text: "Je Plan der Fortschritt: ausgeführt, zur Freigabe, bei der Buchhaltung, noch offen — dazu das Konto aus dem Plan. "
      + "Darunter steht, was beim Anlegen verrechnet wurde und was außerhalb des Plans neu offen ist. Neue Provisionen "
      + "laufen ganz normal über „Auszahlungen“, damit nichts doppelt läuft.",
  },
  {
    ziel: ".bk-plan-erledigt",
    titel: "Ausgeführt und Belege.",
    text: "Jeder bestätigte Teilbetrag mit Datum, Bank-Referenz (falls angegeben) und dem Durchführungsbeleg als PDF. "
      + "Der Beleg geht automatisch an die Person, die freigegeben hat; „Beleg erneut senden“ schickt ihn noch einmal.",
  },
  {
    titel: "Gut zu wissen.",
    text: "Wirkt etwas falsch, pausierst du den Plan mit einem Grund — dann wird nichts ausgelöst und nichts freigegeben, "
      + "bis der Inhaber fortsetzt. Anlegen, Fortsetzen, Beenden und ein neues Konto bestätigen darf nur der Inhaber. "
      + "Ruft er einen Auftrag bei der Buchhaltung zurück, bleibt der Teilbetrag „in Klärung“, bis klar ist, ob sie schon "
      + "überwiesen hatte. Nach 10 Minuten ohne Eingabe meldet dich das Banking ab, und jede Handlung steht mit Name und "
      + "Uhrzeit im Protokoll unter „Sicherheit“.",
    tipp: "Die ganze Anleitung steht unten unter „So funktioniert die Auszahlung“.",
  },
];

export const RUNDGANG_TICKETS: RundgangSchritt[] = [
  {
    titel: "Wenn du selbst Hilfe brauchst.",
    text: "Tickets sind dein Weg zur Betreuung: technische Störungen, Fragen zu einem Kunden, alles, was du nicht "
      + "allein lösen kannst. Schreib, was du erwartet hast und was stattdessen passiert ist — mit dieser einen "
      + "Angabe wird ein Ticket meist beim ersten Mal gelöst.",
    tipp: "Geht es um einen bestimmten Kunden, nenn seinen Namen und die Referenznummer. Das spart eine Rückfrage.",
  },
  {
    // E-406 C1 (19.10.2026) mitgezogen: Mara beantwortet Anliegen selbst. Ohne `ziel` — der Satz steht nur bei manchen Anliegen.
    titel: "Mara antwortet mit.",
    text: "Einfache Anliegen beantwortet Mara selbst — dann steht „Antwort von Mara“ dabei. Passt alles, klick „Erledigt“. "
      + "Heikles (Kündigung, Beschwerde, Anwalt, Inkasso, Erstattung, Löschwunsch, Post mit Frist) und Anliegen älter als 14 Tage beantwortet sie nicht: "
      + "Dann steht „Mara antwortet nicht: …“ dabei, und du antwortest wie bisher.",
    tipp: "Steht „Maras Vorschlag“ da, steht der Grund darüber, und „Vorschlag übernehmen“ holt ihn in dein Textfeld. Prüfen, anpassen, senden — "
      + "die Wortwand prüft jede Antwort wie bei der Mail und sagt dir, was du umschreiben sollst.",
  },
  {
    ziel: ".ti-karte-kopf",
    titel: "Der Verlauf bleibt lesbar.",
    text: "Jede Antwort steht im Ticket, mit Namen und Zeitpunkt. Du musst nichts in einem Chat suchen und "
      + "niemand muss raten, was zuletzt besprochen wurde.",
  },
  {
    // 25.08.2026 mitgezogen: Die Sichtbarkeit wurde an diesem Tag eingegrenzt.
    titel: "Du siehst deine — nicht die der anderen.",
    text: "In der Liste stehen die Anliegen, die dir zugewiesen sind, und die deiner eigenen Kunden. "
      + "Was Kollegen schreiben, siehst du nicht: In einem Anliegen steht oft, was ein Mensch uns über "
      + "sein Geld, seine Schulden oder eine Kündigung anvertraut hat. Das gehört zu dem, der ihn betreut.",
    tipp: "Ein herrenloses Anliegen eines fremden Kunden landet bei der Leitung — sie teilt es zu. Du musst es nicht suchen.",
  },
];

export const RUNDGANG_SPACE: RundgangSchritt[] = [
  {
    titel: "Der Raum, in dem das Team miteinander redet.",
    text: "Hier stehen Neuigkeiten, Erfolge und die Fragen der Kollegen. Er ersetzt keinen Anruf beim Betreuer und "
      + "kein Ticket — er ist der Ort für das, was alle angeht.",
  },
  {
    ziel: ".sp-tagesleiste",
    titel: "Deine Zahlen des Tages.",
    text: "Verdienst im laufenden Monat, wie viele Kontakte du heute dokumentiert hast, und wie viele Menschen "
      + "gerade in deiner Arbeitsliste stehen. Die Arbeitsliste hat immer höchstens sechs Plätze — steht daneben "
      + "eine größere Zahl, ist das dein Bestand, nicht deine Liste.",
  },
];


export const RUNDGANG_ACADEMY: RundgangSchritt[] = [
  {
    titel: "Die Ausbildung, die deinen Satz erhöht.",
    text: "In der Academy lernst du das Handwerk: Wie eine SCHUFA-Auskunft aufgebaut ist, welche Fristen für "
      + "Einträge gelten, was rechtlich geht und was nicht, und wie du ein Gespräch führst. Am Ende steht eine "
      + "Prüfung, danach das Zertifikat als Bonitätsmanager — und mit ihm ein höherer Provisionssatz.",
    tipp: "Das Zertifikat ist der schnellste Hebel, den du selbst in der Hand hast. Er wirkt auf jede Rate, die danach kommt.",
  },
  {
    titel: "Ehrlich bleiben zahlt sich aus.",
    text: "Die Prüfung merkt sich, wenn das Fenster gewechselt wird — nicht um dich zu ärgern, sondern weil ein "
      + "Zertifikat wertlos ist, das jeder bekommt. Nimm dir die Zeit und mach sie einmal richtig.",
  },
  {
    titel: "Was du hier lernst, brauchst du am Telefon.",
    text: "Die häufigsten Einwände kommen aus Unwissen des Kunden — über Fristen, über die eigene Auskunft, über "
      + "das, was FIAON tut und was nicht. Wer die Antworten kennt, muss nicht überreden. FIAON gibt keine "
      + "Rechtsberatung und verspricht kein Ergebnis; das ist keine Einschränkung, sondern dein Schutz.",
  },
];

export const RUNDGANG_MORE: RundgangSchritt[] = [
  {
    titel: "Alles, was du selten brauchst — aber dann sofort.",
    text: "Unter „More“ liegen dein Profil, deine Unterlagen, die Leitfäden, die Updates und die Werkzeuge. "
      + "Nichts davon brauchst du täglich, aber wenn du es brauchst, soll es an einer Stelle stehen.",
  },
  {
    ziel: ".mo-ich",
    titel: "Dein Profil — und dein Bild.",
    text: "Dein Foto sehen die Kollegen im Team-Feed und im Flur. Deine Erreichbarkeit pflegst du nicht hier, "
      + "sondern unter Availability: Dort trägst du ein, wann Kunden bei dir Termine buchen können.",
    tipp: "Wer keine Zeiten hinterlegt, bekommt keine gebuchten Termine. Das ist der häufigste Grund für einen leeren Kalender.",
  },
  // E-585 (17.12.2026): Die Handynummer im Profil wird wieder gebraucht — für die Hotline und „Über mein Handy anrufen".
  {
    ziel: '[data-rundgang="handy"]',
    // E-567 (21.12.2026): Vorher „Trag hier deine Handynummer ein“ → nachher der Hinweis aufs Profil.
    titel: "Dein Handy für Hotline und Anrufe.",
    text: "Deine Handynummer für Hotline und Anrufe findest du im Profil. Bist du laut Arbeitszeit im Dienst, aber nicht am Rechner, klingelt die Hotline "
      + "auf deinem Handy — du hörst, wer anruft, und nimmst mit der Taste 1 an. Kunden sehen deine Nummer nie.",
    tipp: "Mit „Über mein Handy anrufen“ im Telefon telefonierst du in bester Tonqualität — auch unterwegs oder bei schwachem WLAN.",
  },
  {
    ziel: ".mo-doks",
    titel: "Deine Unterlagen.",
    text: "Vertrag, Abrechnungen, Bescheinigungen — hier liegen sie zum Nachlesen und Herunterladen. Die "
      + "monatliche Abrechnung erscheint automatisch, sobald sie erstellt wurde.",
  },
];

// E-472 (09.12.2026): Die Skripte-Seite bekommt ihren Rundgang — mit den neuen Leitfäden „Verkaufsgespräch“ und
// „Startgespräch“, die die Leitfäden vom Juli 2026 ablösen.
export const RUNDGANG_SKRIPTE: RundgangSchritt[] = [
  {
    // E-567 (21.12.2026): Vorher „Aufklappen, dann öffnet ein Klick das PDF“ → nachher Liste links, Text rechts, „PDF öffnen“.
    titel: "Deine Leitfäden fürs Telefon.",
    text: "Hier liegen deine Leitfäden: „Verkauf“ für Lead, fertigen Antrag oder gemeldete Zahlung, „Onboarding“ für das "
      + "Startgespräch nach der ersten Rate. Links wählst du ein Skript, rechts steht der ganze Text – mit dem Knopf „PDF öffnen“.",
    tipp: "Vor dem ersten Anruf einmal ganz lesen. Danach brauchst du meist nur noch die Seite mit den Einwänden.",
  },
  {
    ziel: ".sk-liste",
    titel: "Jedes Gespräch beginnt gleich.",
    text: "Name bestätigen, dann den Aufnahme-Satz über deinem Anrufknopf sagen und das Ja abwarten. "
      + "Erst danach geht es um Antrag, Paket oder Betrag.",
  },
  {
    titel: "Land zuerst.",
    text: "Konto und Karte über unsere Partnerbank gibt es nur für Kunden in Deutschland. Wohnt der Kunde in Österreich "
      + "oder der Schweiz, verkaufst du die Arbeit an seiner Bonität — die Sätze dafür stehen in beiden Leitfäden.",
  },
  {
    titel: "Sätze, die halten.",
    text: "Verkauft wird der Wunsch des Kunden — mit seinem Wunschlimit. Jeder Satz in den Leitfäden ist mit unseren Regeln "
      + "geprüft und stimmt auch in vier Wochen noch.",
    tipp: "Weißt du etwas nicht: „Das will ich Ihnen nicht falsch beantworten — ich kläre das und melde mich heute noch.“",
  },
];

export const RUNDGANG_AVAILABILITY: RundgangSchritt[] = [
  {
    // E-567 (10.12.2026): neu für den umgebauten Raum — vorher „Kunde über seinen Link“; für FIAON Global geht es um Erstgespräche.
    titel: "Wann du arbeitest.",
    text: "Hier trägst du ein, wann du arbeitest. Nur in diesen Zeiten werden Erstgespräche bei dir gebucht — trägst du nichts ein, "
      + "kann niemand ein Gespräch bei dir eintragen. Mindestens 15 Stunden pro Woche.",
    tipp: "Trag lieber weniger Zeiten ein und halte sie zuverlässig, als viele, bei denen du nicht ans Telefon gehst. Termintreue wird gemessen.",
  },
  {
    ziel: '[data-fiaon="az-raster"]',
    titel: "Deine Woche malen.",
    text: "Über die Felder ziehen — mit Maus oder Finger. Ein Feld = 30 Minuten, markiert = Arbeitszeit. Am Handy wählst du erst den Tag "
      + "und tippst dann die halben Stunden einzeln an.",
    tipp: "Ohne Maus: Pfeiltasten wandern, Leertaste schaltet ein oder aus.",
  },
  {
    ziel: '[data-fiaon="az-vorlagen"]',
    titel: "Schnell eintragen.",
    text: "Vier Vorlagen tragen typische Blöcke ein — für Mo–Fr oder nur für einen Tag. Sie fügen Zeiten hinzu und ersetzen nichts. "
      + "Gleich danach steht „Rückgängig“ bereit.",
  },
  {
    ziel: '[data-fiaon="az-summe"]',
    titel: "Mindestens 15 Stunden.",
    text: "Hier siehst du deine Stunden pro Woche. Der Punkt wird grün, sobald 15 Stunden erreicht sind.",
  },
  {
    // 25.08.2026 mitgezogen: Florentine konnte einen Termin nicht anlegen und wusste nicht, dass diese Zeiten auch dafür gelten.
    titel: "Auch für Termine, die du selbst einträgst.",
    text: "Legst du im Kalender selbst einen Termin an, prüft die Plattform ihn gegen genau dieselben Zeiten. Steht hier für den "
      + "Mittwoch 10 bis 14:30, lässt sich für Mittwoch 9 Uhr kein Termin eintragen — auch nicht von dir.",
    tipp: "Bekommst du „Zu dieser Zeit werden keine Gespräche angeboten“, liegt es fast immer an dieser Seite.",
  },
  {
    ziel: '[data-fiaon="az-speichern"]',
    titel: "Erst Speichern macht es gültig.",
    text: "Über dem Knopf steht immer, was gilt: gelb „Nicht gespeichert“, grün „Gespeichert“. Schon gebuchte Termine bleiben, "
      + "auch wenn du deine Zeiten änderst — sie stehen weiter in deinem Kalender.",
  },
];

/** Alle Rundgänge unter dem Schlüssel ihres Raums — der Schlüssel wird auch
 *  als Merker gespeichert und darf sich deshalb nie ändern. */

/**
 * Der Raum der Leitung (25.08.2026, mit dem Neubau angelegt).
 *
 * Justin: „Der Vertriebsleiter soll ‚alles' machen können." Genau das muss der
 * Rundgang sagen — sonst sucht jemand mit voller Berechtigung nach einer
 * Erlaubnis, die er längst hat.
 */
export const RUNDGANG_VERTRIEB: RundgangSchritt[] = [
  {
    titel: "Hier siehst du alles.",
    text: "Dieser Raum kennt keine Grenzen: jeden Menschen in der Kartei, jede Zahlung, jeden "
      + "Mitarbeiter. Was du hier änderst, wirkt sofort und steht mit deinem Namen im Verlauf — "
      + "das ist kein Misstrauen, sondern der Grund, warum du es überhaupt darfst.",
    tipp: "Die fünf Bereiche folgen dem Arbeitstag, nicht der Technik: Lage · Kunden · Team · Geld · Ordnung.",
  },
  {
    // E-567 (21.12.2026): Vorher „Ist die Seite leer, ist wirklich nichts offen“ → nachher immer sechs Kacheln, bei 0 grau.
    ziel: ".lt-punkte",
    titel: "Die Lage zeigt nur, was eine Entscheidung braucht.",
    text: "Keine Kachelwand mit allen Zahlen, die es gibt — nur die, zu denen du etwas TUN musst: "
      + "Menschen ohne Betreuer, gebrochene Zusagen, bezahlte Kunden ohne Startgespräch. Es stehen immer "
      + "sechs Kacheln da; steht eine auf 0, ist sie grau. Jede öffnet die passende Liste.",
    tipp: "Jeder Punkt ist anklickbar und führt genau dorthin, wo man ihn abarbeitet.",
  },
  {
    // E-567 (21.12.2026): „verzeiht Tippfehler“ gestrichen (der Server sucht nach Wortteilen); „auch bezahlte Kunden“
    // richtiggestellt — unter „Alle“ nur Stufe 1–3, Bezahlte unter „Bezahlt“ (vertrieb.tsx, KUNDEN_FILTER).
    ziel: ".lt-such-feld",
    titel: "Die Suche geht über die GANZE Kartei.",
    text: "Name, E-Mail, Telefon, Vorgangsnummer oder Verwendungszweck — ein Teil des Wortes reicht. "
      + "Anders als in deiner eigenen Arbeitsliste findest du hier jeden Kunden: Unter „Alle“ stehen alle in "
      + "Arbeit (Stufe 1 bis 3), Bezahlte unter „Bezahlt“, dazu eigene Filter für Gesperrte, die ohne Betreuer und das Archiv.",
    tipp: "Jede Zeile öffnet DIESELBE Akte wie in Pipeline und Bestand. Es gibt nur eine Akte im ganzen Haus.",
  },
  {
    // E-567 (21.12.2026): Reiter der Akte „Zahlungen & Raten“ → „Geld“.
    titel: "Zahlungen buchst du in der Akte, nicht in einer Liste.",
    text: "Im Bereich „Geld“ siehst du, wo Geld fehlt — buchen tust du es in der Akte im Reiter "
      + "„Geld“. Dort liegt der Beleg dabei, das Abo startet und die Provision "
      + "entsteht. Ein zweiter Weg von der Liste aus wäre ein zweiter Ort, an dem dasselbe "
      + "passiert, und beide liefen mit der Zeit auseinander.",
  },
  {
    // E-567 (21.12.2026): „Testeinträge“ gestrichen — der Bereich zeigt Dubletten und die Befunde der Bestandswache.
    titel: "Ordnung ist die Arbeit, die sonst liegen bleibt.",
    text: "Dubletten und die Befunde der Bestandswache. Ein Mensch, der zweimal in "
      + "der Kartei steht, bekommt zwei Rechnungen und zwei Anrufe. „Jetzt suchen“ zeigt die Paare "
      + "mit Grund und Betreuung beider Seiten. Zusammenführen ist NICHT umkehrbar — deshalb steht "
      + "der Knopf dafür in der Akte, wo du beide Seiten vollständig siehst, und nicht in der Trefferliste. "
      + "Eine Betreuer-Wahl verlangt das System nur bei zwei AKTIVEN Betreuern; sonst übernimmt der eine.",
    tipp: "Einmal die Woche reicht. Aber dann wirklich.",
  },
];


// 28.08.2026, mit der Mail-Galerie zusammen angelegt (Rundgang-Pflicht:
// jede neue Seite erklaert sich selbst).
export const RUNDGANG_MAILS: RundgangSchritt[] = [
  {
    titel: "Jede Mail des Hauses — bevor der Kunde sie sieht.",
    text: "Diese Galerie zeigt saemtliche E-Mails, die FIAON an Kunden verschickt — mit "
      + "Beispieldaten, aber pixelgenau so, wie sie im Postfach ankommen. Wenn du am Telefon "
      + "sagst \u201eSie bekommen gleich eine E-Mail von uns\u201c, weisst du hier vorher, "
      + "was drinsteht und wie sie aussieht.",
    tipp: "Einmal durchklicken lohnt sich: Wer die Mails kennt, beantwortet Rueckfragen dazu in Sekunden.",
  },
  {
    titel: "Senden geht in der Akte — mit Vorschau.",
    text: "Von hier aus wird nichts verschickt. In der Kundenakte gibt es den Knopf "
      + "\u201eE-Mail senden\u201c: Dort waehlst du die Mail, siehst die Vorschau mit den ECHTEN "
      + "Daten dieses Kunden — Name, Betrag, Verwendungszweck — und schickst erst dann ab. "
      + "Jeder Versand steht danach im Verlauf und im Protokoll. Und mit \u201eFreie Nachricht\u201c schreibst du eigenen Text, der automatisch im FIAON-Design ankommt \u2014 Kopf, Fu\u00df und Anrede setzt das System.",
    tipp: "Erst die Vorschau lesen, dann senden. Steht dort ein leeres Feld, stimmt etwas an den Kundendaten.",
  },
];

export const RUNDGANG_ASSISTENT: RundgangSchritt[] = [
  {
    titel: "Das ist dein Copilot — er erledigt, du entscheidest.",
    text: "Du sagst in normalem Deutsch, was passieren soll: „Fasse den Kunden Michael zusammen“, "
      + "„Sende ihm die Zahlungsdaten“, „Buche morgen 14 Uhr einen Termin“. Der Copilot sucht den "
      + "Kunden, liest die Akte und arbeitet mit denselben Wegen, die du auch von Hand nehmen würdest — "
      + "er hat keinen einzigen Knopf, den du nicht auch hättest.",
    tipp: "Sprich mit ihm wie mit einem Kollegen, nicht wie mit einer Suchmaschine. Ganze Sätze funktionieren am besten. Morgens reicht „Was steht heute an?“ — er schreibt dir den Tagesbrief; vor einem Anruf „Bereite den Anruf mit … vor“.",
  },
  {
    ziel: "[data-fiaon='assistent-eingabe']",
    titel: "Ein Feld, alles drin.",
    text: "Hier tippst du deinen Auftrag. Enter sendet, Shift+Enter macht eine neue Zeile. Solange der "
      + "Copilot arbeitet, siehst du seine Antwort live entstehen — und jedes Werkzeug, das er benutzt, "
      + "erscheint als eigene Karte mit Status.",
  },
  {
    titel: "Alles mit Folgen wartet auf DICH.",
    text: "Mails, Termine, Bestellungen, Kontosperren, Einmal-Passwörter: Solche Aktionen führt der "
      + "Copilot NIE selbst aus. Er bereitet sie vollständig vor — bei Mails siehst du die echte Vorschau, "
      + "genau wie sie ankommt — und du klickst auf „Ausführen“ oder „Abbrechen“. Nach 15 Minuten "
      + "verfällt eine vorbereitete Aktion von selbst.",
    tipp: "Lies die Karte, bevor du bestätigst — du unterschreibst hier mit deinem Namen: Jede Aktion steht als „KI-Assistent im Auftrag von dir“ im Verlauf der Akte.",
  },
  {
    ziel: "[data-fiaon='assistent-anheften']",
    titel: "Eine Akte anheften spart dir jedes „bei Kunde X“.",
    text: "Such hier einen Kunden und heft seine Akte an die Sitzung. Ab dann beziehen sich alle "
      + "Aufträge auf diesen Menschen: „Was ist offen?“, „Schick ihm die Zahlungsdaten“, „Notiere: "
      + "ruft Montag zurück“ — ohne dass du den Namen wiederholst.",
  },
  {
    ziel: "[data-fiaon='assistent-sitzungen']",
    // E-567 (21.12.2026): Vorher „links … / Bühne / drei Striche“ → nachher Rechner links, Handy „Sitzungen“, „Neue Sitzung“ oben rechts.
    titel: "Deine Sitzungen bleiben da.",
    text: "Deine Sitzungen findest du am Rechner links, am Handy über „Sitzungen“. „Neue Sitzung“ steht oben rechts. "
      + "Umbenennen und archivieren geht über die kleinen Zeichen. Ein Klick öffnet den Verlauf samt aller Aktionskarten, "
      + "auch die noch offenen Bestätigungen.",
  },
  {
    ziel: "[data-fiaon='assistent-legende']",
    titel: "Was er kann — und was er nie kann.",
    text: "Hier steht ehrlich, welche Werkzeuge der Copilot hat und welche davon deine Bestätigung "
      + "brauchen. Was er grundsätzlich NICHT kann: löschen, Zahlungen oder Raten buchen, mehr als fünf "
      + "Kunden in einem Auftrag anfassen. Diese Grenzen stehen im Code, nicht in einer Bitte.",
    tipp: "In Kundentexten blockt der Copilot verbotene Wörter (Beratung, Garantie, Score-Versprechen) von selbst — die Entscheidung trifft immer die Bank.",
  },
];

export const RUNDGANG_FIRMEN: RundgangSchritt[] = [
  {
    titel: "Hier holst du Unternehmen ins Haus.",
    // 17.09.2026 (E-188): Das Cockpit verkauft FIAON Global. Die Business-Abos sind eingestellt.
    // E-556 (08.12.2026): Vorher „Team vor Ort in den USA. Vier Pakete, jedes ein EINMALPREIS“ → nachher das eine Produkt
    // (E-509/E-510) und das Ziel je Lead aus dem Team-Leitfaden (15 Minuten, Erstgespräch fest eintragen, Früh-/Abendblock).
    // E-597 (18.12.2026, Team-Meeting), vorher → nachher: „binnen 15 Minuten anrufen und das Erstgespräch fest eintragen“ → das ganze
    // Gespräch selbst führen und die Prüfungsseite noch im Anruf per E-Mail schicken (Leitfaden-Klappe, shared/fiaon-global-vertrieb.ts).
    // E-692 (31.12.2026), vorher → nachher: „Dein Ziel bei jedem neuen Lead: binnen 15 Minuten anrufen“ → neue Leads bekommen zuerst ihre Prüfung
    // per E-Mail und WhatsApp. Angerufen wird, wer Hilfe möchte; dann gibt es eine Aufgabe.
    text: `Hier verkaufst du FIAON Global — seit dem 13.11.2026 ein Produkt: „${GL_PRODUKT}“. FIAON gründet die `
      + "US-Gesellschaft, holt jede Unterlage ein und bereitet die Anträge vor. Ein neuer Lead bekommt zuerst seine Prüfung, per E-Mail "
      + "und mit seinem Ja auch auf WhatsApp. Du rufst ihn an, wenn er Hilfe möchte: Dann bekommst du eine Aufgabe, und er steht oben in der "
      + "Liste. Ruf binnen 15 Minuten an, führ das ganze Gespräch selbst und geh mit ihm seine Prüfung durch. Hat er noch keine, schickst du "
      + "sie ihm noch im Anruf per E-Mail. "
      + "Dazu kommt die Kaltakquise: Der Ring oben zählt deine Anrufe aufs Tagesziel von 50. "
      // E-556 Runde 3 (09.12.2026, Fund K2-1): Vorher ohne Länder-Grenze → nachher wie die Leitfaden-Klappe: Österreich nie kalt.
      + "Österreich: keine Kaltakquise — eine Firma aus Österreich rufst du nur an, wenn sie sich selbst gemeldet hat. "
      // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 4): Der Hinweis steht jetzt auch AUF der Karte (KALTAKQUISE_AT_KARTE).
      + "Den Hinweis siehst du dann auch auf der Karte, über der Nummer. "
      + "Alles, was du dafür brauchst, liegt in diesem einen Raum.",
    tipp: "Im Frühblock (08:30–10:30) rufst du zuerst zugesagte Rückrufe an, dann alle, die seit gestern 17 Uhr um einen Anruf gebeten "
      + "haben (montags die vom Wochenende zuerst), dann fällige Versuche. Im Abendblock (17:00–18:30) "
      + "kommen Versuch 2 vom Tag und alle „nicht erreicht“ vom Morgen.",
  },
  {
    ziel: ".fk-ring",
    // E-567 (21.12.2026): Vorher „Darunter stehen deine Treffer“ → nachher „Daneben“ (neue Anordnung).
    titel: "Der Ring ist dein Tag.",
    text: "Er zählt jeden festgehaltenen Anruf aufs 50er-Ziel. Daneben stehen deine Treffer der "
      + "Woche — Termine und Abschlüsse. Der Ring füllt sich nur, wenn du nach jedem Gespräch "
      + "ein Ergebnis klickst. Kein Klick, kein Zähler, kein Nachweis.",
    tipp: "",
  },
  {
    // E-567 (21.12.2026): Vorher „Liste einkleben“ und „Klick öffnet rechts die Anruf-Karte“ → nachher „Firmen einfügen“
    // (Knopf oben rechts) und Rechner rechts / Handy eigene Seite mit „Zur Liste“.
    ziel: ".fk-liste",
    titel: "Die Liste sagt dir, wer dran ist.",
    text: "„Jetzt dran\u201c zeigt zuerst fällige Wiedervorlagen (Menschen, denen du einen Anruf "
      + "versprochen hast), dann Neues. "
      // E-692 (31.12.2026), neu: Wessen Prüfung läuft, der steht nicht in „Jetzt dran“.
      + "Führen E-Mail und WhatsApp einen Lead gerade durch seine Prüfung, steht er hier nicht: Du findest ihn unter „Meine“ und „Alle“ mit "
      + "der Marke „Prüfung läuft“. Endet sie ohne Abschluss, kommt er von selbst zurück. "
      + "Ein Klick öffnet am Rechner rechts die Anruf-Karte, am Handy eine eigene Seite "
      + "mit „Zur Liste\u201c. Nachschub holst du dir über „Firmen einfügen\u201c (Knopf oben rechts) — eine Excel-Kopie reicht, Doppelte sortiert das System aus. "
      // 17.09.2026 (E-188) mitgezogen: der Eingang von fiaon.com/business.
      // E-556 (08.12.2026): Vorher „mit Paketwunsch auf der Karte“ und „steht zusätzlich in deinem Kalender“ → nachher seine
      // Angaben aus der Anfrage (Pakete gibt es nicht mehr) und der Kalender der Gesprächsperson (globalTerminBuchen).
      + "Ganz oben stehen außerdem Unternehmen, die sich SELBST gemeldet haben: Wer auf "
      + "fiaon.com ein Erstgespräch zu FIAON Global bucht oder um einen Anruf bittet, "
      + "erscheint hier mit dem Zusatz „FIAON Global\u201c — mit seinen Angaben aus der Anfrage auf der Karte und der "
      + "Buchung im Verlauf. Ein früherer Paketwunsch steht dort nur noch als Hinweis auf die alte Preisliste. Das gebuchte "
      + "Gespräch steht im Kalender der Person, die das Erstgespräch führt. "
      // E-476 (05.11.2026) mitgezogen: Antworten im Klartext und das Lead-Dossier an Justin.
      + "Die Antworten aus dem Meta-Formular stehen im Klartext da (nicht mehr als Code), und im Verlauf "
      + "siehst du die Zeile „Lead-Dossier an Justin\u201c — Justin hat den Lead mit dem Check schon auf dem Tisch. "
      + "Steht dort „Justin ruft selbst an\u201c, ist dein Auftrag dazu geschlossen.",
    tipp: "Wiedervorlagen zuerst. Ein gehaltenes Versprechen verkauft besser als zehn Kaltanrufe.",
  },
  {
    // 16.11.2026 (E-516, Florentine): Die Suche fand vorher nur Nummern.
    ziel: ".fk-suche",
    titel: "Die Suche findet jede Firma — mit Namen, Mail oder Nummer.",
    text: "Tipp einen Firmennamen, den Namen des Ansprechpartners, eine E-Mail, die Website, den Ort oder eine Telefonnummer ein "
      + "(ab drei Ziffern, „0152 …\u201c findet auch „+49 152 …\u201c). Sobald du tippst, sucht sie in ALLEN Firmen — egal, welcher Reiter "
      + "offen ist. Über der Liste steht, wie viele Treffer es gibt. Heißt eine Karte nur „GmbH\u201c, „Selbständig\u201c oder „Privatperson · …\u201c, "
      + "findet die Suche sie auch über den echten Firmennamen aus der Anfrage — der steht klein unter dem Namen.",
    tipp: "Ruft jemand zurück und du weißt nur den Nachnamen: einfach eintippen, ein Klick, die Karte ist offen.",
  },
  {
    ziel: ".fk-karte",
    titel: "Die Anruf-Karte: ein Blick, alles da.",
    text: "Große Nummer zum Antippen, Website, Verlauf, Notizfeld. Und der wichtigste Knopf: "
      + "„KI-Vorbereitung\u201c — ein Klick, und das System liest die Website der Firma und legt dir "
      // E-556 (08.12.2026): Vorher „… und das passende Paket hin“ → nachher „Passender Weg:“ (Feld `weg` der KI-Vorbereitung).
      + "Gesprächseinstieg, Anknüpfungspunkte, kluge Fragen und unter „Passender Weg“ den Weg zum Angebot hin "
      + "(Honorarrechner, persönliches Angebot, Miami, ohne Kapital oder bestehende LLC — oder „noch offen“ mit Grund). "
      + "Dreißig Sekunden Vorbereitung, die dich klingen lassen wie einen, der die Firma kennt.",
    tipp: "Erst Vorbereitung lesen, dann wählen. Der Einstiegssatz ist zum laut Vorlesen gebaut.",
  },
  // E-579 (17.12.2026, Team-Treffen 14./16.12.): der Kopf der Karte — Angebot, Rückruf, letztes Gespräch auf einen Blick.
  {
    ziel: ".ak-kopf",
    titel: "Oben auf einen Blick: Angebot, Rückruf, letztes Gespräch.",
    text: "Ganz oben in der Karte stehen drei Zeilen: das Angebot (Stand und bis wann es gilt), der nächste Rückruf (wann und wer ihn "
      + "vereinbart hat, dazu ein gebuchter Termin) und das letzte Gespräch mit Notiz. Gezählt wird alles: Anrufe hier in der Karte und "
      + "Ergebnisse auf der Seite „Offene Angebote“.",
    tipp: "„Zum Angebot“ siehst du, wenn du für FIAON Global zuständig bist oder zur Leitung gehörst. Steht dort „Wiedervorlage“, hat das System den Tag gesetzt — vereinbart ist dann nichts.",
  },
  {
    ziel: ".fk-ergebnisse",
    titel: "Nach JEDEM Gespräch: ein Klick.",
    text: "Sieben Ausgänge, mehr gibt es nicht. Das System setzt Status und Wiedervorlage von "
      + "selbst: Nicht erreicht kommt in zwei Tagen wieder, Mailbox morgen, Interesse morgen. "
      + "Du musst dir nichts merken — du musst nur ehrlich klicken. "
      // E-476 Scheibe 5 (05.11.2026) mitgezogen: Pflicht-Notiz und Termin-Regel bei Business-Leads.
      // E-556 (08.12.2026): Vorher „Justin liest sie vor dem Gespräch“ → nachher die Gesprächsperson; der Knopf behält seinen Namen.
      + "Bei einem Business-Lead (FIAON Global) gilt dazu: Bei „erreicht — Interesse“ oder „Termin vereinbart“ sind zwei, drei Sätze "
      + "Pflicht, was er selbst erzählt hat — wer das Erstgespräch führt, liest sie vorher. „Termin vereinbart“ gibt es nur mit einem Termin im "
      + "Kalender: Der Knopf öffnet dann „Termin bei Justin eintragen“. Er heißt noch so, bucht aber in die freien Zeiten der Gesprächsperson.",
    tipp: "Trag auch „nicht erreicht“ immer ein — dein Auftrag bleibt dann offen bis zum nächsten Versuch, und Justins nächste Mail an den Lead passt dazu. "
      // E-580 Punkt 3 (17.12.2026) mitgezogen: WhatsApp nach „nicht erreicht“.
      + "Ist im Chefbüro „nicht erreicht → WhatsApp“ an, schreibt Mara einem Business-Lead mit Ja zu WhatsApp danach einmal auf WhatsApp "
      + "(mit seinem Link für eine neue Zeit, 8–20 Uhr, höchstens einmal am Tag) — die Meldung oben sagt dir, ob es rausging.",
  },
  // E-487 (09.11.2026): Rückruf selbst eintragen — der Knopf steht direkt über den Ergebnis-Knöpfen (ohne `ziel`, er ist eingeklappt).
  {
    titel: "Rückruf ausgemacht? Selbst eintragen.",
    text: "Sagt dir jemand „Rufen Sie mich nächste Woche an“, klappst du über den Ergebnis-Knöpfen „Rückruf vereinbart?“ auf und "
      + "wählst den Tag — und die Uhrzeit, wenn ihr eine ausgemacht habt. Dann klickst du das Ergebnis (meist „Erreicht — Interesse“). "
      + "Bis dahin ist die Firma aus „Jetzt dran“ raus, am Tag steht sie oben mit „Rückruf 10:00“, und 10 Minuten vorher kommt eine Mail an dich.",
    // E-556 (08.12.2026): Vorher „Ein Termin, bei dem Justin anruft …“ → nachher das Erstgespräch bei der Gesprächsperson,
    // dazu die Regel für neue Leads aus dem Team-Leitfaden (erst Rückruf auf heute, dann „Nicht erreicht“).
    tipp: "Das Erstgespräch (die Gesprächsperson ruft an) trägst du mit „Termin bei Justin eintragen“ ein. Der Rückruf ist für dich. "
      + "Neuen Lead nicht erreicht? Erst den Rückruf auf heute im anderen Block setzen, dann „Nicht erreicht“ klicken — sonst liegt er zwei Tage weg.",
  },
  // E-487 (09.11.2026, Justin: „ALLES … WhatsApp“): das Ja zu WhatsApp am Telefon — das Häkchen steht nur bei Business-Leads (ohne `ziel`).
  // Nachbesserung (Gutachten, 09.11.2026) mitgezogen: zählt nur nach „Erreicht — Interesse“ oder dem Termin, nicht nach „macht den Antrag“.
  {
    titel: "Darf Mara ihm schreiben? Frag am Telefon.",
    text: "Bei einem Business-Lead steht direkt über den Ergebnis-Knöpfen das Häkchen „Möchte auch per WhatsApp (am Telefon gefragt)“. "
      + "Lies ihm im Gespräch den Satz darunter vor (er nennt FIAON, WhatsApp und „STOPP“). Sagt er Ja, hakst du es und klickst „Erreicht — Interesse“ "
      // E-556 (08.12.2026): Vorher „trägst den Termin bei Justin ein“ → nachher das Erstgespräch über den Knopf; ehrlich dazu,
      // wann Mara wirklich schreibt (KI-Pause, freigegebene Vorlage). Der letzte Satz bleibt wörtlich (pruef-mara-business liest ihn).
      // E-556 Runde 2 (Fund K15/T11): Vorher „sobald die KI-Pause aus ist und die passende Vorlage … freigegeben ist“ → nachher so,
      // wie der Takt es tut (waGlobalTakt prüft keine KI-Pause, nur „Mara Business an“, „Takt an“ und Metas Freigabe); führt jemand
      // aus dem Team statt Justin, gehen Begrüßung, Terminbestätigung, Erinnerung und Nachfrage nur über die …_v2-Vorlagen (Teil N4b).
      + "oder trägst das Erstgespräch mit „Termin bei Justin eintragen“ ein. Das System merkt sich dein Ja mit deinem Namen, der Uhrzeit und dem Satz; "
      + "Mara schickt ihm dann auf WhatsApp die Begrüßung (8–20 Uhr), hat er einen Termin, die Terminbestätigung und am Vortag die Erinnerung; "
      + "steht noch keiner, nach zwei stillen Tagen einmal eine Nachfrage. Das sind feste Texte ohne KI: Sie gehen, sobald Mara Business und ihr Takt "
      + "im Lead-Motor an sind und Meta die passende Vorlage freigegeben hat. Führt jemand aus dem Team statt Justin das Erstgespräch, nimmt "
      + "Mara die neuen Vorlagen mit „_v2“ und dem Namen der Gesprächsperson — bis Meta sie freigibt, geht keine Vorlage. Auf seine frei "
      + "geschriebenen Fragen antwortet Mara erst, wenn die KI-Pause aus ist. "
      + "Bei „macht den Antrag“ schreibt Mara nicht — da führt ihn die Info-Mail mit dem Link.",
    tipp: "Kein Ja, kein Haken: Ohne sein Ja schreibt Mara nie zuerst. Mit „STOPP“ kann er jederzeit aufhören.",
  },
  // E-580 (17.12.2026, Meeting 14.12.): „Nicht mehr kontaktieren“ mit Grund — die Leiste steht oben auf jeder geöffneten Karte
  // (ohne `ziel`: sie erscheint erst mit einer gewählten Firma).
  {
    titel: "Nicht mehr kontaktieren? Mit Grund festhalten.",
    text: "Will jemand keinen Kontakt mehr, meldet sich nie zurück oder gibt es einen ernsten Grund (zum Beispiel psychische Belastung), "
      + "klickst du oben auf der Karte „Nicht mehr kontaktieren“, wählst den Grund und schreibst ihn in einem Satz dazu. Dann steht oben rot "
      + "„Nicht mehr kontaktieren“ mit Grund, Datum und deinem Namen. Die Firma fällt aus „Jetzt dran“ und aus den Rückruf-Erinnerungen, "
      + "Mara und die automatischen Mails schreiben ihr nicht mehr, und der Honorarrechner erstellt ihr kein neues Angebot. "
      + "Niemand wird gelöscht oder deaktiviert — Verträge und Zahlungen laufen weiter.",
    tipp: "In „Meine“ und „Alle“ steht die Firma weiter, mit der Marke „gesperrt“. Aufheben kann nur die Leitung, mit Grund. "
      + "Dasselbe gibt es in der Akte eines Privatkunden.",
  },
  // E-476 Scheibe 5 (05.11.2026): EIN Stand je Business-Lead — die Leiste erscheint nur bei Business-Leads (ohne `ziel`).
  {
    titel: "Ein Lead, ein Stand — oben auf der Karte.",
    // E-556 (08.12.2026): Vorher „der Termin bei Justin“ → nachher das Erstgespräch (die Leiste nennt, bei wem: leadStandAnsicht).
    // E-692 (31.12.2026), vorher → nachher: „Jeder neue Lead kommt als kurze Lead-Meldung“ → nur, wer deinen Anruf braucht; und während der
    // Prüfung sagt die Leiste „kein Anruf nötig“, eine Absage ist dann nur ein Vermerk.
    text: "Bei einem Business-Lead steht oben auf der Anruf-Karte die Stand-Leiste: Anfrage (wann, woher), Mail von Justin, deine "
      + "Anrufe, das Erstgespräch (Tag, Uhrzeit und bei wem) — und darunter, was jetzt dran ist („Jetzt: anrufen — wartet seit 20 Min.“). Läuft "
      + "seine Prüfung, steht dort, dass du nicht anrufen musst. Anfrage, Auftrag "
      + "und Kalender ziehen mit: Trägst du ein Ergebnis ein oder bucht der Lead, schließt sich dein Auftrag von selbst; sagt er ab, "
      + "geht er wieder auf. Läuft dann noch seine Prüfung, steht die Absage nur im Verlauf.",
    tipp: "Braucht ein Lead deinen Anruf, kommt eine kurze Lead-Meldung an deine Firmenadresse, nie an eine private. Reagiert nach 15 Minuten "
      + "(Dienstzeit) niemand, kommt eine Erinnerung; nach 60 Minuten erfährt es Justin, und die Vertretung bekommt den Rückruf.",
  },
  // E-476 Scheibe 3 (05.11.2026, Entscheidung 1A): das Erstgespräch mit einem Business-Lead führt Justin.
  // E-556 (08.12.2026): Vorher „Das erste Gespräch … führt Justin“, „Justins freie Zeiten“, „Justin bekommt „Termin steht““ →
  // nachher die Gesprächsperson (Chefbüro „Gespräche führt“, globalKalenderPerson). Der Knopf behält seinen Namen. Was danach
  // passiert, steht im Code (globalTerminBuchen): Führt jemand aus dem Team, bekommt sie das Erstgespräch als Aufgabe mit Mail;
  // „Termin steht“ geht nur an Justin, wenn er selbst führt.
  {
    ziel: ".fk-justin-knopf",
    // E-597 (18.12.2026, Team-Meeting), vorher → nachher: „Interesse? Trag das Erstgespräch sofort ein.“ (der Termin war das Ziel jedes
    // Anrufs) → nur noch, wenn er gerade keine Zeit hat oder dir „Persönliches Angebot erstellen“ fehlt; der Normalfall ist die Prüfungsseite.
    titel: "Keine Zeit jetzt? Dann ein fester Termin.",
    text: "Normalerweise führst du das ganze Gespräch gleich selbst und schickst noch im Anruf die Prüfungsseite (Schritt „Prüfungsseite“). "
      + "Hat er gerade keine Zeit — oder fehlt dir der Knopf „Persönliches Angebot erstellen“ —, buchst du hier das Gespräch bei der "
      + "Gesprächsperson (wer das ist, stellt Justin im Chefbüro ein): „Termin bei Justin eintragen“. Der Knopf heißt noch so, bucht aber "
      + "in die freien Zeiten der Gesprächsperson. Biete immer zwei Zeiten zwischen 9 und 12 Uhr an, die früheste zuerst, binnen "
      + "24 Stunden. Pflicht sind zwei, drei Sätze „Was er selbst erzählt hat“ (wer, was, wie groß, wie ernst) und deine "
      + "Einschätzung heiß, warm oder kalt — wer das Erstgespräch führt, liest das vorher (das Feld ist mit deiner Anruf-Notiz vorbefüllt). "
      + "Der Lead bekommt sofort die Bestätigung per Mail, dein Auftrag schließt sich von selbst, und dein Anruf „erreicht — Termin "
      + "vereinbart“ ist automatisch mit eingetragen (kein zweiter Klick). Die Gesprächsperson bekommt das Erstgespräch als Aufgabe "
      + "mit Mail und hat es im Kalender; führt Justin selbst, bekommt er statt dessen „Termin steht“. Hat der Lead schon "
      + "selbst über seinen persönlichen Link gebucht, ist dein Auftrag ebenfalls zu — dann musst du nichts tun.",
    tipp: "Fehlt die Mail-Adresse, frag sie im Gespräch und trag sie im Feld ein — ohne Mail keine Bestätigung. Will er lieber "
      + "selbst wählen, kopier seinen persönlichen Terminlink (Name und Nummer sind dort schon eingetragen).",
  },
  // E-476 Scheibe 4 (05.11.2026, Entscheidung 2A): dem Lead schreibt Justin — aus js@, mit seinem Terminlink.
  {
    titel: "Was der Lead schon von Justin bekommen hat.",
    // E-556 (08.12.2026) mitgezogen: Seit 67bc04b3 (08.12.) gehen W und N1–N3 auch, wenn nicht Justin die Erstgespräche führt —
    // aus js@ in Justins Stimme, mit dem Namen der Gesprächsperson (ohne brauchbaren Namen wartet die Willkommens-Mail).
    // E-692 (31.12.2026), vorher → nachher: „jeder neue Business-Lead bekommt … seinen Terminlink; darin steht auch, dass du anrufst“ → die
    // meisten bekommen zuerst ihre Prüfung, ohne Anruf-Zusage; Terminlink, Anruf-Zusage und Nachfass-Mails nur noch auf Englisch oder von woanders.
    text: "Schreibt er Deutsch und kommt er aus Deutschland, Österreich oder der Schweiz, bekommt er kurz nach dem Formular seine Prüfung per "
      + "E-Mail, von Justin aus js@. Danach erinnert ihn 28 Tage lang jeden Tag eine E-Mail, mit seinem Ja auch WhatsApp. Das hört von selbst "
      + "auf, sobald er unterschreibt, antwortet oder absagt. Du musst dafür nichts tun. Schreibt er Englisch oder kommt er aus einem anderen "
      + "Land, bekommt er eine Mail von Justin mit seinem persönlichen Terminlink. Darin steht, dass du anrufst, und du bekommst eine Aufgabe. "
      + "Führt nicht Justin die Erstgespräche, nennt die Mail die Gesprächsperson; sie kommt trotzdem von Justin, in seiner Stimme. Bucht er "
      + "nicht und antwortet nicht, folgen höchstens drei kurze Nachfass-Mails (die erste erst nach deinem angekündigten Anruf). "
      + "Sie hören auf, sobald er bucht, antwortet, „keine Mails\u201c schreibt — oder sobald du ein Anruf-Ergebnis „erreicht\u201c oder "
      + "„Nummer falsch\u201c einträgst. Im Verlauf siehst du jede Mail. Zeigt die Stand-Leiste „keine Mail von Justin“, bist du sein erster "
      + "Kontakt. Antwortet er, bekommst du EINEN "
      + "Auftrag „hat geschrieben\u201c (fällig zu seiner Wunschzeit, wenn er eine nennt). Schreibt er „kein Interesse\u201c, schließt "
      + "sich dein Auftrag — dann bitte nicht mehr anrufen.",
    tipp: "„Nicht erreicht\u201c einzutragen ist wichtig: Justins nächste Nachfass-Mail sagt dann genau das („mein Kollege hat "
      + "versucht, Sie anzurufen\u201c) — so passt alles zusammen.",
  },
  {
    // E-476 Scheibe 4 mitgezogen: Business-Rahmen „FIAON Global“, Antworten an Justin; bei einem Business-Lead ohne Preisliste.
    // E-556 (08.12.2026): Vorher Weg 1 „Info-Mail … mit den vier Paketen und dem Link zum Auftrag“, „Auftragslink kopieren“ und
    // Weg 2 „Abschluss am Telefon“ (Global-Paket, Einmalpreis) → nachher der Normalfall Erstgespräch, die neue Info-Mail
    // (shared/fiaon-global-vertrieb.ts), „Honorarrechner-Link kopieren“ und „Angebot gemeinsam öffnen“ (Knopf-Namen aus Teil 2).
    // E-597 (18.12.2026, Team-Meeting), vorher → nachher: „Interesse? Dann gibt es zwei Wege. Weg 1 ist der Normalfall: das Erstgespräch …“
    // → der Normalfall ist die Prüfungsseite im Anruf (Schritt danach); die Info-Mail bleibt für „lieber schriftlich“ und für Fälle ohne
    // Prüfungsseite. Der Rest des Textes bleibt Zeichen für Zeichen.
    titel: "Lieber schriftlich? Die Info-Mail.",
    // E-556 Runde 3 (09.12.2026, Funde K2-9/T2-6), vorher → nachher: Vorher „Das Land liest die Mail aus Vorwahl und Mail-Endung“ und
    // „Bei Kaltakquise nennt die Mail, wie wir arbeiten, das Honorar (für Österreich und bei unbekanntem Land ohne Betrag) und den Weg
    // zum Angebot“ — das war der Stand vor Runde 2. Nachher so, wie Route und Karte es tun: Land bei einem Lead zuerst aus seiner Anfrage;
    // die Fassung steht unter dem Knopf und in der Meldung; der Weg zum Angebot im Honorarrechner nur für Deutschland und die Schweiz
    // (Lead: nach „macht den Antrag“, wenn seine Anfrage dazu passt); ein anderes Land mit Honorar, ohne Konto/Karte und ohne
    // Honorarrechner; nach Österreich keine Kaltakquise-Mail (Teil A dieser Runde: K2-1, K2-5, K2-8, K2-16).
    text: "Der Normalfall ist die Prüfungsseite noch im Anruf (nächster Schritt). Will er es lieber erst schriftlich — oder passt die Prüfungsseite "
      + "nicht (ohne Kapital, anderes Land): „Info-Mail senden“ — die Firma bekommt sofort eine Mail als „FIAON Global“ mit deinem Namen. Unter dem Knopf steht, welche Fassung "
      + "rausgeht; die Meldung danach nennt sie noch einmal. Das Land kommt bei einem Lead zuerst aus seiner Anfrage, sonst aus Vorwahl und "
      + "Mail-Endung — zeigt eine davon Österreich, gilt immer Österreich; ist es unklar, geht die vorsichtige Fassung ohne Beträge. "
      + "Ein Business-Lead, der sich selbst gemeldet hat, bekommt keine Preisliste: Die Mail nennt, wer sein Erstgespräch führt, seinen "
      + "Terminlink und — für Deutschland und die Schweiz — den Honorarrechner (nach „macht den Antrag“ als Weg zum Angebot, wenn seine "
      + "Anfrage dazu passt); Antworten gehen an Justin. Hat er schon einen Termin, geht keine Info-Mail. "
      + "Bei Kaltakquise nennt die Mail für Deutschland und die Schweiz, wie wir arbeiten, das Honorar und den Weg zum Angebot im "
      + "Honorarrechner; ein anderes Land bekommt das Honorar, aber keinen Satz zu Konto und Karte und nicht den Honorarrechner. Nach "
      // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 3): „nach einem Gespräch“ heißt nach seinem Ja — „Erreicht — kein Interesse“
      // öffnet die Mail nach Österreich nicht mehr (infoMailNachJa).
      + "Österreich geht keine Kaltakquise-Mail — nur nach einem Gespräch mit Interesse oder an einen Lead, der sich selbst gemeldet hat "
      + "(dann die Fassung ohne Beträge); sonst ist der Knopf aus. "
      + "Antworten auf eine Kaltakquise-Mail gehen an deine Firmenadresse.",
    tipp: "Wer „schick mir was“ sagt, bekommt am besten gleich seine Prüfungsseite per E-Mail — und einen festen Folgetermin. Wer zögert, unterschreibt selten von allein.",
  },
  // E-578 (17.12.2026, Meeting 16.12.): „Persönliches Angebot erstellen“ — ohne `ziel`: den Knopf sehen nur die zuständige Person für
  // FIAON Global und die Leitung, und er erscheint erst an einer geöffneten Karte.
  {
    // E-597 (18.12.2026, Meeting): „Prüfung statt Angebot“ — die Prüf-Mail geht mit einem Knopf, danach Folgetermin.
    titel: "Prüfungsseite — anlegen, per Mail senden, Folgetermin.",
    text: "„Persönliches Angebot erstellen“ an der Karte legt die Prüfungsseite an: Rahmen von, bis und vorgewählt (der Kunde "
      + "stellt auf seiner Seite dazwischen ein), Bundesstaat (Delaware ist Standard), Anrede, Name, E-Mail und Wohnsitz — Geburtsdatum "
      + "und Anschrift trägt der Kunde selbst ein. Dann drückst du noch im Gespräch „Per E-Mail senden“: Der Kunde bekommt die edle Mail "
      + "„Ihr Vorhaben zur Prüfung“ mit deinem Namen als Absender — Antworten kommen zu dir, du bekommst eine Kopie. Frag ihn sofort, ob sie "
      + "angekommen ist, und trag den Folgetermin ein (fehlt die Mail noch, geht sie dabei von selbst raus). Auf seiner Seite wählt er, unterschreibt und klickt „Prüfung starten“. "
      // E-597 Leitfaden (18.12.2026): die Zeit wie KAPITAL_C_ERGEBNIS_ZEIT (Scheibe 2) — vorher „spätestens in drei Werktagen“.
      + "Nimmt Justin an, steht der Vertrag — meist innerhalb von Stunden, sonst in ein bis drei Werktagen.",
    tipp: "Sag nie „Angebot“, sag „Prüfung“: „Ich gebe es jetzt mit Vorrang in unsere Compliance.“ Gibt es zur Adresse schon eine offene "
      + "Prüfungsseite, bekommst du ihren Link — eine zweite entsteht nie. Link und WhatsApp-Text gibt es weiter unter „Zweitweg“. "
      // E-597 Leitfaden (18.12.2026), vorher → nachher: „bekommst du im Office den Auftrag „Ergebnis melden““ → wie der Code es tut
      // (ergebnisMeldenAuftrag legt ihn an die Gesprächsperson aus dem Chefbüro); angerufen wird der Kunde von dir.
      + "Nach Justins Entscheidung kommt im Office der Auftrag „Ergebnis melden“ (heute an die Gesprächsperson) — den Kunden mit dem "
      + "Ergebnis rufst du an: Du hast es ihm persönlich versprochen.",
  },
  {
    // E-556 Runde 4 (09.12.2026, Gegenprüfung 3, Fund 11): Der Schritt davor war mit 2.181 Zeichen und sieben Themen der längste im
    // Rundgang (Justin: wenig Text, geführt werden). Der Wortlaut bleibt — ab hier steht er als eigener Schritt.
    titel: "Der Weg zum Angebot.",
    // E-578 (17.12.2026), vorher → nachher: der Honorarrechner war der einzige Weg im Raum, „Österreich … persönlich von Justin“ →
    // erst das persönliche Angebot (Schritt davor), der Honorarrechner als Zweitweg; Österreich wie alle Klienten (E-576, 16.12.).
    text: "Zweitweg: „Honorarrechner-Link kopieren“ gibt dir den Link für WhatsApp: Dort wählt der Kunde seinen Rahmen, sieht sein Honorar und "
      + "startet seine Prüfung selbst — für Kunden aus Deutschland, Österreich und der Schweiz mit Kapital. „Angebot gemeinsam öffnen“ zeigt die "
      + "Sätze, mit denen ihr den Kunden am Telefon durch den Honorarrechner führt. Österreich gilt seit dem 16.12. wie alle Klienten: "
      + "Beide Wege stehen offen, auch mit einer bestehenden US-LLC (die trägt der Kunde in der Prüfung ein). Andere Länder, ab 1 Mio. US-$ "
      + "oder ohne Kapital: Das Angebot kommt persönlich von Justin. Unterschreibt der Kunde im Angebot (beim persönlichen "
      + "Angebot heißt der Knopf „Prüfung starten“), steht er auf „eingereicht“: Das ist noch kein Vertrag und keine Rechnung. Erst Justins "
      + "Auftragsbestätigung macht den Vertrag — der Kunde muss danach nichts mehr tun.",
  },
  {
    // E-556 (08.12.2026): Vorher „Über Konto, Karte und Rahmen entscheidet allein das Institut; die Dollar-Zahl am Paket …;
    // Steuer- und Rechtsfragen beantworten Steuerberater und Anwälte“ → nachher die Wortwand E-510 und die Länderregeln aus
    // dem Team-Leitfaden (Abschnitt 9), jeweils mit dem besseren Satz — die Sätze kommen aus shared/fiaon-global-saetze.ts.
    titel: "Was du NIE versprichst.",
    // E-556 Runde 2 (Fund K18): Vorher nur die besseren Sätze → nachher steht ausdrücklich dabei, dass „Das Institut/Die Bank
    // entscheidet“ und Partner-Fachleute nicht mehr gesagt werden (das hatten die alten Fassungen dem Team beigebracht); zur
    // Finanzierung [DE/CH] S5-C wie im Team-Leitfaden (Abschnitt 5 „Wie läuft das mit der Bank?“, Abschnitt 9).
    text: "Keine Karte, kein Konto, keinen Rahmen oder Dollarbetrag als Ergebnis, keinen Zinssatz und keine Prozentzahl, keine Frist, "
      + "keine Steuerersparnis, kein Darlehen, kein Limit — und du nennst keine Bank und keine Karte beim Namen. Für Konto, Karte und "
      + `Finanzierung sagst du: „${GL_ANTRAG}“ Bei der Finanzierung (Deutschland, Österreich und Schweiz) dazu: „${GL_FINANZ}“ `
      + "„Das Institut entscheidet“ oder „Die Bank entscheidet“ sagst du nicht mehr — genau dafür sind diese Sätze da. "
      + "Den Kapitalrahmen wählt der Kunde selbst — als Ziel, nicht als Ergebnis. "
      + `Zu Steuern sagst du: „${GL_STEUER}“ Jede weitere Steuer- oder Rechtsfrage notierst du und gibst sie an Justin. `
      + "Partner-Steuerberater oder Partner-Anwälte nennst du nicht, bis Justin bestätigt, welche Partner unter Vertrag sind. "
      // E-576 (17.12.2026), vorher → nachher: „Österreich: nie Finanzierung, Auszahlung, Konto, Karte oder Beträge — nur S17“ →
      // Österreich wie Deutschland (Justin 16.12.: „Österreich FMA Regel löschen und behandeln wie jeden Klienten“).
      + "Klienten aus Österreich behandelst du wie Klienten aus Deutschland — dieselben Sätze, dasselbe Angebot. "
      + `Schweiz: Konto und Karte nie zusagen — „${GL_CH}“ Dazu diese Wörter nie: „bis zu“ (den Betrag aus dem Angebot), `
      + `„Festpreis“ und „Einmalpreis“ („${GL_ENDPREIS}“), „Pakete“, „garantiert“ (nur der Geld-zurück-Satz mit seiner Frist), `
      + `„Beratung“ („Erstgespräch“), „kostenlos“ („kostenfrei“), „Express“ („Fast-Track“) und „Team vor Ort“ („${GL_EINREICHUNG}“). `
      // E-597 (18.12.2026, Team-Meeting): „Es ist kein Angebot, sondern die Prüfung seines Vorhabens.“
      + "Und zum Kunden nie „Angebot“ — sag „Prüfung“, „Prüfungsseite“ oder „Ihr Vorhaben“.",
    // E-567 (21.12.2026): Vorher „Der Leitfaden über der Liste“ → nachher Knopf „Leitfaden“ oder Schalter „Liste | Leitfaden“.
    tipp: "Der Leitfaden (Knopf „Leitfaden“ oben oder Schalter „Liste | Leitfaden“) hat für jeden Einwand eine Antwort — einmal am Tag durchlesen, bis er sitzt.",
  },
  // E-672 (30.12.2026): „So weit ist der Kunde“ auf der Karte, sobald es eine Prüfung gibt.
  {
    ziel: '[data-fiaon="pruef-fortschritt"], .bo-tafel',
    titel: "Hat der Kunde schon eine Prüfung?",
    text: "Dann steht auf der Karte unter „Nach dem Gespräch“, wie weit er ist. „Prüfung fertigstellen“ öffnet genau die offene Stelle, "
      + "mit allem, was er schon eingetragen hat.",
    tipp: "Unterschreiben kann nur der Kunde selbst. Schick ihm dafür mit „Link kopieren“ seinen Link.",
  },
];

// 05.09.2026 (Kundenbereich /app, Scheibe 5): ein Vorgang des Kunden — Antrag oder Brief — aus Mitarbeitersicht.
export const RUNDGANG_APP_VORGANG: RundgangSchritt[] = [
  {
    titel: "Das hier hat der Kunde selbst ausgelöst.",
    text: "Ein Antrag, den der Kunde in seinem Bereich vorbereitet und mit dem Finger unterschrieben hat — oder ein "
      + "Brief, den er fotografiert hat. Du bist der Mensch dazwischen: Du versendest, du quittierst, du trägst das "
      + "Ergebnis ein. Nichts davon passiert automatisch, und der Kunde sieht jeden deiner Schritte sofort in seinem Bereich.",
    tipp: "Öffne die Akte über den Kundennamen oben, wenn du den Zusammenhang brauchst — hier bleibt nur der eine Vorgang.",
  },
  // E-240 (24.09.2026): Die gekaufte Bonitätsauskunft läuft über denselben Vorgang —
  // angelegt vom System nach der Zahlung, mit einer Mail an den Kunden beim Ergebnis.
  {
    titel: "Datenkopie bei einer Auskunftei: die gekaufte Auskunft.",
    text: "Hat der Kunde die Bonitätsauskunft bezahlt, legt das System je Auskunftei seines Landes so eine Anfrage an "
      + "(Deutschland: SCHUFA, CRIF, Creditreform Boniversum · Österreich: KSV1870, CRIF · Schweiz: CRIF, Intrum). Der Kunde "
      + "unterschreibt Vollmacht und Anfragen nacheinander, du versendest und quittierst. Kommt die Datenkopie, trägst du "
      + "„bewilligt“ ein — hier heißt das: Datenkopie eingegangen. „Abgelehnt“ heißt: Die Auskunftei hat eine Rückfrage. "
      + "Ausnahme von der Regel oben: In beiden Fällen bekommt der Kunde automatisch eine Mail — bei der Rückfrage mit deinem Satz "
      + "als Grund, beim Eingang mit dem Hinweis, von welcher Auskunftei die Antwort noch aussteht. "
      // Gegenlesen 24.09.2026: die Widerrufsfrist (fiaon-auskunft-lieferung.ts, Abschnitt 0).
      + "Hat der Kunde beim Kauf NICHT verlangt, dass wir vor Ablauf der Widerrufsfrist beginnen, lässt der Vorgang das "
      + "Quittieren des Versands erst ab dem Tag danach zu — Unterschriften darfst du vorher schon einholen.",
    tipp: "Lade die Datenkopie zusätzlich in der Akte unter Unterlagen als Bonitätsauskunft hoch — erst dann startet die Analyse.",
  },
  {
    ziel: ".av-stand",
    titel: "Der Stand sagt dir, was als Nächstes dran ist.",
    text: "„Unterschrieben — bitte versenden“ heißt: Das PDF liegt unten unter Dokumente, du schickst es an die Stelle und "
      + "bestätigst den Versand. „Versandt“ heißt: Warten auf Antwort. „Überfällig“ heißt: Der Fristenwächter hat dir eine "
      + "Aufgabe gegeben — frag bei der Stelle nach und trag es hier ein.",
    tipp: "Das Datum „Wir fragen nach am“ ist unser eigener Termin, keine gesetzliche Frist. Setz es realistisch.",
  },
  {
    ziel: ".av-form",
    titel: "Jeder Satz hier landet wörtlich beim Kunden.",
    text: "Was du in „Ein Satz für den Kunden“ oder „Zwei Sätze“ schreibst, steht Sekunden später in seinem Bereich unter "
      + "Vorgänge — in Sie-Form. Sag, was wir tun und was als Nächstes passiert. Sag nicht, was ein Brief „bedeutet“, und "
      + "versprich kein Ergebnis: Über Anspruch, Betrag, Karte und Rahmen entscheidet die Stelle oder die Bank.",
    tipp: "Kurz und konkret: „Ihre Bank hat den höheren Freibetrag ab 1. Oktober bestätigt. Der Bescheid liegt in Ihrer Akte.“",
  },
  {
    ziel: ".av-liste",
    titel: "Dokumente: das Unterschriebene und das, was zurückkam.",
    text: "Hier liegen das unterschriebene Schreiben als PDF, die Vollmacht und — wenn der Kunde geantwortet hat — der "
      + "fotografierte Bescheid. Öffnen, prüfen, Ergebnis eintragen. Du musst nichts herunterladen oder ablegen; die Akte hat es.",
  },
  {
    ziel: ".av-zeit",
    titel: "Der Verlauf ist dieselbe Zeitleiste, die der Kunde sieht.",
    text: "Jeder Punkt hier steht auch beim Kunden — mit Datum. Deshalb gibt es keine zwei Wahrheiten zwischen Telefon und "
      + "Bildschirm: Was du hier siehst, sieht er auch.",
  },
];

// ── BEWERBUNGEN (E-177, 11.09.2026) — Chefbüro Team → Bewerbungen und /admin/team ─
// Bis zum 11.09.2026 gab es diese Liste nicht: zehn Bewerbungen lagen ohne
// Status und ohne Zuständigen. Der Rundgang erklärt, wie das Versprechen der
// Website („Florentine Lombardi meldet sich persönlich") hier eingelöst wird.
export const RUNDGANG_BEWERBUNGEN: RundgangSchritt[] = [
  {
    titel: "Hier liegen die Menschen, die bei uns arbeiten wollen.",
    text: "Jede Bewerbung über fiaon.com/karriere landet in dieser Liste — mit allem, was der Bewerber angegeben hat, "
      + "und mit ihrem Stand: neu, im Gespräch, zugesagt, abgesagt. Die Website verspricht: „Florentine Lombardi meldet "
      + "sich persönlich bei Ihnen.“ Dieses Versprechen wird hier eingelöst — von einem Menschen, nicht von einer Automatik.",
    tipp: "Fast alle Bewerber sind Kunden. Wer vor dem Anruf die Akte öffnet, weiß, wie das Kundenverhältnis gerade läuft.",
  },
  {
    ziel: ".bw-standard",
    titel: "Wer neue Bewerbungen bekommt.",
    text: "Jede neue Bewerbung wird als Auftrag an diese Person übergeben — mit Mail „Neuer Auftrag für dich“ und Eintrag "
      + "unter Aufgaben → Aufträge. Die Geschäftsführung wechselt die Person hier, ohne dass jemand Code anfasst.",
  },
  {
    ziel: ".bw-filter",
    titel: "Offen, entschieden, Tests.",
    text: "„Offen“ zeigt, was Arbeit braucht: neu und im Gespräch. „Entschieden“ ist das Archiv. Eigene Probeeinträge "
      + "werden als Test markiert statt gelöscht — die Tabelle vergisst nichts, die Liste zeigt es nur nicht mehr.",
  },
  {
    ziel: ".bw-karte",
    titel: "Eine Bewerbung, alles auf einen Blick.",
    text: "Bereich, Land, Erfahrung, gewünschte Zusammenarbeit, frühester Start, Stunden pro Woche, Kontaktdaten — und ob "
      + "der Bewerber Kunde ist: dann stehen Betreuer und Akte daneben. Darunter der Satz, warum er zu FIAON will.",
  },
  {
    ziel: ".bw-knoepfe",
    titel: "Übernehmen, übergeben, entscheiden.",
    text: "„Übernehmen“ macht dich zuständig und legt den Auftrag bei dir an. „Übergeben an …“ gibt ihn jemand anderem. "
      + "„Zusagen“ und „Absagen“ schicken je eine Mail an den Bewerber — vorher siehst du sie in der Vorschau. Nach der "
      + "Zusage öffnet sich die Mitarbeiter-Einladung mit den Daten aus der Bewerbung; sie schickt den Zugangslink.",
    tipp: "Erst sprechen, dann klicken. Die Mails sind freundlich und ohne Fristen — die Entscheidung fällt im Gespräch.",
  },
  {
    ziel: ".bw-notiz",
    titel: "Die Notiz ist das Gedächtnis des Gesprächs.",
    text: "Was besprochen wurde, wann der Rückruf ist, was noch fehlt — hier hinein, damit die nächste Person nicht von "
      + "vorn anfängt. Gespeichert wird beim Verlassen des Felds.",
  },
];

// ── /chef/s/global-auftraege (17.09.2026, E-188) ────────────────────────────
export const RUNDGANG_GLOBAL_AUFTRAEGE: RundgangSchritt[] = [
  {
    titel: "Hier liegen die Aufträge der Unternehmen.",
    // E-556 (08.12.2026): Vorher „vier Pakete, 2.499 bis 35.999 €, einmalig“ (getippte Preise, altes Angebot) → nachher das eine
    // Produkt (E-509/E-510): Neue Aufträge entstehen aus einem angenommenen Angebot; der Reiter „Aufträge“ zeigt alte und neue.
    text: `FIAON Global verkauft seit dem 13.11.2026 ein Produkt: „${GL_PRODUKT}“. Neue Aufträge entstehen aus einem angenommenen `
      + "Angebot — der Kunde fordert es im Honorarrechner auf " + GL_HONORARRECHNER + " an oder bekommt es persönlich; die Angebote "
      + "stehen im Reiter „Individualangebote“, dort wird auch angenommen. Im Reiter „Aufträge“ steht jede Akte an einer Stelle — "
      + "auch die älteren Aufträge aus der Paket-Zeit, die direkt auf /business/start unterschrieben wurden. "
      + "Bezahlt wird per Überweisung. Mit dem Zahlungseingang startet der Auftrag von selbst. Daneben gibt es "
      + "Firmenangebote mit eigenem Preis und eigenem Vertrag — auch sie stehen im Reiter „Individualangebote“. Kooperationen mit "
      + "Partnern (Kontakte, Empfehlungen, Provision, Gutschriften) stehen im Reiter „Geschäftspartner“. Ist jemand beides, "
      + "steht am Eintrag „Auch Kunde“ bzw. „Auch Geschäftspartner“.",
    tipp: "Geld wird hier nicht gebucht. Der Zahlungseingang läuft über „Zahlungen verbuchen“ wie bei jedem Kunden.",
  },
  {
    // E-425 (22.10.2026): das Geschäftspartner-CRM. Ohne „ziel“ — es steht nur im Reiter „Geschäftspartner“.
    titel: "Geschäftspartner: jeder Partner mit allem, was dazugehört.",
    text: "Im Reiter „Geschäftspartner“ steht oben das Partner-CRM: Lieferanten, Kooperationspartner, Banken, Kanzleien. Das Suchfeld findet "
      + "sofort Namen, Kontakte, E-Mails, Telefonnummern, Tags und Verlaufseinträge. Ein Klick auf eine Karte öffnet die Akte: Überblick mit "
      + "„Was steht an?“, E-Mails, Kontakte, Verlauf, Dokumente (Verträge mit Gültigkeit) und Aufgaben. „E-Mails“ zeigt den ganzen Mailwechsel "
      + "mit allen Anhängen und füllt sich alle 15 Minuten von selbst (nur für den Inhaber). „Aus E-Mail ergänzen“ liest eine eingefügte "
      + "Mail oder Signatur und schlägt Partner, Kontakte, Konditionen, einen Verlaufseintrag und eine Aufgabe vor — gespeichert wird erst, "
      + "wenn du „Übernehmen“ drückst. Beim Tippen einer Adresse kommen Vorschläge. Darunter stehen wie bisher die Kooperationsverträge.",
    tipp: "Ist die KI aus, wertet „Aus E-Mail ergänzen“ mit festen Regeln aus (E-Mail, Telefon, Website, Adresse, Signatur) — alles andere funktioniert ohne KI.",
  },
  {
    // E-580 (17.12.2026): Kontakt-Sperren. Ohne „ziel“ — es steht nur im Reiter „Kontakt-Sperren“ (und am Ablehnen im Prüfvorbehalt).
    titel: "Kontakt-Sperren: „Nicht mehr kontaktieren“ mit Grund.",
    text: "Im Reiter „Kontakt-Sperren“ stehen alle Menschen, die nicht mehr kontaktiert werden — mit Grund (zum Beispiel keine Rückmeldung, "
      + "psychische Belastung), Datum und wer sie gesetzt hat. Wirkung: raus aus Anruflisten, Rückruf-Erinnerungen und Lead-Takt, keine "
      + "automatischen Mails und WhatsApp, kein neues Angebot über den Honorarrechner (du bekommst stattdessen einen Hinweis als Aufgabe). "
      + "Niemand wird deaktiviert, Verträge und Zahlungen bleiben. Oben setzt du eine Sperre über E-Mail oder Telefon; „Sperre aufheben“ "
      + "geht nur mit Grund und bleibt im Protokoll. Beim Ablehnen eines Auftrags im Prüfvorbehalt ist „Auch „Nicht mehr kontaktieren“ setzen“ "
      + "schon angehakt — Grund „Auftrag nach Prüfung abgelehnt“, die Worte sind dein Ablehnungsgrund.",
    tipp: "Das Team setzt die Sperre im Office an der Firmen-Karte oder in der Akte („Nicht mehr kontaktieren“). Die Werbesperre an der Person bleibt "
      + "auch nach dem Aufheben bestehen — sie hebt nur ein Mensch auf, der wieder Werbung wünscht.",
  },
  {
    // E-487 (09.11.2026): Empfehlungen und Provision. Ohne „ziel“ — der Block steht nur am angenommenen Kooperationsvertrag.
    // E-487 Nachbesserung (Gutachten): Haken „einverstanden“, Vorschlag im Personen-Feld, eine Person nur für eine Empfehlung.
    titel: "Empfehlungen der Partner: Lead, Zuordnung, Nachtrag.",
    text: "Meldet ein Partner jemanden mit Telefon oder E-Mail, läuft die Empfehlung wie ein Lead: Anfrage, Anruf-Auftrag, Dossier an Justin, "
      + "mit E-Mail auch Justins Einladung. Trägst du selbst eine ein, braucht es dafür den Haken „einverstanden“. "
      + "Die Person ordnet sich jede Stunde selbst zu, sicher nur über Anfrage, E-Mail oder Telefon. Passt nur der Name, steht die Person "
      + "als Vorschlag im Feld: prüfen und „Zuordnen“ drücken. Eine Person zählt nur für eine Empfehlung. "
      + "Kam eine Zahlung erst nach der Monatsabrechnung dazu, steht sie unter „Nachtrag“. Du kannst sie mit „Nachtrag jetzt abrechnen“ sofort "
      + "gutschreiben, sonst kommt sie mit der nächsten Monatsabrechnung.",
    tipp: "Ein neuer Provisions-Satz gilt ab heute, frühere Zahlungen behalten ihren Satz. Der Zahlungsauftrag zur Gutschrift ist immer nur ein Entwurf im Banking. Geld bewegt erst die Buchhaltung mit TAN.",
  },
  {
    // E-487 Nachbesserung (09.11.2026, Gutachten): das Feld „Bezeichnung auf der Kundenseite“. Ohne „ziel“ — es steht nur bei
    // angenommenen Kooperationsverträgen im Bereich Vorsorge (ChefGlobalAngebote.tsx, data-koop-rolle).
    titel: "Vorsorge-Partner: wie er auf der Kundenseite heißt.",
    text: "Bei einem angenommenen Vorsorge-Vertrag steht unter „Lieferung“ das Feld „Bezeichnung auf der Terminseite“. Was dort steht, liest "
      + "der Kunde auf der Terminseite unter dem Namen des Partners — mit dem Zusatz „Partner von FIAON“. "
      + "Leer heißt „selbstständiger Berater“. Höchstens 60 Zeichen (Buchstaben, Leerzeichen, Bindestrich, Punkt, „&“); gespeichert wird mit „Bezeichnung speichern“.",
    tipp: "Die Einwilligung, die der Kunde ankreuzt, nennt den Partner mit genau dieser Bezeichnung. Der Partner kann sie auch selbst in seinem Terminbuch unter „Mein Profil“ ändern.",
  },
  {
    // E-489 (09.11.2026): der Datenraum für Investoren — ein Reiter in der Partner-Akte, ohne „ziel“ (die Akte ist eine Schublade).
    // Nachbesserung 09.11.2026: nur Inhaber; Vereinbarung ansehen + freigeben vor der ersten Einladung; Ordner hochladen; Entwurf in js@.
    titel: "Datenraum: Unterlagen für Investoren — erst nach der Vertraulichkeitsvereinbarung.",
    text: "In der Akte eines Partners steht der Reiter „Datenraum“ (nur der Inhaber). Dort legst du den Raum an und lädst mit „Ordner hochladen“ "
      + "den ganzen Datenraum-Ordner auf einmal hoch (je Projekt ein Unterordner mit manifest.json, dazu raum.json). Dann „Vereinbarung ansehen“ "
      + "und „Freigeben“ — erst danach kann ein Gast eingeladen werden und unterschreiben. Beim Einladen stehen Code und persönlicher Link genau "
      + "einmal da; ein Klick legt die Einladung als Entwurf in js@ an, du drückst nur noch „Senden“, die Wiedervorlage steht in der Akte. Der Gast "
      + "prüft seine Angaben, liest die Vereinbarung, zeichnet und tippt seinen Namen — und sieht sofort alle sichtbaren Unterlagen. Jede PDF-Seite "
      + "trägt seinen Namen und eine Vorgangsnummer, jeder Abruf steht im Protokoll (als Liste herunterladbar). Du bekommst das unterschriebene PDF "
      + "per Mail und einmal am Tag eine Meldung, wenn er liest.",
    tipp: "Ändert sich ein Projekt oder kommt eines mit Unterlagen dazu, gibst du die Vereinbarung neu frei; der Gast bestätigt eine ergänzte Fassung, bevor er die Unterlagen dazu sieht.",
  },
  {
    ziel: ".cg-zahlen",
    titel: "Vier Zahlen, zwei davon sind Alarm.",
    text: "„Bezahlt, nicht gestartet“ heißt: Das Geld ist da, aber die Aufgabe oder die Startmail hing. „Ohne Stichtag“ "
      + "heißt: Das Startgespräch ist noch nicht geführt oder nicht eingetragen. Beide sollten null sein.",
  },
  {
    ziel: ".cg-marke",
    titel: "Offen, bezahlt, gestartet.",
    text: "Offen wartet auf die Überweisung — die zuständige Person hat dazu eine Aufgabe. Bezahlt wird beim Buchen der Zahlung; "
      + "gestartet wird erst, wenn die Aufgabe „US-Struktur starten“ bei jemandem liegt. Erst dann geht die Startmail an den Kunden, "
      + "denn sie sagt: „Ihr Ansprechpartner meldet sich bei Ihnen.“",
  },
  {
    ziel: ".cg-marke",
    titel: "Bleibt die Zahlung aus, fasst das System ruhig nach.",
    text: "Am dritten und am siebten Tag nach dem Auftrag bekommt das Unternehmen eine sachliche Erinnerung: ein Satz Anlass, der Knopf zur "
      + "Zahlungsseite, Vertrag und Rechnung über „Mein Auftrag“. Keine Mahnstufe, keine Bankdaten im Text, nie nachts oder sonntags. "
      + "Am zehnten Tag kommt keine Mail mehr, sondern eine dringende Aufgabe an die zuständige Person: anrufen. Unter dem Stand steht, "
      + "wann was rausging — und in Rot, wenn etwas den Takt aufgehalten hat (zum Beispiel eine unzustellbare Adresse).",
    tipp: "Hat der Kunde auf der Zahlungsseite „überwiesen“ gemeldet, bekommt er keine Erinnerung. Die Aufgabe am zehnten Tag entsteht trotzdem.",
  },
  {
    ziel: ".cg-knopf-storno",
    titel: "Auftrag stornieren — mit Grund, ohne Geldbewegung.",
    text: "Der Grund ist Pflicht; bei einem bezahlten Auftrag ein ganzer Satz. „Mit Erstattung“ bewegt kein Geld: Justin bekommt die dringende "
      + "Aufgabe „Erstattung veranlassen“ und überweist von Hand, die Bestellung geht auf storniert und gebuchte Provisionen werden "
      + "zurückgenommen. Ohne Erstattung bleibt die Zahlung gebucht — storniert wird dann nur der Auftrag. In beiden Fällen erfährt es die "
      + "zuständige Person als Aufgabe; der Kunde bekommt keine automatische Mail.",
    tipp: "Ein Storno lässt sich hier nicht zurücknehmen. Vertrag, Rechnung und Verlauf bleiben in der Akte.",
  },
  {
    ziel: ".cg-knopf-stichtag",
    titel: "Der Stichtag — an ihm hängt die Geld-zurück-Zusage.",
    // E-556 (08.12.2026): Vorher ohne Hinweis, dass es den Stichtag nur bei Aufträgen aus der Paket-Zeit gibt → nachher gesagt
    // (Aufträge aus einem Angebot haben Teile und Frist im Reiter „Individualangebote“).
    text: "Nur bei Aufträgen aus der Paket-Zeit — Aufträge aus einem Angebot haben statt dessen Teile und Frist im Reiter "
      + "„Individualangebote“. Ziffer 6 dieser Aufträge: Stehen Gesellschaft und EIN nicht zum vereinbarten Stichtag, erstatten wir den Paketpreis. Der Tag wird "
      + "im Startgespräch gemeinsam festgelegt und HIER eingetragen. Mit dem Haken bekommt der Kunde ihn sofort per Mail — der Auftrag "
      + "sagt diese Mitteilung in Textform zu.",
    tipp: "Trage nur ein, was mit dem Kunden besprochen ist. Der Stichtag ist ein Vertragsdatum, keine Planungsgröße.",
  },
  {
    ziel: ".cg-knopf-zustaendig",
    titel: "Zuständig ändern.",
    text: "Die offene Aufgabe wandert mit, die neue Person bekommt eine Mail und steht ab dann als Ansprechpartner in den Kundenmails. "
      + "Wer NEUE Aufträge bekommt, steht bei den Schaltern im Chefbüro unter Einstellungen › Regeln Global — dort auch Provisionssatz und "
      + "Umsatzsteuer-Modus der Rechnung.",
  },
  {
    ziel: ".cg-links",
    titel: "Vertrag und Rechnung — dieselben Dateien, die der Kunde hat.",
    text: "Der Vertrag trägt Unterschrift, Zeitpunkt, IP-Adresse und einen Hash über den Text. Die Rechnung nennt die Firma mit "
      // E-556 (08.12.2026): Vorher „— dann den Kunden dort unterschreiben lassen“ → nachher der heutige Weg (über ein Angebot):
      // /business/start ist seit dem einen Produkt der Honorarrechner, dort unterschreibt niemand mehr einen Paket-Auftrag.
      + "Anschrift und USt-IdNr. und „einmalig“. Steht in einer Zeile „Kein unterschriebener Auftrag“, wurde die Bestellung nicht "
      + "über /business/start angelegt — einen unterschriebenen Auftrag bekommt der Kunde heute nur über ein Angebot (Honorarrechner "
      + "oder persönlich).",
  },
  {
    // 19.09.2026 (E-196) mitgezogen — ohne `ziel`: Die Zeile steht nur bei Aufträgen mit Jahresbetreuung.
    titel: "„Jahresbetreuung gebucht (ab Jahr 2)“ unter dem Paket.",
    text: "Die Jahresbetreuung kreuzt der Kunde im Auftrag an: Ab dem zweiten Jahr nach der Gründung übernimmt FIAON Registered Agent, "
      + "US-Adresse, Telefonnummer, US-Meldung und Jahresmeldung beim Bundesstaat samt Staatsgebühr — zum Preis in der Zeile, alle "
      // E-556 (08.12.2026): Vorher „Heute berechnet ist nur der Paketpreis“ → nachher ohne Paket (gilt für alte und neue Aufträge).
      + "Gebühren inklusive. Mit dem Auftrag ist die Jahresbetreuung noch nicht berechnet; die Rechnung nennt sie als Hinweis. Sie verlängert "
      + "sich nicht von selbst: Rund einen Monat vor dem ersten Jahrestag bekommt die zuständige Person die Aufgabe, die Rechnung fürs "
      + "zweite Jahr zu stellen — mit deren Zahlung beginnt das Betreuungsjahr.",
  },
  // ── Individualangebot (01.10.2026, E-268) — drei Schritte, nur der erste mit `ziel` ──
  // Der Reiter steht immer da; Formular und Knöpfe erscheinen nur am jeweiligen Angebot.
  {
    ziel: ".cg-reiter",
    titel: "Zweiter Reiter: Individualangebote.",
    text: "Ein persönliches Angebot für eine Person — Teil 1 „Gründung“ sofort fällig, Teil 2 „Kapital-Begleitung“ erst, wenn die "
      + "Gesellschaft eingetragen ist und das erste Kapital ausgezahlt oder die erste Karte freigeschaltet ist. Dazu die "
      + "Bürgschaftszusage der Schwarzott Global LLC und die Kreditgarantie (E-271): Erhält die Gesellschaft in der Frist nicht den "
      + "Kreditrahmen und die Karten aus dem Angebot, erstattet FIAON alles, was der Kunde gezahlt hat. „Neues Individualangebot“ holt Name, Anschrift und Geburtsdatum aus dem jüngsten Antrag der Person "
      + "(das Geburtsdatum steht in drei Feldern Tag · Monat · Jahr — seit 08.10. kein Tippen im Format JJJJ-MM-TT mehr).",
    tipp: "Angenommen wird nur vom Kunden über seinen Link. Öffnest du den Link aus dem Chefbüro, siehst du die Seite ohne Annahmeknopf.",
  },
  // E-579 (17.12.2026) — ohne `ziel`: Suche und Reiter stehen nur im Reiter „Individualangebote“.
  {
    titel: "Suchen, trennen, nichts übersehen.",
    text: "Oben im Reiter „Individualangebote“: Ein gelber Kasten nennt jeden Auftrag, der auf deine Prüfung wartet — mit „bis wann“ "
      + "(sieben Tage). Darunter die Suche (Name, Vorname, Firma, E-Mail, Telefon, Angebots-Nr.; Reihenfolge und Umlaute egal) und die "
      + "Reiter: Offen + eingereicht (Standard), Zur Prüfung eingereicht, Offen, Angenommen, Abgelaufen / zurückgezogen, Alle. Die "
      + "Übersicht zeigt eine Zeile je Angebot — ein Klick springt zum Block.",
    tipp: "Findet die Suche im gewählten Reiter nichts, stehen darunter die Reiter mit Treffern — ein Klick, und du bist dort.",
  },
  {
    titel: "Rot heißt: Der Kunde kann noch nicht annehmen.",
    text: "Solange ein Pflichtfeld der Bürgin fehlt (Registernummer, Vertretung, Funktion, Datum der eigenhändigen Unterschrift, "
      + "Abgleich mit dem Registerauszug) oder der Prüfbericht fehlt, liest der Kunde das Angebot, sieht aber statt des Knopfs einen "
      + "ruhigen Satz. „Pflichtfelder der Bürgin eintragen“ öffnet die Felder. Jede Änderung steht mit der alten Prüfsumme im Verlauf. "
      + "Davon getrennt ist der Versand: Steht statt „Link kopieren“ ein rotes „Versand gesperrt“, fehlt der Registernachweis der "
      + "Bürgin — Registerauszug (Status „Active“) in die Akte, die Document Number eintragen, als Grundlage „Registerauszug vom …“.",
    tipp: "Anlage 1 wird von Hand unterschrieben (§ 766 BGB) — das Original per Post an den Kunden, erst dann das Datum eintragen. Den Link immer aus dem Reiter kopieren, nie aus Notizen — alte Links laufen nicht länger als der heutige Nachlauf.",
  },
  {
    titel: "Nach der Annahme: Meilenstein, Garantie, Frist, Garantiefall.",
    text: "Mit dem Zahlungseingang von Teil 1 startet der Auftrag und die Frist läuft — Beginn und Ende stehen am Angebot, der Kunde "
      + "bekommt beides per Mail. „Meilenstein erreicht“ stellt die Rechnung über Teil 2 (Beleg in einem Satz, intern). „Frist hemmen“ "
      + "nur nach schriftlicher Aufforderung. Die Garantie läuft nach dem Meilenstein weiter: „Garantie erfüllt“ trägt ein, dass "
      + "Kreditrahmen und Karten vollständig da sind (Belege intern). Ist die Frist ohne „Garantie erfüllt“ abgelaufen, wird "
      + "„Garantiefall“ frei: alles Gezahlte zurück (Teil 1 und ein bezahlter Teil 2, eine offene Teil-2-Rechnung wird storniert), "
      + "Justin bekommt EINE dringende Aufgabe mit dem Gesamtbetrag und überweist von Hand, der Kunde bekommt eine Mail.",
    tipp: "Ein gesperrter Knopf nennt seinen Grund direkt daneben — zum Beispiel „Die Frist läuft bis …“.",
  },
  // E-273 (02.10.2026) — ohne `ziel`: Die Zeile steht nur an angenommenen Angeboten.
  {
    titel: "Das Startgespräch bucht das System.",
    text: "Mit der Annahme trägt das System das Startgespräch beim nächsten freien Termin ein — in Justins Kalender (dem Konto der "
      + "Seite /justin), dreißig Minuten, Montag bis Freitag, frühestens zwei Stunden nach der Annahme; bei „Starten ab“ ab dem "
      + "gewählten Tag. Der Kunde sieht Tag und Uhrzeit sofort und in seiner Bestätigung. Die Zeile „Startgespräch“ zeigt den Termin — "
      + "oder rot „nicht gebucht — von Hand buchen“ mit dem Grund (kein Platz in vierzehn Tagen, niemand mit Zeiten); dann liegt "
      + "bei Justin eine dringende Aufgabe. Ein technischer Fehler wird drei Tage lang im Stundenlauf nachgeholt, „Nachholen“ versucht es sofort. "
      // Gegenprüfung E-273 (recht-zeitpunkt, 02.10.2026): die zwei Zustände nach dem Termin.
      + "Nach dem Termin steht „Zeit vorbei — im Kalender abschließen“, bis das Ergebnis im Kalender steht; „kam nicht zustande“ heißt: "
      + "neuen Termin von Hand vereinbaren.",
    tipp: "Sagt der Kunde ab, wählt er über den Link bei Justin auf /justin eine neue Zeit — Justin bekommt dazu eine Aufgabe.",
  },
  // E-331 (12.10.2026) — ohne `ziel`: Der Block steht an jedem Individualangebot, aber nur im Reiter „Individualangebote“.
  {
    titel: "Unterlagen auf der Kundenseite.",
    text: "Jedes Individualangebot hat den Block „Unterlagen auf der Kundenseite“. „Unterlagen hinzufügen“ nimmt PDF, PNG und JPEG bis "
      + "15 MB, mehrere auf einmal; die Nummer vorn im Dateinamen bestimmt die Reihenfolge („03 FIAON LTD – Certificate.pdf“ steht an "
      + "Platz 3, Titel „FIAON LTD – Certificate“). Der Kunde sieht sie sofort auf seiner Angebotsseite unter „Ihre Unterlagen“ und nach der "
      + "Annahme dauerhaft in „Mein Auftrag“ unter „Nachweise und Sicherheiten“ (der Link dorthin gilt ein Jahr und verlängert sich bei jedem Besuch) — nur "
      + "hinter seinen Links, nie zwischengespeichert. Dieselbe Datei zweimal wird nicht doppelt abgelegt; „Entfernen“ nimmt sie ihm sofort wieder weg.",
    tipp: "Ausweise und Pässe als gekennzeichnete Kopie hochladen — Zweck und Empfänger stehen im Bild.",
  },
  // E-301 (07.10.2026) — ohne `ziel`: Der Block steht nur, wenn es ein Firmenangebot gibt.
  {
    titel: "Firmenangebote (B2B) haben einen eigenen Block.",
    text: "Ein Firmenangebot (Ref FIAON-IA-F…) legt nur das Import-Skript an — mit seinen Bildern, die nur hinter dem Link der Kundin "
      + "zu sehen sind. Der Link geht erst raus, wenn der Registerauszug der Bürgin mit Status „Active“ UND die Freigabe des Anwalts "
      + "eingetragen sind („Versand gesperrt“ nennt, was fehlt). Solange der Versand gesperrt ist, sieht den Link nur Justin; die Freigabe "
      + "des Anwalts trägt nur er ein. Die Freigabe gilt nur für die Fassung mit der angezeigten Prüfsumme — ändert sich danach ein Wort, "
      + "sperrt der Versand wieder. Die Kundin nimmt mit ihrer Unterschrift an (gezeichnet oder Name getippt — sie steht "
      + "im Vertrag mit Annahmevermerk). Mit der Annahme beginnt die Garantiefrist der ersten Runde (drei Monate). Nach der Annahme stehen "
      + "alle Teile in einer Tabelle: Gründungskosten, die Monatsanteile des gemeinsamen Wachstumsbudgets, Umsatz- und Verkaufsbeteiligung. "
      + "Das Wachstumsbudget beginnt erst mit „Shop live — Wachstumsbudget starten“: Dann entstehen die Monatsteile ab diesem Tag, die erste "
      + "Rechnung kommt sofort, jede weitere am Fälligkeitstag von selbst; den Tag der Kundin schriftlich mitteilen. Ist der Shop sechs Monate "
      + "nach der Annahme nicht live und liegt es nicht an FIAON, im selben Fenster „Spätester Starttag“ wählen (Ziffer 10 Absatz 2); ein späterer "
      + "Tag „Shop live“ geht nur mit dem Haken, dass die Verzögerung bei FIAON liegt. Ist der späteste Starttag erreicht und noch kein "
      + "Starttag eingetragen, legt das System einmal die Aufgabe „Spätester Starttag erreicht“ an. Fehlen die Unterlagen "
      + "der Bürgschaft trotz Aufforderung, „Garantiefrist ruhen lassen“; sind sie da, „Bedingungen der Bürgschaft erfüllt“ (macht die "
      + "Bürgschaft wirksam, die Frist bleibt). „Erste Runde erhalten“ (ab Fassung D zählt nur die Auszahlung, keine Zusage) beendet die Frist; ist die Frist ohne erste Runde abgelaufen, wird „Garantiefall“ frei — dann wird "
      + "die Gründung erstattet, der Vertrag läuft weiter. „Umsatz eintragen“ rechnet die Beteiligung selbst und stellt die Rechnung; jede "
      + "Umsatzmeldung zählt nur einmal. „Verkauf eintragen“ fragt zuerst, wer veräußert: die Auftraggeberin (Rechnung an die Firma) oder "
      + "Gesellschafter (KEINE Rechnung an die Firma — der Teil wird vorgemerkt, Justin klärt Schuldner und Umsatzsteuer). Derselbe Verkauf "
      + "lässt sich nur einmal eintragen. Beim Verkauf angeben, ob die Mehrheit oder der Betrieb im Ganzen übergeht — dann endet die "
      + "Umsatzbeteiligung. „Kündigung eintragen“ fragt, wer kündigt und ob ordentlich oder aus wichtigem Grund: Nur eine Kündigung aus "
      + "wichtigem Grund vor dem Fristende lässt die Garantie entfallen. Vor „Shop live“ geht nur eine Kündigung aus wichtigem Grund "
      + "(ordentlich erst ab dem Starttag); danach ist „Shop live“ gesperrt. Wird der Auftrag storniert — auch über die Zahlungsliste —, stellt "
      + "das System keine Rechnungen mehr.",
    tipp: "An die Kundin eines Firmenangebots geht KEINE automatische Mail — auch keine Zahlungs- oder Terminerinnerung. Vertrag, Rechnungen und Termine schickt der Ansprechpartner von Hand (er bekommt je Rechnung eine Aufgabe; am zehnten Tag ohne Zahlung die Aufgabe „anrufen“).",
  },
  // E-399/E-401 (19.10.2026) — ohne `ziel`: Der Block steht nur, wenn es ein Kapital-Angebot gibt.
  {
    titel: "Kapital-Angebote: zwei Knöpfe für die späteren Rechnungen.",
    // E-556 (08.12.2026): Vorher „Teil 1 (Festpreis)“ → nachher der Name des Teils im Kapital-Angebot (Gründungskosten, E-407).
    text: "Ein Kapital-Angebot (Ref FIAON-IA-C…, „Kapital-Angebot“ neben der Ref) legt nur das Import-Skript an. Mit der Annahme entsteht "
      + "Teil 1 (Gründungskosten) mit Rechnung. Später zwei Knöpfe: „Bürgschaft zugesagt“ — sobald die Bürgin die Bürgschaft dem Institut "
      + "zugesagt hat, erst nach Zahlung von Teil 1 — stellt Teil 2, die Bürgschaftsgebühr. „Finanzierung ausgezahlt“ stellt Teil 3, die "
      + "Vergütung bei Auszahlung. Je Knopf: Datum, Beleg freiwillig (intern), dann „Rechnung stellen“. Ein zweiter Klick legt nichts "
      + "doppelt an; hing ein Schritt, macht er dort weiter.",
    tipp: "An die Firma geht KEINE automatische Mail. Justin bekommt je Rechnung eine Aufgabe und eine Mail mit dem Zahlungslink und schickt beides persönlich.",
  },
  // E-540 (01.12.2026) — ohne `ziel`: Der Block steht nur bei einem eingereichten Kapital-Auftrag. Text nach Plan 4.9, mit der Kritik:
  // die Auftragsbestätigung muss rechtzeitig ankommen (Zugang), und „E-Mail korrigieren“ ist dazugekommen.
  {
    titel: "Kapital-Auftrag mit Prüfung: annehmen oder ablehnen.",
    text: "Ist am Angebot die Prüfung eingeschaltet, schließt die Unterschrift des Kunden den Vertrag noch nicht. Das Angebot steht dann auf "
      + "„Eingereicht — bitte prüfen“ — mit Laufzeit, Rahmen, Fast-Track, Name der Gesellschaft und dem unterschriebenen Auftrag als PDF. "
      + "„Auftrag annehmen“ schließt den Vertrag: Akte, Rechnung Teil 1 und die Auftragsbestätigung mit Vertrag und Rechnung an den Kunden "
      + "entstehen sofort — die Bestätigung muss bis zum Ende der Bindung bei ihm ankommen. „Ablehnen“ verlangt einen Grund (bleibt intern) "
      + "und schickt dem Kunden auf Wunsch eine kurze, höfliche Nachricht. Kam die Eingangsbestätigung nicht an, korrigiert „E-Mail korrigieren“ "
      + "die Adresse und schickt sie neu. Bitte binnen sieben Tagen ab Eingang entscheiden — danach ist der Kunde nicht mehr gebunden. "
      // Gegenlese M1/D3 (01.12.2026): der echte Stand der Auftragsbestätigung und „Nachholen“ am Kapital-Auftrag.
      + "Nach der Annahme zeigt der Block, ob die Auftragsbestätigung beim Kunden raus ist — rot, solange nicht. Hängen Akte oder Rechnung, "
      + "holt „Nachholen“ am Auftrag sie nach; die Auftragsbestätigung und die Einladung zum persönlichen Zugang folgen dann von selbst.",
    tipp: "Bis zur Annahme gibt es keine Rechnung, keine Start-Mails und keine Geld-zurück-Frist. Das System erinnert zwei Tage vorher und am letzten Tag.",
  },
  // E-550 (07.12.2026) — ohne `ziel`: Der Block „Prüfung vor dem Auftrag“ steht nur an einem Kapital-Angebot mit diesem Schalter.
  {
    titel: "Prüfung vor dem Auftrag: freigeben oder ablehnen.",
    // E-584 (17.12.2026): der Knopf heißt jetzt „Prüfung starten“ (vorher „Zur Prüfung einreichen“); nach der Entscheidung meldet die
    // Gesprächsperson das Ergebnis (E-570).
    text: "Bei manchen Kapital-Angeboten erteilt der Kunde den Auftrag nicht sofort, "
      + "sondern startet mit „Prüfung starten“ die Prüfung — das ist noch keine Bestellung, es kostet nichts und bindet niemanden. Am Angebot steht dann "
      + "„Zur Prüfung eingereicht — bitte entscheiden“, dazu wann eingereicht wurde, bis wann die Entscheidung zugesagt ist, die Auswahl "
      + "(Rahmen, Laufzeit, Gesellschaft, Fast-Track), die Angaben und eine Zeile mit der Prüfliste. „Freigeben“ öffnet auf der Kundenseite "
      + "die Unterschrift — die Auswahl ist schon eingetragen, erst der Klick „zahlungspflichtig“ schließt den Vertrag. „Ablehnen“ braucht "
      + "einen sachlichen Grund aus der Auswahl (bleibt intern) und schließt das Angebot; der Link zeigt dann einen ruhigen Satz (kein Vertrag, keine Kosten).",
    tipp: "An den Kunden geht dabei keine automatische Mail: Nach beiden Knöpfen liegt ein Entwurf in js@, und eine Aufgabe „Entscheidung senden“ "
      + "erinnert dich bis zum zugesagten Tag — lesen, selbst senden, Aufgabe erledigen. Klappt der Entwurf nicht, steht der Text zum Kopieren "
      + "(mit Betreff) am Angebot und in der Aufgabe. Ist bis zum zugesagten Tag nicht entschieden, erinnert das System einmal am Werktag danach — "
      + "und solange du nicht entscheidest, läuft das Angebot nicht ab. Nach deiner Entscheidung bekommt die Gesprächsperson im Office "
      + "den Auftrag „Ergebnis melden“ und ruft den Kunden an.",
  },
  // Angebot-Aufrufe (01.10.2026, E-268) — ohne `ziel`: Der Kasten steht nur, wenn es ein Angebot gibt.
  {
    titel: "Wann, wie oft und wo hat der Kunde geöffnet?",
    text: "Unter den Links jedes Angebots steht „Geöffnet: n× (zuletzt …)“ bzw. „Noch nicht geöffnet“, darunter „Kunde zuletzt“ mit "
      + "Zeit, Gerät und Ort. „Alle Aufrufe“ klappt die Liste auf: Zeit (Berlin), Seite oder PDF, Gerät, Ort und wer es war — „Kunde“, "
      + "„du“ oder „automatisch“. Den Ort schickt nur der Netzbetreiber mit; fehlt er, steht ehrlich „Ort unbekannt“. Die IP-Adresse "
      + "ist gekürzt gespeichert und steht nur hier, nicht in Aufgabe und Mail. 90 Tage nach Abschluss wird gelöscht — auch Zeiten, "
      + "Geräte und Orte in deiner Aufgabe; danach steht „Aufrufe gelöscht“.",
    tipp: "Öffnet der Kunde zum ersten Mal — und danach bei jedem neuen Besuch nach 30 Minuten Pause —, bekommst du eine Aufgabe auf "
      + "deinem Board (eine je Angebot, sie wird aktualisiert) und eine Mail an js@fiaon.com. Deine eigenen Aufrufe (Chefbüro, "
      + "Mitarbeiter-Sitzung, dein Anschluss der letzten 30 Tage) zählen als „du“ und lösen nichts aus.",
  },
];

// ── /chef/global (E-443, 28.10.2026) — Chefbüro › Global-Mandate ──────────────
// Justin: „Man kann über das Chef-Dashboard kaum arbeiten, es läuft nicht synchron mit dem Kundenportal.“
export const RUNDGANG_CHEF_GLOBAL: RundgangSchritt[] = [
  {
    titel: "Hier führst du jedes Global-Mandat — synchron mit dem Kundenportal.",
    text: "Links die Mandate, rechts die geöffnete Akte mit Reitern. Was du änderst, sieht der Kunde sofort in seinem Portal. "
      + "Und umgekehrt: Lädt der Kunde etwas hoch, schreibt oder unterschreibt er, erscheint es hier von selbst — der Raum lädt "
      + "jede Minute leise nach, solange der Tab offen ist, und sofort, wenn du in den Tab zurückkommst. Was du gerade tippst, bleibt stehen.",
  },
  {
    ziel: ".cgr-kacheln",
    titel: "„Neue Uploads“ zählt, was noch niemand geöffnet hat.",
    text: "Ein Kunden-Dokument trägt im Tresor die Marke „Neu“, bis jemand es im Chefbüro öffnet. Das bloße Öffnen der Akte zählt "
      + "nicht mehr. Im Tresor setzt „Alle als gesehen markieren“ die ganze Akte auf gesehen.",
    tipp: "Öffnen = gesehen: Die Aufgabe „neue Unterlagen“ bzw. „digital unterschrieben“ auf dem Board erledigt sich dann von selbst.",
  },
  {
    ziel: ".cgr-reiter",
    titel: "Unbrauchbare Unterlage? „Bitte neu …“ mit Grund.",
    text: "Im Tresor hat jeder Kunden-Upload „Bitte neu …“: Du schreibst einen kurzen Satz für den Kunden, z. B. „Foto statt Scan — bitte als PDF-Scan“. "
      + "Die Unterlage zählt dann nicht mehr als vorhanden, das Portal zeigt sie unter „Für Sie zu tun“ mit deinem Satz, und der Kunde "
      + "liest eine Zeile im Verlauf. Eine Mail geht nicht raus — die schreibst du selbst, wenn du willst. Ein neuer Upload derselben "
      + "Unterlage löst es von selbst — die alte Datei steht dann grau als „ersetzt“ da, der Kunde liest kein „bitte neu“ mehr. "
      + "Zurücknehmen schreibt dem Kunden eine kurze Zeile „ist in Ordnung“. Die Auswahl daneben korrigiert die Art (z. B. „Sonstiges“ → „Reisepass“); "
      + "angeboten werden nur Arten, die der Kunde selbst einreicht. Liest der Kunde Englisch, sagt dir das Feld, den Grund auf Englisch zu schreiben.",
    tipp: "Löschen ist nicht nötig: Das alte Bild bleibt für dich sichtbar, der Kunde weiß, was fehlt.",
  },
  {
    titel: "Alle Kunden-Aufgaben führen hierher.",
    text: "Upload, Nachricht, digitale Unterschrift und unterschriebener Scan legen eine Aufgabe an, die direkt in diese Akte springt. "
      + "Gelesen oder beantwortet (Reiter „Anfragen“ oder „antworten“ unter „Jetzt zu tun“) bzw. geöffnet (Tresor) — dann ist die Aufgabe erledigt. "
      // E-534 (25.11.2026) mitgezogen: Im Portal heißt der Faden für den Kunden „Nachrichten“.
      + "Im Portal heißt dieser Faden für den Kunden „Nachrichten“ — sagt ein Kunde „Nachrichten“, meint er diesen Reiter. "
      + "Lädt das Team einen Scan selbst hoch, schließt sich seine Aufgabe sofort. Nur der SS-4-Scan bleibt "
      + "offen, bis du ihn an den Registered Agent zurückgeschickt hast.",
  },
  // E-451 (28.10.2026): Zahl im Menü, Zuständigkeit, Weg des Kunden.
  {
    titel: "Die Zahl am Menüpunkt „Global-Mandate“ = Akten mit Neuem vom Kunden.",
    text: "Neben „Global-Mandate“ im Menü steht, wie viele Akten etwas Neues vom Kunden haben: ein ungesehener Upload, eine frisch "
      + "unterschriebene Fassung oder eine ungelesene Nachricht. Sie lädt auf jeder Chefbüro-Seite jede Minute leise nach — und "
      + "sofort, wenn du hier etwas öffnest oder liest. Test-Akten und Stornos zählen nicht.",
  },
  {
    ziel: ".cgr-reiter",
    titel: "Zuständig: EINE Person je Akte.",
    text: "Im Überblick steht unter „Zuständig“, wer die Akte führt, wohin ihre Aufgaben gehen und wen das Portal als Ansprechpartner nennt. "
      + "Mit „Festlegen“ setzt du die Person: Das Portal nennt sie ab dem nächsten Laden, neue Aufgaben gehen an sie, und offene Aufgaben "
      + "der Akte, die bei einem Mitarbeiter liegen, wandern mit. Wählst du dich selbst (Leitung), landen die Aufgaben auf deinem Board. "
      + "Ist niemand festgelegt, gehen die Aufgaben wie bisher an die Vorgabe — der Block sagt dir das offen. Der Kunde bekommt keine Mail.",
  },
  {
    titel: "„Der Weg des Kunden“ zeigt seine Etappen.",
    text: "Die Etappen im Überblick sind genau die, die der Kunde im Portal liest: beim Begleitvertrag „Ihre LLC und Ihr Konto“, "
      + "„Erste Business-Karten“ usw., beim Kapital-Angebot dessen eigene. Beim Begleitvertrag stehen außerdem Vertrag und "
      + "Angebotsunterlagen in Portal und Chefbüro, und der Verlauf trägt „Zahlung eingegangen“ und „gestartet“.",
  },
  // E-462 (29.10.2026): der Reiter „Arbeitsablauf“.
  {
    ziel: ".cgr-reiter",
    titel: "„Arbeitsablauf“: jeder Schritt von der Zahlung bis zur ITIN.",
    text: "Der Reiter direkt nach „Überblick“ zeigt den ganzen Weg je Kunde: 8 Blöcke, 20 Schritte, dazu die 3 Dinge, die vorher vom Kunden kommen. "
      + "Beim Registered Agent steht jedes Formularfeld mit dem genauen Wert da — Name, Kontakt-E-Mail (js+nachname@fiaon.com), Adresse —, "
      + "jeweils mit „Kopieren“. Schritte mit einer Station im Fahrplan zeigen ihren Stand von selbst; „Station öffnen“ springt in "
      + "„Fahrplan & Werte“ und klappt genau diese Station auf. Die übrigen hakst du ab — das steht mit Name und Zeit im internen Verlauf. "
      + "Oben: wie viele Schritte erledigt sind und welcher als Nächstes dran ist. Das EIN-Formular wartet, bis Tätigkeit und „Einverstanden“ da sind. "
      // E-465 (29.10.2026): der Ablauf folgt dem Bundesstaat der Gesellschaft.
      + "Der Ablauf folgt dem Bundesstaat der Gesellschaft (steht oben im Kopf): Delaware zeigt die Namenssuche von Delaware, 110 $ Staatsgebühr, "
      + "den Express-Hinweis (Eintragung in ein bis zwei Werktagen) und die Jahressteuer bis 1. Juni; Wyoming zeigt wyobiz und den Jahresbericht "
      + "im Gründungsmonat; Florida bleibt bei Sunbiz — dort dauert die Eintragung derzeit oft rund zwei Wochen, ohne Express.",
    tipp: "„Als Anleitung öffnen“ gibt dir dieselbe Liste ohne Kundendaten in einem neuen Tab — zum Drucken oder für neue Kollegen, immer für den Staat dieses Kunden.",
  },
  // E-571 (14.12.2026): Mandat ohne Rechnung (Privatmandat).
  {
    titel: "„ohne Rechnung“ — ein Mandat, das FIAON ohne Rechnung führt.",
    text: "Manche Mandate laufen ohne Rechnung (angelegt mit dem Skript global-privatmandat-anlegen). Sie tragen die Marke „ohne Rechnung“; "
      + "bei der Zahlung steht „entfällt“, im Arbeitsablauf ist der Schritt „Zahlung“ erledigt. Es gibt keine Rechnung, keinen Zahlungsweg "
      + "und keine automatische Mail. Alles andere — Stationen, Dokumente, Nachrichten, Fristen, Zugänge — funktioniert wie bei jedem Mandat. "
      + "Haben zwei Personen einen eigenen Zugang, stehen beide beim Kunden unter „Zugänge“, und an jeder Nachricht steht, wer geschrieben hat.",
    tipp: "Im Portal liest der Kunde dort, wo sonst die Rechnungen stehen: „Für diesen Auftrag stellen wir Ihnen keine Rechnung.“",
  },
];

// ── /chef/global-kunden (E-455, 29.10.2026) — Chefbüro › Global-Kunden ─────────
// Justin: „Baue mir einen eigenen Bereich für die Global-Kunden in Global CI (Apple), übersichtlich, erklärlich …
//          immer mit 1 Klick alles lösen … Fahrplan haben für uns intern.“ Der Raum „Global-Mandate“ bleibt daneben.
export const RUNDGANG_CHEF_GLOBAL_KUNDEN: RundgangSchritt[] = [
  {
    titel: "Jeder Firmenkunde auf einer Seite — mit dem einen nächsten Schritt.",
    text: "Links stehen die Kunden, rechts die geöffnete Akte. Es sind dieselben Daten wie im Raum „Global-Mandate“ und im Kundenportal: "
      + "Was du hier änderst, sieht der Kunde sofort. Was er tut, erscheint hier von selbst — die Seite lädt jede Minute leise nach, "
      + "solange der Tab offen ist. Was du gerade tippst, bleibt stehen.",
  },
  // 29.10.2026 (E-458 Nr. 11): die Leiste „Gespräche“ — kein Global-Gespräch geht mehr verloren.
  {
    ziel: "[data-cgn='gespraeche']",
    titel: "Gespräche: Kein Termin geht mehr verloren.",
    text: "Hier stehen die Global-Gespräche: wo das Ergebnis fehlt, was geplant ist und was zuletzt war. Fehlt ein Ergebnis, trägst du es "
      + "mit einem Klick ein: „Stattgefunden“, „Nicht erreicht“ (das Unternehmen bekommt einmal eine Mail mit dem Link für eine neue Zeit) "
      + "oder „Verschoben“ (neue Zeit, die Bestätigung geht von selbst). Erinnerungen am Vortag und eine Stunde vorher laufen automatisch. "
      // 09.11.2026 (E-490 F6) mitgezogen: der Haken „schon persönlich angeschrieben“ (Nachbesserung: auch keine WhatsApp).
      + "„Nicht erreicht“ fragt in einer Zeile nach: Wurde das Unternehmen schon persönlich angeschrieben, setz den Haken „Kunde schon "
      + "persönlich angeschrieben — keine Mail und keine WhatsApp“ — dann geht keine zweite Nachricht raus, und der Verlauf vermerkt es.",
    tipp: "Eine halbe Stunde nach dem Gespräch bekommt die zuständige Person die Aufgabe „Ergebnis fehlt“ — ist sie nicht da, die Vertretung. "
      + "Steht am nächsten Werktag um 9 Uhr noch nichts da, erinnert dich das System. Die Vertretung legst du unter Chefbüro › Einstellungen › Regeln Global fest.",
  },
  // 17.11.2026 (Wunsch Florentine) mitgezogen: „Kundenakte öffnen“ neben jedem Gespräch.
  {
    ziel: "[data-cgn='gespraeche']",
    titel: "„Kundenakte öffnen“: ein Klick vom Gespräch in die Akte.",
    text: "Neben jedem Gespräch (Ergebnis fehlt, Geplant, Zuletzt) steht der Knopf „Kundenakte öffnen“. Hat der Kunde schon einen Auftrag, "
      + "geht seine Global-Akte hier im Raum auf — mit Fahrplan, Nachrichten, Zahlungen, Verlauf und Notizen; daneben führt „Personenakte“ "
      + "zu Kontaktdaten und E-Mails. Sonst öffnet der Knopf seine Kundenakte mit Kontaktdaten, E-Mails, Gesprächen und Notizen. "
      + "Namen merken und suchen fällt weg.",
    tipp: "Steht dort „Keine Akte zugeordnet“, hängt das Gespräch an keiner Person im System — dann über die Suche oben gehen.",
  },
  // E-476 Scheibe 3 (05.11.2026, Entscheidung 1A): die Erstgespräche mit Business-Leads führt Justin.
  // E-556 (08.12.2026): Vorher „Lead-Gespräche führt Justin — ohne Aufgaben“ → nachher die Einstellung „Gespräche führt“
  // (globalKalenderPerson): Führt jemand aus dem Team, bekommt sie je Gespräch eine Aufgabe mit Mail (globalTerminBuchen);
  // nur wenn Justin selbst führt, kommen „Termin steht“ und die Anruf-Karte. Keine Mitarbeiter-Namen im öffentlichen Repo.
  {
    ziel: "[data-cgn='gespraeche']",
    titel: "Lead-Gespräche führt, wer bei „Gespräche führt“ steht.",
    text: "Neue Business-Leads buchen in die freien Zeiten der Gesprächsperson (über den Kalender auf fiaon.com, ihren persönlichen Link "
      + "oder den Cockpit-Knopf „Termin bei Justin eintragen“, der noch so heißt). Führt jemand aus dem Team, bekommt sie je Gespräch eine "
      + "Aufgabe mit Mail — mit Nummer und dem, was der Lead selbst erzählt hat; das Dossier zum Lead geht trotzdem an dich. Führst du "
      + "selbst, bekommst du keine Aufgabe, sondern zwei Mails im Faden des Leads: „Termin steht“ sofort und 60 Minuten vorher die "
      + "Anruf-Karte mit Nummer, Antworten, Check, dem, was der Lead selbst erzählt hat, Einstieg und drei Fragen. "
      + "Das Ergebnis trägt ein, wer das Gespräch geführt hat — hier oder im Kalender. Die Gesprächsperson bekommt dazu eine halbe "
      + "Stunde nach dem Gespräch die Aufgabe „Ergebnis fehlt“; bei deinen eigenen Lead-Gesprächen fragt am nächsten Werktag um 9 Uhr "
      + "die zuständige Person bei dir nach. Kein ARAS-Anruf für Leads — die Erinnerungen an den Lead kommen per Mail.",
    tipp: "Wer die Gespräche führt und wie viele es am Tag sein dürfen (Lead-Gespräche und gesamt), steht unter Chefbüro › Einstellungen › Regeln Global. "
      // E-476 Scheibe 5 (05.11.2026, Entscheidung 3A) mitgezogen: die Adresse für Daniels Lead-Meldungen und die Übersicht.
      // E-556 (08.12.2026): Vorher mit dem Vornamen des Erstkontakts → nachher ohne Mitarbeiter-Namen (öffentliches Repo, Bauplan Regel 4).
      // E-692 (31.12.2026), vorher → nachher: „zu jedem Lead“ → zu jedem Lead, der einen Anruf braucht.
      + "Dort steht auch „Lead-Meldungen an“: Die Meldungen zu jedem Lead, der einen Anruf braucht (und die Erinnerung, wenn er wartet), gehen an diese "
      + "Firmenadresse — nie an eine private. Um 18:30 bekommst du die Übersicht des Tages.",
  },
  {
    ziel: ".cgn-filter",
    titel: "„Braucht uns“ zeigt nur, wo wir dran sind.",
    // E-556 (08.12.2026): Vorher „… beantragt und eine Behörde bzw. ein Institut entscheidet“ → nachher ohne Institut-Satz.
    text: "Braucht uns: Neues vom Kunden, eine Frist in den nächsten 14 Tagen, niemand führt die Akte oder der Fahrplan läuft weiter. "
      + "Wartet: Die Zahlung ist offen, eine Unterschrift liegt beim Kunden, oder die nächste Station ist beantragt und wir warten auf "
      + "die Antwort einer Behörde oder eines Instituts. Alle: jede Akte. "
      + "Der blaue Punkt mit Schein heißt: Der Kunde hat etwas hochgeladen oder geschrieben.",
    tipp: "Morgens „Braucht uns“ von oben nach unten abarbeiten — dann ist der Tag sauber.",
  },
  {
    ziel: ".cgn-naechstes",
    titel: "„Als Nächstes“: ein Satz, ein Knopf.",
    text: "Die Karte sagt, was jetzt bei dieser Akte zu tun ist, und warum. Die Reihenfolge: zuerst Nachrichten des Kunden, dann neue Dokumente, "
      + "dann eine drängende Frist, dann wer die Akte führt, dann die nächste Station im Fahrplan. Der Knopf erledigt es mit einem Klick — "
      + "„Antworten“ öffnet das Antwortfeld, „Öffnen“ zeigt das Dokument (öffnen = gesehen), „Starten“ und „Erledigt“ setzen die Station. "
      + "Darunter steht, worauf wir beim Kunden warten.",
  },
  // E-606 (19.12.2026): die beiden Antrags-Mails über dem Fahrplan.
  {
    ziel: "[data-cgn='konto-knoepfe']",
    titel: "Konto und Kreditkarte: ein Klick, eine fertige Mail.",
    text: "Zwei Knöpfe, zwei Dinge: „Konto eröffnen · Airwallex“ (KONTO, navy) ist das US-Geschäftskonto der Gesellschaft, "
      + "„Kreditkarte beantragen · Mercury“ (KREDITKARTE, graphit) die Firmenkreditkarte Mercury IO — das Mercury-Konto eröffnet der Klient "
      + "nur, weil die Karte darauf läuft. Ein Klick öffnet die fertige Mail als Vorschau (PC und Handy): Link, Firmendaten, die "
      + "englische Beschreibung der Tätigkeit und die PDFs aus dem Tresor (Certificate of Formation, EIN-Bestätigung, Operating Agreement — "
      + "nie ein Ausweis). Die englische Beschreibung schreibt die KI beim ersten Öffnen; niemand tippt sie. Fehlt etwas, steht es rot da "
      + "und „Senden“ bleibt grau. Nach dem Senden steht unter dem Knopf „gesendet am … von …“, die Station Konto bzw. Erste Firmenkarte "
      + "geht auf „In Arbeit“, Florentine liest in Kopie mit.",
    tipp: "Mercury bleibt grau („wartet auf Freigabe durch Mercury“), bis Mercurys Compliance unsere Texte bestätigt hat — dann schaltet "
      + "der Inhaber den Knopf mit „Freigabe einschalten“ für alle Akten frei. Eine Airwallex-Mail nennt Mercury nie und umgekehrt.",
  },
  // E-690 (31.12.2026): dieselbe Konto-Hilfe wie im Office.
  {
    ziel: '[data-fiaon="konto-hilfe"]',
    titel: "Konto-Hilfe: jedes Feld im Antrag erklärt, ein Klick hilft dem Kunden.",
    text: "Die Schritte sind wie im Formular sortiert. Je Feld stehen der englische Name, der Wert aus der Akte mit „Kopieren“ und der Knopf „Hilfe schicken“. "
      + "Der Kunde bekommt genau die Erklärung zu diesem Feld, per WhatsApp bei offenem 24-Stunden-Fenster, sonst per E-Mail von welcome@. "
      + "Jede Hilfe steht intern im Verlauf.",
    tipp: "Der Bereich ist dran, sobald die Firma gegründet und die EIN da ist. Vorher zeigt er nur diesen einen Satz.",
  },
  {
    ziel: "[data-cgn='zeitlinie']",
    titel: "Der Fahrplan: unsere Stationen, intern gesteuert.",
    text: "Jede Station hat einen Knopf: „Starten“, wenn sie offen ist, „Erledigt“, wenn sie läuft — das Datum ist dann heute. "
      + "Über „···“ änderst du das Datum, schreibst eine interne Notiz, setzt „Beantragt“ oder „Entfällt“. "
      + "„Kunde sieht“ heißt: Die Station steht in seinem Portal. Erledigtes steht eingeklappt in einer Zeile („Zeigen“). "
      + "Werte wie EIN oder ITIN trägst du im Editor ein („Alle Werte bearbeiten“) "
      + "oder direkt unter „Firmendaten“.",
    tipp: "Darüber stehen die Etappen, wie der Kunde sie liest — ein Klick auf eine Etappe setzt sie (mit Satz und Mail, wenn du willst).",
  },
  {
    ziel: "[data-cgn='dokumente']",
    titel: "Dokumente: Neues oben.",
    text: "Neue Uploads des Kunden stehen ganz oben, darunter, was beim Kunden zur Unterschrift liegt, dann alle Mappen. "
      + "„···“ an einem Dokument: Art korrigieren, „Bitte neu …“ mit Grund, freigeben oder intern machen, Unterschrift anfordern, entfernen. "
      + "Die Reiter daneben: Post für den Briefkasten des Kunden, Unterschriften (SS-4, 8821, Scan im Namen des Kunden — auch für ein von Hand unterschriebenes Operating Agreement —, Akte als ZIP) und Formulare.",
  },
  // E-534 (25.11.2026) mitgezogen: Ein Kunde fand im Portal keinen Weg zu schreiben — seither zwei Knöpfe ganz oben.
  {
    titel: "So schreibt der Kunde uns — und so lädt er hoch.",
    text: "Im Portal stehen ganz oben in der blauen Bühne zwei Knöpfe: „Nachricht schreiben“ öffnet die Seite „Nachrichten“ mit dem "
      + "Schreibfeld, „Unterlage hochladen“ springt im Tresor direkt zum Upload-Feld (dieser Knopf erscheint, sobald der Dokumentenraum "
      + "offen ist). Im Tresor steht derselbe Knopf oben neben der Überschrift. Was der Kunde schreibt oder hochlädt, landet hier in der Akte. "
      + "Fragt ein Kunde, wo er uns schreiben oder etwas schicken kann: „Auf der Übersicht ganz oben — Nachricht schreiben oder Unterlage hochladen.“",
    tipp: "In einer Mail führt der Portal-Link direkt hin, wenn du #nachrichten bzw. #hochladen ans Ende hängst.",
  },
  {
    titel: "Alles andere ist eingeklappt — ein Klick öffnet es.",
    text: "Nachrichten (öffnen = gelesen), Zahlungen & Leistungen (Rechnungen, Zusatzdienste), Firmendaten (EIN, Registernummer, Agent, US-Adresse, "
      + "US-Telefon, ITIN, Geschäftskonto mit ganzer US-Bankverbindung, D-U-N-S — je Wert „Ändern“, dazu wer zuständig ist; ITIN und Kontonummer "
      + "nur maskiert mit „Anzeigen“ und „Löschen“ mit Rückfrage), Banken & Kapital, Fristen, Verlauf & Notizen und „Mehr“ "
      + "(Portal freischalten, Link per Mail, Stichtag, Test-Akte, KI-Gespräche). „Kundenansicht“ oben zeigt das Portal, wie der Kunde es sieht.",
    tipp: "„Alte Ansicht“ öffnet dieselbe Akte im Raum „Global-Mandate“. Die Zahl am Menüpunkt zählt Akten mit Neuem vom Kunden. "
      + "Diesen Rundgang startest du jederzeit wieder über „Rundgang“ oben unter der Überschrift.",
  },
  // E-571 (14.12.2026): Mandat ohne Rechnung (Privatmandat).
  {
    titel: "„ohne Rechnung“ — ein Mandat, das FIAON ohne Rechnung führt.",
    text: "Manche Mandate laufen ohne Rechnung (angelegt mit dem Skript global-privatmandat-anlegen). Sie tragen die Marke „ohne Rechnung“; "
      + "bei der Zahlung steht „entfällt“, im Arbeitsablauf ist der Schritt „Zahlung“ erledigt. Es gibt keine Rechnung, keinen Zahlungsweg "
      + "und keine automatische Mail. Alles andere — Stationen, Dokumente, Nachrichten, Fristen, Zugänge — funktioniert wie bei jedem Mandat. "
      + "Haben zwei Personen einen eigenen Zugang, stehen beide beim Kunden unter „Zugänge“, und an jeder Nachricht steht, wer geschrieben hat.",
    tipp: "Im Portal liest der Kunde dort, wo sonst die Rechnungen stehen: „Für diesen Auftrag stellen wir Ihnen keine Rechnung.“",
  },
];

// ── /agent/global (17.09.2026, E-188) — die Liste der Global-Aufträge ───────
// Das Werkzeug der zuständigen Person. Der Rundgang erklärt, was oben steht und
// warum — und dass hier kein Geld gebucht und nichts zugesagt wird.
export const RUNDGANG_GLOBAL: RundgangSchritt[] = [
  {
    titel: "Hier lieferst du, was FIAON Global verspricht.",
    // E-556 (08.12.2026): Vorher „unterschrieben und überweist einmalig. Dafür sagen die Pakete … zu“ → nachher das eine Produkt:
    // Aufträge entstehen aus einem angenommenen Angebot (Honorarrechner oder persönlich); ältere stammen aus der Paket-Zeit.
    text: "Jeder neue Auftrag hier kommt aus einem angenommenen Angebot — aus dem Honorarrechner auf " + GL_HONORARRECHNER + " oder "
      + "persönlich von Justin. Ältere Aufträge stammen noch aus der Paket-Zeit. Der Kunde bekommt die Gründung und die aktive "
      + "Betreuung im ersten Jahr: seinen Dokumentenraum, einen Pflichtenkalender und einen festen Ansprechpartner. Er sieht das "
      + "alles auf seiner Seite „Mein Auftrag“ — und du pflegst es hier. Diesen Raum sieht nur, wer für einen "
      + "Global-Auftrag zuständig ist, und die Vertriebsleitung.",
    tipp: "Geld wird hier nicht gebucht. Der Zahlungseingang läuft über den einen Weg des Hauses — mit ihm startet der Auftrag von selbst.",
  },
  {
    ziel: ".gl-zahlen",
    titel: "Vier Zahlen. Zwei davon wollen heute etwas von dir.",
    // E-567 (10.12.2026): Kacheln heißen jetzt „Bezahlt – Start fehlt“ (zuerst) und filtern beim Tippen.
    text: "„Bezahlt – Start fehlt“ heißt: Das Geld ist da, das Startgespräch fehlt. „Offen, unbezahlt“ wartet auf die Überweisung — "
      + "ein kurzer Anruf hilft. „In Arbeit“ sind die laufenden Aufträge. „Fristen in 30 Tagen“ zählt Aufträge, bei denen eine Frist aus "
      + "dem Pflichtenkalender fällig wird oder schon vorbei ist. Ein Tipp auf eine der ersten drei Kacheln zeigt genau diese Aufträge "
      + "unten in der Liste; ein zweiter Tipp hebt den Filter wieder auf.",
    tipp: "Steht bei „Bezahlt – Start fehlt“ keine Null, fang dort an. Der Kunde hat bezahlt und erwartet deinen Anruf.",
  },
  {
    ziel: ".gl-leiste",
    titel: "Filter und Suche.",
    // E-556 (08.12.2026): Vorher „Firma, Ort, Referenz, Paket und den Text des nächsten Schritts“ → nachher genau die Felder aus
    // filtere() in global-logik.ts (dazu die zuständige Person); die Spalte heißt auf der Seite weiter „Paket“.
    text: "Oben wählst du, was du siehst: Laufend, Unbezahlt, Start fehlt, In Arbeit, Fertig oder Alle. „Laufend“ zeigt alles, was noch "
      + "Arbeit braucht — Abgeschlossenes und Storniertes blendet es aus. Die Zahl an jedem Knopf zählt die Suche mit. Die Suche findet "
      // E-579 (17.12.2026): dazu der Name des Kunden — Reihenfolge, Umlaute und Bindestriche egal.
      + "Firma, den Namen des Kunden (auch „Nachname Vorname“), Ort, Referenz, die Leistung (bei Aufträgen aus einem Angebot "
      + "„Individualangebot“), die zuständige Person und den nächsten Schritt.",
  },
  {
    ziel: ".gl-tafel",
    titel: "Die Reihenfolge macht die Liste, nicht du.",
    // E-567: Ein Klick öffnet jetzt die Vorschau rechts, „Akte öffnen“ (oder Enter) die Akte.
    text: "Ganz oben steht, wer bezahlt hat und noch nicht gestartet ist. Danach geht es nach der nächsten Frist, dann nach dem Alter "
      + "des Auftrags. Je Zeile: der Farbpunkt, die Firma, darunter Leistung und nächster Schritt, rechts das Dringendste. Ein Klick "
      + "zeigt rechts die Vorschau mit Etappe, Stichtag, Unterlagen und Frist. „Akte öffnen“, ein Doppelklick oder Enter bringt dich "
      + "in die Akte. Am Handy: antippen, dann „Akte öffnen“ — „Zurück zur Liste“ führt an dieselbe Stelle.",
    // E-556 (08.12.2026): Den Stichtag gibt es nur bei Aufträgen aus der Paket-Zeit (global-akte.tsx: ohne Angebot) — die Spalte zeigt
    // „fehlt“ aber bei jedem gestarteten Auftrag ohne Datum, also auch bei Aufträgen aus einem Angebot.
    tipp: "Den Stichtag gibt es nur bei Aufträgen aus der Paket-Zeit: Steht in der Vorschau „fehlt“, ist der Auftrag gestartet, aber der Tag aus dem "
      + "Startgespräch noch nicht eingetragen — an ihm hängt dort die Geld-zurück-Zusage. Bei einem Auftrag aus einem Angebot steht auch "
      + "„fehlt“; dort gilt die Frist aus dem Angebot (in der Akte), einzutragen ist nichts.",
  },
  {
    // 19.09.2026 (E-196) mitgezogen — ohne `ziel`: Die Marke steht nur an Aufträgen mit Jahresbetreuung.
    titel: "In der Vorschau: grüne Marke „Jahresbetreuung gebucht (ab Jahr 2)“.",
    // E-556 (08.12.2026): Vorher „Heute bezahlt er nur den Paketpreis“ → nachher ohne Paket (gilt für alte und neue Aufträge).
    text: "Der Kunde hat im Auftrag die Jahresbetreuung angekreuzt: Ab dem zweiten Jahr übernimmt FIAON Registered Agent, US-Adresse, "
      + "Telefonnummer, US-Meldung und Jahresmeldung beim Bundesstaat samt Staatsgebühr — alle Gebühren inklusive. Mit dem Auftrag "
      + "bezahlt er die Jahresbetreuung noch nicht. Rund einen Monat vor dem ersten Jahrestag der Gründung bekommst du die Aufgabe, die "
      + "Rechnung fürs zweite Jahr zu stellen; sie verlängert sich nicht von selbst.",
    tipp: "Ohne Marke hat der Kunde sie nicht gebucht. Schreibt er, dass er sie dazunehmen möchte, gib es an die Leitung.",
  },
  {
    // E-554 (08.12.2026) mitgezogen. E-567: Wähler-Liste — ohne Freigabe (Back Office) rahmt der Schritt den Aktionsbereich oben rechts.
    ziel: ".gl-angebote-link, .r-global-tun",
    titel: "Offene Angebote.",
    // E-567: Für das Back Office (keine Freigabe für Angebote) gibt es den Knopf nicht — der Schritt steht dann mittig und sagt es.
    text: "Nur für die Leitung von FIAON Global: Oben rechts steht dann der Knopf „Offene Angebote“ mit der Zahl. Er führt zu allen "
      + "Kunden mit offenem Angebot, aber noch ohne Auftrag. Dort trägst du nach jedem Anruf ein: erreicht, nicht erreicht, Rückruf "
      + "vereinbart oder sonstiges. Siehst du den Knopf nicht, ist diese Liste nicht für dich freigegeben.",
  },
];

// ── /agent/backoffice (E-554, 08.12.2026) — das Back Office für FIAON Global ──
export const RUNDGANG_BACKOFFICE: RundgangSchritt[] = [
  {
    titel: "Hier hältst du alle laufenden Global-Aufträge zusammen.",
    text: "Jeder Kunde, der bezahlt hat, steht hier mit seinem Stand. Du bestellst beim Gründungspartner (Gründung, Post, "
      + "Agent-Wechsel, Löschung), richtest die US-Telefonnummer ein und pflegst das Kundenportal: Stationen und Dokumente. "
      + "Diese Seite sehen das Back Office und die Leitung.",
    tipp: "Beträge stehen hier nie, Kontaktdaten nur in der Akte. Hier geht es um den nächsten Handgriff.",
  },
  {
    // E-567 (21.12.2026): Vorher „Wartet auf mich“, „Alle“, „nachhalten“ → nachher die drei Kacheln „Wartet auf dich“,
    // „Alle laufenden“, „Gründung bestellen“, „prüfen“ und rot = Aufgabe überfällig (befunde/backoffice.json fix1).
    ziel: ".bo-filterleiste",
    titel: "Oben drei Kacheln – sie filtern die Liste.",
    text: "„Wartet auf dich“ ist dein Start: Hier liegt eine Aufgabe oder ein Back-Office-Schritt bei dir (Name, Gründung, "
      + "Registered Agent, US-Adresse und Telefon, Löschung einer früheren Gesellschaft). „Alle laufenden“ zeigt jeden bezahlten "
      + "Auftrag. „Gründung bestellen“ zeigt, wo die Gründung noch nicht beim US-Partner bestellt ist. Dauern Eintragung oder EIN "
      + "zu lange (14 Tage bzw. 13 Wochen), steht „prüfen“ – das heißt: dauert zu lange, beim US-Partner nachfragen. Rot heißt "
      + "dringend, zum Beispiel: Aufgabe überfällig. „Beantragt“ heißt: Die Behörde arbeitet.",
    tipp: "Steht „Start …“ oder „Übernahme – nichts gründen“, bestellst du nichts. Deine Aufgaben stehen trotzdem in der Akte.",
  },
  {
    // E-567 (21.12.2026): Vorher Punkte grün/lila/gelb, „Tipp auf die Punkte“ → nachher Liste links, Akte rechts,
    // Balken mit Legende, „Alle N Stationen zeigen“, Handy „Zurück zur Liste“ (befunde/backoffice.json fix1).
    ziel: ".bo-tafel",
    titel: "Links die Liste, rechts die Akte.",
    text: "Tipp auf eine Zeile. Rechts steht, was du jetzt tust: deine Aufgaben, Schritt, Frist und die Stationen. Der Punkt zeigt "
      + "den Stand: rot = dringend (etwa eine Aufgabe überfällig), gelb = wartet auf dich, grün = läuft. Der Balken zeigt die "
      + "Stationen (die Legende steht darunter), „Alle … Stationen zeigen“ klappt jede Station mit ihrem Stand auf. Die Suche "
      + "findet Firma, Kunde, Nummer, Schritt oder Aufgabe. Am Handy öffnet der Tipp die Akte, „Zurück zur Liste“ (oben und "
      + "unten) bringt dich zurück.",
    tipp: "Fang oben an. Die Liste stellt zuerst, was auf dich wartet, dann den Auftrag, der am längsten bezahlt ist. Sie frischt "
      + "sich alle 2 Minuten von selbst auf.",
  },
  {
    // E-567 (21.12.2026): Die Knöpfe stehen nicht mehr in jeder Zeile, sondern in der Akte; „Akte“ → „Akte öffnen“.
    titel: "Zwei Knöpfe in der Akte: Gründung bestellen und Akte öffnen.",
    text: "„Akte öffnen“ öffnet den Auftrag: Stationen setzen (die US-Nummer an der Station „US-Adresse und Telefonnummer“), Dokumente in den "
      + "Tresor legen, Fristen, Notiz. „Gründung bestellen“ (nur, wenn sie noch offen ist) "
      + "öffnet die Bestell-Anleitung mit jedem Wert zum Kopieren. Fertig ist die Bestellung mit der Bestellnummer — dann steht "
      + "„Gründung eingereicht“, und der Kunde sieht es im Portal.",
    tipp: "Etappe, Abschluss, Kapital, Stichtag, Konto, ITIN und Karten bleiben bei der zuständigen Person und der Leitung — auch ihre Dokumente "
      + "(ITIN-Bescheid, Bank, Karten, Kredit, Einkommen, Kontoauszug). Zur Unterschrift stellst du nur das SS-4; entfernen kannst du nur, "
      + "was FIAON abgelegt hat und noch nicht unterschrieben ist. Brauchst du dort etwas, sag kurz Bescheid.",
  },
];

// ── /agent/global-angebote (E-554, 08.12.2026) — offene Angebote mit Kontakt-Ergebnis ──
export const RUNDGANG_GLOBAL_ANGEBOTE: RundgangSchritt[] = [
  {
    titel: "Wer ein Angebot hat, aber noch keinen Auftrag.",
    text: "Hier steht jedes offene Angebot: Name, Firma, Telefon, E-Mail und bis wann es gilt. Ruf an und trag danach ein, wie es lief. "
      + "Das Ergebnis bleibt intern — der Kunde sieht es nie.",
    // E-580 (17.12.2026) mitgezogen: „Nicht mehr kontaktieren“.
    tipp: "Steht rot „Nicht mehr kontaktieren“ an einem Angebot (mit Grund, Datum und wer), rufst du dort nicht an — diese Angebote stehen unten. "
      + "Justin entscheidet, was aus dem Angebot wird.",
  },
  // E-579 (17.12.2026): Reiter und Suche — offen, eingereicht und abgelaufen getrennt; die Suche findet jeden Namen.
  {
    ziel: ".bo-reiter",
    titel: "Offen, eingereicht, abgelaufen — getrennt.",
    text: "Oben wählst du, was du sehen willst. Standard: offen und eingereicht. „Zur Prüfung eingereicht“ heißt: Der Kunde hat "
      + "unterschrieben oder zur Prüfung eingereicht — Justin entscheidet. Diese stehen immer oben, mit Punkt.",
    tipp: "Die Suche findet Vorname, Nachname (auch umgedreht), Firma, E-Mail, Telefon und die Nummer — „Muller“ findet auch „Müller“.",
  },
  // E-672 (30.12.2026): der Stand der Prüfung, wie ihn der Kunde sieht.
  {
    ziel: ".bo-tafel",
    titel: "So weit ist der Kunde.",
    text: "Bei einer Prüfung steht hier, bei welchem Schritt der Kunde gerade ist, was noch fehlt und wann er zuletzt da war. "
      + "„Prüfung fertigstellen“ öffnet genau diese Stelle, mit allem, was er schon eingetragen hat. Ihr könnt sie am Telefon gemeinsam ausfüllen.",
    tipp: "Unterschreiben kann nur der Kunde selbst. „Link kopieren“ gibt dir seinen Link: Er landet damit direkt an der offenen Stelle, auf jedem Gerät.",
  },
  {
    ziel: ".bo-tafel",
    titel: "Ergebnis in drei Klicks.",
    text: "„Ergebnis eintragen“, dann erreicht, nicht erreicht, Rückruf vereinbart (mit Tag und Uhrzeit) oder sonstiges. Dazu eine kurze "
      + "Notiz. Unter „Zuletzt“ sieht das ganze Team, was beim letzten Anruf war — so ruft niemand doppelt an.",
    tipp: "Bei „Sonstiges“ ist die Notiz Pflicht. Schreib, was war — z. B. „will erst mit seinem Steuerberater sprechen“.",
  },
  {
    titel: "Mit der Cockpit-Karte verbunden.",
    text: "Gehört das Angebot sicher zu einer Karte im Raum Firmen (dieselbe Person, dieselbe E-Mail oder genau eine Karte mit der Nummer), "
      + "landet dein Ergebnis auch dort — als Anruf, genau wie mit dem Knopf im Cockpit. Bei „Sonstiges“ als Notiz, ebenso an einer Karte, "
      + "die schon weiter ist (Termin, Antrag, Kunde). Bei einem Business-Lead brauchen „erreicht“ und „Rückruf“ zwei, drei Sätze (mindestens 40 Zeichen). "
      + "Ohne Karte kommt ein Rückruf als Aufgabe unter Tasks. Fällige Rückrufe stehen oben.",
  },
];

// ── /agent/global/:ref (17.09.2026, E-188) — die Akte eines Global-Auftrags ──
export const RUNDGANG_GLOBAL_AKTE: RundgangSchritt[] = [
  {
    // E-567 (21.12.2026): Vorher „zwei Spalten, sieben Reiter links, Kontakt rechts“ → nachher Kopf mit Zahlen und fünf Reiter.
    titel: "Oben der Kopf, darunter fünf Reiter.",
    text: "Oben stehen der Kunde, ein Satz zum Stand, die Knöpfe und rechts die Zahlen: Etappe, Unterlagen, Fristen, Konten. Ein Klick "
      + "auf eine Zahl führt hin. „Als Nächstes“ sagt den einen nächsten Schritt. Darunter die Reiter Überblick · Gründung & Fahrplan · "
      + "Dokumente · Verlauf · Kontakt & Vertrag. In „Gründung & Fahrplan“ und „Dokumente“ stecken Unter-Reiter. Alles, was du hier "
      + "für den Kunden sichtbar speicherst, steht Sekunden später auf seiner Seite „Mein Auftrag“ — wörtlich.",
    tipp: "Schreibst du an den Kunden, liest das Werkzeug mit: Steht unter dem Feld ein gelber Hinweis, prüf den Satz, bevor du speicherst.",
  },
  {
    ziel: ".gl-knoepfe",
    titel: "Anrufen, schreiben, mit den Augen des Kunden sehen.",
    text: "„Kundenansicht öffnen“ zeigt dir in einem neuen Fenster genau das, was der Kunde sieht. „Zugang senden“ schickt ihm "
      + "einen frischen Link per E-Mail — dafür ist der Knopf da, wenn er seinen Link nicht mehr findet oder der alte abgelaufen ist.",
    // E-487 (09.11.2026) mitgezogen: das Telefon-Feld in der Kontakt-Karte.
    // E-567 (21.12.2026): Vorher „rechts in der Karte „Kontakt““ → nachher Knopf „Telefon eintragen“ und Reiter „Kontakt & Vertrag“.
    tipp: "Fehlt die Nummer, heißt der Knopf „Telefon eintragen“: Er öffnet das Feld im Reiter „Kontakt & Vertrag“ — speichern, fertig. "
      + "Die Nummer gilt dann auch für die Anruf-Erkennung.",
  },
  // E-520 (17.11.2026): der Reiter „Gründung bestellen“ — Auftrag vom Zahlungstag, Anleitung mit Kopieren-Knöpfen, Beleg.
  // E-556 (08.12.2026): Vorher ziel „#gl-reiter-gruendung“ → nachher derselbe Knopf über data-reiter (wie die anderen Reiter-Schritte;
  // pruef-global-office.ts kennt nur diese Form und meldete den Schritt rot).
  {
    ziel: '[data-reiter="gruendung"]',
    titel: "Gründung bestellen: jedes Feld steht hier — mit Kopieren-Knopf.",
    text: "Ist eine Gründung bezahlt, bekommst du am selben Tag den Auftrag „Gründung bestellen“ (auch per Mail). Er führt genau auf diesen "
      + "Reiter. Hier steht Schritt für Schritt, was du beim Registered Agent anklickst und einträgst. Den Wert kopierst du mit einem Klick.",
    tipp: "Fertig bist du erst mit der Bestellnummer: unten eintragen, „Bestellt“ klicken. Dann steht „Gründung eingereicht“ beim Kunden im Portal, "
      + "und dein Auftrag schließt sich von selbst. Bleibt der Auftrag liegen, fragt das System am nächsten Werktag um 10 Uhr bei der Leitung nach.",
  },
  {
    ziel: ".gl-etappen",
    titel: "Vier Etappen — ein Klick setzt sie.",
    // E-556 (08.12.2026): Vorher die vier Paket-Etappen als heutiges Angebot und „… entscheidet das Institut“ → nachher ehrlich:
    // Die Leiste steht in JEDER Akte (global-akte.tsx, EtappenAbschnitt ohne Bedingung), ihre Titel stammen aus der Paket-Zeit;
    // „nicht im Paket“ gibt es nur bei alten Paket-Aufträgen (etappenImPaket). Tipp nach dem Bauplan, Satz aus S2 — nur „keine
    // Zusage“ → „kein Versprechen“ (Regel 2; radarBankVorbehalt meldet „keine Zusage“ als Bank-Satz).
    // E-556 Runde 3 (09.12.2026, Fund K2-4), vorher → nachher: Vorher „Text für den Kunden (vorbelegt, änderbar)“ für jede Akte — der
    // Dialog belegte auch beim Kapital-Auftrag den Wortlaut des Individualangebots von 10/2026 vor. Nachher wie der Dialog (global-logik.ts,
    // etappeVorbelegung): Kapital-Auftrag und jedes andere Angebot leer mit Hinweis, vorbelegt nur Paket-Zeit und Individualangebote
    // 10/2026. Dazu genauer: Die Titel der vier Etappen schickt der Server je Vertrag (etappeTextFuerAkte) — aus der Paket-Zeit stammt
    // die Einteilung in vier Etappen, nicht jeder Titel.
    text: "Die Etappen-Leiste steht in jeder Akte: vier Etappen, mit Titeln je nach Vertrag. Die Einteilung in vier Etappen stammt aus der "
      + "Paket-Zeit — sie passt nicht genau zu den sechs Schritten des einen Produkts, der Kunde sieht sie aber auf seiner Seite. Setz "
      + "deshalb nur, was wirklich geschehen ist. Ein Klick auf eine Etappe öffnet den Dialog: Text für den Kunden und der Haken "
      + "„Kunden benachrichtigen“. Bei einem Kapital-Auftrag (auch aus dem Honorarrechner) ist das Textfeld leer: Der Kunde bekommt den "
      + "Etappen-Text aus seinem Vertrag, du ergänzt nur, was FIAON gerade tut — oder lässt es leer. Vorbelegt und änderbar ist der Text "
      + "nur bei Aufträgen aus der Paket-Zeit und bei den Individualangeboten von 10/2026. Bei alten "
      + "Paket-Aufträgen ist, was nicht zum Paket gehörte, blass und mit „nicht im Paket“ beschriftet.",
    // E-556 Runde 2 (Teil N2): Vorher „Der Text sagt, was FIAON gerade tut: keine Frist, kein Versprechen.“ → nachher derselbe Hinweis
    // wie im Dialog der Akte (dort seit N2 ohne „… darüber entscheidet das Institut“).
    tipp: "Sag im Text nur, was FIAON gerade tut — nie eine Frist, ein Konto, eine Karte, einen Rahmen oder ein Darlehen zusagen. "
      + `Für Konto, Karte und Finanzierung: „${GL_ANTRAG}“ Derselbe Hinweis steht im Dialog.`,
  },
  {
    ziel: ".gl-ab-schritt",
    titel: "Der nächste Schritt gehört dem Kunden.",
    text: "Dieser Satz steht ganz oben auf seiner Seite: was ER als Nächstes tut, wenn du magst mit Datum. Ist es erledigt, leer "
      + "den Schritt — dann liest er: „Im Moment ist nichts von Ihnen nötig.“",
  },
  {
    ziel: ".gl-ab-stichtag",
    titel: "Der Stichtag ist ein Vertragsdatum.",
    // E-556 (08.12.2026): Vorher ohne Hinweis, wo der Block steht, und „nie für eine Entscheidung einer Bank“ → nachher nur, was die
    // Seite zeigt: StichtagAbschnitt steht nur ohne Angebot (Paket-Zeit), erst nach dem Zahlungseingang ist er eintragbar.
    text: "Den Block „Stichtag für Gesellschaft und EIN“ gibt es nur bei Aufträgen aus der Paket-Zeit; kommt der Auftrag aus einem "
      + "Angebot, steht an dieser Stelle der Block „Individualangebot“. Den Stichtag vereinbart ihr im Startgespräch, also nach dem "
      + "Zahlungseingang — vorher ist er nicht eintragbar. An diesem Tag hängt die Geld-zurück-Zusage aus Ziffer 6 dieser Aufträge. "
      + "Mit dem Haken bekommt der Kunde den Tag sofort per E-Mail — der Auftrag sagt ihm diese Mitteilung zu.",
    tipp: "Trag nur ein, was besprochen ist. Der Stichtag gilt nur für das, was FIAON selbst liefert: Gesellschaft und EIN.",
  },
  {
    // 22.10.2026 (Stationen-Editor): derselbe Editor wie im Chefbüro.
    ziel: '[data-reiter="fahrplan"]',
    titel: "Fahrplan & Werte: jede Station mit Status UND echtem Wert.",
    text: "Je Station eine Karte — Gesellschaft, Registered Agent, Nummer und Adressen, EIN, Operating Agreement, ITIN, Konto, "
      + "D-U-N-S, Karten, Kreditrahmen. Klick auf die Karte öffnet sie: oben der Status (offen, in Arbeit, beantragt, erledigt, "
      + "entfällt) mit „Beantragt am“ und „Erledigt am“, darunter die Felder der Station. Die EIN schreibst du als 12-3456789, die "
      + "ITIN als 9XX-XX-XXXX, die D-U-N-S mit neun Ziffern, die US-Nummer mit +1 — verlässt du ein Feld, prüft die Karte sofort "
      + "und formatiert schön. „Speichern“ schickt alles in einem Zug; der Kunde sieht die Werte sofort in seinem Portal und "
      + "beim ersten Eintragen einen Satz im Verlauf („Ihre EIN ist da.“).",
    tipp: "Kontaktperson (Station Registered Agent, nur Wyoming): immer der Inhaber oder ein Gesellschafter/Manager des Kunden — nie jemand von FIAON. "
      + "Sie ist aus dem Auftrag vorbelegt; die Wohnanschrift darf kein Postfach, kein virtuelles Büro und keine Agent-Adresse sein (die Karte warnt). "
      + "Bei einer Gesellschaft in Florida gibt es diese Pflicht nicht — dort ist nichts vorbelegt, und der Kunde liest den Florida-Satz (Registered Agent, Annual Report). "
      + "EIN ohne SSN/ITIN: Status „SS-4 zur Unterschrift“ → „Eingereicht (Fax)“ → „EIN erteilt“; das SS-4 erzeugst du im Reiter „Unterschriften“ (vorausgefüllt aus der Akte). "
      + "Das SS-4 (und IRS 8821) unterschreibt der Kunde VON HAND: ausdrucken, unterschreiben, datieren, als PDF scannen, hochladen — "
      + "schickt er es dir per Mail, lädst du den Scan an der Station „im Namen des Kunden“ hoch (nur PDF). Dann kommt die Aufgabe, "
      + "das SS-4 an das Ablageteam des Registered Agent zurückzuschicken. "
      + "Hat der Kunde das Operating Agreement ausgedruckt, von Hand unterschrieben und per Mail geschickt, legst du den Scan genauso an der "
      + "Station „Operating Agreement“ im Namen des Kunden ab (nur PDF) — die Station ist danach erledigt. Der Kunde selbst unterschreibt es im Portal digital. "
      + "Die ITIN wird verschlüsselt gespeichert und überall maskiert gezeigt (•••-••-1234). „Anzeigen“ zeigt sie dir 20 Sekunden "
      + "lang — das steht intern im Verlauf. Felder mit „intern“ (Kontoinstitut, Anbieter des Registered Agent) sieht der Kunde nie; "
      + "in die Adresse des Agents gehört nur die Anschrift, kein Anbietername. "
      // E-553 (08.12.2026): die Station Konto ist die ganze US-Bankverbindung des Kunden.
      + "Die Station „Konto“ ist die ganze US-Bankverbindung des Kunden: Kontoinhaber mit Anschrift, Bank (genau wie in den Überweisungsdaten), "
      + "Kontonummer, ACH- und Wire-Routing (je neun Ziffern, die Karte prüft die Prüfziffer), SWIFT/BIC (8 oder 11 Zeichen), Kontotyp, Währung "
      + "und Anschrift der Bank. Die Kontonummer wird verschlüsselt wie die ITIN und steht überall als •••• 1234; „Anzeigen“ zeigt sie 20 Sekunden "
      + "(intern im Verlauf vermerkt), „Neu eingeben“ ersetzt sie. Der Kunde sieht alles oben auf „Banken & Kapital“, zum Kopieren bereit.",
  },
  // E-606 (19.12.2026): oben im Reiter „Fahrplan & Werte“ die beiden Antrags-Mails.
  {
    // E-567 (21.12.2026): Ziel als Wähler-Liste (neuer Block „Konten & Karten“ zuerst, sonst der Reiter wie live); „(navy)“ und
    // „(graphit)“ gestrichen — beide Karten sind jetzt gleich hell; Tipp um die Zahl „Konten“ ergänzt.
    ziel: '[data-fiaon="akte-konten"], [data-reiter="fahrplan"]',
    titel: "Konto eröffnen und Kreditkarte beantragen: zwei Knöpfe, je eine fertige Mail.",
    text: "Ganz oben im Reiter „Gründung & Fahrplan“ steht „Konten & Karten“ mit zwei Karten. KONTO = „Konto eröffnen · Airwallex“, das US-Geschäftskonto der "
      + "Gesellschaft. KREDITKARTE = „Kreditkarte beantragen · Mercury“, die Firmenkreditkarte Mercury IO — das Mercury-Konto "
      + "eröffnet der Klient nur, weil die Karte darauf läuft. Ein Klick zeigt dir die fertige Mail, wie der Klient sie sieht (PC und Handy), "
      + "dazu die Firmendaten, die Anhänge aus dem Tresor (gefunden oder fehlt) und die englische Beschreibung der Tätigkeit mit Zähler. "
      + "Die Beschreibung schreibt die KI von selbst — du tippst nichts. „Senden“ fragt noch einmal nach und schickt die Mail von "
      + "welcome@ als Mara, Florentine in Kopie. Danach steht unter dem Knopf „gesendet am … von …“, und die Station Konto bzw. Erste "
      + "Firmenkarte steht auf „In Arbeit“.",
    tipp: "Ist „Senden“ grau, steht rot darüber, was fehlt — meist ein PDF im Tresor (Dokumentart „Gründungsurkunde“, „EIN-Bestätigung“ "
      + "oder „Operating Agreement“) oder ein Wert wie die Registernummer an der Station. Mercury bleibt grau, bis Mercury unsere Texte "
      + "freigegeben hat. Reisepass und Ausweis hängen nie an — die lädt der Klient selbst hoch. "
      + "Die Zahl „Konten“ oben zeigt, wie viele der zwei Mails schon gesendet sind.",
  },
  // E-690 (31.12.2026): Hilfe zu jedem Feld im Antrag, ein Klick.
  {
    ziel: '[data-fiaon="konto-hilfe"], [data-reiter="fahrplan"]',
    titel: "Konto-Hilfe: Der Kunde hängt an einem Feld? Ein Klick, und er bekommt die Erklärung.",
    text: "Direkt unter den beiden Karten steht die „Konto-Hilfe“. Die Schritte sind wie im Formular sortiert, oben wählst du „Konto“ oder „Kreditkarte“. "
      + "Bei jedem Feld siehst du, was gemeint ist, und den Wert aus der Akte mit „Kopieren“. „Hilfe schicken“ sendet dem Kunden genau die Erklärung zu "
      + "diesem Feld: per WhatsApp, wenn er in den letzten 24 Stunden geschrieben hat, sonst per E-Mail von welcome@. "
      + "Ganz unten steht „Was tun, wenn …“ für Rückfragen der Bank und die Ausweisprüfung.",
    tipp: "Schnell am Telefon: Tippe ein Wort aus dem Formular in „Feld suchen“, zum Beispiel address. Unter „Mehr“ kannst du den Text lesen, kopieren oder "
      + "selbst in WhatsApp öffnen. Passwort, Code, Ausweis und EIN trägt immer nur der Kunde ein. Der Bereich ist dran, sobald die EIN da ist.",
  },
  {
    // Ohne `ziel`: Karten und Rahmen stehen nur in den Stationen „Erste Firmenkarte“, „Weitere Karten“, „Kreditrahmen“.
    titel: "Karten und Kreditrahmen: je Eintrag eine Zeile.",
    text: "In den Karten-Stationen legst du mit „+ Karte“ jede Karte an: Produkt und Institut (beides intern), Firma oder privat, "
      + "Status (beantragt, genehmigt, aktiv …), Limit wenn bekannt, Daten. Der Kunde liest nur „Firmenkarte · Genehmigt · 14.10.2026“ — "
      // E-556 (08.12.2026): Vorher „Unter dem Kreditrahmen steht für ihn: Über Kreditrahmen und Darlehen entscheidet allein das
      // Institut.“ → nachher ohne Institut-Satz; der Hinweis steht im Editor für das Team (GlobalStationen), nicht beim Kunden.
      + "nie einen Banknamen (das gilt für Karten — seine eigene Bankverbindung steht an der Station „Konto“), und einen Betrag erst ab „Genehmigt“. "
      // E-556 Runde 2 (Fund K19, Teil N2): Der Hinweis dort trägt seitdem statt des Institut-Satzes den ersten Satz von S2.
      + `Daran erinnert dich auch der Hinweis unter „Kreditrahmen und Darlehen“ — mit dem Satz für Konto, Karte und Finanzierung: „${GL_ANTRAG}“`,
    tipp: "Zum Schreiben der Bank, zur EIN-Bestätigung oder zum ITIN-Bescheid lädst du die Datei direkt an der Station hoch — sie liegt "
      + "dann im Tresor des Kunden (ohne Mail).",
  },
  {
    ziel: '[data-fiaon="office-akte-zip"]',
    titel: "Die ganze Akte mit einem Klick.",
    text: "„Akte als ZIP“ lädt alles in einer Datei: Verträge, ALLE Rechnungen der Person (auch Fast-Track, LLC-Gründung, Zusatzdienste — "
      + "nie Privat-Abos), unterschriebene Dokumente (IRS SS-4, 8821 …), den Tresor und ein Inhaltsverzeichnis als PDF. Der Abruf steht intern im Verlauf.",
    tipp: "Der Kunde hat in seinem Portal (Vertrag & Zahlung) denselben Knopf für seine eigenen Unterlagen.",
  },
  {
    ziel: '[data-reiter="gesellschaft"]',
    titel: "Gesellschaft eintragen — der Pflichtenkalender füllt sich von selbst.",
    text: "Sobald Name, Form, Bundesstaat und Gründungsdatum gespeichert sind, setzt der Server die Regel-Fristen in den Kalender — "
      + "die wiederkehrenden US-Meldungen und Staatsgebühren, die zu dieser Gesellschaft gehören. Du hakst ab, was erledigt ist, und "
      // E-556 (08.12.2026): Vorher „den monatlichen Durchgang, den die Pakete ab Global Banking zusagen“ und „bestätigt sein
      // Steuerberater bzw. US-CPA auf eigenes Mandat“ → nachher ohne Paket; Steuerfragen gehen an Justin (Bauplan Regel 2).
      + "legst eigene Fristen dazu — zum Beispiel ein Gespräch, das du mit dem Kunden vereinbart hast.",
    tipp: "Ob eine Frist für diesen Kunden gilt, ist eine Steuerfrage: Notier sie und gib sie an Justin. Du erinnerst an Fristen — Steuerfragen beantwortest du nicht.",
  },
  {
    // E-567 (21.12.2026): Der Unter-Reiter heißt jetzt „Unterlagen & Dateien“ (im Reiter „Dokumente“).
    ziel: '[data-reiter="dokumente"]',
    titel: "Dokumente: was fehlt, was da ist, was du dazulegst.",
    text: "Reiter „Dokumente“ › „Unterlagen & Dateien“: oben die Liste der Unterlagen, die der Kunde liefern muss — mit „fehlt noch“ oder „liegt vor“. Darunter lädst du selbst "
      + "hoch: Art wählen, Datei wählen (PDF, JPG, PNG, HEIC bis 15 MB), entscheiden, ob der Kunde es sieht. Im Dokumentenraum "
      + "liegen beide Richtungen; „Ansehen“ öffnet, „Löschen“ blendet aus und steht im Verlauf. "
      // E-443 (28.10.2026): „bitte neu“ aus dem Chefbüro.
      + "Hat die Leitung im Chefbüro eine Unterlage als „bitte neu“ markiert, steht sie hier wieder auf „fehlt noch“.",
    tipp: "Gründungsdokument, EIN-Bestätigung, Operating Agreement: immer „für den Kunden sichtbar“ — das ist der Dokumentenraum, den er gekauft hat.",
  },
  {
    // 22.10.2026: Dokumente & Unterschriften (GlobalFormulare) — derselbe Editor wie im Chefbüro.
    ziel: '[data-reiter="unterschriften"]',
    titel: "Unterschriften: jedes Formular vollständig — der Kunde unterschreibt nur.",
    text: "Fünf Dokumente je Mandat: die Ergänzung „Befugnisse für FIAON“ (nur Kunden mit älterem Vertrag — sie legt sich selbst an), "
      + "Statement of Organizer, Operating Agreement, IRS SS-4 und IRS 8821. Fehlt eine Angabe, steht sie rot in der Karte, und "
      + "„Formular erzeugen“ und „Zur Unterschrift bereitstellen“ bleiben zu. Unten trägst du ein, was nur das Team weiß: Mitglieder "
      + "und Anteile, County, Art des Geschäfts, Tätigkeit, Empfänger des 8821. Dann: „Vorschau“ ansehen → „Formular erzeugen“ → "
      + "beim Statement erst „FIAON unterschreibt“ → „Zur Unterschrift bereitstellen“. Der Kunde sieht es unter „Für Sie zu tun“.",
    tipp: "Digital (Ergänzung, Statement, Operating Agreement): Zustimmung, Name, Code per E-Mail — danach liegt die unterschriebene Fassung mit "
      + "Zertifikatsseite im Tresor, und du bekommst eine Aufgabe. „Prüfen“ rechnet die Prüfsumme nach und zeigt das Siegel. "
      + "SS-4 und 8821 nie digital: Der Kunde druckt, unterschreibt, datiert, scannt. Ausnahme: Ein von Hand unterschriebenes Operating Agreement "
      + "legst du an der Station „Operating Agreement“ (Fahrplan) über „Scan im Namen des Kunden“ ab; der Kunde selbst unterschreibt es immer digital. Ändern sich Daten nach dem Erzeugen, steht „neu erzeugen“ da.",
  },
  {
    ziel: '[data-reiter="verlauf"]',
    titel: "Der Verlauf ist das Gedächtnis — mit zwei Farben.",
    text: "Grün markiert ist, was der Kunde sieht; grau bleibt intern. Eine Notiz ist zuerst intern. Erst mit dem Haken „für den "
      + "Kunden sichtbar“ landet sie in seinem Verlauf — dann in Sie-Form und ohne Zusage.",
    // E-556 (08.12.2026): Vorher „Halt den monatlichen Durchgang hier fest“ (Paket-Zusage) → nachher jedes Gespräch mit dem Kunden.
    tipp: "Halt jedes Gespräch mit dem Kunden hier fest: intern, was besprochen wurde — sichtbar, was als Nächstes passiert.",
  },
  {
    // 19.09.2026 (E-196) mitgezogen — ohne `ziel`: Marke und Zeile stehen nur bei gebuchter Jahresbetreuung.
    // E-567 (21.12.2026): Vorher „rechts unter „Vertrag und Rechnung““ → nachher Reiter „Kontakt & Vertrag“.
    titel: "Jahresbetreuung gebucht? Dann steht es oben — und unter Kontakt & Vertrag, wann die Rechnung kommt.",
    text: "Hat der Kunde im Auftrag die Jahresbetreuung angekreuzt, trägt der Kopf die grüne Marke „Jahresbetreuung gebucht (ab Jahr 2)“. "
      + "Im Reiter „Kontakt & Vertrag“ unter „Vertrag und Rechnung“ steht der Preis je Betreuungsjahr, wann das zweite Jahr beginnt und ab wann du die Rechnung "
      + "dafür stellst — an diesem Tag kommt die Aufgabe „Jahresbetreuung: Rechnung für das zweite Betreuungsjahr stellen“. Gerechnet "
      + "wird ab dem Gründungstag; solange er fehlt, ab dem Start.",
    tipp: "Die Jahresbetreuung verlängert sich nicht von selbst. Mit der Zahlung der Jahresrechnung beginnt das Betreuungsjahr — bleibt sie aus, endet sie.",
  },
  {
    // E-567 (21.12.2026): der neue Reiter „Kontakt & Vertrag“ (Person, Telefon, Firmendaten, Vertrag und Rechnung).
    // Ziel über data-reiter (derselbe Reiter-Knopf wie data-fiaon="akte-reiter-kontakt", das nur als Vorlage `akte-reiter-${h}`
    // im Quelltext steht und von pruef-global-office.ts nicht gefunden wird); bereichVomZiel öffnet damit auch gleich den Reiter.
    ziel: '[data-reiter="kontakt"]',
    titel: "Kontakt & Vertrag: wer der Kunde ist.",
    text: "Person, E-Mail, Telefon (mit „Eintragen/Ändern“), Sprache, Zuständig, Firmendaten — und Vertrag und Rechnung als PDF.",
  },
  {
    // E-567 (21.12.2026): Der Kasten steht jetzt im Überblick rechts.
    ziel: ".gl-nicht",
    titel: "Was du dem Kunden NICHT zusagst.",
    // E-556 (08.12.2026): Vorher „Steuer- und Rechtsfragen beantworten Steuerberater und Anwälte auf eigenes Mandat“ → nachher
    // S10 und der Weg zu Justin (Partner-Fachleute erst, wenn Justin sie bestätigt); Satz für Konto/Karte aus S2.
    // E-556 Runde 2 (Fund K1/K2/K18, Teil N2): Vorher ohne die Klappe „Wer was tut“ (bis dahin „… — FIAON und die Partner“) und ohne
    // die Weiche je Vertrag → nachher so, wie der Kasten es zeigt (nichtZusagen und angebotArt in global-logik.ts); dazu ausdrücklich,
    // was du nicht mehr sagst.
    text: "Im Überblick rechts: keine Karte, kein Konto, kein Rahmen, kein Zinssatz, keine Frist, keine Steuerersparnis, kein Darlehen — und keine "
      + `Banknamen als Versprechen. Für Konto, Karte und Finanzierung sagst du: „${GL_ANTRAG}“ „Das Institut entscheidet“ oder „Die Bank `
      + `entscheidet“ sagst du nicht mehr. Zu Steuern: „${GL_STEUER}“ Jede weitere Steuer- oder Rechtsfrage notierst du und gibst sie an Justin; `
      + "Partner-Steuerberater oder Partner-Anwälte nennst du nicht, bis Justin bestätigt, welche Partner unter Vertrag sind. Der Kasten "
      + "hält die Sätze bereit, mit denen du das dem Kunden freundlich sagst, dazu die Pflichthinweise aus dem Auftrag und unter „Wer was "
      + "tut“ drei feste Sätze: was FIAON tut, wie wir die Gründung einreichen und was für die Steuern gilt.",
    tipp: "Der Kasten richtet sich nach dem Vertrag. Bei einem Kapital-Auftrag (auch aus dem Honorarrechner) zeigt er dazu die Antwort "
      + "auf „Und wenn die Finanzierung nicht kommt?“ mit der Frist-Zeile (die nur für Verträge ab 16.11. gilt) — und dass die "
      + "Geld-zurück-Regel nie für Konten und Karten gilt. "
      + "Nur bei den Individualangeboten von 10/2026 stehen dort die Sätze aus deren eigenem Vertrag.",
  },
  {
    ziel: ".gl-karte-abschluss",
    // E-556 (08.12.2026): Vorher „wenn alles aus dem Paket geliefert ist“ → nachher ohne Paket (gilt für alte und neue Aufträge).
    // E-556 Runde 2 (Teil N2): „… aus dem Auftrag …“ — so steht es seitdem auch auf der Karte der Akte.
    titel: "Abschließen, wenn alles aus dem Auftrag geliefert ist.",
    text: "„Auftrag abschließen“ setzt den Stand auf abgeschlossen und die Etappe auf 5. Der Kunde liest deinen Abschlusstext in "
      + "seinem Verlauf; Dokumente und Pflichtenkalender bleiben für ihn sichtbar.",
  },
  {
    // 01.10.2026 (E-268) — ohne `ziel`: Der Block steht nur bei Aufträgen aus einem Individualangebot.
    // E-556 (08.12.2026): Vorher nur das Individualangebot von 10/2026 („garantiert FIAON der Gesellschaft den Kreditrahmen und
    // die Karten“) → nachher jeder Auftrag aus einem angenommenen Angebot (auch Honorarrechner, global_individuell): Teile und
    // Frist so, wie der Vertrag des Kunden sie nennt (der Block ist je Vertragsfassung verschieden, angebotSichtZurAkte).
    titel: "Auftrag aus einem Angebot: Teile und Frist statt Stichtag.",
    // E-556 Runde 2 (Fund K2, Teil N2): Vorher galten Meilenstein- und Garantie-Sätze des Individualangebots von 10/2026 („erste Karte
    // freigeschaltet … Kreditrahmen und Karten vollständig da“) für jeden Auftrag aus einem Angebot → nachher je nach Vertrag, so wie
    // der Block sie zeigt (angebotFristText/angebotLeitungText in global-logik.ts); im Kopf seitdem „Teil 1: …“.
    text: "Kommt der Auftrag aus einem angenommenen Angebot — aus dem Honorarrechner oder persönlich von Justin, heute der Normalfall —, "
      + "steht im Reiter „Stand“ statt des Stichtags der Block „Individualangebot“: die Teile mit Betrag, Stand und Rechnungsnummer, "
      + "darunter die Frist und wann du der Leitung Bescheid gibst — jeweils so, wie der Vertrag dieses Kunden es regelt. Hat das Angebot "
      + "Teile, steht oben im Kopf „Teil 1: …“ mit dem Betrag der ersten Rechnung. Bei einem Kapital-Auftrag (auch aus dem Honorarrechner) gilt Geld "
      + "zurück nur für die Finanzierung (Ziffer 4), nie für Konto oder Karten; dort sagst du der Leitung Bescheid, sobald die Gesellschaft "
      + "eingetragen oder die Finanzierung ausgezahlt ist — die Rechnungen für die weiteren Teile löst sie im Chefbüro aus —, und die "
      + "Bürgschaft nennst du nie von dir aus. Bei den Individualangeboten von 10/2026 steht im Block, was deren Vertrag regelt und was "
      + "du der Leitung meldest. "
      // E-273 (02.10.2026): Das Startgespräch bucht das System nach der Annahme selbst.
      + "Steht dort die Zeile „Startgespräch“, nennt sie Tag, Uhrzeit und mit wem — das System hat es nach der Annahme selbst eingetragen.",
    // E-556 Runde 2: Vorher immer „schriftlich mit mindestens sieben Tagen Frist … nur dann darf die Frist ruhen“ (Vertrag 10/2026) →
    // nachher wie der Block: per E-Mail anfordern; die sieben Tage nur bei den Individualangeboten von 10/2026.
    tipp: "Fehlt eine Unterlage, Angabe oder Unterschrift des Kunden, fordere sie per E-Mail an und gib der Leitung Bescheid — bei den "
      + "Individualangeboten von 10/2026 schriftlich mit mindestens sieben Tagen Frist.",
  },
];

// ── /chef (E-508, 12.11.2026) — Chefbüro › Global-Lage, die Startseite ────────
// Justin: „Ich brauche eine Zusammenfassung der heutigen Woche, am besten jeden Tag — wie ein Live-Feed … welchen
//          Auftragswert haben wir draußen, bei wem warten wir, was wurde gesprochen, wie viel brauchen wir, um unsere
//          monatlichen Fixkosten zu decken, was sind die nächsten Schritte pro Mandant?“
export const RUNDGANG_CHEF_GLOBAL_LAGE: RundgangSchritt[] = [
  {
    titel: "Das Chefbüro öffnet jetzt mit FIAON Global.",
    text: "Hier steht alles, was für Global zählt, auf einem Blatt: was draußen ist, auf wen wir warten, was diese Woche passiert ist "
      + "und was der nächste Schritt je Mandant ist. Die Seite lädt jede Minute leise nach. "
      + "Die Privatkunden-Zahlen findest du unverändert unter „Lagezimmer Privat“ im Menü.",
  },
  {
    ziel: "[data-cgl='auftragswert']",
    titel: "Auftragswert draußen: alles, was noch nicht bezahlt ist.",
    // E-540: unterschriebene Aufträge mit Prüfvorbehalt zählen bis zu eurer Annahme in der ersten Spalte.
    text: "Die große Zahl ist die Summe aus drei Spalten. Wartet auf Annahme: offene Angebote und unterschriebene Aufträge, die ihr noch prüft. Angenommen, Zahlung offen: der Kunde hat "
      + "unterschrieben, der Start-Betrag fehlt noch. Mandat läuft: bezahlt, das Erfolgshonorar steht noch aus. "
      + "Start-Betrag und Erfolgshonorar stehen immer getrennt da.",
    tipp: "Steht der Fast-Track zur Wahl, zählt er erst mit, wenn der Kunde ihn gewählt hat. Kooperationen und Test-Akten zählen nie mit.",
  },
  {
    ziel: "[data-cgl='fixkosten']",
    titel: "Fixkosten: wie weit der Monat gedeckt ist.",
    text: "Der Balken vergleicht, was in diesem Monat eingegangen ist, mit deinen Fixkosten. Der schraffierte Teil ist schon zugesagt, "
      + "aber noch nicht bezahlt. Der feine Strich zeigt, wie viel vom Monat vorbei ist. Darunter steht, wie viel noch fehlt.",
    tipp: "Die Fixkosten-Zahl setzt du selbst: „Ändern“ oben rechts in der Karte. Sichtbar ist die Karte ab Geschäftsführung.",
  },
  {
    ziel: "[data-cgl='feed']",
    titel: "Der Feed: jeder Tag der Woche, das Neueste oben.",
    text: "Neue Anfragen, Gespräche und was erzählt wurde, Angebote (angelegt, geöffnet, angenommen), Zahlungen, Meilensteine, Unterlagen, "
      + "Nachrichten der Kunden und Post der Partner. „Wichtiges“ blendet Sammelzeilen und Automatik-Mails aus, „Alles“ zeigt jede Zeile. "
      + "Mit „Woche davor“ blätterst du zurück.",
    tipp: "„Notiz festhalten“ schreibt eine eigene Zeile in den Feed — auch ohne Mandant, zum Beispiel nach einem Telefonat.",
  },
  {
    ziel: "[data-cgl='wartet']",
    titel: "Wir warten auf: wer, worauf, seit wann, bis wann.",
    text: "Hier stehen die Mandanten, bei denen der Kunde oder eine Behörde am Zug ist, und deine Wiedervorlagen. "
      + "Ein Klick auf den Namen springt zur Karte des Mandanten. Eine Wiedervorlage hakst du mit „Erledigt“ ab. "
      + "Rot heißt: Der Tag ist vorbei.",
  },
  {
    ziel: "[data-cgl='mandanten']",
    titel: "Je Mandant ein Schritt — und die Knöpfe dazu.",
    text: "„Wir sind dran“ steht oben: nachfassen, verlängern, Neues ansehen. Jede Karte hat die Knöpfe „Angebot ansehen“, „Link kopieren“, "
      + "„Verlängern“ (ändert nur das Datum, keine Mail), „Notiz & Wiedervorlage“ und „Akte & Unterlagen“. "
      // E-508 Scheibe 3 (12.11.2026): Nachfassen als Entwurf.
      + "„Nachfassen“ zeigt dir eine kurze persönliche Mail und legt sie auf deinen Klick als Entwurf in js@ ab — gesendet wird nie von hier. "
      // E-615 (21.12.2026): das Angebot über das eigene WhatsApp.
      + "„Per WhatsApp“ zeigt dir den fertigen Text zum Ändern und öffnet dein eigenes WhatsApp mit dem Chat des Kunden, senden tippst du dort selbst. "
      // E-540: Prüfvorbehalt — der unterschriebene Auftrag steht bei „Wir sind dran“, bis ihr entschieden habt.
      + "Ein unterschriebener Auftrag mit Prüfung („Unterschrieben · bitte prüfen“) steht bei „Wir sind dran“, ab dem vorletzten Tag der Bindung rot; "
      + "„Annehmen oder ablehnen“ führt zu den Knöpfen im Angebot. "
      + "Die letzte Notiz steht auf der Karte.",
    tipp: "Der Hinweis „Achtung, Rechnung“ zeigt auf den Knopf „Gesellschaft eingetragen“ im Angebot. Er stellt sofort die Rechnung für das "
      + "Erfolgshonorar — deshalb gibt es ihn hier bewusst nicht als schnellen Knopf.",
  },
  // E-508 Scheibe 2 (12.11.2026): News aus amtlichen Quellen.
  {
    ziel: "[data-cgl='news']",
    titel: "News: nur amtliche Quellen, mit Link und Datum.",
    text: "Links steht der EZB-Referenzkurs Euro zu US-Dollar mit dem Verlauf der letzten Wochen. Rechts stehen Meldungen von US-Notenbank, EZB, "
      + "dem US-Amtsblatt (IRS, FinCEN, USCIS) und den Aufsichten FMA und FINMA — je Meldung eine kurze deutsche Fassung und der Satz "
      + "„Für unsere Mandanten“. Der Titel führt zur Quelle. Abgerufen wird alle drei Stunden von selbst.",
    tipp: "Steht „Original — die deutsche Kurzfassung folgt“ da, hat die KI gerade Pause oder ihr Tagesdeckel ist erreicht; die Meldung ist "
      + "trotzdem vollständig. „Ausblenden“ nimmt eine Meldung für alle aus der Liste. Nichts davon geht an Kunden.",
  },
  // E-508 Scheibe 4 (12.11.2026): Steuerung.
  {
    ziel: "[data-cgl='steuerung']",
    titel: "Steuerung: was du hier einstellst — und wo der Rest steht.",
    text: "Links die Einstellungen dieser Seite: die Fixkosten, der Schalter für die deutschen Kurzfassungen der News und ihr Tagesdeckel. "
      + "Rechts der Wegweiser: Jede Zeile führt an die Stelle, an der du Angebote, Akten, Gespräche, Anfragen, Partner, das Firmen-Radar "
      + "und die KI einstellst.",
    tipp: "Unter dem Wegweiser steht, was heute noch nicht per Knopf geht — das ist im Bau und kommt Schritt für Schritt dazu.",
  },
];

// ── /chef/s/firmen-radar (19.09.2026, Fassung 2) ─────────────────────────────
// E-337 (12.10.2026): der Radar ist jetzt der B2B-Vertrieb — Mara oben, Trichter bis zum Kauf, vier Reiter.
export const RUNDGANG_FIRMEN_RADAR: RundgangSchritt[] = [
  {
    ziel: ".cr-held",
    titel: "Hier verkauft Mara FIAON Global an Firmen.",
    text: "Mara findet Firmen mit Kapitalbedarf, schreibt jeder eine eigene kurze Mail, fasst zweimal nach, beantwortet jede Antwort mit "
      + "freien Gesprächszeiten und verfolgt die Firma bis zum Kauf. Die zwei Ringe zeigen das Tagesziel: 10 Leads und 5 Käufe.",
    // E-458 (Nachbesserung): Der Knopf schickt nur noch Nachfassen und Wiedervorlage — erste Mails kommen vom Mail-Motor.
    tipp: "„Postfach jetzt prüfen“ und „Nachfassen jetzt“ machen sofort, was Mara sonst alle 10 Minuten von selbst tut. Erste Mails schickt der Mail-Motor (Automatik).",
  },
  {
    ziel: ".cr-mara",
    titel: "Ein Schalter: Mara verkauft — oder alles aus.",
    // E-458 (29.10.2026): der Mail-Motor — Fenster und Tempo stehen unter Automatik › Mail-Motor. E-458 (Befund Go-live): der
    // große Schalter ist der Not-Aus; er zeigt „an“, solange irgendetwas sendet.
    text: "Eingeschaltet bereitet Mara rund um die Uhr erste Mails vor und sendet sie im Fenster des Mail-Motors (Vorgabe Mo–Fr 07–19 Uhr), "
      + "gleichmäßig über jede Stunde, und fasst nach. Antworten liest sie immer, rund um die Uhr. Aus js@ sendet sie keine Antworten selbst — "
      + "die liegen unter „Gespräche“ zur Freigabe. Der Schalter ist der Not-Aus: ein Klick, und erste Mails UND Nachfassen sind sofort aus.",
    tipp: "Nach einem neuen Stand startet der Mail-Motor erst, wenn du ihn im Reiter „Automatik“ freigibst. Vorrat und KI-Kosten (in Dollar) stehen direkt hier.",
  },
  {
    ziel: ".cr-trichter",
    titel: "Vom Fund bis zum Kauf — mit Quote je Stufe.",
    text: "Gefunden, angeschrieben, zugestellt, Antworten, Leads, Termine, Angebote, Käufe. Termine und Aufträge holt der Radar selbst aus "
      + "dem Global-Kalender und den Global-Aufträgen zurück. Oben rechts wählst du „Alle“, „Firmen“ oder „Partner“ und den Zeitraum.",
  },
  {
    ziel: ".cr-haupt",
    titel: "Gespräche zuerst.",
    text: "„Gespräche“ zeigt jede Antwort einer Firma mit Maras Antwort darunter: lesen, ändern, „Senden …“. Absagen kommen von selbst "
      + "auf die Sperrliste, Rückläufer bekommen eine neue Adresse. „Firmen“ ist die Liste mit Stapel, „Automatik“ hat alle Schalter, "
      + "„Messung“ jeden Tag als Zeile. Im Reiter „Firmen“ zeigt „Qualifiziert“ nur Firmen mit Kapitalsignal ab 3; alles Ältere liegt im „Archiv“.",
    tipp: "Ein Klick auf den Firmennamen öffnet die Akte mit dem ganzen Faden unter „Verlauf“. Mit dem Filter „Mail-Motor“ findest du in der Liste "
      + "alles, was in der Warteschlange liegt oder verworfen wurde.",
  },
  {
    titel: "Angeschrieben wird nur, wer Kapital braucht.",
    text: "Jede Firma trägt ein Kapitalsignal mit Stärke 1 bis 5 (Punkte in der Liste) — mit wörtlichem Beleg auf seiner Quelle. "
      + "Automatisch schreibt Mara erst ab Stärke 3 und nur an den Entscheider persönlich — nie an info@, office@ oder welcome@. "
      + "Die erste Mail nennt einen echten Anlass, was wir tun, und stellt genau eine Frage, ohne Preis und ohne Betrag. "
      + "Jede Mail sieht aus wie von Hand in Gmail geschrieben: echte Unterschrift des Postfachs, darunter leise Impressum und Datenschutz.",
    // E-458 (29.10.2026): kein Abmelde-Link mehr — ein natürlicher Schlusssatz; Österreich vorerst gar nicht (Justin 29.10.).
    tipp: "Statt eines Abmelde-Links steht am Ende ein natürlicher Satz („Falls das für Sie gerade kein Thema ist, sagen Sie mir einfach kurz Bescheid.“), "
      + "der nie ein Wort der Frage wiederholt. Der Terminlink ist kurz und persönlich (fiaon.com/g/…). "
      + "Wer ablehnt, kommt sofort auf die Sperrliste und hört nie wieder von uns. Geschrieben wird nur nach Deutschland und in die Schweiz.",
  },
  {
    // E-458 (29.10.2026): Justin: „jede Stunde MINDESTENS 10 Mails an Firmen und 10 neue Kooperationspartner, 07–19 Uhr“.
    ziel: ".cr-motor",
    titel: "Der Mail-Motor (Reiter „Automatik“): zwei Ströme, jede Stunde.",
    text: "Firmen mit Kapitalbedarf und Kooperationspartner haben je ein Ziel pro Stunde. Tag und Nacht bereitet Mara vor: Chef finden, "
      + "Signal prüfen, Mail schreiben, von der Prüf-KI lesen lassen. Fertige Mails warten in der Warteschlange und gehen nur im Fenster hinaus, "
      + "gleichmäßig über die Stunde. Der Satz in der Kachel sagt ehrlich, was die Postfächer heute tragen: mehr Postfächer = mehr Tempo. "
      + "Oben rechts steht, was der Motor gerade tut — mit dem wahren Grund, wenn er nicht sendet (Freigabe, Fenster, Störung, für heute voll).",
    tipp: "Neu gestartet wartet der Motor auf deine Freigabe: „3 Mails vorbereiten“, die Mails in der Akte lesen, dann „Freigeben und starten“. "
      + "Tage, Fenster und Ziele änderst du im Reiter „Automatik“ in dieser Kachel. „Jetzt eine senden …“ schickt die nächste geprüfte Mail. "
      + "Unter „Feineinstellungen“ liegen alle übrigen Schalter, jeder mit einem Satz Erklärung.",
  },
  {
    ziel: ".cr-postfaecher",
    titel: "Postfächer (Reiter „Automatik“): Tempo kommt aus warmen Postfächern.",
    text: "Jedes Postfach sendet mit seiner echten Gmail-Signatur und hat eine Tagesgrenze, die es gleichmäßig über das Fenster verteilt. "
      + "Postfächer fahren ab der Freigabe langsam hoch (Woche 1 → 20, Woche 2 → 40, danach 60 am Tag) — auch js@. Die Ampel zeigt Gmail, "
      + "Signatur und bei eigenen Versand-Domänen MX, SPF, DKIM und DMARC (die Ausweise der Domain gegen Spam) — nur ein grünes Postfach sendet. "
      + "Eine kurze Störung (Gmail, Netz) hält es nicht lange an: Darunter steht in einfachen Worten, bis wann es ruht.",
    tipp: "Der Schalter „sendet“ zeigt nur deine eigene Pause. „Jetzt prüfen“ liest Gmail und DNS sofort neu und sagt, ob das Postfach bereit ist.",
  },
  {
    ziel: ".cr-zustellung",
    titel: "Zustellung (Reiter „Automatik“): der Motor bremst sich selbst.",
    text: "Kommen in 7 Tagen mehr als 3 % der Mails zurück oder beschweren sich mehr als 0,3 %, halbiert der Motor Tempo und Tagesgrenze "
      + "und du bekommst eine Aufgabe. Ein einzelnes Postfach über der Grenze ruht 48 Stunden, wenn ein anderes sauber weiter sendet. "
      + "Drei Tage unter beiden Grenzen: volle Fahrt.",
    tipp: "„Bremse lösen …“ gibt sofort wieder volle Fahrt — nur, wenn die Ursache klar ist.",
  },
  {
    // E-458 (Nachbesserung): die Prüf-KI hat einen eigenen Schritt.
    ziel: ".cr-pruefki-kachel",
    titel: "Die Prüf-KI (Reiter „Automatik“) liest jede Mail, bevor sie hinausgeht.",
    text: "Eine zweite KI prüft jede erste Mail und jedes Nachfassen: klingt sie nach Mensch, hat sie einen echten Bezug, verspricht sie nichts. "
      + "Fällt eine Mail durch, schreibt Mara sie einmal neu, sonst geht sie nicht hinaus. Hier siehst du, was heute gelesen, freigegeben "
      + "und verworfen wurde, und die nächste Mail so, wie sie hinausgeht.",
    tipp: "Änderst du in der Akte eine Mail von Hand, drück danach „Prüfen lassen“. Ohne Freigabe geht sie nicht hinaus, auch nicht aus dem Motor.",
  },
  {
    ziel: ".cr-adressen",
    titel: "Adressen (Reiter „Automatik“): nur belegt, nie geraten.",
    text: "Fehlt die Adresse des Chefs, leitet Mara sie nur aus einem belegten Muster ab: mindestens ein echter Kollege derselben Firma mit "
      + "Namen (bei Mustern wie nachname@ zwei) und ein Mailserver der Domäne. Kommt eine abgeleitete Adresse zurück, geht ein Brief. "
      + "In der ersten Woche nach der Freigabe gehen höchstens 20 % der ersten Mails an abgeleitete Adressen. Mit dem Schalter „Ableitung“ "
      + "schaltest du sie aus; dann gehen auch schon vorbereitete abgeleitete Mails nicht mehr hinaus.",
    tipp: "Österreich zählt hier mit: Sagt auch nur ein Zeichen Österreich (Domäne, Telefon, UID), geht vorerst gar keine Post hinaus — nur nach Deutschland und in die Schweiz.",
  },
  {
    ziel: ".cr-partner",
    titel: "Kooperationspartner (Reiter „Automatik“): Menschen, die uns Kunden bringen.",
    text: "Mara sucht und schreibt Steuerberater, Anwälte, Finanzierer, Kreditvermittler, Berater und Agenturen an. Steuerberater und Anwälte "
      + "bekommen keine Provision (Berufsrecht) — wir gründen ihren Mandanten die US-Gesellschaft und kümmern uns um Konto und Karten. Alle anderen "
      + "sind Tippgeber mit der Provision aus den Feineinstellungen. Kein Termin: Konditionen gehen schriftlich. Wer Interesse zeigt, steht danach "
      + "unter Geschäftspartner. Wer schon dort steht — oder als Kunde, Tippgeber oder Global-Bucher bekannt ist —, bekommt nie eine Kaltmail.",
    tipp: "Jede Gruppe lässt sich einzeln an- und ausschalten; eine ausgeschaltete Gruppe bekommt sofort keine Mail mehr. "
      + "Im Reiter „Firmen“ schaltest du oben zwischen Firmen und Partnern um. In der Akte holt „Zurück in den Vorrat“ eine verworfene Firma zurück.",
  },
  {
    // E-339 (12.10.2026): Brief statt Mail.
    ziel: ".cr-trichter-brief",
    titel: "Keine persönliche Adresse? Dann ein Brief.",
    text: "Firmen mit Kapitalsignal ab 3, deren Entscheider keine persönliche Mailadresse hat, bekommen einen Brief an die Geschäftsführung — "
      + "Name und Anschrift aus dem Impressum, ein QR-Code zum Gesprächstermin, Widerspruch und Datenschutzhinweis auf jedem Brief. "
      + "In der Akte unter „Brief“: schreiben lassen, das Druck-PDF ansehen, Text ändern, senden. Hier im Trichter: Briefe, Besuche über den QR-Code, Porto.",
    tipp: "Gesendet wird nur mit dem Schalter „Briefe an Geschäftsführer“ unter Automatik, im Tageskontingent. Der Testmodus übergibt den Brief an den "
      + "Versanddienst, ohne ihn zu drucken — so prüft der Dienst die Anschrift im Fenster, bevor Porto anfällt.",
  },
  {
    // E-361 (14.10.2026): Maras Szenarien — jede Art von Antwort, jede mit ihrer Regel.
    ziel: ".cr-mara-test",
    titel: "Mara kennt jede Art von Antwort (Reiter „Automatik“, ganz unten).",
    text: "Interesse, Frage, Terminwunsch, Rückruf, Unterlagen, Einwand, „später“, Kalender-Bestätigung und -Absage, Absage, Datenschutz, "
      + "Anwalt, Abwesenheit, Rückläufer und mehr: 18 Arten, jede mit fester Regel. Nennt eine Firma eine freie Zeit, trägt Mara sie ein "
      + "(Schalter „Selbst“) — sonst steht an der Antwort „Termin eintragen“. Datenschutz geht nur als Entwurf von dir, Anwaltspost nie.",
    tipp: "„Mara testen“: eine Antwort einfügen und sehen, was Mara täte — schreibt nichts, sendet nichts, bucht nichts. "
      + "„Alle Szenarien prüfen“ schickt den ganzen Katalog durch die echte Einordnung.",
  },
];

// ── /chef/s/telefonkartei (21.09.2026, E-201) ────────────────────────────────
export const RUNDGANG_TELEFONKARTEI: RundgangSchritt[] = [
  {
    titel: "Deine Telefonkartei: alle Kunden als Karten.",
    text: "Jede Karte zeigt alles, ohne sie zu öffnen: Stufe, Stand, Paket, Wunschlimit, Verwendungszweck, wer ihn betreut, "
      + "wann zuletzt telefoniert wurde und wann er erreichbar sein will. Neben der Nummer steht, wie oft er schon angerufen wurde "
      + "(„noch nie angerufen“, „3 Versuche“ — gelb ab 5, rot ab 10).",
  },
  {
    // 29.09.2026 (E-259): Justin: „ganz oben immer den frischesten Kunden, der nicht schon 10× angerufen wurde —
    // A, dann B, dann C, die keine oder am wenigsten Anrufe bekommen haben."
    // Nachbesserung E-259: Ziel ist die erste Karte (Nummer + Versuche) — vorher das ganze Raster, der Rundgang
    // rollte damit in die Mitte der Liste. Die Wunschzeit sortiert erst innerhalb derselben Versuchsstufe.
    ziel: ".tk-raster > .tk-karte:first-child .tk-nummer-zeile",
    titel: "Die Reihenfolge: frisch, A vor B vor C, wenig Versuche.",
    text: "Ganz oben stehen die Frischen — Antrag, Zahlungsmeldung oder fällige Rate höchstens 3 Tage alt —, in „Alle“ erst A, dann B, "
      + "dann C, dann Rate offen; danach der Bestand in derselben Folge. Darin zuerst, wer am wenigsten angerufen wurde "
      + "(noch nie, dann 1–2, 3–5, 6–9 Versuche); bei gleich vielen Versuchen zuerst, wessen Wunschzeit aus dem Antrag jetzt passt. "
      + "Wer in den letzten 20 Stunden versucht wurde, eine Zusage, einen gebuchten Termin oder deinen Rückruf hat, rückt nach hinten; "
      + "ab 10 Versuchen ans Ende. „Weitere laden“ zeigt die nächsten, die du noch nicht gesehen hast.",
    tipp: "Gezählt werden Anrufe übers Softphone und jedes festgehaltene Ergebnis. Mehrmals wählen binnen 5 Minuten ist ein Versuch; "
      + "ein Wählen, das nie rausging, zählt nicht. Rufst du übers iPhone an, zählt der Versuch, sobald du danach einen Knopf drückst "
      + "— zum Beispiel „Nicht erreicht“.",
  },
  {
    // 21.09.2026 (E-202)
    ziel: ".ba-kapsel",
    titel: "Auf jeder Karte: die Boni-Ampel.",
    text: "FIAONs eigene Einschätzung aus Adresse, Einkommen, Ausgaben, Schulden und SCHUFA — je bis 20 Punkte, zusammen 100. "
      + "Grün = Gute Lage, Gelb = Machbar, Rot = Erst aufräumen. Antippen klappt die fünf Teile mit ihrer Herkunft auf: "
      + "Kontoauszug, SCHUFA, Antrag oder Annahme.",
    tipp: "Belege schlagen Angaben: Der ausgewertete Kontoauszug zählt vor dem getippten Einkommen, die gelesene Auskunft vor der Schulden-Angabe. „geschätzt“ heißt: Es liegt noch kaum etwas vor.",
  },
  {
    ziel: ".tk-reiter",
    titel: "Alle, A, B, C, Rate offen — die Stufen des Hauses.",
    text: "A = Zahlung gemeldet, B = Antrag fertig, Rechnung offen, C = Lead ohne Antrag, „Rate offen“ = bezahlt, aber eine Monatsrate ist fällig. "
      + "„Alle“ zeigt jeden (vorn), „Storniert“ die, die du storniert hast. Jeder Reiter reiht nach derselben Regel. "
      + "Gesperrte (Vertriebssperre) blendest du über den Schalter ein.",
    tipp: "Die Suche findet jeden — auch Gesperrte, Stornierte und Testkonten, jeweils mit Schild auf der Karte.",
  },
  {
    titel: "„Anrufen“ speichert zuerst den Kontakt auf deinem iPhone.",
    text: "Beim ersten Tippen öffnet das iPhone die Kontaktkarte — „Neuen Kontakt erstellen“ antippen, fertig. Der Kontakt heißt dann "
      + "„Name (FIAON)“, damit du beim Rückruf sofort weißt, wer anruft. Danach wählt derselbe Knopf direkt.",
    tipp: "Ohne diesen einen Tipp speichert kein iPhone einen Kontakt — das lässt Apple keiner Webseite zu.",
  },
  {
    // 21.09.2026 (E-205): ein Knopf „Nachrichten" statt vier Kacheln.
    ziel: ".tk-nachrichten",
    titel: "Nach dem Gespräch: „Nachrichten“.",
    text: "Ein Knopf, ein Blatt mit vier Fällen. Mail UND WhatsApp schickt der Server — die WhatsApp über das FIAON-Konto bei Meta, "
      + "nicht über dein privates WhatsApp. „Rechnung schicken“: Mail mit der Rechnung als PDF und die WhatsApp-Vorlage „Ihre offene "
      + "Rechnung“ (bei Raten „Ihre Monatsrate“) mit Knopf zur Zahlungsseite. „Nicht erreicht“: Mail mit deinem Kalender und bei B, C "
      + "und Abbrechern die Vorlage „Wir haben Sie nicht erreicht“ — ihr Knopf führt ins allgemeine Terminformular, NICHT in deinen "
      + "Kalender; bei A und Bestandskunden keine WhatsApp-Vorlage. Höchstens alle 3 Tage und nicht, wenn heute schon eine WhatsApp "
      + "rausging. Kam in den letzten 24 Stunden eine Nachricht vom Kunden, geht statt der Vorlage dein eigener Text mit deinem Kalender. "
      + "„Antrag schicken“ trägt immer seinen persönlichen Link. „Später anrufen“: Uhrzeit wählen, der Rückruf steht oben und auf "
      + "Wunsch im iPhone-Kalender. „Stornieren“: raus aus allen Listen.",
    tipp: "Unter jedem Fall steht vorher, was rausgeht — oder warum keine WhatsApp (Werbesperre, Stopp, Festnetz, keine passende Vorlage). "
      + "Ein zweiter Tipp binnen 10 Minuten schickt nichts noch einmal, auch nicht von einem zweiten Gerät. "
      + "Alles steht im WhatsApp-Raum und in der Akte; nach einer Vorlage antwortet Mara, wenn der Kunde schreibt. Du wirst nie sein Betreuer.",
  },
  {
    titel: "Persönliche Nachricht: du sagst, worum es geht.",
    text: "Unten im Blatt steht „Persönliche Nachricht“. Tipp in deinen Worten, was der Kunde lesen soll — zum Beispiel „wie "
      + "besprochen in Ruhe die Website ansehen und sich wieder melden“. Die KI schreibt daraus eine persönliche WhatsApp an "
      + "genau diesen Menschen, mit seinem Namen und seiner Lage, ohne Emojis und ohne Versprechen. Du kannst alles ändern "
      + "und „Über FIAON-WhatsApp senden“ drücken. Das geht als freier Text nur, wenn in den letzten 24 Stunden eine Nachricht "
      + "vom Kunden kam; sonst schickst du erst die Rückfrage-Vorlage. Dein Text bleibt dann auf diesem Gerät als Entwurf und geht "
      + "nicht von selbst raus: Kommt eine Antwort, öffne die persönliche Nachricht wieder und sende ihn — bis dahin antwortet Mara. "
      + "Hat der Kunde „STOPP“ geschrieben, geht keine WhatsApp; bei Werbesperre, Vertriebssperre oder Kündigung nur mit Haken und ohne Verkauf.",
    tipp: "Die KI bekommt weder Telefonnummer noch E-Mail noch Bankdaten; Links setzt der Server ein. Was sie schreibt, prüft die Wortwand — Hinweise stehen gelb unter dem Text.",
  },
  {
    // 02.10.2026 (E-274): Justin: „ich brauch da ein Knopf wo ich den Kunden eine Email senden kann — wie jetzt,
    // ich hatte eben mit [einem Kunden] telefoniert, der will einbezahlen und braucht aber die Mail neu."
    // Gegenprüfung: NACH „Persönliche Nachricht" — der Schritt dort erklärt das Blatt „Nachrichten" weiter
    // („Unten im Blatt …"); dazwischen hätte er sich auf das Blatt „E-Mail" gelesen.
    ziel: ".tk-email",
    titel: "„E-Mail“: nur eine Mail, ohne Gesprächsergebnis.",
    text: "Unter „Anrufen“ und „Nachrichten“ steht „E-Mail“ mit der Adresse — dasselbe Blatt öffnet „E-Mail schreiben“ oben in der Akte "
      + "und unten im Blatt „Nachrichten“. Betreff und Text schreibst du selbst; die Anrede („Guten Tag …,“) setzt das System davor, Kopf "
      + "und Fuß das FIAON-Gerüst. Hat der Kunde eine offene Zahlung, füllt „Zahlungsdaten neu senden“ alles aus — Betrag, "
      + "Verwendungszweck, Link zur Zahlungsseite — und hängt die Rechnung als PDF an. „Vorschau“ zeigt die Mail so, wie sie ankommt; "
      + "„Senden“ schickt sie von welcome@fiaon.com. Anders als „Rechnung schicken“ bucht sie kein Ergebnis, setzt kein Zahlungsdatum "
      + "und schickt keine WhatsApp.",
    tipp: "Unten im Blatt stehen die letzten Mails an ihn mit ihrem Stand: erst „gesendet“, nach dem Abgleich mit Brevo (alle 20 Minuten) "
      + "„zugestellt“ oder „geöffnet“ — rot bei „blockiert“ oder „unzustellbar“. Die Mail steht im Verlauf der Akte. Zweimal „Senden“ "
      + "binnen 30 Sekunden schickt sie einmal. Ohne Adresse ist der Knopf aus. Kam die letzte Mail nicht an, steht das oben im Blatt, "
      + "bevor du schreibst — und beginnt dein Text mit „Hallo …“, sagt es dir, dass die Anrede schon davorsteht.",
  },
  {
    titel: "Akte und Termine, ohne die Seite zu verlassen.",
    text: "„Akte öffnen“ unten auf der Karte zeigt die ganze Akte in einem Fenster über der Kartei — schließen mit dem Kreuz oder der "
      + "Esc-Taste, und die Karte ist danach frisch. Ganz unten stehen zuerst deine Termine (gebucht über fiaon.com/justin und dein "
      + "Kalender, mit Anliegen), darunter aufklappbar alle Termine des Teams.",
    // 08.10.2026 (E-IT-G, Punkt 14) mitgezogen: das Geburtsdatum in der Akte.
    tipp: "Das Geburtsdatum korrigierst du in der Akte mit dem Stift: drei Felder Tag · Monat · Jahr, „63“ wird 1963, Speichern erst, "
      + "wenn das Datum stimmt. Es gilt dann an der Person und an allen Bestellungen; „Weicht ab“ darunter heißt: laut Ausweis wählen. "
      + "„Geburtsdatum entfernen“ gibt es nur für die Leitung – hier in der Chef-Akte und in der Akte unter „Kunde bearbeiten“.",
  },
  {
    titel: "Storniert ist nicht gelöscht.",
    // 27.09.2026 (E-245): Offene Raten einer unbezahlten Bestellung kommen beim Zurückholen nicht wieder.
    text: "Unter „Storniert“ steht jeder mit Grund und Datum. „Zurückholen“ nimmt genau das zurück, was der Storno getan hat — "
      + "Bestellung, Lead, Sperren. Bezahlte Verträge folgen der Kündigungsregel: Die laufende Rate bleibt fällig, außer du setzt „Kulanz“. "
      // E-396: Jahresvertrag — läuft bis zum Laufzeitende, Kulanz nur nach Zahlung.
      + "Ein Jahresvertrag läuft bis zum Ende der zwölf Monate; „Kulanz“ heißt dort: Zahlt er die offene Rechnung, endet er vorzeitig. "
      + "Offene Raten einer nie bezahlten Bestellung fallen mit dem Storno weg und kommen beim Zurückholen nicht wieder.",
  },
];

// ── /chef/s/mara (21.09.2026) ─────────────────────────────────────────────────
// E-252 (28.09.2026): Das Steuerpult ist aufgeräumt (Justin: „völlig überladen, mach es
// cleaner und besser"). Ein Satz je Schritt, Wortlaut aus dem freigegebenen Entwurf E-250.
// Die langen Texte stehen jetzt auf der Seite selbst: KI im Aufklapper „KI", Bilanz im
// Aufklapper der Verkaufsleiste, „Rücksicht" wortgleich unter „So arbeitet Mara" (.mp-regeln).
// Ziele: .kip-karte → .mara-kopf, .mbz → .mara-leiste, .mp-schalter → .mp-aktion-schalter
// (die Dauerauftrag-Schalter im Aufklapper „Mara anweisen" träfen sonst zuerst),
// .mp-zahlen → .mp-kette, neu .mp-wen. Der E-248-Schritt zum Postfach bleibt, wie er war.
export const RUNDGANG_MARA: RundgangSchritt[] = [
  {
    ziel: ".mara-kopf",
    titel: "Oben: gilt für alle Reiter.",
    // E-260 (29.09.2026): vier Reiter — dazu „Termine". E-294 (06.10.2026): fünf — dazu „Social". E-370 (15.10.2026): sechs — dazu „Entscheidungen".
    // E-406 B3 (19.10.2026): dazu der Chip „Ampel“. E-409 × E-406 (20.10.2026): er führt in KI-Team › Werkzeuge.
    text: "Oben stehen der KI-Zustand, der WhatsApp-Zustand, „Mara anweisen“ (dort auch Maras Ton) und „Ampel“ — das gilt für alle sechs Reiter.",
  },
  // E-409 × E-406 (20.10.2026): EINE Ampel — sie steht in KI-Team › Werkzeuge; der Chip hier ist nur der Weg dorthin.
  {
    ziel: "[data-mara=\"ampel-link\"]",
    titel: "„Ampel“: was Mara allein darf.",
    text: "Der Chip führt zu KI-Team › Werkzeuge — dort steht die eine Ampel je Werkzeug: grün, gelb oder rot. "
      + "Jede Zeile sagt, was Rot dort wirklich tut.",
    tipp: "Mitarbeiter prüfen nichts gegen — die Qualität prüft Prüf-Mara automatisch (KI-Team › Qualität).",
  },
  // E-261 (29.09.2026): die WhatsApp-Bremse — der Chip steht immer da (grün, gelb oder rot).
  {
    ziel: "[aria-controls=\"mara-p-wa\"]",
    titel: "Der Chip „WhatsApp“: die Bremse.",
    text: "Kann Meta nicht abbuchen (#131042, zweimal in 60 Minuten) oder sperrt Meta das Konto, pausiert WhatsApp von selbst: "
      + "keine Vorlage mehr, auf keinem Weg — und im Lagezimmer steht eine rote Zeile in der Ampel (seit 19.10. kein Auftrag mehr; sie geht beim Aktivieren von selbst aus). Ein Klick auf den Chip zeigt Zustand, "
      + "Meta-Qualität und die Fehler der letzten 24 Stunden; dort und im roten Band steht „WhatsApp wieder aktivieren“.",
    tipp: "Vor dem Aktivieren fragt das System Metas Kontostand ab, ohne eine Nachricht zu schicken — meldet Meta „gesperrt“ "
      + "oder lehnt den Zugang ab (#190), bleibt die Pause. Meta GELB halbiert die Automatik, Meta ROT stoppt die Werbung an bestehende "
      + "Kontakte: Die Zentrale schickt nur noch die Monatsrate; die Begrüßung frischer Leads (≤ 24 h), einzelne Termin-Nachrichten und Antworten laufen weiter. "
      // 01.10.2026: ROT bleibt, bis Meta GELB oder GRÜN meldet.
      + "Meldet Meta nach einem ROT nur „unbekannt“, gilt weiter ROT — erst GELB oder GRÜN gibt die Werbung wieder frei.",
  },
  {
    ziel: ".mara-leiste",
    titel: "Die Verkaufsleiste.",
    text: "Die Verkaufsleiste zeigt Geld nach Mara und je Weg, ob er läuft — ein Klick springt zu seinem Schalter.",
  },
  {
    ziel: ".mara-reiter",
    titel: "Sechs Reiter: Entscheidungen, WhatsApp, Mail, Bonitätsauskunft, Termine, Social.",
    text: "Die Adresse merkt sich den Reiter: /chef/s/mara?reiter=auskunft öffnet direkt die Bonitätsauskunft, "
      + "/chef/s/mara?reiter=termine alle Termine — die Zahl am Reiter „Termine“ sind Kunden, die gerade warten. "
      // E-294 (06.10.2026): das Social-Studio.
      + "/chef/s/mara?reiter=social ist das Social-Studio: die Zahl dort sind Posts, die auf deine Freigabe warten.",
  },
  // E-370 (15.10.2026), Justin: „wenn sie ne Entscheidung braucht, dann soll ich es mit 1 Klick entscheiden können“.
  {
    ziel: "#mara-tab-entscheidungen",
    titel: "Entscheidungen: ein Klick, erledigt.",
    text: "Braucht Mara eine Entscheidung, liegt sie hier als Karte — mit ihrer Empfehlung als blauem Knopf. Ein Klick erledigt die Sache "
      + "wirklich (buchen, stornieren, zubuchen), nichts geht an das Team. Die Zahl am Reiter sind die offenen Karten.",
  },
  {
    ziel: ".mp-aktion-schalter",
    titel: "Ein Schalter: Aktion läuft oder pausiert.",
    text: "Der Schalter startet oder pausiert die Aktion; Antworten im Postfach laufen weiter.",
  },
  // E-248 (28.09.2026, Justin: „Geh Mara komplett durch … einiges kann sie doch selbst machen").
  {
    titel: "Was Mara im Postfach selbst erledigt.",
    text: "Schreibt ein Kunde klar, dass er kündigen, stornieren oder widerrufen will, bucht Mara das sofort — Urkunde und "
      + "schriftliche Bestätigung verschickt das Haus. Nie bei „ich kündige nicht, ich will nur wissen …“, „sonst kündige ich“, "
      + "„bevor ich kündige …“, einem fremden Vertrag (Handy, Konto bei seiner Bank) oder wenn jemand anderes kündigen will. "
      + "Im Zweifel fragt sie einmal nach; ein kurzes „Ja“ darauf genügt. Storno oder Kündigung bietet sie nie von sich aus an — "
      + "„Stopp“ heißt nur: keine Werbung. Auf Stopp, Widerruf, Beschwerde oder „kann nicht zahlen“ gibt es keinen Zahlknopf; "
      + "beim Widerruf sagt sie „Ihren Widerruf prüft unsere Geschäftsführung“ und gibt dir eine Aufgabe. Links sind immer "
      + "seine persönlichen (Zahlungsseite, Antragslink mit Code), nie fiaon.com/antrag. Eine abgelaufene Bestellung schaltet "
      + "sie selbst neu frei, bevor sie die Zahlungsseite schickt. "
      // E-401 (4/6, 19.10.2026) mitgezogen: angaben_aendern.
      + "Neue Anschrift oder Telefonnummer trägt sie selbst ein, eine neue E-Mail-Adresse erst nach dem Bestätigungslink an die "
      + "neue Adresse — nur, wenn die Mail von der gespeicherten Adresse kommt. Name, Geburtsdatum, Bank und Ausweis ändert sie nie.",
    tipp: "Ohne dich raus gehen nur: „Stopp“ mit gesetzter Werbesperre, der Storno einer unbezahlten Bestellung und eine "
      + "gebuchte Kündigung — und nur, wenn die Antwort sauber ist und keine andere Lampe brennt. Alles andere liegt als "
      + "Entwurf. Schickt jemand dieselbe Mail mehrmals, bekommt er EINE Antwort."
      // E-401 (19.10.2026) mitgezogen: jede Kundenmail genau einmal in der Akte, einmal eingeordnet.
      + " Jede Kundenmail steht genau einmal im Verlauf der Akte. Eine Mail, die ein Mensch erledigt hat (in Gmail beantwortet, "
      + "„Nichts senden“, verworfen oder übernommen), holt Mara nicht wieder hervor."
      // E-401 (6/6, 19.10.2026): die 24-Stunden-Regel.
      + " Liegt ein Entwurf 24 Stunden, prüft Mara neu: nicht mehr nötig → abgelegt (ohne Mail), sonst einmal mit heutigem "
      + "Stand neu geschrieben und gesendet, wenn sie darf (8–20 Uhr). Widerruf, Anwalt und Global bleiben bei dir.",
  },
  {
    ziel: ".mp-kette",
    titel: "Die Wirkung in 14 Tagen.",
    text: "Die Wirkung zeigt: angeschrieben, Antworten, gebuchtes Geld in 14 Tagen.",
  },
  // E-406 B1 (19.10.2026): Mara-Inkasso, erste Stufe — Schalter und Wirkung unter der Kette.
  {
    ziel: ".mr-raten",
    titel: "Frisch fällige Raten: Mara schreibt persönlich.",
    text: "Ist eine Rate seit 1–3 Tagen offen, schreibt Mara EINMAL freundlich: zahlen, kurz antworten oder Rückruf wählen. "
      + "Die Zeile zeigt: angeschrieben, danach bezahlt. Der Schalter stellt es an oder aus.",
    tipp: "Rechnung, Mahnungen und WhatsApp-Zentrale laufen davon unberührt weiter. Das (i) zeigt, wem Mara nicht schrieb und warum.",
  },
  {
    ziel: ".mp-wen",
    titel: "Wen Mara anschreibt.",
    text: "Links: welche Stufen Mara anschreibt und wer als Nächstes dran ist.",
  },
  // E-276 (02.10.2026): die Runde für alle offenen Erstzahler.
  {
    ziel: "[data-mara-runde]",
    titel: "Die Runde: jeder offene Erstzahler einmal.",
    // Mara-Topsales 08.10.2026 (Justin): Runde höchstens 60 je Stunde, Versand 8–21 Uhr, bei A die eine Klärung ab dem 3. Werktag.
    text: "„Runde jetzt starten“ schreibt jedem mit offener erster Zahlung (A und B) einmal — ohne die Pausen des Takts, "
      + "im Tempo des Takts (höchstens 60 je Stunde, nur 8–21 Uhr), 24 Stunden lang. Gesperrte, „Stopp“, Global-Kunden und wer womöglich schon ungebucht gezahlt hat, "
      + "bleiben draußen. B liest „Zahlen Sie jetzt die Aktivierung …“, A keine Zahlungsbitte — außer der einen Klärung ab dem 3. Werktag (höchstens 20 am Tag); kein Termin.",
  },
  // E-406 C1 (19.10.2026): Mara beantwortet Anliegen aus dem Kundenbereich — der Schalter steht unter den Hinweisen.
  // Ohne `ziel`: der Schalter lädt nachgeladen (Suspense), die Karte erklärt trotzdem.
  {
    titel: "Anliegen aus dem Kundenbereich.",
    text: "Der Schalter „Mara beantwortet Anliegen im Kundenbereich“ (Standard an): Schreibt ein Kunde unter „Hilfe & Anliegen“, "
      + "antwortet Mara selbst — 8 bis 20 Uhr, mit derselben Prüfung wie im Postfach. Heikles (Kündigung, Beschwerde, Anwalt, "
      + "Erstattung, Löschwunsch …), FIAON Global und Testkonten bleiben beim Team.",
  },
  {
    ziel: ".mp-steuer",
    titel: "Wie Mara schreibt: Takt, Deckel, Stil.",
    text: "Rechts: Takt (0 bis 60 Mails je Stunde, Vorgabe 60; versendet wird von 8 bis 21 Uhr), Kostendeckel, Stil — die Probe zeigt die nächste Mail, ohne zu senden.",
  },
  {
    ziel: ".mp-reiter",
    titel: "Jede Mail, vollständig.",
    text: "Unten jede Mail, die rausging, hängen blieb oder scheiterte.",
  },
  // E-409 (19.10.2026): das Steuerpult wohnt jetzt im Raum „KI-Team“ — die Schalter ohne Oberfläche (WhatsApp an/aus,
  // Nachfassen, Postfach-Modus, Deckel) stehen dort unter „Einstellungen & Kasse“; die Werkzeug-Ampel unter „Werkzeuge“.
  {
    titel: "Neu: der Raum „KI-Team“.",
    text: "Dieses Steuerpult ist jetzt eine Seite im Raum „KI-Team“ (Menü, direkt nach „Heute“). Dort stehen auch „Heute“ (Mara und Aras an einem Tag), "
      + "„Werkzeuge“ (grün/gelb/rot — was Mara allein darf), „Qualität“ (Prüf-Mara prüft jede Stichprobe automatisch) und „Einstellungen & Kasse“ "
      + "(jeder Schalter, der wirkt: WhatsApp an/aus, Nachfassen, Postfach-Modus, Deckel je Dienst).",
    tipp: "Alles anhalten in einem Zug (alle Mara-Wege und Aras): KI-Team › Heute › Not-Aus.",
  },
];

// ── /chef/s/mara?reiter=entscheidungen (15.10.2026, E-370) ──────────────────
// Justin: „Mara soll ALLES selbst machen können, nichts weitergeben an die Mitarbeiter – wenn sie ne
// Entscheidung braucht, dann soll ich es mit 1 Klick entscheiden können." Ein Satz je Schritt wie im
// Steuerpult (E-252). Ziele: .me-status, die erste Karte (.me-knoepfe), .me-entschieden.
export const RUNDGANG_MARA_ENTSCHEIDUNGEN: RundgangSchritt[] = [
  {
    ziel: ".me-status",
    titel: "Oben: was auf dich wartet.",
    text: "Die Zahl sind die offenen Entscheidungen — Geld und Recht stehen vorn. Daneben: „Heute N Entscheidungen, etwa M Minuten“ "
      + "(Sammelkarten zählen als eine) und ob eine Karte älter als 2 Tage ist — das Ziel ist: keine. Mara sucht sie alle 30 Minuten "
      + "von selbst, auch wenn niemand hier ist; „Neu prüfen“ sofort. Dieselbe Zeile steht im Lagezimmer.",
  },
  {
    titel: "Sammelkarten: gleiche Fälle, ein Klick.",
    text: "Gleiche Fälle (z. B. mehrere ungebuchte Kündigungen oder Mahnstopps mit derselben Empfehlung) kommen als EINE Karte. "
      + "Der blaue Knopf führt je Fall seine eigene Empfehlung aus — wie auf der Einzelkarte. Häkchen weg: Dieser Fall bleibt offen. "
      + "„Einzeln entscheiden“ zeigt die Fälle wieder als eigene Karten.",
    tipp: "Geld (Eingänge, Raten, Erstattungen) und Mail-Entwürfe bleiben immer Einzelkarten.",
  },
  {
    ziel: ".me-karte .me-knoepfe",
    titel: "Der blaue Knopf ist Maras Empfehlung.",
    text: "Jeder Knopf erledigt die Sache über denselben Weg wie Akte und Konto — mit Urkunde, Mail und Vermerk. Gelb umrandet heißt "
      + "endgültig, mit Rückfrage. „Später“ legt die Karte drei Tage weg.",
    tipp: "Hat sich die Lage inzwischen erledigt (bezahlt, schon gebucht), tut der Knopf nichts und sagt das.",
  },
  // E-401 (3/6, 19.10.2026): Mara sucht die gemeldete Zahlung selbst (zahlung_suchen) — der Fund steht auf derselben Karte.
  {
    titel: "„Kunde meldet Zahlung“: Mara hat schon nachgesehen.",
    text: "Schreibt ein Kunde „habe bezahlt“, sucht Mara die Überweisung selbst im Bankbuch (21 Tage). Findet sie sie, steht auf der Karte "
      + "„Geld eingegangen“ der Beleg „Kunde meldet Zahlung“ — und wenn Betrag und Referenz passen, der Knopf „Zubuchen auf Rate …“. "
      + "Gebucht wird erst mit deinem Klick; der Kunde hat schon gehört: „wir ordnen sie jetzt zu“. "
      // E-401 Nachbesserung (19.10.2026): nur der Name → Prüfauftrag ohne Knopf.
      + "Passt nur der Name, heißt die Karte „Eingang prüfen (nur der Name passt)“ — ohne Zubuchen-Knopf; der Kunde hörte nur „wir prüfen“.",
  },
  // E-401 (6/6, 19.10.2026): die 24-Stunden-Regel — der Altbestand wartet auf Justins Klick.
  {
    titel: "„Alte Entwürfe ablegen?“: einmal fragt Mara.",
    text: "Neue Entwürfe prüft Mara nach 24 Stunden selbst. Die alten von vorher zählt sie nur: wie viele nicht mehr nötig sind "
      + "(der Kunde schrieb danach, Kündigung, Gespräch oder Zahlung gebucht) und wie viele offen bleiben. „Ablegen“ schickt "
      + "keine Mail an Kunden; ausschalten kannst du die Ablage im Postfach.",
  },
  // E-406 B3 (19.10.2026): Maras Aufräum-Vorschläge und die Karten aus der Ampel.
  {
    titel: "Maras Vorschläge: „Soll ich …? Ja / Nein“.",
    text: "Mara legt dir Aufräum-Arbeit selbst vor — zum Beispiel alte Zahlungsmeldungen (über 14 Tage, kein Eingang) als eine "
      + "Sammelkarte. „Ja, im Bankbuch nachsehen“ sucht die Überweisungen; was sie findet, liegt danach als „Geld eingegangen“ "
      + "zum Buchen da. Sie bucht nichts, schreibt dem Kunden nichts und storniert nichts. „Nein, so lassen“ schließt die "
      + "angehakten Fälle. Steht ein Werkzeug auf Rot (KI-Team › Werkzeuge), kommt seine Arbeit ebenfalls hierher — etwa „Termin "
      + "eintragen?“ mit dem Knopf „Eintragen“.",
  },
  {
    ziel: ".me-entschieden",
    titel: "Was entschieden ist.",
    text: "Aufklappbar: alles der letzten sieben Tage, mit Ergebnis, wer und wann — auch was sich von selbst erledigt hat.",
  },
];

// ── /chef/s/mara?reiter=termine (29.09.2026, E-260) ─────────────────────────
// Justin: „ALLE Termine, die MARA macht, muss ich sehen können … Die anderen
// Mitarbeiter arbeiten erst wieder am Freitag. Bis dahin schupfe ich das ganze."
// Ein Satz je Schritt wie im Steuerpult (E-252). Ziele: .mt-schalter, .mt-nf-schalter (E-401 5/6), .mt-abo (E-263),
// .mt-filter, .mt-jetzt, .mt-knoepfe; „Kunde wartet" steht nur, wenn jemand
// wartet — deshalb ohne Ziel.
export const RUNDGANG_MARA_TERMINE: RundgangSchritt[] = [
  {
    ziel: ".mt-schalter",
    titel: "Ein Schalter: Team abwesend — Mara bucht bei dir.",
    // Vertretung (01.10.2026): Terminseite, Übergaben an den Vertreter, Gründer/Global nie umgeleitet.
    text: "Solange er an ist, trägt Mara neue Rückrufe (WhatsApp und Mail) bis „bis“ nur in den Kalender des Vertreters ein — "
      + "in seinem Raster, nie gleichzeitig mit einem Termin, den er für das Team anruft; auch die Terminseite (der Kunden-Link "
      + "„Termin buchen“) zeigt Kunden der Abwesenden bis dahin nur seine Zeiten. Danach geht es wie sonst zum Betreuer oder ins Team. "
      + "Ihre Übergaben bekommt der Vertreter — er öffnet dafür Akte und WhatsApp der Vertretenen; Heikles (Kündigung, Beschwerde, "
      + "Bestreiten, Zahlungsverweigerung, Löschwunsch, Anwalt) zählt im Lagezimmer unter „heikel neu“ (Filter „heikel“ in Meine Liste) — "
      + "seit dem 19.10. ohne zusätzliche Kopie auf deinem Board. Bist du selbst der Vertreter, landet alles auf deinem "
      + "Board. Die Kunden bleiben bei ihren Betreuern — auch die eines gesperrten Betreuers.",
    tipp: "Beim Einschalten wählst du „bis“ (Vorgabe: der nächste Freitag 09:00), wer anruft und für wen. Nach „bis“ geht "
      + "er von selbst aus; jedes An und Aus steht mit Namen im Chef-Protokoll. Gründer-Gespräche und FIAON Global bleiben "
      + "immer bei dem, der gebucht ist.",
  },
  {
    // E-401 (5/6, 19.10.2026): Mara fasst nach 2× nicht erreicht selbst nach (server/lib/fiaon-mara-nicht-erreicht.ts).
    ziel: ".mt-nf-schalter",
    titel: "Nach 2× nicht erreicht schickt Mara den Terminlink.",
    text: "Nach dem zweiten erfolglosen Anruf bekommt der Kunde von Mara EINE kurze Mail: „Wir haben Sie zweimal nicht erreicht — "
      + "wann passt es Ihnen?“, mit seinem Terminlink. Nur 8–20 Uhr, höchstens einmal in 30 Tagen; nie bei Sperre, Global, "
      + "Forderungsmanagement oder wenn schon ein Termin steht. Daneben: was heute raus ging und wer darüber gebucht hat.",
    tipp: "Der Schalter steht von Anfang an auf an. Aus heißt: nach dem zweiten Versuch keine Mail — die Mail ab dem sechsten Versuch bleibt.",
  },
  {
    // E-406 C2 (19.10.2026): Nach dem Anruf schickt Mara die Zusammenfassung (Häkchen beim Ergebnis).
    ziel: '[data-mara-schalter="nacharbeit"]',
    titel: "Nach dem Anruf schickt Mara die Zusammenfassung.",
    text: "Beim Gesprächsergebnis steht das Häkchen „Mara schickt die Zusammenfassung“. Mara mailt dem Kunden dann Betrag und "
      + "Zahlungsseite, den Rückruf-Termin, eine kurze Zusammenfassung der Notiz oder den Upload-Link — 8–20 Uhr, höchstens eine in 12 Stunden. "
      + "Daneben: was raus ging, je Art, und was Mara bewusst nicht geschickt hat.",
    tipp: "Aus heißt: das Häkchen verschwindet für alle. Maras Zusammenfassungen prüft der Server wie ihre Mail-Antworten — hält ein Text nicht, geht nichts raus.",
  },
  {
    // 29.09.2026 (E-263); Gegenprüfung: die zwei Abos überschneiden sich nicht mehr.
    ziel: ".mt-abo",
    titel: "Termine in deinem Kalender — zwei Abos.",
    text: "„Meine Termine“ ist alles, was bei deinem Konto steht (Gründer-Gespräche, Maras Rückrufe in Abwesenheit); "
      + "„Termine des Teams“ sind die der Mitarbeiter, mit dem Namen vorn — ohne deine. Für alles beide abonnieren "
      + "(iPhone/Mac, Google oder Link kopieren): Jeder Termin steht genau einmal da, neu kommt dazu, abgesagt verschwindet.",
    tipp: "„Neuen Link erzeugen“ macht den alten sofort tot — der alte Kalender wird leer; einmal neu abonnieren und den "
      + "leeren löschen. Google holt nur alle paar Stunden; was gerade ansteht, siehst du hier in der Liste.",
  },
  {
    ziel: ".mt-filter",
    titel: "Alle, nur Mara oder bei Abwesenden.",
    text: "„Alle“ zeigt jeden Termin des Hauses, „Nur Mara“ die Rückrufe, die Mara per WhatsApp oder Mail vereinbart hat, "
      + "„Bei Abwesenden“ die, die du anrufst, weil der Betreuer nicht da ist.",
  },
  {
    ziel: ".mt-jetzt",
    titel: "Oben dein nächster Anruf.",
    text: "Die Glasfläche zeigt, wen du jetzt anrufst: einen Termin, der gerade dran ist — sonst den Kunden, der am dringendsten "
      + "wartet (A vor B vor offener Rate vor C) — sonst den nächsten Termin. Dazu wer, welche Stufe, was an Geld offen ist und "
      + "— bei Mara — ihre Zusage an den Kunden. So weißt du, was sie ihm versprochen hat, bevor du wählst.",
    tipp: "Hat jemand die Zeit nach Maras Buchung geändert, steht dort „Seit Maras Zusage verschoben“ statt ihres Satzes.",
  },
  {
    titel: "Kunde wartet: zuerst das Geld.",
    text: "Ist ein Termin verstrichen, ohne dass jemand angerufen hat, steht er rot gerahmt unter „Kunde wartet“ — bis zu 14 "
      + "Tage lang, A vor B vor offener Rate vor C, dann nach Betrag; der dringendste steht oben im Glas. Darunter Heute, "
      + "Morgen, Diese Woche; Später und Erledigtes sind zugeklappt.",
  },
  {
    ziel: ".mt-knoepfe",
    titel: "Anrufen, dann ein Knopf.",
    text: "„Anrufen“ wählt (am iPhone sichert es zuerst den Kontakt), „Akte“ öffnet die Akte. Danach „Erledigt“ oder "
      + "„Nicht erreicht“ — sonst setzt das System den Termin nach zwölf Stunden auf „verpasst“, und Mara entschuldigt sich "
      + "beim Kunden für ein Gespräch, das stattgefunden hat.",
    tipp: "„Nicht erreicht“ zählt als erfolgloser Versuch; ab dem sechsten bekommt der Kunde die Mail mit seinem Terminlink. "
      + "Startgespräche schließt du in der Akte ab — dort hängen Freischaltung und Gutschrift.",
  },
];

// E-210 (22.09.2026): Der Lead-Motor — die Facebook-Leads direkt von Meta, ohne Make.
export const RUNDGANG_WHATSAPP: RundgangSchritt[] = [
  // Neubau 20.10.2026 (Justin: „schön, cleanes WhatsApp, wie man es kennt"): Der Rundgang folgt dem neuen Raum.
  {
    titel: "Hier schreibst du mit deinen Kunden.",
    text: "Der Raum sieht aus wie WhatsApp: links die Gespräche, rechts der Chat. Alles läuft über eine Nummer des Hauses "
      + "(+49 1511 0761284) — nie über dein privates Telefon. Jede Nachricht, hin wie zurück, steht in der Akte des Menschen. "
      + "Du musst nichts abtippen und nichts weiterleiten.",
    tipp: "Diesen Rundgang startest du jederzeit wieder über die drei Punkte ⋮ oben in der Liste → „Rundgang“.",
  },
  // Neubau 20.10.2026: Schrift, Liste schmal, Maras Schritte und Rundgang stehen im ⋮-Menü statt als Knopfwand.
  {
    ziel: ".wr-menue-knopf",
    titel: "Die drei Punkte: Schrift, Liste, Rundgang.",
    text: "„Schrift größer“ macht Nachrichten, Liste und Kontaktinfo im ganzen Raum größer; ein zweiter Klick nimmt es "
      + "zurück. „Liste schmal“ zeigt nur noch die runden Bilder. „Maras Schritte zeigen“ klappt alle internen Schritte "
      + "auf. „Rundgang“ startet diese Erklärung neu. Daneben beginnt der Stift ein neues Gespräch.",
    tipp: "Dein Browser merkt sich Schrift und Liste — auch nach dem Neuladen, nur für dich.",
  },
  // E-IT-H: « und (i) gibt es am Handy nicht — deshalb ohne Ziel (Rundgang-Regel 2).
  {
    titel: "Mehr Platz für den Chat.",
    text: "Der Raum füllt den ganzen Bildschirm, nur Liste, Verlauf und Kontaktinfo rollen. „Liste schmal“ « im Menü macht "
      + "die Liste zur Leiste mit Bild, Ungelesen-Zahl und grünem Punkt (» oben in der Leiste klappt sie wieder auf). Das (i) "
      + "rechts im Chat-Kopf — oder ein Klick auf Name oder Bild — öffnet die Kontaktinfo: Stufe, Paket, Zahlung, Termin, "
      + "Akte, Ergebnis buchen, Notiz. Auf großen Bildschirmen steht sie als Spalte rechts, sonst über dem Chat. Das × schließt sie.",
    tipp: "Am Laptop lohnt sich: Liste schmal und Kontaktinfo zu — dann hat der Chat fast die ganze Breite.",
  },
  // E-261 (29.09.2026): Der Hinweis erscheint nur, solange die Bremse greift — deshalb ohne Ziel (Rundgang-Regel 2).
  {
    titel: "Steht oben „WhatsApp pausiert“?",
    text: "Dann gehen gerade keine Vorlagen raus — Antworten im offenen Fenster schon (außer Meta hat das Konto gesperrt oder der "
      + "Meta-Zugang ist abgelaufen, dann gar nichts). Das passiert, wenn Meta nicht abbuchen kann; Justin klärt es und schaltet WhatsApp wieder frei. Steht dort "
      + "„Meta-Qualität ROT“, gehen nur die Werbe-Vorlagen nicht raus.",
    tipp: "Wer keine offene Nachricht hat, bekommt in der Zeit einen Anruf statt einer Vorlage. Dasselbe sagt die Akte, wenn du dort eine Vorlage schicken willst.",
  },
  // Neubau 20.10.2026: Zeilen wie bei WhatsApp — Bild, Name mit Stufe, Zeit, Häkchen, Vorschau, Zeichen, Zahl.
  {
    ziel: ".wr-liste",
    titel: "Links stehen die Gespräche — wie bei WhatsApp.",
    text: "Die Chips oben filtern: „Mit Antwort“ (Start — nur Gespräche, in denen der Kunde selbst geschrieben hat), "
      + "„Alle“ (auch die, in denen bisher nur wir geschrieben haben, z. B. Maras Vorlagen), „Ungelesen“, „Wartet“ (der Kunde "
      + "hat zuletzt geschrieben, noch niemand hat geantwortet) und „Fenster offen“. Jede Zeile: rundes Bild — der grüne "
      + "Punkt heißt, du darfst gerade frei schreiben —, Name mit Stufe, Zeit, darunter die letzte Nachricht mit Häkchen und "
      + "wer sie schrieb („Mara:“, der Name aus dem Team, „Automatische Antwort“). Rechts: ✦ = Mara antwortet hier, die "
      + "Person = ein Mensch antwortet, die blaue Zahl = ungelesen.",
    // E-IT-H (Gegenprüfung 08.10.2026): Beim Suchen gilt „Mit Antwort“ nicht — die Suche läuft über alle eigenen Gespräche.
    tipp: "Die Suche findet Name und Nummer, ab vier Zeichen auch Wörter aus allen Nachrichten — und zwar in ALLEN deinen "
      + "Gesprächen, auch in denen ohne Antwort und nicht nur in den geladenen. Solange du suchst, steht der Filter deshalb "
      + "auf „Alle“. Findest du jemanden nicht, beginne erst dann ein neues Gespräch. Ganz unten holt „Ältere Gespräche "
      + "laden“ weitere, bis 1.000 — noch ältere findest du über die Suche. Ein kleines Auge an der Zeile heißt: Jemand aus "
      + "dem Team hat das Gespräch gerade offen — dann antwortet ihr nicht doppelt.",
  },
  // E-IT-H: Direktsprung aus Akte und Aufgaben — ohne Ziel, der Knopf steht in der Akte.
  {
    titel: "Aus der Akte direkt ins Gespräch.",
    text: "In der Kundenakte steht unter „WhatsApp schicken“ der Knopf „Chat im WhatsApp-Raum öffnen“ — er öffnet genau "
      + "dieses Gespräch. Genauso führt „WhatsApp öffnen“ an Maras Aufgaben ohne Akte direkt zur richtigen Nummer — auch "
      + "wenn du gerade schon im Raum sitzt; nach so einem Sprung bringt dich „Zurück“ im Browser zum Gespräch davor. Die "
      + "Adresse oben im Browser trägt die Nummer mit: Neu laden oder als Lesezeichen behalten öffnet dasselbe Gespräch.",
  },
  {
    ziel: ".wr-eingabe",
    titel: "Schreiben wie im Handy — nur mit Sicherheitsnetz.",
    text: "Am Rechner sendet Enter, Umschalt+Enter macht eine neue Zeile; am Handy sendet nur der runde Knopf. Das Feld "
      + "wächst mit, bis gut ein Drittel der Chathöhe. Ein Doppelklick schickt nichts doppelt, und dein Entwurf bleibt beim "
      + "Kunden, für den du ihn geschrieben hast. Über dem Feld steht leise, wie lange das 24-Stunden-Fenster noch offen ist. "
      + "Ist es zu, wird das Feld zum Riegel „Nur eine freigegebene Vorlage geht“ — ein Klick zeigt die Vorlagen. Geht etwas "
      + "nicht raus, steht der Grund rot über dem Feld, und dein Text bleibt drin.",
    tipp: "Das Zeichen links neben dem Feld öffnet Vorlagen und die PERSÖNLICHEN Links dieses Kunden: Antragslink mit seinem Code, "
      + "seine Zahlungsseite, sein Terminlink. Der Link, der zu seiner Lage passt, steht vorn. Einen nackten fiaon.com/antrag "
      + "gibt es hier nicht — nur der persönliche Link führt den Kunden genau an seine Stelle. Vorlagen, die zu seiner Lage "
      + "passen, stehen oben; die anderen sind grau („passt nicht zu seiner Lage“). Eine Vorlage geht in zwei Schritten raus: "
      + "„Ansehen“, dann „Diese Vorlage senden“.",
  },
  {
    titel: "Mahnungen gehören NICHT hierher.",
    text: "WhatsApp verbietet das Eintreiben von Forderungen. Offene Raten, Mahnungen und Rückstände laufen über Mail, "
      + "Telefon oder Brief. Der Raum lässt solche Nachrichten gar nicht erst raus — das schützt unsere Nummer.",
  },
  {
    ziel: ".wr-schalter",
    titel: "Mara und du am selben Tisch.",
    text: "Der kleine Schalter im Chat-Kopf sagt, ob Mara in diesem Gespräch selbst antwortet (dunkle Bahn = an). Sobald du hier "
      + "schreibst, pausiert sie automatisch — du hast das letzte Wort. Im Verlauf erkennst du jeden Absender: Kunde links "
      + "in Weiß, Mara rechts in zartem Hellgrau mit feinem Rand und dem Zeichen „KI“, das Team rechts in Grau mit Namen. "
      + "Die Häkchen wie bei WhatsApp: ✓ gesendet, ✓✓ grau = zugestellt, ✓✓ dunkel = gelesen, ! = nicht zugestellt. Vorlagen tragen oben „Vorlage · …“ "
      + "und darunter die Knöpfe, die der Kunde sieht. "
      // 24.09.2026 (E-236) · 28.09.2026 (E-248): Maras Handlungen gebündelt statt als Kastenflut.
      + "Was Mara intern getan hat — Zeiten geholt, Rückruf eingetragen, an einen Menschen übergeben, eine Antwort "
      + "verworfen — steht als EINE leise Zeile zwischen den Nachrichten („Mara · 3 Schritte“). Ein Klick klappt sie auf; "
      + "ein roter Punkt heißt: Da ist etwas schiefgegangen, schau hin. Im Kopf steht der Termin aus dem Kalender.",
    tipp: "„Maras Schritte zeigen“ im ⋮-Menü klappt alle internen Schritte auf einmal auf. Bei eingetragenen Terminen "
      + "zeigt eine Marke, ob die Nachprüfung stimmt („geprüft“) oder was fehlt.",
  },
  // Neubau 20.10.2026: Fotos, Sprachnachrichten und Dokumente stehen direkt im Verlauf.
  {
    titel: "Fotos, Sprachnachrichten, Dokumente.",
    text: "Schickt ein Kunde ein Foto, eine Sprachnachricht oder ein PDF, siehst du es direkt im Verlauf: Ein Klick öffnet "
      + "das Foto groß, das Dokument lädt herunter, die Sprachnachricht spielt ab. Standort und Kontaktkarte stehen als kleine "
      + "Karte da, eine Reaktion (👍) hängt an der Nachricht, auf die sie zeigt.",
    tipp: "Dateien von vor dem 20.10.2026 und solche, die WhatsApp nicht mehr herausgibt, stehen als Platzhalter da — dann "
      + "den Kunden bitten, sie noch einmal zu schicken, oder anrufen.",
  },
  // E-248 (28.09.2026): Was Mara auf WhatsApp selbst tut — und wann sie dir etwas gibt.
  {
    titel: "Was Mara selbst tut — und wann du dran bist.",
    text: "Mara bucht Rückrufe echt in den Kalender und verschiebt Termine, die sie oder der Kunde selbst gebucht hat, auf "
      + "einen freien Platz desselben Betreuers. Klappt seine Wunschzeit nicht, sagt sie den wahren Grund („schon vergeben“ "
      + "nur, wenn der Platz belegt war; sonst „so kurzfristig klappt es nicht“). Eine abgelaufene Bestellung schaltet sie "
      + "neu frei, bevor sie die Zahlungsseite schickt. Auf Absage, Verschieben eines Team-Termins, Kündigung, Widerruf oder "
      + "„kann nicht zahlen“ schickt sie keinen Zahlungslink und gibt dir eine Aufgabe. "
      // E-401 (4/6, 19.10.2026) mitgezogen: angaben_aendern auf WhatsApp.
      + "Schreibt er von seiner gespeicherten Nummer eine neue Anschrift oder Nummer, trägt Mara sie selbst ein; eine neue "
      + "E-Mail-Adresse gilt erst nach dem Bestätigungslink. Ein Nummernwechsel von einer fremden Nummer und Name, Geburtsdatum, "
      + "Bank oder Ausweis landen als Karte bei der Geschäftsführung. "
      // E-408 Scheibe 3 (22.10.2026) mitgezogen: die Frage nach dem Ja zum Anruf.
      + "Höchstens einmal in 30 Tagen hängt sie an eine Antwort die Frage, ob wir ihn kurz anrufen dürfen (auch ARAS). "
      + "Sein „Ja“ steht sofort in der Akte unter „Ja zum Anruf“; „bitte nicht anrufen“ nimmt es zurück. Schreibt er klar "
      + "„nicht mehr anrufen“, setzt das zusätzlich die Telefonsperre (ARAS wählt nicht mehr, die Akte sagt es allen), und Mara "
      + "bestätigt ihm in einem festen Satz, dass wir ihn nicht mehr anrufen.",
    tipp: "Auf eine echte Autoantwort (Firma, Abwesenheit) und ein reines „Ok“ nach erledigter Sache schweigt sie. Hast "
      + "DU zuletzt eine Frage gestellt und der Kunde antwortet „Ok passt“, schweigt Mara ebenfalls — aber du bekommst "
      + "eine Aufgabe „Kunde hat zugestimmt“, und das Gespräch bleibt in der Warteliste. Schreibt ein Mensch „bitte "
      + "anrufen“, „mit jemandem sprechen“ oder nennt eine Uhrzeit, gilt das nie als Autoantwort.",
  },
];

export const RUNDGANG_LEAD_MOTOR: RundgangSchritt[] = [
  {
    titel: "Der Lead-Motor: jeder Facebook-Lead, direkt von Meta.",
    text: "Meta meldet jeden neuen Lead in Sekunden an die Plattform. Alle fünf Minuten fragt die Plattform zusätzlich jedes "
      + "Formular nach — fällt die Meldung einmal aus, geht trotzdem kein Lead verloren. Ein Lead, der auf beiden Wegen kommt, "
      + "wird einmal angelegt. "
      // 09.11.2026 (E-490 F1) mitgezogen: neue Formulare findet der Nachhol-Lauf selbst (Nachbesserung: alle 15 Minuten, 3 Tage).
      + "Ein NEUES Formular findet die Plattform selbst (spätestens nach 15 Minuten) und holt seine Leads ab der Anlage nach — "
      + "nach einem Formulartausch musst du „Formulare neu laden“ nicht mehr drücken (wer nicht warten will, drückt ihn trotzdem). "
      + "Von selbst holt sie höchstens 3 Tage zurück; ist ein Formular älter (z. B. eine weitere Seite), sagt dir ein gelber Hinweis im "
      + "Lagezimmer, ab welchem Tag du „Rückstand nachholen“ drückst.",
  },
  // E-244 (26.09.2026): Kopfzeile sagt, ob der Webhook bewiesen ist und ob Meta überhaupt ausliefert.
  {
    ziel: ".lm-kopf",
    titel: "Die Kopfzeile sagt, ob Meta wirklich liefert.",
    text: "„Webhook bestätigt“ steht erst da, wenn Meta mindestens eine echte Lead-Meldung geschickt hat — eine grüne Prüfliste "
      + "oder der Knopf „Test“ im App-Dashboard reichen dafür nicht. Bis dahin steht „bisher nur Nachhol-Lauf“: Die Leads kommen trotzdem, "
      + "nur bis zu fünf Minuten später. Rot erscheint „Meta liefert seit … nicht aus“, wenn im eigenen Werbekonto gestern und heute "
      + "kein Geld geflossen ist, davor aber schon — oder „Meta-Leads eingebrochen“, wenn gestern weniger als ein Drittel der üblichen Leads kam.",
    tipp: "Den Webhook beweisen, ohne Geld auszugeben: developers.facebook.com/tools/lead-ads-testing → Seite FIAON → Formular → "
      + "„Lead erstellen“. Der Test-Lead wird erkannt: kein Kunde, keine Zuteilung, keine Mail. Liefert Meta nicht aus: zuerst prüfen, "
      + "ob die Kampagnen noch laufen, dann Werbeanzeigenmanager → Spalte „Auslieferung“ und Abrechnung & Zahlungen.",
  },
  // E-239 (24.09.2026): Werbekosten neben echtem Geld.
  {
    ziel: ".lm-kosten",
    titel: "Was ein zahlender Kunde wirklich kostet.",
    text: "Die Ausgaben je Kampagne kommen alle drei Stunden von Meta und stehen neben unserem Geld: Leads, fertige Anträge, "
      + "zahlende Kunden und Umsatz. Zahlend heißt, Rate 1 ist auf dem Konto gebucht — nicht „Kunde sagt, er hat bezahlt“. "
      + "Daraus rechnet die Karte die Kosten je Lead, je Antrag und je zahlendem Kunden auf den Cent. Gibt es noch keinen "
      + "zahlenden Kunden, steht genau das da — keine erfundene Zahl.",
    tipp: "Die alte Kampagne „DE Kampagne 2“ lief über ein anderes Werbekonto: Ihre Leads und Zahlenden stehen da, ihre Kosten nicht. "
      + "„Kosten jetzt abrufen“ holt den gewählten Zeitraum sofort.",
  },
  // E-476 (05.11.2026): das Lead-Dossier an Justin.
  {
    ziel: ".lm-dossier",
    titel: "Zu jedem Business-Lead eine Mail an Justin.",
    text: "Meldet sich ein Unternehmen (Meta-Formular, Website-Anfrage oder Global-Buchung), bekommt Justin binnen Minuten eine Mail: "
      + "die Antworten im Klartext (Paketwunsch zuerst), Kontakt mit Telefon-Land, ein kostenloser Check (steht die Firma im Register? "
      + "passt die Mail zur Firma?), was wir schon über den Kontakt wissen und wer wann anruft — mit dem Knopf „Ich rufe selbst an“, der "
      + "den Auftrag ans Team schließt. Dazu ein KI-Hintergrund mit Websuche — jede Aussage mit Quelle, sonst „unbekannt“; Privates wird "
      + "nie recherchiert. Seit E-602 kommt jede Lead-Mail als Visitenkarte (oben Name, Firma, Anrufen, WhatsApp, Mail; darunter "
      + "Urteil, „Für dich“, eine Ampel mit acht Prüfpunkten) — und je Lead und Empfänger in EINEM Mail-Faden: Justin, das Team und "
      + "wer das Gespräch führt, haben je einen, jede neue Meldung steht oben mit „NEU · Uhrzeit“.",
    tipp: "Fünf Schalter: Dossier, KI (erst einschalten, wenn der Satz in der Datenschutzerklärung steht; eigener Tagesdeckel, höchstens "
      + "ein Check gleichzeitig), Personen-Recherche (die Person als Unternehmer — ebenfalls erst mit dem ergänzten Satz), Visitenkarte "
      + "(aus = die Mails wie vor E-602) und die einmalige Sammel-Mail für die Leads vor dem Start. „Vorschau“ zeigt die Mail zu einer "
      + "Anfrage-Nummer, ohne etwas zu senden; der Prüfversand (auch mit KI) geht nur an Justin.",
  },
  // E-476 Scheibe 4 (05.11.2026, Entscheidung 2A): Justins Lead-Mails.
  {
    ziel: ".lm-leadmails",
    titel: "Dem Business-Lead schreibt Justin.",
    text: "Jeder neue Business-Lead bekommt zehn Minuten nach dem Formular eine Mail von Justin aus js@ — mit Justins echter "
      + "Unterschrift, seinen eigenen Antworten (ohne Betrag) und seinem persönlichen Terminlink, auch nachts. "
      // E-692 (31.12.2026), neu: seit E-599/E-683 steht für die meisten statt des Terminlinks die Prüfung in der Mail.
      + "Schreibt er Deutsch und kommt er aus Deutschland, Österreich oder der Schweiz, steht statt des Terminlinks gleich seine Prüfung darin "
      + "(Schalter „Prüfung selbst starten“), und danach erinnern ihn E-Mail und WhatsApp 28 Tage lang. Für alle anderen gilt: Wer nicht bucht und "
      + "nicht antwortet, bekommt höchstens drei kurze Nachfass-Mails im selben Faden (N1 erst nach dem angekündigten Anruf, Mo–Fr 9–18 Uhr). "
      + "Schluss ist bei Termin, Antwort, „keine Mails\u201c, einem Anruf-Ergebnis im Cockpit oder wenn er Kunde wird. Antworten "
      + "landen bei Justin; das Cockpit bekommt eine Zeile, die zuständige Person EINEN Rückruf-Auftrag (keinen bei Termin oder wenn "
      + "Justin selbst im Faden schreibt). „kein Interesse\u201c heißt auch: kein Anruf mehr. Führt gerade jemand anderes die Erstgespräche "
      + "(Chefbüro › Einstellungen › Regeln Global), gehen die Mails trotzdem aus js@ und nennen diese Person; nur ohne mailtauglichen Namen wartet "
      + "die Willkommens-Mail. Höchstens 20 Willkommens-Mails am Tag (einstellbar) — darüber schlägt der Lead-Wächter an.",
    tipp: "Zwei Schalter, Vorgabe aus (dazu der Not-Aus „Antworten in js@ lesen“). Erst den Prüfversand lesen, dann einschalten: Das Einschalten setzt den Zählbeginn — "
      + "Leads von vorher bekommen nie eine automatische Mail (für sie gibt es Entwürfe in js@ per Skript). „Vorschau“ zeigt jede "
      + "Fassung (Meta, Website, Bestandskunde, Österreich, Englisch) oder die Mail zu einer echten Anfrage — ohne zu senden. "
      + "„Ausgelassene nachholen\u201c zeigt erst, wer in den letzten 24 Stunden nur wegen „Gespräche führt nicht Justin\u201c keine Mail "
      + "bekam; „Jetzt senden\u201c holt sie dann mit allen Regeln nach. „Nach dem Telefonat: Prüfung schicken\u201c listet alle, die am "
      + "Telefon Interesse hatten und noch keine Prüfungsseite haben, mit der letzten Gesprächsnotiz: lesen, ankreuzen, „Senden\u201c.",
  },
  // E-481 (05.11.2026): Mara Business — Justins digitale Assistentin für Business-Leads auf WhatsApp.
  {
    ziel: ".lm-mara-business",
    titel: "Auf WhatsApp antwortet Mara — Justins digitale Assistentin.",
    // E-556 (08.12.2026): Vorher „Telefonat mit Justin“ und „trägt das Gespräch bei Justin ein“ → nachher das Erstgespräch in den
    // freien Zeiten der Gesprächsperson (derselbe Global-Kalender wie Cockpit und Website); Individuelles bleibt bei Justin.
    // E-556 Runde 2 (Fund K14/K15, Teil N4b): Vorher „den Stand der sechs Vorlagen“ (seit den …_v2-Vorlagen falsch) → nachher ohne
    // feste Zahl; dazu, dass die festen Vorlagen nur an den Schaltern und Metas Freigabe hängen, nicht an der KI-Pause, und dass
    // bei Team-Führung Begrüßung, Terminbestätigung, Erinnerung und Nachfrage nur über die …_v2-Vorlagen gehen; zu einem gebuchten
    // Termin zählt dessen Gastgeber (N4b, T3: kommenderTerminFuerKontakt liefert agent_id).
    text: "Jeder neue Business-Lead mit Ja zu WhatsApp bekommt einmal eine ruhige Begrüßung (8–20 Uhr, solange kein Termin steht) und wählt selbst: "
      + "ein Telefonat (das Erstgespräch), E-Mail oder hier auf WhatsApp. Mara stellt sich als digitale Assistentin vor, beantwortet Fragen zur "
      + "eigenen US-Gesellschaft, trägt das Erstgespräch in die freien Zeiten der Gesprächsperson ein und gibt alles Individuelle (Vertrag, "
      + "Steuer im Einzelfall, Beschwerde) an Justin weiter. Wer E-Mail oder WhatsApp wählt, bekommt keinen Anruf aus dem Team. Ein "
      + "Business-Lead wird nie mehr ein Privat-Lead; Global-Kunden mit Vertrag bleiben bei Justin. "
      + "Begrüßung, Terminbestätigung, Erinnerung und Nachfrage sind feste Vorlagen ohne KI — sie hängen nicht an der KI-Pause, nur an den "
      + "zwei Schaltern und an Metas Freigabe. Führt jemand aus dem Team statt Justin das Erstgespräch, gehen sie nur über die Vorlagen mit "
      + "„_v2“ (mit dem Namen der Gesprächsperson); bis Meta sie freigibt, geht keine davon. Bei einem schon gebuchten Termin zählt, in "
      + "wessen Kalender er steht — nicht, wer heute bei „Gespräche führt“ eingestellt ist. Tippt der Lead einen Knopf einer Vorlage, antwortet "
      + "Mara mit festen Sätzen, auch in der KI-Pause; auf frei geschriebene Fragen erst, wenn die KI-Pause aus ist.",
    tipp: "Zwei Schalter (Vorgabe an). Die Tabelle zeigt den Stand jeder Business-Vorlage bei Meta; die mit „_v2“ nennen die Gesprächsperson. "
      + "Gesendet wird erst, was Meta freigegeben hat. „Mara testen“: eine Frage eintippen und Maras Antwort lesen — mit einem erfundenen "
      + "Musterlead, nichts wird gesendet. "
      // E-580 Punkt 3 (17.12.2026) mitgezogen: der dritte Schalter.
      + "Der dritte Schalter (Vorgabe aus): Wird ein Business-Lead als „nicht erreicht“ erfasst (Raum Firmen „Nicht erreicht“/„Mailbox“, "
      + "offenes Angebot, FIAON-Telefon ohne Abnehmen), schickt Mara ihm einmal die Vorlage fiaon_gl_nicht_erreicht mit seinem Link für eine "
      + "neue Zeit — nur mit seinem Ja zu WhatsApp, 8–20 Uhr, höchstens einmal in 24 Stunden, nie bei „Nicht mehr kontaktieren“. "
      + "Die Vorlage muss bei Meta freigegeben sein; der Stand steht direkt darunter.",
  },
  // E-476 Scheibe 5 (05.11.2026, Entscheidung 3A): der Takt des Erstkontakts, die Übersicht 18:30, die Lead-Wächter.
  // E-556 Runde 2 (08.12.2026): Schritt angefasst (Lead-Kette, Teil N4b) — dabei der Mitarbeiter-Name aus Titel und Text genommen
  // (öffentliches Repo, Bauplan Regel 4): Vorher stand dreimal der Vorname des Erstkontakts (Titel, Adresse, Erinnerung) →
  // nachher die Rolle (Erstkontakt) und die Adresse „Lead-Meldungen an“, an die auch die Erinnerung geht.
  {
    ziel: ".lm-takt",
    titel: "Der Takt des Erstkontakts: kein Lead wartet mehr unbemerkt.",
    // E-692 (31.12.2026), vorher → nachher: „Jeder neue Business-Lead geht als kurze Lead-Meldung …“ → zuerst die Prüfung, die Lead-Meldung
    // nur, wenn er einen Anruf braucht; dazu der Schalter für den alten Ablauf und was die Übersicht 18:30 jetzt sagt.
    text: "Neue Business-Leads bekommen zuerst ihre Prüfung per E-Mail und WhatsApp, ohne Anruf-Aufgabe. Braucht ein Lead einen Anruf (er möchte "
      + "Hilfe, oder unsere Nachrichten erreichen ihn nicht), geht er als kurze Lead-Meldung an die Adresse „Lead-Meldungen an“ (Chefbüro › Einstellungen › Regeln Global, heute "
      + "die Firmenadresse des Erstkontakts) — nie an eine private; ein zweiter Eingang desselben Leads bekommt keine zweite. Reagiert niemand "
      + "(Auftrag nicht geöffnet, kein Anruf), erinnert das System diese Adresse nach 15 Minuten in der Dienstzeit (Mo–Fr 9–18 Uhr; mehrere "
      + "Leads in EINER Mail), schreibt dir nach 60 Minuten eine Zeile und gibt der Vertretung den Rückruf; nach 120 Minuten ohne "
      + "Anruf meldet sich der Zusage-Wächter. Lead-Meldung und Erinnerungen haben je einen Schalter; „Anruf-Aufgabe bei jedem neuen Lead“ "
      + "(Vorgabe aus) holt den Ablauf von früher zurück. „Alte Anruf-Aufgaben“ zeigt, welche Aufgaben aus dem alten Ablauf überholt sind, weil der "
      + "Lead schon in seiner Prüfung ist, und warum die anderen bleiben; geschlossen wird erst mit deinem JA. Um 18:30 kommt die Übersicht "
      + "des Tages: Sie sagt, wie viele neue Leads ihre Prüfung haben, und nennt jeden, der weder Prüfung noch Aufgabe hat. Die Lead-Wächter stehen im Lagezimmer: Kalender leer bei laufender Werbung, Lead ohne Dossier, Lead-Mail "
      + "gescheitert, Meta-Lead ohne Anfrage, ungewöhnlich viele Buchungen oder Leads, keine Vertretung; „Meta-Webhook still“ kommt nur einmal. "
      // E-487 (09.11.2026) mitgezogen: der Ergebnis-Wächter „Lead-Kette“.
      + "Seit dem 09.11. prüft die Lead-Kette, ob beim Lead wirklich etwas ankommt: Willkommens-Mail (nach 30 Minuten), fälliger Nachfass "
      + "(nach 2 Dienststunden) und seine WhatsApp, wenn er Ja gesagt hat (nach 30 Minuten zwischen 8 und 20 Uhr). Hängt etwas, wird es "
      + "rot — und du bekommst eine kurze Mail, einmal je Fall und danach höchstens alle 4 Stunden. "
      // E-487 Nachbesserung (Gutachten, 09.11.2026) mitgezogen: was bei WhatsApp rot, gelb oder gar nicht gemeldet wird.
      // E-556 Runde 2 (Teil N4b, T2): Vorher nur „gescheitert oder wartet auf das Ende einer WhatsApp-Pause“ → nachher auch die
      // Begrüßung bzw. Terminnachricht, die im Team-Modus auf Metas Freigabe der …_v2-Vorlage wartet (gelb statt rot mit Mail).
      // E-556 Runde 3 (09.12.2026, Fund T2-5, Teil C): Vorher gelb, solange die …_v2-Vorlage nicht nutzbar war — auch wenn Meta sie
      // abgelehnt hatte → nachher gelb nur, solange Meta noch nicht entschieden hat (in Prüfung oder noch nicht eingereicht); abgelehnt
      // oder pausiert = rot mit Mail (v2MetaUrteil in server/lib/fiaon-mara-business.ts).
      + "Bei WhatsApp heißt rot: Mara hat es noch nie versucht. Ist eine WhatsApp gescheitert, wartet sie auf das Ende einer "
      + "WhatsApp-Pause oder — wenn jemand aus dem Team statt dir das Erstgespräch führt — auf Metas Freigabe der neuen Vorlage mit "
      + "„_v2“, steht sie gelb da (ohne Mail). Auf Metas Freigabe wartet sie nur, solange Meta über die Vorlage noch nicht entschieden hat: "
      + "Hat Meta sie abgelehnt oder pausiert, wird der Fall rot — mit Mail an dich. Schreibt Mara mit Absicht nicht — STOPP, laut Meta kein WhatsApp, Werbung "
      + "abbestellt —, gibt es keinen Alarm. "
      // 09.11.2026 (E-490 F2–F5) mitgezogen.
      + "Ein NEUER roter Fall kommt sofort per Mail, auch wenn der Alarm schon offen ist; ein WhatsApp-Fall erst, wenn er auch beim "
      + "nächsten Prüflauf (15 Minuten) noch rot ist. Ein kommender Termin ohne Terminnachricht fällt auch bei älteren Anfragen auf "
      + "(bis 60 Tage, wie Maras Takt). Ob eine "
      + "laufende Anzeige noch die alte Formular-Fassung (ohne WhatsApp-Satz) nutzt, fragt der Wächter stündlich bei Meta — als eigener "
      + "gelber Hinweis im Lagezimmer, mit dem Namen der Anzeige. Die Mail sagt dir, welcher Fall NEU ist.",
    tipp: "„Vorschau“ zeigt die Übersicht (auch für einen vergangenen Tag), ohne zu senden. „Stand ableiten“ zeigt einmalig, wo der "
      + "Altbestand nicht zum Cockpit passt — „Anwenden“ schreibt nur mit deinem Go.",
  },
  {
    ziel: ".lm-verbindung",
    titel: "Die Prüfliste zeigt, was bei Meta steht.",
    text: "Jeder Punkt sagt in einem Satz, was fehlt und wo man es einträgt: Zugangswerte in Render, Token, Rechte, Seite, "
      + "Webhook, Abo der Seite, Formulare, WhatsApp. „Verbindung einrichten“ trägt den Webhook bei Meta ein, abonniert die "
      + "Seite und lädt die Formulare — alles mit einem Knopf.",
    tipp: "Die Zugangswerte gehören nur in Render — nie in einen Chat oder eine Mail.",
  },
  {
    ziel: ".lm-messung",
    titel: "Die Messung: Meta erfährt, wer wirklich zahlt.",
    text: "Pixel und Server melden dieselben vier Schritte — Antrag begonnen, Antrag abgeschickt, Zahlung gebucht, "
      + "Startgespräch — und dazu die Stufe des Leads („Antrag fertig“, „hat bezahlt“). Erst damit kann eine Kampagne auf "
      + "zahlende Menschen optimieren statt auf ausgefüllte Formulare. Firmenkunden haben einen eigenen Schalter „Global-Leads“: "
      + "Lead eingegangen, Gespräch geführt, Prüfung gestartet, Vertrag angenommen, erste Zahlung — nur mit der "
      + "Lead-Kennung von Meta. Name, E-Mail und Telefon gehen bei der Website-Messung nur verschlüsselt raus, "
      + "und nur, wenn der Mensch im Cookie-Fenster Marketing erlaubt hat.",
    tipp: "„Probe senden“ mit dem Testcode aus dem Events-Manager zeigt in Sekunden, ob die Leitung steht — ohne die echten Zahlen zu verfälschen.",
  },
  {
    ziel: ".lm-willkommen",
    titel: "Die Begrüßungsmail geht in Sekunden raus.",
    text: "Eine Mail statt der zwei aus Make, gesiezt, mit dem persönlichen Link: Name, E-Mail und Telefon stehen im Antrag "
      + "schon drin. Einschalten erst, wenn in Make der Brevo-Weg gelöscht ist — sonst bekommt der Mensch zwei Begrüßungen.",
    tipp: "„Vorschau“ zeigt die Mail, wie ein bestimmter Lead sie bekäme; der Prüfversand geht an die Testadresse des Mailwerks.",
  },
  {
    ziel: ".lm-rueckstand",
    titel: "Rückstand nachholen.",
    text: "Meta hält jeden Lead 90 Tage bereit. Ein Datum wählen und „Nachholen“ — was fehlt, wird angelegt; wer schon da ist, "
      + "wird nicht doppelt angelegt. Nachgeholte Leads der letzten 14 Tage bekommen eine Begrüßung, die sich für die Verspätung entschuldigt.",
  },
  {
    ziel: ".lm-formulare",
    titel: "Jeder Lead darf eine WhatsApp bekommen.",
    text: "Die Erlaubnis steht im Hinweistext des Formulars — wer absendet, hat ihn gelesen. Ein Pflicht-Kästchen gibt es "
      + "bewusst nicht, es würde die Hälfte der Menschen aussperren. Nur wer ein vorhandenes Kontakt-Kästchen NICHT anhakt "
      + "oder „STOPP“ schreibt, bekommt keine. Ob wirklich eine WhatsApp rausgeht, hängt dann nur noch an der Nummer: "
      + "Festnetz kann kein WhatsApp.",
  },
  {
    ziel: ".lm-leads",
    titel: "Jeder Lead mit seinem Weg.",
    text: "Woher er kam (Meta direkt, nachgeholt, Make, Import), welche Kampagne und Anzeige, Facebook oder Instagram, ob er "
      + "WhatsApp erlaubt hat, ob die Begrüßung rausging, ob er seinen Link geöffnet hat und ob ein Antrag daraus wurde.",
  },
  {
    titel: "Der Wächter meldet Stille.",
    text: "Kommt tagsüber drei Stunden kein Lead, meldet der Webhook nichts mehr oder ist der Zugang abgelaufen, steht oben ein "
      + "Alarm — und in „Meine Liste“ eine Aufgabe mit dem Satz, was zu tun ist.",
  },
];

// WhatsApp-Zentrale (23.09.2026, E-229) — Maras Versand an Kundengruppen.
// E-252 (28.09.2026): ein Satz je Schritt (Entwurf E-250). Meta steht jetzt links in der
// Statuszeile (.wz-status), die Wirkung als Kette (.wz-kette); Rechnung und Stufe stehen
// hinter dem (i) „Wie Meta zählt", die Regel je Gruppe hinter „Wer genau" im Glas.
// „Was Mara getan hat" und der Verlauf bleiben zwei Schritte, damit jeder Scheinwerfer trifft.
export const RUNDGANG_WA_ZENTRALE: RundgangSchritt[] = [
  {
    ziel: ".mara-leiste",
    titel: "Oben: gilt für alle Reiter.",
    // E-261 (Gegenprüfung 29.09.): dazu der WhatsApp-Zustand — dieser Rundgang startet beim Öffnen, nicht der Mail-Rundgang.
    text: "Oben: KI, der WhatsApp-Zustand (Chip „WhatsApp“), „Mara anweisen“ und die Verkaufsleiste gelten für alle Reiter — Geld nach Mara und je Weg, ob er läuft.",
  },
  // E-261 (29.09.2026): Der Chip steht immer da (grün, gelb oder rot) — deshalb mit Ziel.
  {
    ziel: "[aria-controls=\"mara-p-wa\"]",
    titel: "Der Chip „WhatsApp“: die Bremse.",
    text: "Grün heißt: WhatsApp läuft. Kann Meta nicht abbuchen (#131042, zweimal in 60 Minuten), sperrt Meta das Konto oder ist "
      + "der Meta-Zugang abgelaufen (#190), pausiert WhatsApp von selbst — keine Vorlage mehr, auf keinem Weg, und im Lagezimmer steht "
      + "eine rote Zeile in der Ampel (kein Auftrag mehr, E-397). Ein Klick zeigt Zustand, Meta-Qualität und die Fehler der letzten 24 Stunden; dort steht auch "
      + "„WhatsApp wieder aktivieren“.",
    tipp: "Vor dem Aktivieren fragt das System Metas Kontostand ab, ohne eine Nachricht zu schicken — meldet Meta „gesperrt“ "
      + "oder lehnt den Zugang ab, bleibt die Pause.",
  },
  {
    ziel: ".wz-status",
    titel: "Die Statuszeile.",
    text: "Die Statuszeile zeigt, ob die Automatik läuft, was Meta heute frei gibt und ob Kunden warten.",
  },
  {
    ziel: ".wz-kette",
    titel: "Die Wirkung bis zum Geld.",
    text: "Die Wirkung zeigt die Kette bis zum Geld — mit dem nächsten Schritt, wenn Geld fehlt.",
  },
  {
    ziel: ".wz-wen",
    titel: "Wen anschreiben.",
    text: "Links wählst du die Gruppe; leere Gruppen stehen unten und sagen, warum.",
    // 28.09.2026 (E-253) — E-252: hier als Tipp, damit der Schritt ein Satz bleibt
    tipp: "Wer hier gezählt wird, besteht auch die Sperrprüfung beim Senden — dieselbe Regel an beiden Stellen. Eine "
      + "Vertriebssperre zählt nur, wenn der Kunde selbst gesperrt ist; die Marke, die jede zusammengeführte Doppel-Akte "
      + "automatisch trägt, ist keine Sperre des Menschen. Wer „Stopp“ gesagt hat — auf WhatsApp oder als Antwort auf eine "
      + "Mail, auch unter einer Doppel-Akte —, steht in keiner Gruppe.",
  },
  {
    ziel: ".wz-start",
    titel: "Vorlage, Anzahl, Vorschau — dann starten.",
    text: "Rechts in der hellen Fläche: Vorlage, Anzahl, Vorschau, Start — und was die Anzahl begrenzt.",
    // 28.09.2026 (E-253) — E-252: hier als Tipp, damit der Schritt ein Satz bleibt
    tipp: "Bis zu 500 je Versand (schnell wählen: 25, 50, 100, 250 oder alle), nie mehr, als Meta heute noch erlaubt. "
      + "Die Karte darunter zeigt den Stand live: gesendet, übersprungen (mit Grund), entfallen, Restzeit. Ein Neustart des "
      + "Servers unterbricht nur kurz („Kurz unterbrochen — geht gleich weiter“): Der Versand steht in der Datenbank und läuft "
      + "von selbst weiter; durch den Neustart bekommt niemand eine zweite Nachricht. Schreiben Verkaufstakt, Automatik oder "
      + "Begrüßung in derselben Sekunde denselben Menschen an, bekommt nur einer den Platz für heute — der andere lässt ihn aus. "
      + "„Entfallen“ heißt: Der Mensch hat seit dem Start geantwortet, bezahlt oder schon etwas bekommen — er wird dann nicht angeschrieben.",
  },
  // E-261 (29.09.2026): die Bremse — ohne Ziel, der Hinweis steht nur, solange sie greift (Rundgang-Regel 2).
  {
    titel: "Die Bremse: GELB halbiert, ROT stoppt Werbung, Kontofehler hält alles an.",
    text: "Meta bewertet unsere Nummer. Bei GELB schreibt die Automatik nur noch halb so viele an (25 → 13 je Stunde), ein "
      + "Versand von Hand höchstens die Hälfte dessen, was Meta heute frei gibt (die Monatsrate bleibt voll). Bei ROT geht hier "
      + "nur noch die Monatsrate raus — auch keine Termin-Einladung an Leads, das wäre Werbung an viele. Kann Meta nicht abbuchen "
      + "oder sperrt das Konto, pausiert WhatsApp ganz: Dann steht oben ein Hinweis, der Start ist gesperrt, die Automatik "
      + "steht auf „pausiert“, und „WhatsApp wieder aktivieren“ steht im Chip „WhatsApp“ ganz oben.",
    tipp: "Wer heute wegen der Pause keine Vorlage bekam, verliert nichts: Gescheiterte oder gebremste Vorlagen zählen nicht als "
      + "Kontakt — nach dem Aktivieren ist er von selbst wieder dran.",
  },
  {
    ziel: ".wz-automatik",
    titel: "Die Automatik.",
    // E-252: „Auskunft fehlt" ist ankreuzbar, aber aus (Justin, 28.09.) — daher „die angekreuzten".
    text: "Die Automatik schreibt im Takt die angekreuzten Gruppen in deiner Reihenfolge an — alle sechs sind wählbar.",
  },
  {
    ziel: ".wz-mara",
    titel: "Was Mara getan hat — und ob es stimmt.",
    text: "„Was Mara getan hat“ prüft jeden Termin nach.",
  },
  {
    ziel: ".wz-verlauf",
    titel: "Jede Vorlage mit Stand und Weg.",
    text: "Der Verlauf zeigt jede Vorlage mit Stand und Weg.",
  },
];

// ── /chef/s/auskunft (24.09.2026, E-240) — die Bonitätsauskunft verkaufen ─────
// 25.09.2026 (E-241): Trichter, Steuerung mit Kreis und zwei Tagesdeckeln, Liefermodus,
// Protokoll, 14 Tage mit Ziel-Balken und der Zähler der Beschaffung.
// 26.09.2026 (E-243): das Band „Verkauf scharf stellen" mit Rückfrage, das Segment Abbrecher,
// das Fenster Mo–So 07:00–20:30, die WhatsApp-Rangfolge und der Stand der Vorlagen bei Meta.
// E-252 (28.09.2026): ein Satz je Schritt (Entwurf E-250). Das Band ist der Kopf des Glases
// (.ak-steuer), Trichter und 14 Tage sind eine Karte (.ak-detail), die Beschaffung ist der
// Umschalter (.mara-ansicht). Die langen Texte stehen hinter den (i) der Seite — die
// Zahlungserinnerung wortgleich an der Karte „Bestellt, nicht bezahlt".
export const RUNDGANG_AUSKUNFT: RundgangSchritt[] = [
  {
    // E-406 B2 (19.10.2026): Unterlagen — Mara erinnert an fehlende KYC-Unterlagen, wer prüft, alte Prüf-Aufgaben umhängen.
    ziel: '[data-fiaon="mara-unterlagen"]',
    titel: "Unterlagen: Mara erinnert, das Team prüft.",
    text: "Oben drei Zeilen. Erstens: Fehlt bei einem laufenden Paket Ausweis oder Kontoauszug, erinnert Mara den Kunden — höchstens zweimal, "
      + "mit dem Upload-Link ohne Anmeldung. Zweitens: wer die Prüf-Aufgaben bekommt (nie du). Drittens: der Schalter, der die alten "
      + "Prüf-Aufgaben von dir zu dieser Person umhängt — vorher steht die Zahl aus dem Probelauf da.",
    tipp: "„Geprüft“ setzt immer ein Mensch. Was du umgehängt hast, holst du 30 Tage lang zurück — je Lauf oder mit „Alle zurückholen“.",
  },
  {
    ziel: ".mara-ansicht",
    titel: "Verkauf oder Beschaffung.",
    text: "Oben schaltest du zwischen Verkauf und Beschaffung.",
  },
  {
    ziel: ".ak-status",
    titel: "Die Statuszeile.",
    text: "Die Statuszeile hat den einen Schalter für den Verkauf, den Stand der Vorlagen bei Meta und das offene Geld.",
  },
  {
    ziel: ".ak-heute",
    titel: "Heute gegen das Ziel.",
    text: "Die fünf Zahlen sind heute — Ziel 150 Bestellungen am Tag.",
  },
  {
    ziel: ".ak-steuer",
    titel: "Wie verkauft wird.",
    text: "Rechts in der hellen Fläche: ob der Verkauf scharf ist, der Knopf dafür, Kreis, Mengen, Vorlagen, Protokoll.",
  },
  {
    ziel: ".ak-pool",
    titel: "Wer sie noch nicht hat.",
    text: "Links: wer die Auskunft noch nicht hat und — aufklappbar — wer als Nächstes dran ist.",
  },
  {
    ziel: ".ak-offen",
    titel: "Bestellt, nicht bezahlt.",
    text: "Unten das Geld: bestellt, nicht bezahlt — mit der Zahlungserinnerung.",
  },
  {
    ziel: ".ak-rueckstand",
    titel: "Bezahlt, noch nicht geliefert.",
    text: "Darunter, wer bezahlt hat und die Auskunft noch nicht in der Akte hat — da sind wir dran.",
  },
  {
    ziel: ".ak-detail",
    titel: "Zahlen im Detail.",
    text: "„Zahlen im Detail“ zeigt dieselben Stufen je Weg, je Segment oder je Tag.",
  },
];

// ── /chef/s/auskunft-beschaffung (25.09.2026, E-241) — bis zur API kaufen wir sie selbst ─────
// E-252 (28.09.2026): ein Satz je Schritt (Entwurf E-250). Das Glas zeigt immer einen Auftrag
// oder den Leer-Satz — beide tragen .akb-karte, so zeigt der Scheinwerfer nie ins Leere.
// Ampel, Felder und Hochladen erklärt die Karte selbst; die Regeln stehen im Aufklapper.
export const RUNDGANG_AUSKUNFT_BESCHAFFUNG: RundgangSchritt[] = [
  {
    // E-352 (14.10.2026): die Arbeitsliste der Bonitätsauswertung ganz oben.
    // E-364: jeder zahlende Kunde, nicht nur Auskunft-Käufer; „wartet auf den Kartenlink“ zuerst.
    ziel: ".awl",
    titel: "Bonitätsauswertung: wer wartet.",
    text: "Jeder zahlende Kunde und sein Stand. Wer auf den Kartenlink wartet, steht oben — den Link der Partnerbank gibt es erst nach der Bonität. „Akte öffnen“ führt zum Knopf, erstellt wird nur auf Knopfdruck.",
  },
  {
    // E-365 (15.10.2026): Grundlage je Zeile und der Knopf für Altkäufer.
    ziel: ".awl",
    titel: "Bezahlt, im Paket, nicht gekauft.",
    text: "Jede Zeile sagt, worauf die Auswertung beruht: bezahlt (74/149 €), im Paket (der Kartenlink wartet — dann ist sie inklusive) oder nicht gekauft. Entwickelt wird nur für bezahlt und im Paket; „Nicht gekauft · anbieten“ ist ein eigener Filter — dort bietest du sie in der Akte an. „Käufer um Unterlagen bitten“ schickt Käufern, die nie um Ausweis und Kontoauszug gebeten wurden, einmal den Upload-Link.",
  },
  {
    ziel: ".akb-status",
    titel: "Der Lieferweg.",
    text: "Oben der Lieferweg — die eine Stelle dafür, auch für den Verkauf.",
  },
  {
    ziel: ".akb-zahlen",
    titel: "Welche Aufträge du siehst.",
    text: "Links wählst du, welche Aufträge du siehst; die Zahlen sind zugleich die Filter.",
  },
  {
    ziel: ".akb-karte",
    titel: "Der Auftrag.",
    text: "Rechts steht immer ein Auftrag oder der Satz, dass nichts offen ist: Ampel, Warnungen, Daten zum Bestellen, Hochladen.",
  },
  {
    ziel: ".akb-regeln",
    titel: "Die Regeln der Beschaffung.",
    text: "Die Regeln der Beschaffung stehen links unten zum Aufklappen.",
  },
  {
    // E-IT-D (08.10.2026, 4a): Rückstand liefern, Wache, benannte Verantwortung.
    ziel: "[data-akb-sammel]",
    titel: "Den Rückstand liefern.",
    text: "„Auftragsbestätigung an alle offenen senden“ stellt bezahlte Aufträge ohne Bestätigung auf den Datenkopie-Weg und schickt "
      + "jedem Kunden den Link — höchstens einmal in 72 Stunden. Daneben: wer verantwortlich ist (bekommt die Aufgaben der "
      + "Liegezeit-Wache, auch „Link nie zugestellt“) und die Wache von Hand. Was sich erledigt hat (Kunde bestätigt, "
      + "Auskunft geliefert), schließt die Wache selbst.",
  },
];

// ── /chef/s/mara?reiter=social (06.10.2026, E-294) ──────────────────────────
// Justin: „unser Content … muss auch auf der Plattform eine Seite haben, mit Termin,
// Post, Plattform, Texten … dass man auch echt was machen kann von dort aus."
// Drei Rundgänge, weil die Ziele nur in der offenen Unteransicht stehen:
// Plan (.so-heute, [data-so-filter], [data-so-woche], [data-so-plan]),
// Vorschau ([data-so-regler], [data-so-raster]) und Post-Detail (.so-handy,
// [data-so-aktionen], [data-so-texte], [data-so-dateien], [data-so-checkliste]).
export const RUNDGANG_SOCIAL_PLAN: RundgangSchritt[] = [
  {
    ziel: "[data-so-heute]",
    titel: "Heute zu posten.",
    text: "Oben steht, was heute dran ist — egal, welche Woche du gerade blätterst —, und der Countdown bis zum nächsten Termin. "
      + "„#1“, „#2“ … ist die Reihenfolge beim Posten, damit das Raster stimmt. „Post öffnen“ führt direkt ins Post-Detail — "
      + "dort kopierst du Texte, sicherst die Dateien und meldest den Post nach dem Hochladen als veröffentlicht.",
    tipp: "Claude spielt die Posts fertig ein; sie kommen immer als „Zur Freigabe“. Die Zahl am Reiter „Social“ zählt genau diese.",
  },
  // Prüfung 06.10.2026: „Zurück an Claude“ ehrlich — Claude liest die Notiz in Scheibe 1 nicht selbst.
  {
    ziel: "[data-so-bei-claude]",
    titel: "Liegt bei Claude.",
    text: "Posts, die du mit „Zurück an Claude“ zurückgegeben hast, stehen hier mit deiner Notiz. Claude sieht das noch nicht von selbst — "
      + "sag Claude in der Social-Sitzung Bescheid. Die neue Fassung kommt dann wieder als „Zur Freigabe“.",
  },
  {
    ziel: "[data-so-filter]",
    titel: "Filter: Kanal, Marke, Status.",
    text: "Grenzt den Plan ein — zum Beispiel nur „Zur Freigabe“, um alles Offene am Stück zu prüfen, oder nur FIAON Global. "
      + "Verworfene stehen nur, wenn du sie im Status-Filter wählst. Passt nichts, steht „Kein Post passt zum Filter“ mit „Filter zurücksetzen“.",
  },
  {
    ziel: "[data-so-woche]",
    titel: "Woche oder Monat.",
    text: "Mit den Pfeilen blätterst du, „Heute“ springt zurück. Darunter warnt die Planprüfung: zwei Reels zur selben Zeit, "
      + "ein Termin vorbei, aber noch nicht freigegeben, und Lücken ohne Post (zusammengefasst). Im Monat zeigt „+5“ die Woche dieses Tages.",
  },
  {
    ziel: "[data-so-plan]",
    titel: "Jede Karte ein Post.",
    text: "Reihenfolge (#1 …), Uhrzeit (oder „ganztags“, wenn keine feste Zeit geplant ist), Format, Titel, Vorschaubild, Kanäle und der Status-Punkt: "
      + "gelb wartet auf dich, blau ist freigegeben, grün ist online. „Wort-Check rot“ heißt: der Wort-Check hat etwas gefunden; "
      + "„KI“ heißt: KI-Kennzeichnung nötig. Ein Klick öffnet den Post, „Zurück“ bringt dich wieder zu dieser Karte.",
    tipp: "Am großen Bildschirm ziehst du eine Karte auf einen anderen Tag, um sie zu verschieben — die Uhrzeit bleibt. "
      + "Am Handy verschiebst du im Post-Detail.",
  },
];

export const RUNDGANG_SOCIAL_POST: RundgangSchritt[] = [
  {
    ziel: ".so-handy",
    titel: "So sieht es in der App aus.",
    text: "Links das Handy mit der echten Vorschau aus den eingespielten Dateien: Karussell zum Wischen (oder Ziehen mit der Maus, "
      + "Pfeiltasten), Reel zum Abspielen mit Ton und „Titelbild“, die Caption mit „… mehr“ wie bei Instagram.",
  },
  {
    ziel: "[data-so-aktionen]",
    titel: "Was jetzt? Die Knöpfe.",
    text: "„Freigeben“ gibt den Post frei — ist der Wort-Check rot, ist der Knopf gesperrt; nur der Inhaber kann mit Grund "
      + "„Trotzdem freigeben“, das steht dann im Verlauf. „Zurück an Claude“ verlangt, was anders sein soll, und legt den Post "
      + "als Entwurf mit deiner Notiz ab (im Plan unter „Liegt bei Claude“) — Claude liest das noch nicht selbst, sag in der "
      + "Social-Sitzung Bescheid. „Verschieben“ ändert Tag und Uhrzeit. „Verwerfen“ geht nur mit Grund.",
    tipp: "Gibt es eine neue Fassung von Claude, kommt der Post wieder zur Freigabe — nie still überschrieben.",
  },
  {
    ziel: '[data-so-knopf="veroeffentlicht"]',
    titel: "Als veröffentlicht melden.",
    text: "Nach dem Posten in der App: je Kanal den Link zum Beitrag einfügen — Datum und Uhrzeit setzt das System. "
      + "Braucht der Post eine KI-Kennzeichnung, ist der Haken „KI-Info“ in der Checkliste Pflicht, sonst bleibt das Feld gesperrt. "
      + "Den Link vorher prüfen: Ändern geht hier noch nicht.",
  },
  {
    ziel: "[data-so-website]",
    titel: "Auf der Website zeigen.",
    text: "Der Schalter holt den Post in das Instagram-Handy auf fiaon.com (Startseite, Privatkunden, Business, passende Ratgeber). "
      + "Gezeigt wird er erst, wenn er auf Instagram als veröffentlicht gemeldet ist (mit Link) und sein Plantag erreicht ist — "
      + "das Handy zeigt nur, was wirklich auf Instagram steht. Die Zeile darunter sagt, warum ein Post noch nicht zu sehen ist.",
    tipp: "Beim ersten „Als veröffentlicht melden“ für Instagram geht der Schalter von selbst an. Beim Einschalten rechnet der "
      + "Browser kleine Web-Bilder; geöffnete Seiten zeigen eine Änderung nach spätestens fünf Minuten.",
  },
  {
    ziel: "[data-so-texte]",
    titel: "Texte: kopieren und zählen.",
    text: "Caption, Hashtags, erster Kommentar und Alt-Text haben je einen Knopf „Kopieren“. Darunter die Zeichen je Kanal "
      + "(Instagram 2.200, LinkedIn 3.000, TikTok 2.200) — rot heißt zu lang für diesen Kanal. Am Handy steht neben der Caption "
      + "„In Fotos sichern“: alle Folien (bzw. Reel und Titelbild) in Reihenfolge ins Teilen-Blatt, von dort in Fotos — Instagram wählt aus Fotos.",
  },
  {
    ziel: "[data-so-dateien]",
    titel: "Dateien: einzeln oder als ZIP.",
    text: "Jede Datei heißt beim Laden nach ihrer Folie, das ZIP liegt in Upload-Reihenfolge — so lädst du in der App in der richtigen Reihenfolge hoch. "
      + "Am Handy ist „In Fotos sichern“ der schnellere Weg; Laden und ZIP landen dort in der Dateien-App.",
  },
  {
    ziel: "[data-so-checkliste]",
    titel: "Checkliste und KI-Kennzeichnung.",
    text: "Je Kanal das, was beim Hochladen gern vergessen wird: Titelbild, „Auch auf Facebook teilen“, Musik aus der Bibliothek, "
      + "Link in den ersten Kommentar. Oben steht, ob eine KI-Kennzeichnung nötig ist (Art. 50 KI-VO) — „Ändern“ setzt Ja/Nein mit Grund. "
      + "Abschalten darf nur der Inhaber (Grund mindestens 10 Zeichen), und nie, solange Claudes meta.json „nötig“ sagt. "
      + "Ist der Post schon freigegeben, geht er mit jeder Änderung zurück zur Freigabe.",
  },
];

export const RUNDGANG_SOCIAL_VORSCHAU: RundgangSchritt[] = [
  {
    ziel: "[data-so-raster]",
    titel: "Das Profil wie in der App.",
    text: "Das Raster schneidet jeden 4:5-Beitrag auf 3:4 aus der Mitte — so zeigt Instagram das Profil seit 2025. "
      + "Reels zeigen ihr Titelbild, Karussells das Mehrfach-Zeichen. Neueste oben links. Vorgabe ist „Wie in der App“: randlos, ohne Rahmen und Datum.",
  },
  // Prüfung 06.10.2026: EIN Raster @fiaon.ltd — FIAON und Global gemischt, wie es online steht.
  {
    ziel: "[data-so-konto]",
    titel: "Ein Konto, ein Raster.",
    text: "„@fiaon.ltd (alles, was dort erscheint)“ ist das echte Profil: FIAON- und Global-Posts in der Reihenfolge, in der sie online gehen. "
      + "„nur FIAON“ und „nur Global“ sind Filter darauf — für das echte Schachbrett immer das ganze Konto prüfen.",
    tipp: "Ein eigenes Konto @fiaon.global gibt es noch nicht. Sobald es angelegt ist, zeigt „nur Global“ dessen eigenes Raster.",
  },
  {
    ziel: "[data-so-regler]",
    titel: "Der Zeitregler.",
    text: "„In 7 Tagen“ und „In 30 Tagen“ stellen alles Geplante schon ins Raster. So siehst du das Schachbrett aus hellen und dunklen "
      + "Kacheln, bevor es entsteht. „Mit Markierungen“ zeigt je Kachel einen kleinen Punkt (blau geplant, gelb wartet auf Freigabe) und das Datum. "
      + "Ein Tipp öffnet den Post.",
  },
];

// ── /chef (Lagezimmer) — „Mara heute“ und „Aufgaben & Ampel“ (E-406 B3, 19.10.2026) ─────────────────────
// E-409 × E-406 (20.10.2026): „Mara heute“ ist im Lagezimmer eine kurze Zusammenfassung — alles Weitere (Chips,
// Gelb mit Rückgängig, wo jemand hängt) steht in KI-Team › Heute. Ziele: .mh-block, .al-block (E-397).
export const RUNDGANG_LAGEZIMMER: RundgangSchritt[] = [
  {
    ziel: ".mh-block",
    titel: "„Mara heute“ in einer Zeile.",
    text: "Was Mara heute selbst erledigt hat, Geld heute, offene Entscheidungen und Gelbes. "
      + "„Mehr“ führt zu KI-Team › Heute — dort stehen die Einzelheiten und „Rückgängig“.",
    tipp: "Geld heute kommt aus derselben Quelle wie überall im Chefbüro (gebucht, nicht gemeldet).",
  },
  {
    ziel: ".al-block",
    titel: "Aufgaben & Ampel.",
    text: "System-Alarme und Termintreue als Ampel, „heikel neu“ und Woche für Woche: neu gegen erledigt. Meldungen sind keine "
      + "Aufgaben mehr — sie gehen von selbst aus, wenn alles wieder gut ist.",
    // E-476 Scheibe 5 (05.11.2026) mitgezogen: die Lead-Wächter.
    tipp: "Seit dem 05.11. gibt es die Lead-Wächter: Kalender leer, während die Global-Werbung läuft; ein Lead seit über 10 Minuten "
      + "ohne Dossier; eine Lead-Mail gescheitert oder nicht zugestellt. „Meta-Webhook still“ ist ein bekannter Zustand — einmal gelb, nicht täglich. "
      // E-487 (09.11.2026) mitgezogen: die Lead-Kette.
      + "Seit dem 09.11. dazu die Lead-Kette: Willkommens-Mail, Nachfass oder WhatsApp hängt bei einem Lead — rot, mit einer Mail an dich. "
      // E-487 Nachbesserung (Gutachten, 09.11.2026) mitgezogen.
      // E-556 Runde 2 (Teil N4b, T2): dazu die WhatsApp, die im Team-Modus auf Metas Freigabe der …_v2-Vorlage wartet — auch nur gelb.
      // E-556 Runde 3 (09.12.2026, Fund T2-5, Teil C): gelb nur, solange Meta die Vorlage noch prüft — abgelehnt oder pausiert = rot mit Mail.
      + "Eine gescheiterte WhatsApp ist nur gelb, ebenso eine, die auf Metas Freigabe der neuen Vorlage mit „_v2“ wartet (wenn jemand aus "
      + "dem Team statt dir das Erstgespräch führt) — lehnt Meta die Vorlage ab oder pausiert sie, wird daraus rot mit Mail; STOPP oder "
      + "„kein WhatsApp“ meldet sie gar nicht.",
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// E-409 (19.10.2026): DER RAUM „KI-TEAM“ — Heute · Aras · Werkzeuge · Qualität · Einstellungen & Kasse
// Justin: „ein eigener Bereich (wie ein Labs, einfach geil gemacht) für ALLE KI-Mitarbeiter — Mara und ARAS — in dem
// wir ins Detail steuern können, mit allen Sachen, die auch wirklich funktionieren.“ Ein Satz je Schritt; bedingte
// Elemente (Aras erst nach der Anbindung) ohne `ziel`.
// ═══════════════════════════════════════════════════════════════════════════
export const RUNDGANG_KI_HEUTE: RundgangSchritt[] = [
  {
    ziel: "[data-ki=\"buehne\"]",
    titel: "Mara und Aras — ein Tag.",
    text: "Links Mara (selbst erledigt, Mails, WhatsApps, offene Entscheidungen), rechts Aras (gewählt, Gespräche, Zusagen, Kosten). Der Not-Aus hält ALLE Mara-Wege in einem Zug an — auch Nachfassen, Raten-Mail, Anliegen, Nacharbeit und Unterlagen — und Aras mit seinem eigenen Not-Aus (laufende Gespräche enden mit einem Abschiedssatz).",
    tipp: "„Wieder an“ fragt vorher und stellt genau den Stand von vor dem Not-Aus her — was vorher aus war, bleibt aus, auch bei Aras.",
  },
  {
    titel: "Aras erscheint, sobald er verbunden ist.",
    text: "Bis der Telefon-Kern (E-408) angebunden ist, steht hier „Aras ist noch nicht verbunden“ — die Zahlen füllen sich dann von selbst.",
  },
  {
    ziel: "[data-ki=\"karten\"]",
    titel: "Was dich braucht.",
    text: "Maras Karten des Tages (Geld/Recht zuerst) und die Karten von Prüf-Mara. Der blaue Knopf ist die Empfehlung — ein Klick, erledigt. „Später“ legt die Karte drei Tage weg.",
  },
  {
    ziel: "[data-ki=\"kosten\"]",
    titel: "Kosten heute, je Dienst.",
    text: "KI-Kosten aller Dienste in echten Dollar (wie auf der OpenAI-Rechnung) und das Telefon in Euro (geschätzt) — der Balken zeigt, wie viel vom Tagesdeckel verbraucht ist.",
    tipp: "Gesamtdeckel, Anteile und Deckel ändern: Einstellungen & Kasse.",
  },
  {
    ziel: "[data-ki=\"mara-heute\"]",
    titel: "Mara heute — dieselben Zahlen wie im Lagezimmer.",
    text: "Je Art ein Chip mit Link, Maras Aufräum-Vorschläge und wo im Team etwas hängt. Darunter „Gelb — 24 Stunden“: Termine, Angaben und Mail-Entwürfe nimmst du mit einem Klick zurück.",
    tipp: "Wo Zurücknehmen nicht sicher geht (die Nachricht ist raus), steht das ehrlich daneben.",
  },
  {
    ziel: "[data-ki=\"pruef\"]",
    titel: "Prüf-Mara.",
    text: "Wie viele Stichproben die zweite KI heute geprüft hat und was auffiel — Mitarbeiter prüfen nichts gegen.",
  },
];

// Cockpit-Umbau (20.10.2026, Justin: „total unübersichtlich … viel cleaner“): EIN Rundgang für die ganze Seite (der frühere
// Probe-Rundgang ist hier aufgegangen), neuer Merker „aras-cockpit“ — Justin sieht ihn nach dem Umbau einmal. Zuerst die
// Probe (Justin: Aras an EINEM Ort, die Probe ist das Wichtigste), dann Cockpit, Live (nur während eines Gesprächs, ohne
// Ziel), die Reiter. Ziele über data-ki / data-ki-reiter / data-ap (ChefKiAras.tsx, ArasCockpit.tsx, ChefArasProbe.tsx).
export const RUNDGANG_ARAS: RundgangSchritt[] = [
  {
    ziel: "[data-ki-reiter=\"probe\"]",
    titel: "Probe: hier hörst du ARAS.",
    text: "„Mich anrufen“ — ARAS ruft nur deine Nummer an. Danach gibst du Daumen hoch oder runter, darunter stehen dein Feedback, der Ton und die Stimmen.",
    // E-458 (29.10.2026) mitgezogen: am Nachmittag „ARAS darf JEDEN im System anrufen, braucht kein eigenes Kreuz“.
    tipp: "Kunden ruft sie erst an, wenn du „ARAS wählt“ einschaltest UND die Ausbaustufe mindestens 1 ist — und dann alle, bei denen sie darf: Kunden mit Vertrag, gebuchte Termine, die Erinnerung vor jedem Global-Gespräch und jeden mit „Ja zum Anruf“ (Karte „Wen ARAS anruft“ unter „Als Nächstes“).",
  },
  {
    ziel: "[data-ki=\"cockpit\"]",
    titel: "Oben: was ARAS gerade tut.",
    text: "Ein Satz sagt es („ARAS ruft gerade niemanden an“), daneben Stufe, Kunden an/aus und die Kosten von heute. „Leerlauf“: kein neues Gespräch. „Not-Aus“: sofort stoppen (fragt kurz nach).",
    tipp: "Vor einem Deploy: Leerlauf an — ein laufendes Gespräch endet dann ganz normal.",
  },
  {
    titel: "Live erscheint nur während eines Gesprächs.",
    text: "Dann wächst die Leiste oben: wer, wie lange, der Text live als Sprechblasen, „Übernehmen“ (in dein Softphone) und „Auflegen“. Legt jemand auf, ist der Kasten nach wenigen Sekunden weg.",
  },
  {
    // Ohne Ziel: Die Karte steht nur im Reiter „Probe“ (bedingt sichtbar → kein Scheinwerfer ins Leere, AGENTS.md).
    titel: "Mich anrufen.",
    text: "Nummer, Gesprächsart (z. B. „Anruf-Wunsch“ oder „Erinnerung vor Gespräch“) und Stimme wählen, dann der große Knopf. Das Gespräch siehst du oben live.",
    tipp: "Teste die schweren Fälle: unterbrich sie, schweig drei Sekunden, sag „Nein“ zur Aufzeichnung, frag „Sind Sie ein Mensch?“.",
  },
  {
    ziel: "[data-ki-reiter=\"anrufe\"]",
    titel: "Anrufe: jedes Gespräch in Klartext.",
    text: "Tag im Kalender wählen, filtern (Probe, Kunden, Daumen runter). Ein Klick öffnet die Details: Zusammenfassung, das Gespräch als Sprechblasen (nur nach Ja zur Aufnahme), was ARAS erledigt hat und das Urteil von Prüf-Mara.",
  },
  {
    ziel: "[data-ki-reiter=\"ergebnisse\"]",
    titel: "Ergebnisse: was die Gespräche gebracht haben.",
    text: "Je Gesprächsart und Tag: Anrufe, erreicht, Zusagen, Zahlungen binnen 48 Stunden, Aufgaben für dich (z. B. „Karte nicht erhalten“), Kündigungen und Beschwerden. Jede Zahl ist ein Knopf — darunter stehen genau die Gespräche dazu.",
    tipp: "„mit Probe“ zählt deine Probeanrufe unter der gespielten Gesprächsart mit.",
  },
  {
    ziel: "[data-ki-reiter=\"warteschlange\"]",
    titel: "Als Nächstes: wer dran ist.",
    // E-458 (29.10.2026): oben die Karte „Wen ARAS anruft“.
    text: "Oben die Karte „Wen ARAS anruft“: welche Gesprächsarten an sind — in zwei Gruppen, „Mit Termin, Gesprächsbuchung oder Ja zum Anruf“ und „Kunden mit Vertrag“; ein Klick schaltet —, wer mit schriftlichem „Ja zum Anruf“ wartet (und warum jemand nicht dran ist), die Erinnerungen vor Global-Gesprächen und die Rückrufe, die Mara „bei ARAS“ einträgt. Darunter die Warteschlange: je Person „Jetzt“, „Verschieben“ oder „Entfernen“; „Jetzt auffüllen“ holt Fällige sofort aus den Akten.",
    tipp: "Gewählt wird nur, was die Ausbaustufe erlaubt — in Stufe 0 bleibt die Warteschlange leer, und Mara bietet ARAS noch nicht an.",
  },
  {
    ziel: "[data-ki-reiter=\"plan\"]",
    titel: "Tagesplan: wann sie wen anruft.",
    text: "Je Stunde geplant und erreicht, die Mengen je Gesprächsart und sonntags ein Lernvorschlag — nur zum Lesen.",
  },
  {
    ziel: "[data-ki-reiter=\"stufe\"]",
    titel: "Ausbaustufe: wie weit ARAS schon darf.",
    text: "Vier Stufen von „nur Probe“ bis „Voll“ und die Ampel der letzten 14 Tage. Nach grünen Tagen geht sie von selbst eine Stufe hoch (nur mehr Menge, nie Interessenten), bei Rot sofort eine zurück — dann bekommst du eine Karte.",
    tipp: "Aus Stufe 0 schaltest nur du — „Stufe ändern“ führt zum Schalter.",
  },
  {
    ziel: "[data-ki-reiter=\"einstellungen\"]",
    titel: "Einstellungen: die übrigen Schalter.",
    text: "In vier Gruppen: An und aus · Wen und wann · Was ARAS sagt · Technik. Ton, Stimme, deine Nummer und den Tagesdeckel stellst du im Reiter „Probe“ ein.",
  },
];

export const RUNDGANG_KI_WERKZEUGE: RundgangSchritt[] = [
  {
    ziel: "[data-ki=\"buehne\"]",
    titel: "Drei Stufen, eine Ampel.",
    text: "Grün: macht es allein. Gelb: macht es, und es steht danach in „Heute“. Rot: macht es nicht selbst — jede Zeile sagt, was dann passiert (Karte an dich oder weggelassen). Geld, Erstattung, Storno, Vertrag, Lastschrift sind fest rot.",
    tipp: "Das ist die einzige Ampel — der Chip „Ampel“ im Mara-Steuerpult führt hierher.",
  },
  {
    ziel: "[data-ki=\"mara\"]",
    titel: "Maras Werkzeuge.",
    text: "Je Werkzeug klickst du die Stufe — nur Stufen, die der Server wirklich durchsetzt, sind klickbar. Rot wirkt beim nächsten Werkzeug-Ruf (WhatsApp, Postfach, Aufträge). Kündigung annehmen und Werbesperre sind fest grün.",
    tipp: "Ist die Ampel einmal nicht lesbar, gilt die strengste Stufe — nie „grün aus Versehen“.",
  },
  {
    ziel: "[data-ki=\"aras\"]",
    titel: "Aras’ Werkzeuge.",
    text: "Erscheinen, sobald der Telefon-Kern angebunden ist: Akte nachsehen, Zahlungslink, Zusage, Rückruf, Ratenpause (gelb), Übergabe, Sperre.",
  },
];

export const RUNDGANG_KI_QUALITAET: RundgangSchritt[] = [
  {
    ziel: "[data-ki=\"buehne\"]",
    titel: "Prüf-Mara: die zweite KI prüft die erste.",
    text: "Alle zwei Minuten zieht sie Stichproben aus Maras Mails und WhatsApps (Quote je Kanal) und prüft jeden Aras-Anruf: Wortwand, Ton, Limit, Druck, Lastschrift, KI-Hinweis, Aufnahme nur nach Ja. Nur Auffälliges wird eine Karte.",
    tipp: "Keine Mitarbeiter-Pflicht — niemand im Team muss gegenlesen.",
  },
  {
    ziel: "[data-ki=\"jetzt\"]",
    titel: "Jetzt prüfen.",
    text: "Startet einen Lauf sofort, statt auf den Takt zu warten.",
  },
  {
    ziel: "[data-ki=\"quote\"]",
    titel: "Fehlerquote je Werkzeug und Spielart.",
    text: "7, 28 oder 90 Tage. Unter 2 % über vier Wochen schlägt die Seite „gelb → grün“ vor — nur ein Satz, du entscheidest unter Werkzeuge.",
  },
  {
    ziel: "[data-ki=\"befunde\"]",
    titel: "Die Befunde.",
    text: "Je Zeile das Urteil, der Kanal, die Punkte (rot = harte Regel, gelb = Hinweis). Bei Auffälligem: „In Ordnung“, „Mara/Aras anweisen“ (der Hinweis wandert in die Hausanweisung) oder „Person für Aras sperren“.",
  },
];

// E-458 (29.10.2026): die ehrliche KI-Kasse — echte Dollar, Gesamtdeckel, Töpfe mit Anteil, Vorrang für Antworten,
// Nachhol-Bremse, Modell je Aufgabe. Töpfe und Modelle erscheinen erst mit Daten — ohne sie steht die Karte mittig.
export const RUNDGANG_KI_EINSTELLUNGEN: RundgangSchritt[] = [
  {
    ziel: "[data-ki=\"kasse\"]",
    titel: "Die Kasse — echte Dollar.",
    text: "Oben: was die KI heute gekostet hat, in Dollar wie auf der OpenAI-Rechnung, gegen den Gesamtdeckel (Vorgabe 55 $ je Tag, ab 0 Uhr Berliner Zeit). Daneben steht, ob die Kasse gerade bremst.",
    tipp: "Bis 29.10. rechnete die Anzeige rund 3,3-mal zu billig — die alten Tage sind mit den echten Preisen nachgerechnet.",
  },
  {
    ziel: "[data-ki=\"kasse-toepfe\"]",
    titel: "Jeder Bereich hat seinen Topf.",
    text: "B2B-Neukunden bekommen 75 %, Antworten an Menschen 10 %, Privat-Mails und Haus je 5 %, dazu 5 % Reserve. Ist ein Topf leer, wartet dieser Bereich bis 0 Uhr — die Arbeit bleibt liegen und läuft dann weiter, nie geht etwas Falsches raus.",
    tipp: "Antworten an Menschen haben Vorrang: Sie dürfen über ihren Topf hinaus, bekommen die Reserve und was die anderen übrig lassen.",
  },
  {
    ziel: "[data-ki-schalter=\"ki_kasse_nachhol_je_stunde\"]",
    titel: "Die Nachhol-Bremse.",
    text: "Nach einer KI-Pause holt Mara nach — früher fraß diese Welle das frische Guthaben in 20 Minuten. Jetzt gilt 6 Stunden lang: höchstens 8 $ je Stunde, in der ersten halben Stunde nur Antworten an Menschen.",
  },
  {
    ziel: "[data-ki-schalter=\"ki_kasse_anteile\"]",
    titel: "Anteile ändern.",
    text: "Fünf Zahlen, zusammen 100 %, dann OK. Gesamtdeckel und Bremse stehen darüber; die alten Deckel je Dienst bleiben als Notbremse.",
  },
  {
    ziel: "[data-ki=\"kasse-modelle\"]",
    titel: "Modell je Aufgabe.",
    text: "Texte an Kunden bleiben auf gpt-5.5. Wo kein Kunde mitliest (Einordnen, Ratgeber), kannst du ein günstigeres Modell wählen.",
  },
  {
    ziel: "[data-ki=\"gruppe-mara_mail\"]",
    titel: "Jeder Schalter wirkt.",
    text: "Hier steht nur, was einen Setzer und einen Leser im Code hat — ein Satz je Schalter, Vorgabe und Grenze im Tooltip. Speichern geht über den Weg, der den Schalter schon immer schreibt.",
    tipp: "Die Mail-Aktion und das Postfach haben ihre eigenen Setzer; WhatsApp an/aus, Nachfassen und die Deckel sind hier zum ersten Mal bedienbar.",
  },
  {
    ziel: "[data-ki=\"gruppe-leitplanken\"]",
    titel: "Leitplanken.",
    text: "Prüf-Mara an/aus und die Prüfquote je Kanal, die Empfänger-Bremse, der Anruf-statt-Mahnung-Tag und die Termine auf deiner Buchungsseite.",
  },
  {
    ziel: "[data-ki=\"protokoll\"]",
    titel: "Wer hat was geschaltet.",
    text: "Jede Schaltung im Chef-Protokoll (wer, wann, welcher Schalter) und darunter Maras und Aras’ Ereignisse der letzten sieben Tage.",
  },
];

// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › BESUCHER (E-454, 28.10.2026) — eigene Messung, Google, Clarity.
// Ziele nur auf Teile, die immer stehen (Leiste, #google, .bz-clarity); Kacheln und
// Listen erscheinen erst mit Daten — die Karten dazu stehen mittig (fiaon-rundgang-pflege).
// ═══════════════════════════════════════════════════════════════════════════
export const RUNDGANG_BESUCHER: RundgangSchritt[] = [
  {
    titel: "Besucher: wer kommt — und was daraus wird.",
    text: "Oben die eigene Messung ohne Cookies, darunter die Zahlen von Google und die Ärgernisse aus Clarity.",
  },
  {
    ziel: ".bz-leiste",
    titel: "Zeitraum und Filter.",
    text: "Zeitraum wählen, Vergleich an oder aus. Jede Zeile einer Liste filtert die ganze Seite; der Filter steht dann hier oben, ein Klick löst ihn.",
  },
  {
    ziel: "#google",
    titel: "Google: Klicks, Impressionen, Position.",
    text: "Die letzten 28 Tage aus der Search Console, verglichen mit den 28 davor. Kommt jeden Morgen ab 5 Uhr von selbst. Fehlt der Zugang, steht es hier.",
    tipp: "„Jetzt abrufen“ holt sofort neu — Geschäftsführung und Inhaber, höchstens alle 10 Minuten.",
  },
  {
    // E-530 B2 (25.11.2026): ehrliche Klick-Zahlen.
    titel: "Klicks ohne Marke.",
    text: "Die große Zahl: Klicks aus sichtbaren Suchen ohne „fiaon“ und ohne deinen Namen, auf den Global-Seiten. Daneben, wie viele Global-Klicks anonym sind — Google zeigt diese Suchen nicht. Darunter Marke, Name, ohne Marke, anonym und Global gegen Privat.",
    tipp: "Ganz unten: Impressionen für deinen Namen und ein Punkt für feste Suchwörter — gelb ab 1, rot ab 10 in 28 Tagen.",
  },
  {
    titel: "Fast auf Seite 1.",
    text: "Suchanfragen auf Platz 8 bis 20: Hier bringt eine bessere Seite am schnellsten neue Besucher. Ein Klick zeigt die Google-Suche dazu.",
  },
  {
    titel: "Neu bei Google, noch nicht bei Google.",
    text: "Jeden Tag prüft der Lauf bis zu 400 Adressen aus der Sitemap — die am längsten ungeprüften zuerst, jede spätestens nach 7 Tagen. Daneben, wie viel sich seit dem genannten Tag verändert hat (meist eine Woche), „überfällig“ (soll 0 sein) und die Gründe laut Google. Ein Klick öffnet die Prüfung in der Search Console.",
  },
  {
    // E-530 B4 (25.11.2026): IndexNow mit Protokoll.
    titel: "IndexNow (Bing).",
    text: "Ganz unten: wann zuletzt an Bing gemeldet wurde, wie viele Adressen und ob Bing sie angenommen hat. „Offen“ = Seiten, die beim nächsten Start rausgehen — nach einer Ablehnung erst nach einer Pause.",
  },
  {
    ziel: ".bz-clarity",
    titel: "Ärgernisse aus Clarity.",
    text: "Wut-Klicks, tote Klicks und Fehler je Seite. „Als Aufgabe“ legt den Befund ins TODO-Brett.",
  },
];

// E-487 (09.11.2026): Chefbüro › Mailwerk — bis heute ohne Rundgang; mit der Karte „Ihr Vorsorge-Überblick“ (Justins Knopf
// für Maras Mail) erklärt sich der Raum selbst. Ziele: .cm-weg, [data-mailwerk-vorsorge], .mv-kreise, .mv-tun, .cm-takte,
// .cm-laeufe, .cm-tab (ChefMailwerk.tsx, MailwerkVorsorge.tsx).
export const RUNDGANG_MAILWERK: RundgangSchritt[] = [
  {
    titel: "Das Mailwerk.",
    text: "Hier siehst und steuerst du jede Mail des Hauses: über welchen Weg sie geht, wie oft die Automatik schreibt, ob die Läufe laufen — und jede Vorlage zum Ansehen und Testen.",
  },
  {
    ziel: ".cm-weg",
    titel: "Versandweg und Testadresse.",
    text: "„Direkt“ schickt die Vorlagen aus dem Quelltext über Brevo, „Make“ ist die Notbremse. Rechts die Testadresse: Dorthin gehen alle Prüfversände — nie an Kunden.",
  },
  {
    ziel: "[data-mailwerk-vorsorge]",
    titel: "Die Terminseite: Justins Knopf.",
    text: "Maras Einladung an zahlende Kunden in Deutschland: ein persönlicher Link, dort Themen antippen und selbst einen Termin beim Vorsorge-Partner buchen, nach sieben Tagen höchstens eine Erinnerung. Ohne Justins Freigabe geht keine einzige Mail raus — „Freigeben“ kann nur der Inhaber drücken.",
    tipp: "Erst „Vorschau ansehen“ und „Prüfversand“ — dann freigeben. „Anhalten“ stoppt sofort, auch mitten im Lauf, und darf auch die Geschäftsführung.",
  },
  {
    ziel: ".mv-kreise",
    titel: "Drei Kreise.",
    text: "Grün: Kunden, bei denen der Widerspruchs-Hinweis schon im Antrag stand. Grün + Gelb: alle zahlenden, ungekündigten Kunden in Deutschland ohne Sperre. Alle zahlenden Kunden: dazu, wer eine überfällige Rate hat. Die große Zahl ist, wer die Mail noch nicht hat — je Mensch gibt es genau eine.",
  },
  {
    ziel: ".mv-tun",
    titel: "Vorschau, Prüfversand, Freigeben.",
    text: "Die Vorschau zeigt die echte Mail des Nächsten im Kreis und sendet nie. Der Prüfversand geht nur an die gespeicherte Testadresse und trägt den Beispielnamen Max Mustermann — Knopf und Abmeldelink führen dort auf die Vorschau-Seite. „Freigeben“ schaltet ein: höchstens 60 am Tag, 09–19 Uhr, gleichmäßig verteilt.",
    tipp: "Ist beim Partner gerade kein Termin frei (Wunschmenge der Woche erreicht, keine Zeiten), wartet der Takt von selbst — die Karte sagt es.",
  },
  {
    ziel: ".cm-takte",
    titel: "Die Takte der Automatik.",
    text: "Zahlungserinnerungen und Lead-Strecke: an oder aus, wie oft am Tag, in welchem Fenster. Wer bezahlt, sich abmeldet oder unzustellbar ist, bekommt nichts mehr — diese Regeln sind immer an.",
  },
  {
    ziel: ".cm-laeufe",
    titel: "Läuft die Automatik?",
    text: "Je Lauf eine Ampel mit dem letzten Erfolg. Grün heißt: Er hat zuletzt fehlerfrei gearbeitet.",
  },
  {
    ziel: ".cm-tab",
    titel: "Jede Mail.",
    text: "Alle Vorlagen nach Volumen der letzten 30 Tage, mit Problemen und letztem Versand. Das Auge zeigt die echte Mail mit Beispieldaten, der Pfeil schickt sie an die Testadresse.",
  },
];

// ── /chef/s/global-anrufen (21.12.2026, E-611) ───────────────────────────────
// Ziele: [data-cga='filter'|'liste'|'lead-kopf'|'website'|'anruf'|'verlauf'] (ChefGlobalAnrufen.tsx und global-anrufen/). Was erst nach
// einem Gespräch erscheint, hat bewusst kein Ziel.
export const RUNDGANG_GLOBAL_ANRUFEN: RundgangSchritt[] = [
  {
    titel: "Hier rufst du deine Global-Leads an. Einen nach dem anderen.",
    text: "Links steht die Reihe, rechts immer genau ein Lead mit allem, was bisher war. Du klickst „Anrufen“, sprichst, tippst an, wie es "
      + "lief, und der Nächste steht da. Von selbst wählt die Seite nie.",
    tipp: "Am Rechner geht es ohne Maus: Enter ruft an, N springt zum Nächsten.",
  },
  {
    ziel: "[data-cga='filter']",
    titel: "Die Reihenfolge zum Anrufen.",
    // E-692 (31.12.2026), vorher → nachher: „Oben stehen versprochene Rückrufe, dann neue Leads“ → dazu, wer um einen Anruf bittet; und die ruhige
    // Gruppe „Prüfung läuft“ (steht mit ihrer Zahl immer da, nicht unter „Weitere“).
    text: "Oben stehen versprochene Rückrufe und alle, die um einen Anruf bitten, dann neue Leads (die neuesten zuerst), dann Angebote, die draußen "
      + "sind, dann abgelaufene. "
      + "Danach geplatzte Termine, Interesse ohne Angebot und alle, die noch niemand erreicht hat. Ein Tipp zeigt nur eine Gruppe. "
      + "Ist die Uhrzeit eines Rückrufs da, geht er vor.",
    tipp: "„Prüfung läuft“ zeigt alle, die E-Mail und WhatsApp gerade durch ihre Prüfung führen. Da musst du nicht anrufen. Unter „Weitere“ liegen "
      + "Klienten, gebuchte Termine und Absagen. Die ruft die Reihe nicht an, aber du findest jeden wieder.",
  },
  {
    ziel: "[data-cga='lead-kopf']",
    titel: "Der Stand in einem Satz.",
    text: "Der Satz über dem Namen sagt dir, woran ihr seid: noch nie kontaktiert, Angebot seit vier Tagen draußen, Termin geplatzt. "
      + "Darunter der Mensch, seine Firma und in einer Zeile, was er macht und vorhat.",
  },
  {
    ziel: "[data-cga='website']",
    titel: "Die Website, immer mit einem Klick.",
    text: "Mit Haken ist sie belegt. Steht „Vermutlich“ davor, steht der Grund darunter, und du sagst Ja oder Nein. Kennen wir keine, "
      + "sucht der Knopf bei Google. Findest du sie selbst, trag sie ein. Beim nächsten Mal steht sie da.",
  },
  {
    ziel: "[data-cga='anruf']",
    titel: "Ein Klick, und es klingelt.",
    text: "Am Rechner wandert das Telefon im Gespräch nach links unten, am Handy wird es eine kleine Leiste. Der Lead bleibt lesbar. In der dunklen "
      + "Karte steht, womit du einsteigst, und du kannst mitschreiben. Ist es beim Lead gerade Nacht, sagt die Karte das, und die Reihe lässt ihn aus.",
    tipp: "Sag am Anfang den Satz zur Aufzeichnung. Er steht auch im Gespräch oben in der Karte. Ohne Aufzeichnung kann die KI nichts mitschreiben.",
  },
  {
    titel: "Nach dem Auflegen: ein Tipp genügt.",
    text: "Tipp auf Interesse, Rückruf, Nicht erreicht oder was passt. Das ist sofort gespeichert, und der Nächste steht da. Wartest du ein paar "
      + "Sekunden, legt dir die KI Notiz, Rückruf, Aufgaben und eine Mail fertig hin, jedes mit dem Satz aus dem Gespräch. Dann trägt "
      + "„Übernehmen und weiter“ alles ein.",
    tipp: "Vertippt? „Ändern“ neben „Eingetragen bei …“ berichtigt genau dieses Gespräch. Bist du schon weiter, meldet sich das Gespräch oben: "
      + "„1 Gespräch wartet auf dich“. Mails landen als Entwurf in Gmail. Gesendet wird nichts.",
  },
  {
    ziel: "[data-cga='ki-schalter']",
    titel: "Die KI schlägt vor. Eintragen darfst nur du.",
    text: "So ist es eingestellt. Legst du den Haken um, trägt sie Interesse, Mailbox und „nicht erreicht“ selbst ein, wenn du ohne Ergebnis "
      + "weitergezogen bist. Dein Klick gewinnt immer, und einen Rückruf vom Team ersetzt sie nie.",
  },
  {
    ziel: "[data-cga='verlauf']",
    titel: "Was bisher war.",
    text: "Jeder Anruf, jede Mail, jeder Termin, das Neueste zuerst. Protokolle klappst du mit „lesen“ auf. Ist ein Angebot draußen, siehst du darüber, "
      + "wie lange es gilt und ob es geöffnet wurde. Verlängern geht gleich dort.",
  },
];

// ── /chef/s/gruendungsboegen (17.11.2026, E-526) ─────────────────────────────
export const RUNDGANG_GRUENDUNGSBOEGEN: RundgangSchritt[] = [
  {
    titel: "Hier gründen mehrere Gesellschafter gemeinsam.",
    text: "Ein Gründungsbogen ist für eine US-Gesellschaft mit zwei bis sechs Gesellschaftern. Jeder macht seine Angaben selbst und "
      + "unterschreibt selbst — getrennt von den anderen. Du legst den Bogen an („Neuen Gründungsbogen anlegen“): Anredezeile, "
      + "Kostenhinweis, Bundesstaat, Wunschname, Gegenstand, Führung und je Gesellschafter Name, E-Mail und Anteil (zusammen 100 %). "
      + "Danach bekommst du den gemeinsamen Link. Den schickst du den Gesellschaftern.",
    tipp: "Jeder Gesellschafter braucht eine eigene E-Mail-Adresse — dorthin geht sein persönlicher Zugang.",
  },
  {
    titel: "Der gemeinsame Link und der persönliche Zugang.",
    text: "Auf der gemeinsamen Seite drückt jeder „Ich bin … — persönlichen Zugang anfordern“. Der Link kommt nur an SEINE hinterlegte "
      + "Adresse und gilt 14 Tage. Auf seiner Seite prüft er die gemeinsamen Angaben, trägt seine eigenen ein, lädt den Reisepass hoch "
      + "und unterschreibt. Die anderen sehen von ihm nur Namen und Status. Ändert jemand die gemeinsamen Angaben, nachdem ein anderer "
      + "schon unterschrieben hat, muss dieser neu unterschreiben — die alte Unterschrift bleibt im Bogen gespeichert.",
    tipp: "Kommt ein Zugang nicht an: im Detail „Zugang erneut senden“ — oder die Adresse mit „ändern“ korrigieren.",
  },
  {
    titel: "Wenn alle unterschrieben haben.",
    text: "Dann steht der Bogen auf „vollständig“. Die Person, die Gründungen bestellt, bekommt eine Aufgabe, und die Leitung eine kurze "
      + "Mail — ohne Anhang und ohne persönliche Daten. Alle Angaben, die Reisepässe und die unterschriebenen PDFs findest du hier im "
      + "Detail des Bogens. „Bogen schließen“ beendet einen Bogen; gelöscht wird nichts.",
    tipp: "Ein Bogen lässt sich auch per Skript anlegen: npx tsx scripts/gruendungsbogen-anlegen.ts <datei.json>.",
  },
];

export const RUNDGAENGE: Record<string, { titel: string; schritte: RundgangSchritt[] }> = {
  // E-611 (21.12.2026): Chefbüro › Leads anrufen.
  globalAnrufen: { titel: "Leads anrufen", schritte: RUNDGANG_GLOBAL_ANRUFEN },
  // E-526 (17.11.2026): Chefbüro › Gründungsbögen.
  gruendungsboegen: { titel: "Gründungsbögen", schritte: RUNDGANG_GRUENDUNGSBOEGEN },
  // E-487 (09.11.2026): Chefbüro › Mailwerk.
  mailwerk: { titel: "Mailwerk", schritte: RUNDGANG_MAILWERK },
  // E-484 (06.11.2026): FIAON Banking › Auszahlungsplan.
  auszahlungsplan: { titel: "Auszahlungsplan", schritte: RUNDGANG_AUSZAHLUNGSPLAN },
  // E-454 (28.10.2026): Chefbüro › Besucher (mit Google).
  besucher:    { titel: "Besucher", schritte: RUNDGANG_BESUCHER },
  // E-406 B3 (19.10.2026): Lagezimmer („Mara heute“). Die Schulung-Stichprobe ist weg (E-409 × E-406, 20.10.2026).
  lagezimmer:  { titel: "Lagezimmer", schritte: RUNDGANG_LAGEZIMMER },
  auskunft:    { titel: "Auskunft-Verkauf", schritte: RUNDGANG_AUSKUNFT },
  auskunftBeschaffung: { titel: "Auskunft-Beschaffung", schritte: RUNDGANG_AUSKUNFT_BESCHAFFUNG },
  waZentrale:  { titel: "WhatsApp-Zentrale", schritte: RUNDGANG_WA_ZENTRALE },
  bewerbungen:  { titel: "Bewerbungen",  schritte: RUNDGANG_BEWERBUNGEN },
  globalAuftraege: { titel: "Global-Aufträge", schritte: RUNDGANG_GLOBAL_AUFTRAEGE },
  // E-443 (28.10.2026): Chefbüro › Global-Mandate.
  chefGlobal: { titel: "Global-Mandate", schritte: RUNDGANG_CHEF_GLOBAL },
  // E-455 (29.10.2026): der eigene Raum „Global-Kunden“.
  chefGlobalKunden: { titel: "Global-Kunden", schritte: RUNDGANG_CHEF_GLOBAL_KUNDEN },
  // E-508 (12.11.2026): die Global-Lage — Startseite des Chefbüros.
  chefGlobalLage: { titel: "Global-Lage", schritte: RUNDGANG_CHEF_GLOBAL_LAGE },
  firmenRadar: { titel: "Firmen-Radar", schritte: RUNDGANG_FIRMEN_RADAR },
  telefonkartei: { titel: "Telefonkartei", schritte: RUNDGANG_TELEFONKARTEI },
  mara:        { titel: "Mara", schritte: RUNDGANG_MARA },
  maraTermine: { titel: "Termine", schritte: RUNDGANG_MARA_TERMINE },
  // E-370 (15.10.2026): Maras Entscheidungen im Mara-Steuerpult.
  maraEntscheidungen: { titel: "Entscheidungen", schritte: RUNDGANG_MARA_ENTSCHEIDUNGEN },
  // E-294 (06.10.2026): Social-Studio im Mara-Steuerpult — je Unteransicht einer.
  socialPlan:     { titel: "Social · Plan", schritte: RUNDGANG_SOCIAL_PLAN },
  socialPost:     { titel: "Social · Post", schritte: RUNDGANG_SOCIAL_POST },
  socialVorschau: { titel: "Social · Vorschau", schritte: RUNDGANG_SOCIAL_VORSCHAU },
  leadMotor:   { titel: "Lead-Motor", schritte: RUNDGANG_LEAD_MOTOR },
  whatsapp:    { titel: "WhatsApp", schritte: RUNDGANG_WHATSAPP },
  global:      { titel: "FIAON Global", schritte: RUNDGANG_GLOBAL },
  // E-554 (08.12.2026): Back Office und offene Angebote.
  backoffice:  { titel: "Back Office", schritte: RUNDGANG_BACKOFFICE },
  globalAngebote: { titel: "Offene Angebote", schritte: RUNDGANG_GLOBAL_ANGEBOTE },
  globalAkte:  { titel: "Global-Akte",  schritte: RUNDGANG_GLOBAL_AKTE },
  appVorgang: { titel: "Vorgang", schritte: RUNDGANG_APP_VORGANG },
  firmen:      { titel: "Firmenkunden", schritte: RUNDGANG_FIRMEN },
  pipeline:    { titel: "Pipeline",     schritte: RUNDGANG_PIPELINE },
  vertrieb:    { titel: "Leitung",      schritte: RUNDGANG_VERTRIEB },
  // E-567 (21.12.2026): Titel „Mein Bestand“ → „Bestand“.
  bestand:     { titel: "Bestand",      schritte: RUNDGANG_BESTAND },
  calendar:    { titel: "Calendar",     schritte: RUNDGANG_CALENDAR },
  onboarding:  { titel: "Onboarding",   schritte: RUNDGANG_ONBOARDING },
  collections: { titel: "Collections",  schritte: RUNDGANG_COLLECTIONS },
  dashboard:   { titel: "Dashboard",    schritte: RUNDGANG_DASHBOARD },
  tasks:       { titel: "Tasks",        schritte: RUNDGANG_TASKS },
  gehalt:      { titel: "Earnings",     schritte: RUNDGANG_GEHALT },
  wallet:      { titel: "Wallet",       schritte: RUNDGANG_WALLET },
  tickets:     { titel: "Tickets",      schritte: RUNDGANG_TICKETS },
  space:        { titel: "Team-Feed",    schritte: RUNDGANG_SPACE },
  academy:      { titel: "Academy",      schritte: RUNDGANG_ACADEMY },
  more:         { titel: "More",         schritte: RUNDGANG_MORE },
  skripte:      { titel: "Skripte",      schritte: RUNDGANG_SKRIPTE },
  availability: { titel: "Availability", schritte: RUNDGANG_AVAILABILITY },
  mails:        { titel: "Unsere E-Mails", schritte: RUNDGANG_MAILS },
  assistent:    { titel: "Copilot",        schritte: RUNDGANG_ASSISTENT },
  // E-409 (19.10.2026): der Raum „KI-Team“.
  kiHeute:        { titel: "KI-Team · Heute", schritte: RUNDGANG_KI_HEUTE },
  aras:           { titel: "Aras", schritte: RUNDGANG_ARAS },
  kiWerkzeuge:    { titel: "Werkzeuge", schritte: RUNDGANG_KI_WERKZEUGE },
  kiQualitaet:    { titel: "Qualität", schritte: RUNDGANG_KI_QUALITAET },
  kiEinstellungen: { titel: "Einstellungen & Kasse", schritte: RUNDGANG_KI_EINSTELLUNGEN },
};

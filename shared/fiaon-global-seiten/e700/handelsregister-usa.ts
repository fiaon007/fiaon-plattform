// ═══════════════════════════════════════════════════════════════════════════
// RATGEBER FG · 79 — „HANDELSREGISTER USA“ (E-700, 01.01.2027)
//
// Für alle, die eine US-Firma nachschlagen wollen: Lieferant, Kunde, Käufer, oder die eigene Gesellschaft. Kern der Seite ist die Tabelle
// aller 51 amtlichen Firmensuchen (../us-register.ts, Adressen am 01.01.2027 geprüft).
//
// Abgrenzung: llc-name-pruefen prüft, ob ein WUNSCHNAME frei ist; bestehende-llc-pruefen prüft eine Gesellschaft vor dem Kauf;
// /business/bundesstaaten vergleicht Gebühren und Steuern. Hier geht es nur ums Finden und Lesen eines Eintrags.
//
// Belege, gelesen am 01.01.2027: Delaware Division of Corporations (kostenlose Suche, Status 10 $, mit Steuern und Verlauf 20 $, Gebührenordnung
// August 2026: Good Standing 50 $), Florida Division of Corporations (Certificate of Status 5 $, beglaubigte Kopie 30 $), Wyoming SOS
// (Certificate of Good Standing online ohne Gebühr), New York Department of State (keine Namen der Mitglieder, Certificate 25 $, nur
// schriftlich), Texas SOS (1 $ je Suche), Nevada SOS (ORION seit 14.09.2026), South Carolina SOS (was „Good Standing“ bedeutet), SEC, § 15 HGB.
// Das Rechenbeispiel ist als solches benannt.
// Schwester: en/e700/us-company-registers.ts (gleicher Aufbau, gleiche Zahlen).
// ═══════════════════════════════════════════════════════════════════════════
import type { GlobalSeite, GlobalQuelle } from "../typen";
import { GLOBAL_PFLICHTHINWEIS } from "../../fiaon-global";
import { satz } from "../../fiaon-global-saetze";
import { EIN_PRODUKT } from "../ein-produkt";
import { QUELLEN_WISSEN as Q, QUELLEN_STAATEN } from "../fakten";
import { REGISTER_ZAHL, registerZeilen } from "../us-register";

const S = "2027-01-01";
const P = EIN_PRODUKT.de;

const QUELLEN: Record<string, GlobalQuelle> = {
  deSuche: { titel: "Delaware Division of Corporations: Was die Suche kostenlos zeigt", url: "https://corp.delaware.gov/directweb/" },
  deStatus: { titel: "Delaware Division of Corporations: Status online, 10 $ und 20 $", url: "https://corp.delaware.gov/onlinestatus/" },
  flGebuehr: { titel: "Florida Division of Corporations: Gebühren für LLCs", url: "https://dos.fl.gov/sunbiz/forms/fees/llc-fees/" },
  wyZeugnis: { titel: "Wyoming Secretary of State: Certificate of Good Standing", url: "https://wyobiz.wyo.gov/Business/ViewCertificate.aspx" },
  nyFragen: { titel: "New York Department of State: Fragen zu Gesellschaften", url: "https://dos.ny.gov/faqs-corporations-business-entities" },
  nyStatus: { titel: "New York Department of State: Certificate of Status", url: "https://dos.ny.gov/certificate-status" },
  tx: { titel: "Texas Secretary of State: Suche und Auszüge", url: "https://www.sos.texas.gov/business/search-and-order-records" },
  nv: { titel: "Nevada Secretary of State: das neue Portal ORION", url: "https://www.nvsos.gov/business/orion-information" },
  sc: { titel: "South Carolina Secretary of State: Firmensuche mit Erklärung zum Status", url: "https://businessfilings.sc.gov/BusinessFiling/Entity/Search" },
  sba: { titel: "U.S. Small Business Administration: Register your business", url: "https://www.sba.gov/business-guide/launch-your-business/register-your-business" },
  sec: { titel: "SEC: Suche nach börsennotierten Unternehmen (EDGAR)", url: "https://www.sec.gov/search-filings" },
  secNicht: { titel: "Investor.gov: Unternehmen, über die die SEC keine Angaben hat", url: "https://www.investor.gov/introduction-investing/investing-basics/glossary/information-about-some-companies-not-available-sec" },
  hgb15: { titel: "§ 15 HGB: Wirkung des Handelsregisters", url: "https://www.gesetze-im-internet.de/hgb/__15.html" },
};

export const SEITE: GlobalSeite = {
  pfad: "/business/wissen/handelsregister-usa",
  art: "wissen",
  seo: {
    titel: "Handelsregister USA: Firma finden und prüfen — FIAON Global",
    beschreibung: "Ein zentrales Handelsregister gibt es in den USA nicht. Hier finden Sie die amtliche Firmensuche aller 50 Staaten, was sie zeigt und was ein Auszug kostet.",
  },
  stand: S,
  erschienen: S,
  kennung: "FG · 79",
  auge: "Wissen · Firmenregister",
  h1: "Handelsregister USA.",
  h1b: "So finden und prüfen Sie eine US-Firma.",
  lead: "Sie haben ein Angebot aus den USA auf dem Tisch und wollen wissen, ob es die Firma gibt. In Deutschland reicht dafür ein Blick auf handelsregister.de. In den USA führt jeder Bundesstaat sein eigenes Register. Auf dieser Seite finden Sie alle amtlichen Suchseiten und erfahren, wie Sie einen Eintrag lesen.",
  ziffern: [
    { wert: "51", label: "amtliche Firmensuchen: 50 Bundesstaaten und Washington D.C." },
    { wert: "0 $", label: "kostet die einfache Suche in den meisten Staaten, auch in Delaware, Florida und Wyoming" },
    { wert: String(REGISTER_ZAHL.ja), label: "Register verlangen die Namen von Inhabern in Urkunde oder Bericht" },
  ],
  blick: [
    ["Zentrales Register", "Gibt es nicht, auch nicht beim Bund"],
    ["Zuständig", "Meist der Secretary of State"],
    ["Kostenlos sichtbar", "Name, Gründungsdatum, oft der Status"],
    ["Selten sichtbar", "Inhaber, Anteile, Bilanz, Umsatz"],
    ["Der „Auszug“", "Certificate of Good Standing, je nach Staat 0 $ bis 50 $"],
    ["Börsennotierte Firmen", "Zusätzlich in der Datenbank EDGAR der Börsenaufsicht SEC"],
  ],
  kurz: "Ein Handelsregister für die ganzen USA gibt es nicht. Jede Gesellschaft steht im Register des Bundesstaats, in dem sie gegründet wurde. Die Suche dort ist meist kostenlos und zeigt Name, Gründungsdatum, Zustelladresse und Status. Wer dahintersteht, erfahren Sie selten: Viele Staaten fragen nicht nach den Inhabern. Lassen Sie sich vor einem größeren Geschäft deshalb ein frisches Certificate of Good Standing schicken.",
  bloecke: [
    {
      typ: "etappen", id: "suchen", h2: "Eine US-Firma nachschlagen, Schritt für Schritt",
      etappen: [
        { titel: "Den genauen Namen besorgen", text: "Nehmen Sie den Namen aus Rechnung, Vertrag oder Steuerformular W-9, samt Zusatz LLC, Inc. oder Corp. Der Markenname auf der Website ist oft ein anderer." },
        { titel: "Den Gründungsstaat finden", text: "Im Vertrag steht er hinter dem Namen, zum Beispiel „a Delaware limited liability company“. Fehlt er, suchen Sie zuerst im Staat der Anschrift und danach in Delaware. Viele Firmen sitzen in Kalifornien oder New York und sind in Delaware gegründet." },
        { titel: "Im Register suchen", text: "Öffnen Sie die amtliche Suche aus der Tabelle unten. Geben Sie nur den Kern des Namens ein, ohne LLC und ohne Satzzeichen. Die Suche findet sonst oft nichts, obwohl die Firma eingetragen ist." },
        { titel: "Den Eintrag lesen", text: "Achten Sie auf drei Angaben: den Status, das Gründungsdatum und den Registered Agent. Eine Firma, die laut Website seit 2009 besteht und im Register seit Oktober steht, schuldet Ihnen eine Erklärung." },
        { titel: "Den Nachweis bestellen", text: "Für Verträge und Behörden lassen Sie ein Certificate of Good Standing ausstellen oder verlangen es vom Geschäftspartner. Es trägt ein Datum und in vielen Staaten eine Prüfnummer." },
      ],
    },
    {
      typ: "tabelle", id: "register", h2: "Alle Firmenregister der USA: die amtliche Suche je Bundesstaat",
      lead: "Jeder Link führt direkt zur Behörde. Die dritte Spalte sagt, ob Inhaber in den öffentlichen Unterlagen einer LLC stehen müssen. Hinter dem Namen des Staats finden Sie Gebühren, Steuern und Fristen.",
      kopf: ["Bundesstaat", "Behörde", "Inhaber genannt", "Amtliche Suche"],
      zeilen: registerZeilen("de"),
      fuss: [
        "„Teilweise“ heißt: Das Register nennt Manager, geschäftsführende Mitglieder oder mindestens eine verantwortliche Person, aber nicht alle Inhaber.",
        "In Texas führt der Link zur kostenlosen Statusabfrage der Steuerbehörde. Die Suche des Secretary of State kostet dort 1 $ je Abfrage.",
        "Nevada hat seine Suche am 14. September 2026 in das neue Portal ORION verlegt. Auch Arizona, Hawaii, Michigan, Nebraska, Oklahoma und Utah sind in den letzten Jahren umgezogen. Ältere Listen im Netz nennen dort oft noch die alte Adresse.",
        "Stand: 1. Januar 2027.",
      ],
    },
    {
      typ: "text", id: "zugang", h2: "Wenn sich eine Suche nicht öffnet",
      absaetze: [
        "Viele Behörden schützen ihre Suche gegen automatische Abrufe und prüfen zuerst, ob ein Mensch vor dem Bildschirm sitzt. Einzelne Seiten waren bei unserer Prüfung am 1. Januar 2027 zeitweise gestört, zum Beispiel in Wyoming. Mit der Firma, die Sie suchen, hat das nichts zu tun.",
        "Versuchen Sie es dann in einem anderen Browser oder zu den Geschäftszeiten der Behörde, in Deutschland also am Nachmittag. Klappt es nicht, bitten Sie die Firma um den Nachweis. Seriöse Geschäftspartner schicken ihn ohne Diskussion.",
      ],
    },
    {
      typ: "tabelle", id: "vergleich", h2: "Was deutsches Handelsregister und US-Register unterscheidet",
      kopf: ["Frage", "Handelsregister in Deutschland", "Firmenregister in den USA"],
      zeilen: [
        ["Wer führt es?", "Die Amtsgerichte, mit gemeinsamer Suche auf handelsregister.de", "Jeder Bundesstaat für sich, ohne gemeinsame Suche"],
        ["Worauf kann ich mich verlassen?", "Auf die Eintragung, mit den Wirkungen aus § 15 HGB", "Darauf, dass die Gesellschaft besteht und welchen Status sie hat"],
        ["Wer darf unterschreiben?", "Geschäftsführer und Prokuristen sind eingetragen", "Steht meist im Operating Agreement, und das ist nicht öffentlich"],
        ["Wer ist Inhaber?", "Die Gesellschafterliste der GmbH ist abrufbar", `Nur ${REGISTER_ZAHL.ja} von 51 Registern verlangen Namen von Inhabern`],
        ["Gibt es Bilanzen?", "Kapitalgesellschaften legen sie offen", "Private Gesellschaften in der Regel nicht"],
        ["Was ist der Auszug?", "Der aktuelle Abdruck", "Das Certificate of Good Standing, je nach Staat auch Certificate of Status oder of Existence"],
      ],
    },
    {
      typ: "tabelle", id: "status", h2: "Was der Status im Register bedeutet",
      lead: "Die Wörter wechseln von Staat zu Staat, die Lage dahinter ist fast immer eine von diesen fünf.",
      kopf: ["Im Register steht", "Das heißt", "Was Sie tun sollten"],
      zeilen: [
        ["Active, Good Standing", "Die Firma besteht und hat ihre Pflichten beim Staat erfüllt", "Weiter mit der normalen Prüfung"],
        ["Delinquent, Past Due", "Ein Bericht oder eine Gebühr fehlt", "Nachfragen und auf Erledigung bestehen, bevor Sie zahlen"],
        ["Forfeited, Void, Revoked", "Der Staat hat die Rechte der Firma ausgesetzt oder beendet", "Keinen neuen Vertrag schließen, bis die Firma wieder eingesetzt ist"],
        ["Administratively Dissolved", "Der Staat hat die Firma aufgelöst, meist wegen fehlender Berichte", "Nachweis der Wiedereinsetzung verlangen"],
        ["Dissolved, Cancelled, Withdrawn", "Die Firma wurde beendet oder hat den Staat verlassen", "Prüfen, ob eine andere Gesellschaft Ihr Partner ist"],
      ],
      fuss: ["„Good Standing“ sagt nichts über Zahlungskraft. South Carolina schreibt ausdrücklich dazu: Der Status bedeutet, dass die Firma nicht aufgelöst ist, und nicht, dass sie gerade arbeitet."],
    },
    {
      typ: "tabelle", id: "beispiel", h2: "Ein Beispiel mit Zahlen: der Auszug vor einer Bestellung",
      lead: "Ein Rechenbeispiel: Ein Händler aus Köln will bei einer US-Firma Ware für 18.000 $ bestellen und vorher einen vollständigen Nachweis haben. So viel kostet ihn die Prüfung beim Staat.",
      kopf: ["Gründungsstaat", "Was er abruft", "Kosten"],
      zeilen: [
        ["Delaware", "Status mit Steuern und Verlauf für 20 $, dazu Certificate of Good Standing für 50 $", "70 $"],
        ["Florida", "Eintrag ohne Gebühr, Certificate of Status für 5 $, beglaubigte Kopie der Urkunde für 30 $", "35 $"],
        ["New York", "Eintrag ohne Gebühr, Certificate of Status für 25 $, nur auf schriftlichen Antrag", "25 $"],
        ["Wyoming", "Eintrag und Certificate of Good Standing online ohne Gebühr", "0 $"],
      ],
      fuss: ["Selbst im teuersten Fall sind das 0,4 % des Bestellwerts. Unsere Meinung: Ab einem Betrag, der Ihnen wehtun würde, gehört der Nachweis dazu."],
    },
    {
      typ: "text", id: "inhaber", h2: "Wem gehört die Firma?",
      absaetze: [
        `Hier endet das Register oft. In ${REGISTER_ZAHL.nein} von 51 Registern muss für eine LLC kein Inhaber genannt werden, darunter Delaware, Wyoming und New York. Auch das Bundesregister für wirtschaftlich Berechtigte hilft nicht: In den USA gegründete Gesellschaften sind von der Meldung befreit, und öffentlich war es nie.`,
        "Fragen Sie deshalb direkt. Ein Geschäftspartner kann Ihnen das Operating Agreement zeigen oder schriftlich bestätigen, wer vertritt und wem die Anteile gehören. Wer darauf ausweichend antwortet, hat Ihnen auch etwas gesagt.",
      ],
    },
    {
      typ: "text", id: "boerse", h2: "Firmenauskunft über große und kleine Firmen",
      absaetze: [
        "Börsennotierte Unternehmen veröffentlichen Jahresberichte, Vorstand und große Aktionäre bei der Börsenaufsicht SEC. Die Datenbank heißt EDGAR und ist kostenlos. Dort steht auch der Gründungsstaat.",
        "Die meisten privaten Gesellschaften finden Sie dort nicht. Für sie gibt es kostenpflichtige Auskünfte von Wirtschaftsauskunfteien. Solche Berichte beruhen zum Teil auf Angaben der Firma selbst. Nehmen Sie sie als Hinweis und verlangen Sie bei hohen Beträgen eine Anzahlung, ein Akkreditiv oder Referenzen.",
      ],
    },
    {
      typ: "text", id: "fiaon", h2: "Was FIAON Global dabei übernimmt",
      absaetze: [
        "Wenn Sie selbst eine US-Gesellschaft gründen, sorgen wir dafür, dass Ihr Eintrag sauber bleibt. Wir tragen sie in Delaware, Florida oder Wyoming ein, stellen im ersten Jahr den Registered Agent und reichen die erste Jahresmeldung ein. Ihre Kunden sehen im Register dann den Status, den sie sehen sollen.",
        "Besteht Ihre Gesellschaft schon und der Status ist gekippt, prüfen wir, welche Berichte und Gebühren fehlen und wie sie wieder in Good Standing kommt.",
      ],
    },
    { typ: "paket", id: "mandat", h2: P.karteH2, lead: P.karteLead, paket: "global_struktur" },
    {
      typ: "hinweis", id: "wissen", h2: "Was Sie wissen müssen",
      punkte: [
        "Gebühren und Adressen der Register können sich jederzeit ändern. Maßgeblich ist die Seite der Behörde.",
        "Ein Registereintrag ersetzt keine Prüfung des Geschäfts. Er sagt, dass es die Firma gibt, und nicht, ob sie liefert.",
        satz("S8", "de"),
        GLOBAL_PFLICHTHINWEIS.de[0],
        GLOBAL_PFLICHTHINWEIS.de[1],
      ],
    },
    {
      typ: "verzeichnis", id: "verwandt", h2: "Weiter mit Ihrem Anliegen",
      eintraege: [
        { pfad: "/business/wissen/llc-name-pruefen", tag: "Name frei?" },
        { pfad: "/business/wissen/bestehende-llc-pruefen", tag: "Vor dem Kauf" },
        { pfad: "/business/wissen/llc-retten-oder-aufloesen", tag: "Status gekippt" },
        { pfad: "/business/bundesstaaten", tag: "Alle Staaten" },
      ],
    },
  ],
  fragen: [
    { f: "Gibt es in den USA ein Handelsregister?", a: "Nicht für das ganze Land. Jeder der 50 Bundesstaaten und Washington D.C. führt ein eigenes Firmenregister, meist beim Secretary of State. Eine Gesellschaft steht dort, wo sie gegründet wurde, und zusätzlich in Staaten, in denen sie sich als auswärtige Gesellschaft angemeldet hat." },
    { f: "Wie finde ich heraus, in welchem Staat eine US-Firma eingetragen ist?", a: "Am schnellsten über den Vertrag: Dort steht meist „a Delaware limited liability company“ oder Ähnliches. Sonst suchen Sie im Staat der Geschäftsadresse. Ist die Firma dort nur als auswärtige Gesellschaft angemeldet, nennt der Eintrag den Gründungsstaat. Bei börsennotierten Firmen hilft EDGAR." },
    { f: "Was entspricht in den USA einem Handelsregisterauszug?", a: "Das Certificate of Good Standing. Je nach Staat heißt es auch Certificate of Status oder Certificate of Existence. Es bestätigt, dass die Gesellschaft besteht und beim Staat nichts offen ist. Behörden und Banken in Deutschland verlangen oft zusätzlich die Gründungsurkunde, eine Apostille und eine Übersetzung." },
    { f: "Was kostet ein Handelsregisterauszug aus den USA?", a: "Das legt jeder Staat selbst fest: 50 $ in Delaware, 25 $ in New York, 5 $ in Florida und nichts in Wyoming, wenn Sie das Zertifikat online abrufen. Vermittler verlangen oft ein Vielfaches davon für denselben Abruf." },
    { f: "Kann ich sehen, wem eine LLC gehört?", a: `Selten. ${REGISTER_ZAHL.ja} von 51 Registern verlangen Namen von Inhabern, ${REGISTER_ZAHL.teilweise} nennen nur Manager oder einzelne Verantwortliche, ${REGISTER_ZAHL.nein} niemanden. In Delaware und Wyoming steht im Register nur der Registered Agent. Fragen Sie nach dem Operating Agreement.` },
    { f: "Steht mein Name im Register, wenn ich eine LLC gründe?", a: "Das hängt vom Staat ab. In Delaware und Wyoming müssen Inhaber nicht genannt werden. Florida verlangt im Jahresbericht mindestens eine Person mit Vertretungsmacht samt Adresse. Gegenüber Steuerbehörden und Kreditinstituten müssen Sie sich in jedem Fall ausweisen." },
    { f: "Finde ich im US-Register Umsatz oder Bilanz?", a: "Nein. Die Register der Bundesstaaten führen Angaben zur Gesellschaft, keine Jahresabschlüsse. Veröffentlicht werden sie in der Regel nur von Unternehmen, die bei der Börsenaufsicht SEC berichten. Kleine Firmen können Ihnen ihre Zahlen freiwillig zeigen." },
    { f: "Steht die Steuernummer EIN im Register?", a: "In den meisten Staaten nicht. Florida zeigt sie, wenn die Firma sie im Jahresbericht angegeben hat. Brauchen Sie die EIN eines US-Lieferanten, bitten Sie ihn um das Formular W-9. Darauf stehen Name, Rechtsform und Nummer mit Unterschrift." },
  ],
  paket: "global_struktur",
  weiter: ["/business/wissen/llc-name-pruefen", "/business/wissen/bestehende-llc-pruefen", "/business/wissen/registered-agent-adresse", "/business/us-firmengruendung"],
  quellen: [
    QUELLEN.sba,
    QUELLEN.deSuche,
    QUELLEN.deStatus,
    QUELLEN_STAATEN.delaware[0],
    QUELLEN.flGebuehr,
    QUELLEN.wyZeugnis,
    QUELLEN.nyFragen,
    QUELLEN.nyStatus,
    QUELLEN.tx,
    QUELLEN.nv,
    QUELLEN.sc,
    QUELLEN.sec,
    QUELLEN.secNicht,
    Q.boiEnde,
    QUELLEN.hgb15,
  ],
};

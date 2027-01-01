// ═══════════════════════════════════════════════════════════════════════════
// DER FUSS DER PRIVAT-SEITEN (E-699, 01.01.2027)
//
// Dieselbe Fläche, dasselbe Raster und dieselben Größen wie der Fuß von FIAON Global (Klassen gf-… in styles/global-rahmen.css), damit
// beide Welten zusammengehören. Vorher trug jeder Verweis einen wandernden Farbverlauf: 51 endlose Bewegungen auf jeder Seite, dazu
// ein blinkender Punkt „All Systems Operational“. Jetzt steht alles still und ist lesbar.
// Unverändert: alle Ziele, alle Hinweistexte. Die Themen „Wissen von A bis Z“ stehen offen da (vorher hinter einer Klappe); sie gehören
// ins HTML jeder Seite, weil sie von überall verlinkt sein sollen. Der Mitarbeiter-Zugang bleibt unten und leise, nie im Menü.
// ═══════════════════════════════════════════════════════════════════════════
import { UI, EN_FUSS } from "@shared/fiaon-sprache";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { SozialeLinks } from "@/components/site/SozialeLinks";
import { useSprache, inSprache } from "@/i18n/sprache";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { feinstrich } from "@/lib/feinstrich";
import "@/styles/global-tokens.css";
import "@/styles/global-rahmen.css";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/privat-rahmen.css";

const WISSEN: [string, string][] = [
  ["/schufa-eintrag-loeschen", "SCHUFA-Eintrag löschen"],
  ["/bonitaet-verbessern", "Bonität verbessern"],
  ["/kredit-ohne-schufa", "Kredit ohne SCHUFA — die Wahrheit"],
  ["/auskunfteien", "Auskunfteien im Vergleich"],
  ["/schufa-score-verstehen", "SCHUFA-Score verstehen"],
  ["/bonitaetsauskunft-beantragen", "Bonitätsauskunft beantragen"],
  ["/inkasso-brief-erhalten", "Inkasso-Brief erhalten?"],
  ["/eintrag-verjaehrung", "Eintrag & Verjährung"],
  ["/girokonto-trotz-negativer-bonitaet", "Girokonto trotz negativer Bonität"],
  ["/ratenzahlung-und-bonitaet", "Ratenzahlung & Bonität"],
  ["/selbstauskunft-checkliste", "Selbstauskunft-Checkliste"],
  ["/schufa-neutral-anfragen", "SCHUFA-neutral anfragen"],
  ["/bonitaet-service", "Bonitäts-Auszug (Erklärung)"],
  ["/glossar-bonitaet", "Bonitäts-Glossar A–Z"],
];

// 29.10.2026 (E-461): Startseite der Privatkunden = /privat; fiaon.com/ ist FIAON Global.
const PLATTFORM: [string, string][] = [
  ["/privat", "Startseite"],
  ["/ratgeber", "Ratgeber"],
  ["/werkzeuge", "Kostenlose Werkzeuge"],
  ["/preise", "Preise & Pakete"],
  ["/kreditkarte", "Kreditkarte trotz Eintrag"],
  ["/partnerbank-dkb", "Konto & Karte mit der DKB (für Kunden in Deutschland)"],
  ["/privatkunden", "Privatkunden Setup"],
  ["/", "FIAON Global"],
];

const UNTERNEHMEN: [string, string][] = [
  ["/was-ist-fiaon", "Über FIAON"],
  ["/fiaon-erfahrungen", "So arbeitet FIAON"],
  ["/ist-fiaon-serioes", "Ist FIAON seriös?"],
  ["/sicherheit", "Datenschutz & Sicherheit"],
  ["/team", "Team"],
  ["/karriere", "Karriere"],
  ["/partner", "Partner"],
  ["/partnernetzwerk", "Partner-Netzwerk"],
  ["/business/presse", "Presse"],
  ["/investoren", "Investoren"],
  ["/datenraum", "Datenraum (Due Diligence)"],
  ["/kontakt", "Kontakt & Support"],
];

const RECHTLICHES: [string, string][] = [
  ["/impressum", "Impressum"],
  ["/privacy", "Datenschutzerklärung"],
  ["/agb", "Allgemeine Geschäftsbedingungen (AGB)"],
  ["/widerrufsbelehrung", "Widerrufsbelehrung"],
  ["/cookie-einstellungen", "Cookie-Einstellungen"],
];

// Englisch (02.09.2026): dieselben Spalten aus shared/fiaon-sprache.ts; Ziel ist die englische Schwester, wo es sie gibt.
const ausEn = (titel: string) => EN_FUSS.find((g) => g.titel === titel)?.links ?? [];
const EN = { wissen: ausEn("Knowledge"), plattform: ausEn("Platform"), unternehmen: ausEn("Company"), recht: [...ausEn("Legal"), ["/cookie-einstellungen", "Cookie settings"]] as [string, string][] };

// E-283 (05.10.2026): Der Satz, FIAON setze keine Links mit Vergütungs-Kennung ein, war falsch (der Antragslink der Partnerbank trägt
// eine Kennung und wird je Kontoeröffnung vergütet) und ist durch den Satz ersetzt, der stimmt (wie AGB § 2 und Impressum Nr. 3).
const HINWEIS_DE = 'FIAON ist eine Software-as-a-Service (SaaS) und E-Learning-Plattform, bereitgestellt von der FIAON LTD (128 City Road, London, EC1V 2NX, United Kingdom · Companies House No. 17318250). FIAON ist kein Kreditinstitut, kein Finanzdienstleister und erbringt ausdrücklich keine Anlage-, Steuer- oder Rechtsberatung im Sinne des Kreditwesengesetzes (KWG). Ebenso betreiben wir keine Kredit- oder Darlehensvermittlung gemäß der Gewerbeordnung (insbesondere § 34c GewO). Eröffnet ein Kunde über den Antragslink unserer Partnerbank ein Konto, erhält FIAON dafür eine Vergütung; für den Kunden entstehen dadurch keine Kosten. Die Entscheidung über jedes Finanzprodukt trifft ausschließlich der jeweilige Anbieter. Alle durch die Software generierten Daten, Analysen, Score-Simulationen und strategischen Dashboards dienen ausschließlich der finanziellen Bildung. Die Umsetzung der erlernten Strategien sowie die Antragstellung bei Finanzinstituten erfolgen vollumfänglich und in alleiniger Eigenverantwortung des Nutzers. Die finale Entscheidung über die Vergabe einer Kreditkarte oder die Gewährung eines spezifischen Kreditlimits obliegt zu 100 % dem jeweiligen Finanzinstitut. Es wird ausdrücklich keine Garantie, Haftung oder Gewährleistung für eine erfolgreiche Bewilligung übernommen.';
const HINWEIS_EN = "FIAON is a software-as-a-service (SaaS) and e-learning platform provided by FIAON LTD (128 City Road, London, EC1V 2NX, United Kingdom · Companies House No. 17318250). FIAON is not a credit institution or financial services provider and expressly does not give investment, tax or legal advice within the meaning of the German Banking Act (KWG). Nor do we broker credit or loans under the German Trade Regulation Act (in particular Section 34c GewO). If a customer opens an account via our partner bank's application link, FIAON receives a fee for it; this costs the customer nothing. The decision on every financial product rests solely with the respective provider. All data, analyses, score simulations and dashboards generated by the software serve financial education only. Putting the strategies into practice and applying to financial institutions is entirely the user's own responsibility. The final decision on issuing a credit card or granting a specific credit limit rests 100 % with the respective financial institution. No guarantee, liability or warranty of a successful approval is given. The German version of all legal texts is binding.";

/** Auf diesen Wegen hat die Präsentation des Kundenbereichs nichts verloren (Justin, 23.08.2026). */
const OHNE_DEMO = /^\/(antrag|bonitaet-antrag|business\/start|business\/auftrag|en\/business\/start|en\/business\/auftrag|zahlung|termin|login|dashboard|mein-bereich)/;

export default function PrivatFuss() {
  const sprache = useSprache();
  const en = sprache === "en";
  const ui = UI[sprache];
  const pfad = typeof window !== "undefined" ? window.location.pathname : "";
  const spalte = (titel: string, links: [string, string][]) => (
    <div className="gf-spalte">
      <h2 className="gf-titel">{titel}</h2>
      <ul>{links.map(([href, label]) => <li key={href + label}><a href={inSprache(href, sprache)}>{feinstrich(label)}</a></li>)}</ul>
    </div>
  );
  return (
    <footer className="gf pri-fuss">
      <div className="gf-rahmen">
        <div className="gf-oben">
          <div className="gf-marke">
            <a href={inSprache("/privat", sprache)} className="pri-fuss-marke" aria-label={en ? "FIAON, home for private customers" : "FIAON, Startseite für Privatkunden"}><FiaonWortmarke hoehe={null} farbe="#ffffff" dekorativ /></a>
            <p>{ui.fussMission}</p>
            <p className="pri-fuss-abzeichen">{ui.fussAbzeichen}</p>
            <SozialeLinks en={en} className="gf-sozial" />
          </div>
          <nav className="gf-themen" aria-label={en ? "Pages" : "Seiten"}>
            {spalte(ui.fussPlattform, en ? EN.plattform : PLATTFORM)}
            {spalte(ui.fussUnternehmen, en ? EN.unternehmen : UNTERNEHMEN)}
            {spalte(ui.fussRecht, en ? EN.recht : RECHTLICHES)}
          </nav>
        </div>

        <nav className="pri-fuss-wissen" aria-labelledby="pri-fuss-wissen">
          <h2 className="gf-titel" id="pri-fuss-wissen">{ui.fussWissen}</h2>
          <ul>{(en ? EN.wissen : WISSEN).map(([href, label]) => <li key={href}><a href={inSprache(href, sprache)}>{feinstrich(label)}</a></li>)}</ul>
        </nav>

        {!OHNE_DEMO.test(pfad) && (
          <p className="pri-fuss-demo">
            <span>{ui.demoFuer} {feinstrich(ui.demoBand)}</span>
            <a href="/demo/kundenbereich">{ui.demoKnopf}</a>
          </p>
        )}

        <div className="gf-unten pri-fuss-unten">
          <p>{feinstrich(en ? HINWEIS_EN : HINWEIS_DE)}</p>
          <div className="pri-fuss-schluss">
            <p>© {new Date().getFullYear()} {FIAON_FIRMA.name}, Registered in England and Wales, Companies House No. {FIAON_FIRMA.companyNo} · Director: Justin Schwarzott. {en ? "All rights reserved." : "Alle Rechte vorbehalten."}</p>
            <p className="gf-recht">
              {!en && <a href="/status">Systemstatus</a>}
              <a href="/agent" title={en ? "Access for FIAON staff" : "Zugang für FIAON-Mitarbeiter"}>{en ? "Staff access" : "Mitarbeiter-Zugang"}</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

import { useEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import RechtsInhalt from "@/components/site/privat/RechtsInhalt";
import { FIAON_HOTLINES } from "@shared/fiaon-firma";

export default function ImpressumPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="rt">
      <GlassNav />
      <main>

        <div className="rt-rahmen">
          {/* Header */}
          <div className="rt-kopf">
            <h1>Impressum / Legal Notice</h1>
            <p className="rt-zusatz">
              Anbieterkennzeichnung gemäß § 5 Digitale-Dienste-Gesetz (DDG) sowie § 18 Abs. 2 Medienstaatsvertrag (MStV)
            </p>
            <p className="rt-zusatz">
              Provider identification pursuant to § 5 DDG (German Digital Services Act) and § 18 (2) MStV
            </p>
            {/* Anker-Navigation DE / EN */}
            <div className="rt-sprachen">
              <a href="#impressum-de">Deutsch</a>
              <a href="#impressum-en">English</a>
            </div>
          </div>

          <div id="impressum-de" className="rt-anker" />

          {/* Content */}
          <RechtsInhalt />
          <div className="rt-text">
            {/* Company Info */}
            <div className="rt-teil">
              <div>
                <p className="klein">Die Website und Plattform „FIAON" wird betrieben durch die:</p>
                <div className="rt-zeilen">
                  <p className="rt-name">FIAON LTD</p>
                  <p>128 City Road</p>
                  <p>London, EC1V 2NX</p>
                  <p>Vereinigtes Königreich (United Kingdom)</p>
                  <p className="klein">Eine nach dem Recht von England und Wales gegründete Limited Company (Companies Act 2006).</p>
                </div>
              </div>
            </div>

            {/* Representation */}
            <div className="rt-teil">
              <div>
                <h2>Vertretungsberechtigte Personen</h2>
                <p>
                  Vertreten durch den vertretungsberechtigten Director: Justin Schwarzott
                </p>
              </div>
            </div>

            {/* Contact */}
            <div className="rt-teil">
              <div>
                <h2>Kontakt</h2>
                <div className="rt-zeilen">
                  <p>E-Mail: support@fiaon.com</p>
                  {/* E-585 (18.12.2026): alle Hotlines aus EINER Quelle (shared/fiaon-firma.ts). */}
                  {FIAON_HOTLINES.map((h) => (
                    <p key={h.tel}>Telefon ({h.landDe}): <a href={`tel:${h.tel}`} className="nummer">{h.anzeige}</a></p>
                  ))}
                  <p className="klein">Die Kontaktaufnahme ist in deutscher und englischer Sprache möglich.</p>
                </div>
              </div>
            </div>

            {/* Registry */}
            <div className="rt-teil">
              <div>
                <h2>Registereintrag</h2>
                <div className="rt-zeilen">
                  <p>Eingetragen im Gesellschaftsregister für England und Wales (Companies House).</p>
                  <p>Registerbehörde: Companies House (England and Wales)</p>
                  <p>Company Registration Number: 17318250</p>
                  <p>Gegründet nach dem Companies Act 2006.</p>
                </div>
              </div>
            </div>

            {/* Responsible Person */}
            <div className="rt-teil">
              <div>
                <h2>Verantwortlich für redaktionelle und journalistische Inhalte (gem. § 18 Abs. 2 MStV)</h2>
                <p className="rt-name">Justin Schwarzott</p>
                <div>
                  <p>c/o FIAON LTD</p>
                  <p>128 City Road</p>
                  <p>London, EC1V 2NX</p>
                  <p>Vereinigtes Königreich (United Kingdom)</p>
                </div>
              </div>
            </div>

            {/* Regulatory Disclaimer */}
            <div className="rt-teil wichtig">
              <div>
                <h2>Regulatorischer Hinweis & Status-Offenlegung (Compliance Disclaimer)</h2>
                <p>
                  Die FIAON LTD (Betreiberin der Plattform „FIAON") erbringt ausschließlich Dienstleistungen in den Bereichen <strong>Software-as-a-Service (SaaS), Datenanalyse, E-Learning und Bereitstellung digitaler Informationssysteme</strong>.
                </p>
                <div className="rt-gruppe">
                  <div>
                    <h3>1. Keine Kredit- oder Darlehensvermittlung:</h3>
                    <p>Die Betreiberin ist ausdrücklich kein Kreditvermittler, Darlehensvermittler oder Finanzanlagenvermittler im Sinne der Gewerbeordnung (insbesondere § 34c, § 34d, § 34f, § 34k GewO). FIAON betreibt keine Anlageberatung, Rechtsberatung oder Steuerberatung. Es werden keine Finanzprodukte aktiv vermittelt, empfohlen oder vertrieben.</p>
                  </div>
                  <div>
                    <h3>2. Keine Bankgeschäfte:</h3>
                    <p>Die Betreiberin ist kein Kreditinstitut oder Finanzdienstleistungsinstitut im Sinne des Kreditwesengesetzes (KWG) und unterliegt nicht der Aufsicht der Bundesanstalt für Finanzdienstleistungsaufsicht (BaFin). Die Plattform gibt keine Kreditkarten heraus, gewährt keine Kredite und führt keine Bankgeschäfte durch.</p>
                  </div>
                  {/* E-283 (05.10.2026): Hier stand „vollständig unabhängig von Banken … ausschließlich durch die Abonnement-
                      Gebühren … zu keinem Zeitpunkt … Provisionen …". Falsch, seit FIAON je Kontoeröffnung bei der
                      Partnerbank vergütet wird (server/lib/fiaon-konto-karte.ts) — und das Wort steht unter Wortverbot.
                      Jetzt inhaltsgleich mit AGB § 2 „Partnerbank und Vergütung". */}
                  <div>
                    <h3>3. Partnerbank und Vergütung:</h3>
                    <p>FIAON finanziert sich über die Preise, die Nutzer für Pakete und Zusatzleistungen zahlen, und über die Vergütung seiner Partnerbank: Eröffnet ein Kunde über den Antragslink, den er von FIAON erhält, ein Konto bei der Partnerbank, erhält FIAON dafür eine Vergütung. Für den Kunden entstehen dadurch keine Kosten, und der Preis seines Pakets hängt davon nicht ab. Über Konto und Karte entscheidet allein die Bank. Andere auf der Plattform genannte Anbieter und Finanzprodukte nennt FIAON nur zur Information; von ihnen erhält FIAON keine Vergütung.</p>
                  </div>
                  <div>
                    <h3>4. Eigenverantwortlichkeit des Nutzers:</h3>
                    <p>Alle bereitgestellten Analysen, Strategien (Credit-Building) und Daten-Dashboards dienen ausschließlich der finanziellen Bildung des Nutzers. Die Umsetzung der erlernten Strategien sowie die Stellung von Anträgen bei Finanzinstituten erfolgt zu 100 % in der Eigenverantwortung des Nutzers. Die Betreiberin übernimmt keinerlei Garantie, Haftung oder Gewährleistung für die erfolgreiche Bewilligung von Kreditkarten, Krediten oder spezifischen Kreditlimits durch externe Banken.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Disclaimer */}
            <div className="rt-teil">
              <div>
                <h2>Haftungsausschluss (Disclaimer)</h2>
                <div className="rt-gruppe">
                  <div>
                    <h3>Haftung für Inhalte</h3>
                    <p>Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen. Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend entfernen.</p>
                    <p>Alle Berechnungen, Score-Simulationen und strategischen Hinweise, die durch unsere Software generiert werden, basieren auf theoretischen Modellen. Sie stellen keine verbindliche Vorhersage über das tatsächliche Verhalten von Banken oder Auskunfteien (wie z.B. der SCHUFA Holding AG) dar.</p>
                  </div>
                  <div>
                    <h3>Haftung für Links</h3>
                    <p>Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen. Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Vorgesetzter der Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der Verlinkung nicht erkennbar. Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete Anhaltspunkte einer Rechtsverletzung unzumutbar. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Links umgehend entfernen.</p>
                  </div>
                  <div>
                    <h3>Urheberrecht</h3>
                    <p>Die durch die Seitenbetreiber erstellten Inhalte, Quellcodes, Algorithmen und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind nur für den privaten, nicht kommerziellen Gebrauch gestattet. Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden, bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen werden wir derartige Inhalte umgehend entfernen.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Dispute Resolution */}
            <div className="rt-teil">
              <div>
                <h2>Streitbeilegung</h2>
                <div className="rt-gruppe">
                  {/* E-283 (05.10.2026): Der Absatz „EU-Streitschlichtung" mit Link auf die OS-Plattform ist weg — die
                      Plattform der EU ist seit dem 20.07.2025 abgeschaltet (wie AGB § 12). */}
                  <div>
                    <h3>Verbraucherstreitbeilegung / Universalschlichtungsstelle</h3>
                    <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ═══════════ ENGLISH VERSION / LEGAL NOTICE ═══════════ */}
            <div id="impressum-en" className="rt-anker">
              <div className="rt-kopf zweite">
                <h2>Legal Notice (English Version)</h2>
                <p className="rt-zusatz">
                  The German version above is the authoritative version. This English translation is provided for convenience.
                </p>
              </div>
            </div>

            {/* EN: Provider */}
            <div className="rt-teil">
              <div>
                <p className="klein">The website and platform "FIAON" is operated by:</p>
                <div className="rt-zeilen">
                  <p className="rt-name">FIAON LTD</p>
                  <p>Registered Office: 128 City Road</p>
                  <p>London, EC1V 2NX</p>
                  <p>United Kingdom</p>
                  <p className="klein">A private company limited by shares, incorporated in England and Wales under the Companies Act 2006.</p>
                </div>
              </div>
            </div>

            {/* EN: Representation, Registry, Contact */}
            <div className="rt-teil">
              <div>
                <h2>Company Details</h2>
                <div className="rt-zeilen">
                  <p><strong>Represented by (Director):</strong> Justin Schwarzott</p>
                  <p><strong>Registrar:</strong> Companies House (England and Wales)</p>
                  <p><strong>Company Registration Number:</strong> 17318250</p>
                  <p><strong>Contact:</strong> support@fiaon.com (correspondence in English and German)</p>
                  <p><strong>Phone:</strong> {FIAON_HOTLINES.map((h, i) => <span key={h.tel}>{i > 0 ? " · " : ""}<a href={`tel:${h.tel}`} className="nummer">{h.anzeige}</a> ({h.landEn})</span>)}</p>
                  <p><strong>Responsible for editorial content (§ 18 (2) MStV):</strong> Justin Schwarzott, c/o FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom</p>
                </div>
              </div>
            </div>

            {/* EN: Regulatory Disclaimer */}
            <div className="rt-teil wichtig">
              <div>
                <h2>Regulatory Notice & Status Disclosure (Compliance Disclaimer)</h2>
                <p>
                  FIAON LTD (operator of the "FIAON" platform) exclusively provides services in the fields of <strong>Software-as-a-Service (SaaS), data analytics, e-learning and the provision of digital information systems</strong>.
                </p>
                <div className="rt-gruppe">
                  <div>
                    <h3>1. No credit or loan brokerage:</h3>
                    <p>The operator is expressly not a credit broker, loan broker or financial investment broker within the meaning of the German Trade Regulation Act (Gewerbeordnung, in particular § 34c, § 34d, § 34f, § 34k GewO). FIAON does not provide investment advice, legal advice or tax advice. No financial products are actively brokered, recommended or distributed.</p>
                  </div>
                  <div>
                    <h3>2. No banking business:</h3>
                    <p>The operator is not a credit institution or financial services institution within the meaning of the German Banking Act (Kreditwesengesetz, KWG) and is not subject to supervision by the German Federal Financial Supervisory Authority (BaFin) or the UK Financial Conduct Authority (FCA). The platform does not issue credit cards, does not grant loans and does not conduct banking business of any kind.</p>
                  </div>
                  <div>
                    <h3>3. Partner bank and remuneration:</h3>
                    <p>FIAON is funded by the prices users pay for packages and additional services, and by the remuneration from its partner bank: if a customer opens an account with the partner bank via the application link they receive from FIAON, FIAON receives a fee for it. This costs the customer nothing, and the price of their package does not depend on it. Decisions on the account and the card rest solely with the bank. Other providers and financial products mentioned on the platform are named for information only; FIAON receives no remuneration from them.</p>
                  </div>
                  <div>
                    <h3>4. User's own responsibility:</h3>
                    <p>All analyses, strategies (credit building) and data dashboards provided serve exclusively the financial education of the user. The implementation of the strategies learned as well as the submission of applications to financial institutions is carried out 100% at the user's own responsibility. The operator assumes no guarantee, liability or warranty whatsoever for the successful approval of credit cards, loans or specific credit limits by external banks.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* EN: Dispute Resolution */}
            <div className="rt-teil">
              <div>
                <h2>Dispute Resolution</h2>
                <div className="rt-gruppe">
                  <div>
                    <h3>Consumer dispute resolution</h3>
                    <p>We are neither willing nor obliged to participate in dispute resolution proceedings before a consumer arbitration board.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <PremiumFooter />
    </div>
  );
}

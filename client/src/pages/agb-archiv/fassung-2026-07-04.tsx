// ═══════════════════════════════════════════════════════════════════════════
// AGB — ARCHIVFASSUNG VOM 04.07.2026 (abgelegt am 05.10.2026, E-283)
//
// Anbieterin FIAON LTD, Zahlung per Vorkasse/Überweisung, monatlich.
// Wörtlich aus Git 99756b7e (client/src/pages/agb.tsx). Geändert sind NUR der
// Name der Komponente, der Import und die Zeile <ArchivKopf …/> — kein Wort des
// Textes. Sie galt für Verträge vom 04.07. bis 02.09.2026 (agb_stand leer;
// späteres § 6 Abs. 8): fiaon.com/agb/2026-07-04.
// NICHT „verbessern“, auch keine Tippfehler oder Wortverbote: Ein Archiv, das
// sich ändert, belegt nichts mehr. Neue Formulierungen gehören in die aktuelle
// Fassung (client/src/pages/agb.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import RechtsInhalt from "@/components/site/privat/RechtsInhalt";
import { ArchivKopf } from "./ArchivKopf";

export default function AgbFassung20260704() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="rt">
      <GlassNav />
      <main>

        <div className="rt-rahmen">
        <ArchivKopf fassung="2026-07-04" />
        {/* Header */}
        <div className="rt-kopf">
          <h1>Allgemeine Geschäftsbedingungen (AGB)</h1>
          <p className="rt-zusatz">
            FIAON-Plattform
          </p>
        </div>

        {/* Content */}
        <RechtsInhalt />
          <div className="rt-text">
          {/* Präambel */}
          <div className="rt-teil">
            <div>
              <h2>Präambel</h2>
              <p>
                Die FIAON LTD, 128 City Road, London, EC1V 2NX, Vereinigtes Königreich, eingetragen im Companies House (England and Wales) unter der Company Registration Number 17318250, vertreten durch den Director Justin Schwarzott (nachfolgend „Anbieterin" oder „FIAON"), betreibt unter der Domain fiaon.com eine internetbasierte Software-as-a-Service (SaaS) und E-Learning-Plattform. Die Plattform bietet Nutzern KI-gestützte Datenanalysen, Score-Simulationen und Schulungsmodule zur strategischen Optimierung privater und geschäftlicher Finanzprofile (sog. „Credit-Building").
              </p>
              <p>
                Diese AGB regeln das Vertragsverhältnis zwischen der Anbieterin und den registrierten Nutzern (nachfolgend „Nutzer" oder „Kunde").
              </p>
            </div>
          </div>

          {/* § 1 */}
          <div className="rt-teil">
            <div>
              <h2>§ 1 Geltungsbereich</h2>
              <p>
                Diese Allgemeinen Geschäftsbedingungen gelten für alle Verträge über die Nutzung der Software-Plattform FIAON, die zwischen der Anbieterin und dem Nutzer geschlossen werden.
              </p>
              <p>
                Das Angebot richtet sich sowohl an Verbraucher im Sinne des § 13 BGB als auch an Unternehmer im Sinne des § 14 BGB.
              </p>
              <p>
                Abweichende, entgegenstehende oder ergänzende Allgemeine Geschäftsbedingungen des Nutzers werden nur dann und insoweit Vertragsbestandteil, als die Anbieterin ihrer Geltung ausdrücklich in Textform zugestimmt hat. Dieses Zustimmungserfordernis gilt in jedem Fall, beispielsweise auch dann, wenn die Anbieterin in Kenntnis der AGB des Nutzers die Leistung vorbehaltlos ausführt.
              </p>
            </div>
          </div>

          {/* § 2 */}
          <div className="rt-teil wichtig">
            <div>
              <h2>§ 2 Vertragsgegenstand und regulatorischer Status (Wichtiger Hinweis)</h2>
              <p>
                Vertragsgegenstand ist die entgeltliche Bereitstellung des Zugangs zur webbasierten Software FIAON sowie die Bereitstellung digitaler Informations- und Schulungsinhalte (SaaS).
              </p>
              <div className="rt-gruppe">
                <div>
                  <h3>Keine Finanzvermittlung:</h3>
                  <p>Die Anbieterin betreibt ausdrücklich keine Kreditvermittlung, Darlehensvermittlung, Anlageberatung oder Finanzanlagenvermittlung im Sinne der §§ 34c, 34d, 34f oder 34i der Gewerbeordnung (GewO). Die Anbieterin ist kein Kredit- oder Finanzdienstleistungsinstitut nach dem Kreditwesengesetz (KWG) und unterliegt nicht der Aufsicht der BaFin.</p>
                </div>
                <div>
                  <h3>Unabhängigkeit:</h3>
                  <p>FIAON vermittelt keine Finanzprodukte. Die Plattform erhält keine Affiliate-Provisionen, Lead-Vergütungen oder Kick-backs von Banken oder Kreditkartenherausgebern. Etwaige auf der Plattform erwähnte Anbieter oder Finanzprodukte (z. B. im „Kartenkompass") basieren auf neutralen Algorithmen und dienen ausschließlich Informationszwecken.</p>
                </div>
                <div>
                  <h3>Eigenverantwortung:</h3>
                  <p>Die Software liefert datenbasierte Strategien. Der Nutzer trifft alle finanziellen Entscheidungen, insbesondere die Stellung von Kreditkartenanträgen, vollständig eigenverantwortlich und direkt beim jeweiligen Finanzinstitut.</p>
                </div>
              </div>
            </div>
          </div>

          {/* § 3 */}
          <div className="rt-teil">
            <div>
              <h2>§ 3 Vertragsschluss und Registrierung</h2>
              <p>
                Die Präsentation der Leistungspakete (z. B. Starter, Pro, Ultra, High End) auf der Website stellt kein rechtlich bindendes Angebot dar, sondern eine Aufforderung zur Abgabe einer Bestellung (invitatio ad offerendum).
              </p>
              <p>
                Um die Plattform zu nutzen, muss der Nutzer ein Kundenkonto (Setup) anlegen. Der Vertrag kommt zustande, indem der Nutzer am Ende des Bestellprozesses den Button „Konto eröffnen" (oder eine entsprechend eindeutig beschriftete Schaltfläche) anklickt und die Anbieterin das Angebot durch eine Auftragsbestätigung per E-Mail oder durch die unmittelbare Freischaltung des Dashboards annimmt.
              </p>
              <p>
                Der Nutzer verpflichtet sich, bei der Registrierung wahrheitsgemäße und vollständige Angaben zu machen.
              </p>
              <p>
                <strong>Account-Sharing-Verbot:</strong> Die Zugangsdaten sind personalisiert und streng vertraulich zu behandeln. Die Weitergabe der Zugangsdaten an Dritte ist untersagt. Bei Zuwiderhandlung behält sich die Anbieterin das Recht vor, den Account fristlos zu sperren und Schadensersatz geltend zu machen.
              </p>
            </div>
          </div>

          {/* § 4 */}
          <div className="rt-teil">
            <div>
              <h2>§ 4 Leistungsumfang und Verfügbarkeit</h2>
              <p>
                Der genaue Funktionsumfang (z. B. Umfang der KI-Profilanalyse, Nutzung des Score-Simulators, Coaching-Module, 1-on-1 Strategy-Calls) ergibt sich aus der jeweiligen Leistungsbeschreibung des gebuchten Pakets zum Zeitpunkt des Vertragsschlusses.
              </p>
              <p>
                Die Anbieterin schuldet keinen bestimmten wirtschaftlichen Erfolg. Insbesondere wird keine Gewährleistung oder Garantie dafür übernommen, dass der Nutzer durch die Anwendung der bereitgestellten Strategien eine bestimmte Kreditkarte, ein bestimmtes Kreditlimit oder eine Verbesserung seines Bonitäts-Scores bei Auskunfteien (z. B. SCHUFA) erhält. Die Entscheidung hierüber obliegt ausschließlich den externen Banken und Algorithmen der Auskunfteien.
              </p>
              <p>
                Die Anbieterin gewährleistet eine Verfügbarkeit der SaaS-Dienste von 98,5 % im Jahresmittel. Hiervon ausgenommen sind Zeiten, in denen die Plattform aufgrund von technischen oder sonstigen Problemen, die nicht im Einflussbereich der Anbieterin liegen (höhere Gewalt, Verschulden Dritter), nicht zu erreichen ist, sowie routinemäßige Wartungsarbeiten.
              </p>
            </div>
          </div>

          {/* § 5 */}
          <div className="rt-teil">
            <div>
              <h2>§ 5 Preise und Zahlungsbedingungen</h2>
              <p>
                Es gelten die im Zeitpunkt der Bestellung auf der Website ausgewiesenen monatlichen Abonnement-Gebühren. Alle Preise verstehen sich in Euro. Für Verbraucher verstehen sich die Preise inklusive der gesetzlichen Umsatzsteuer.
              </p>
              <p>
                Die Gebühren für das gewählte Abonnement sind jeweils monatlich im Voraus zur Zahlung fällig.
              </p>
              <p>
                Die Zahlung erfolgt per Vorkasse durch SEPA-Banküberweisung auf das in der Bestellbestätigung genannte Geschäftskonto der Anbieterin. Der Zugang wird nach Zahlungseingang freigeschaltet.
              </p>
              <p>
                Befindet sich der Nutzer im Zahlungsverzug, ist die Anbieterin berechtigt, den Zugang zum Dashboard bis zur vollständigen Begleichung der offenen Forderung zu sperren. Die Verpflichtung zur Zahlung der monatlichen Gebühr bleibt hiervon unberührt.
              </p>
            </div>
          </div>

          {/* § 6 */}
          <div className="rt-teil">
            <div>
              <h2>§ 6 Laufzeit, Kündigung und Upgrades</h2>
              <p>
                Der Vertrag wird auf unbestimmte Zeit geschlossen. Die Mindestlaufzeit beträgt einen (1) Monat.
              </p>
              <p>
                Das Abonnement kann von beiden Seiten jederzeit ohne Angabe von Gründen mit einer Frist von 24 Stunden zum Ende des jeweiligen Abrechnungsmonats gekündigt werden. Die Kündigung kann durch den Nutzer unkompliziert per Klick im Account-Dashboard oder durch eine E-Mail an support@fiaon.com erfolgen.
              </p>
              <p>
                <strong>Upgrades:</strong> Der Nutzer kann jederzeit in ein höheres Leistungspaket wechseln (Upgrade). Das Upgrade wird sofort wirksam. Die bereits entrichtete Gebühr für den laufenden Abrechnungsmonat wird anteilig auf den neuen Paketpreis angerechnet.
              </p>
              <p>
                Das Recht zur außerordentlichen Kündigung aus wichtigem Grund bleibt unberührt. Ein wichtiger Grund liegt für die Anbieterin insbesondere vor, wenn der Nutzer die Plattform missbräuchlich nutzt, das Account-Sharing-Verbot verletzt oder mit fälligen Zahlungen in Verzug gerät.
              </p>
            </div>
          </div>

          {/* § 7 */}
          <div className="rt-teil">
            <div>
              <h2>§ 7 Geistiges Eigentum und Nutzungsrechte</h2>
              <p>
                Die Software FIAON, alle damit verbundenen Quellcodes, Algorithmen, UI-Designs, Texte, Coaching-Videos sowie das zugrundeliegende methodische Konzept sind urheberrechtlich geschützt und geistiges Eigentum der FIAON LTD.
              </p>
              <p>
                Dem Nutzer wird für die Dauer der Vertragslaufzeit ein einfaches, nicht übertragbares, nicht unterlizenzierbares und räumlich unbeschränktes Recht eingeräumt, die Software über einen Webbrowser bestimmungsgemäß zu nutzen.
              </p>
              <p>
                Es ist dem Nutzer strikt untersagt, die Software zu vervielfältigen, zu dekompilieren (Reverse Engineering), zu verändern oder automatisierte Skripte (Scraping) zur Datengewinnung einzusetzen.
              </p>
              <p>
                <strong>Die kommerzielle Weiterverwertung der Strategien:</strong> Der Nutzer darf die erlernten Strategien und Dashboards ausschließlich für eigene, interne Zwecke nutzen. Eine gewerbliche Nutzung, bei der der Nutzer als Berater auftritt und die FIAON-Inhalte an Dritte verkauft oder lizenziert, ist untersagt.
              </p>
            </div>
          </div>

          {/* § 8 */}
          <div className="rt-teil">
            <div>
              <h2>§ 8 Haftungsbeschränkung</h2>
              <p>
                Die Anbieterin haftet nach den gesetzlichen Bestimmungen für Schäden aus der Verletzung des Lebens, des Körpers oder der Gesundheit, die auf einer fahrlässigen oder vorsätzlichen Pflichtverletzung der Anbieterin beruhen, sowie für sonstige Schäden, die auf einer vorsätzlichen oder grob fahrlässigen Pflichtverletzung oder Arglist beruhen.
              </p>
              <p>
                Für einfache Fahrlässigkeit haftet die Anbieterin nur bei der Verletzung einer wesentlichen Vertragspflicht (Kardinalpflicht). Kardinalpflichten sind Pflichten, deren Erfüllung die ordnungsgemäße Durchführung des Vertrags überhaupt erst ermöglicht und auf deren Einhaltung der Vertragspartner regelmäßig vertrauen darf. In diesem Fall ist die Haftung auf den Ersatz des vertragstypischen, vorhersehbaren Schadens begrenzt.
              </p>
              <p>
                Eine weitergehende Haftung der Anbieterin ist ausgeschlossen. Insbesondere wird jegliche Haftung für abgelehnte Anträge bei Banken, Verschlechterungen des Bonitäts-Scores oder entgangene Gewinne (etwa durch nicht gewährtes Cashback oder verwehrte Business-Kreditlinien) ausdrücklich ausgeschlossen. Der Nutzer handelt in allen Finanzangelegenheiten auf eigenes Risiko.
              </p>
              <p>
                Soweit die Haftung der Anbieterin ausgeschlossen oder beschränkt ist, gilt dies auch für die persönliche Haftung von Arbeitnehmern, Vertretern und Erfüllungsgehilfen der Anbieterin.
              </p>
            </div>
          </div>

          {/* § 9 */}
          <div className="rt-teil">
            <div>
              <h2>§ 9 Datenschutz</h2>
              <p>
                Die Erhebung und Verarbeitung personenbezogener Daten erfolgt streng nach den Vorgaben der Datenschutz-Grundverordnung (DSGVO).
              </p>
              <p>
                Es wird ausdrücklich klargestellt, dass die Anbieterin eine Software-Plattform ist und zu keinem Zeitpunkt selbstständig Bonitätsanfragen bei der SCHUFA Holding AG oder anderen Auskunfteien durchführt.
              </p>
              <p>
                Weitere Details zur Datenverarbeitung sind der Datenschutzerklärung der Anbieterin unter fiaon.com/datenschutz zu entnehmen.
              </p>
            </div>
          </div>

          {/* § 10 */}
          <div className="rt-teil wichtig">
            <div>
              <h2>§ 10 Widerrufsrecht für Verbraucher</h2>
              <p>
                Schließt der Nutzer den Vertrag als Verbraucher (§ 13 BGB), steht ihm das gesetzliche Widerrufsrecht zu.
              </p>
              
              <div className="rt-kasten">
                <h3>Widerrufsbelehrung</h3>
                
                <h4>Widerrufsrecht</h4>
                <p>
                  Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen. Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.
                </p>
                <p>
                  Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom, E-Mail: support@fiaon.com) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.
                </p>
                <p>
                  Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.
                </p>
                
                <h4>Folgen des Widerrufs</h4>
                <p>
                  Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.
                </p>
                
                <h4>Erlöschen des Widerrufsrechts bei digitalen Inhalten (WICHTIG)</h4>
                <p>
                  Das Widerrufsrecht erlischt bei einem Vertrag über die Bereitstellung von nicht auf einem körperlichen Datenträger befindlichen digitalen Inhalten (wie dem Zugang zur SaaS-Plattform und den E-Learning-Modulen) vorzeitig, wenn wir mit der Ausführung des Vertrags begonnen haben, nachdem Sie:
                </p>
                <ul className="rt-liste">
                  <li>ausdrücklich zugestimmt haben, dass wir mit der Ausführung des Vertrags vor Ablauf der Widerrufsfrist beginnen, und</li>
                  <li>Ihre Kenntnis davon bestätigt haben, dass Sie durch Ihre Zustimmung mit Beginn der Ausführung des Vertrags Ihr Widerrufsrecht verlieren.</li>
                </ul>
                <p className="klein">
                  (Hinweis für die Umsetzung: Diesen Verzicht müsst ihr als Checkbox im Checkout-Prozess zwingend abfragen!)
                </p>
              </div>
              
              <div className="rt-kasten">
                <h4>Muster-Widerrufsformular</h4>
                <p className="klein">(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)</p>
                <p><strong>An:</strong> FIAON LTD, 128 City Road, London, EC1V 2NX, United Kingdom, E-Mail: support@fiaon.com</p>
                <p>Hiermit widerrufe(n) ich/wir () den von mir/uns () abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung: Zugang zur FIAON-Software</p>
                <p>Bestellt am (*)</p>
                <p>Name des/der Verbraucher(s)</p>
                <p>Anschrift des/der Verbraucher(s)</p>
                <p>Datum, Unterschrift (nur bei Mitteilung auf Papier)</p>
                <p className="klein">(*) Unzutreffendes streichen.</p>
              </div>
            </div>
          </div>

          {/* § 11 */}
          <div className="rt-teil">
            <div>
              <h2>§ 11 Änderungen der Allgemeinen Geschäftsbedingungen</h2>
              <p>
                Die Anbieterin ist berechtigt, diese AGB mit Wirkung für die Zukunft zu ändern, sofern gesetzliche, behördliche oder technische Veränderungen dies erforderlich machen und der Nutzer hierdurch nicht unangemessen benachteiligt wird. Die Nutzer werden spätestens vier (4) Wochen vor dem geplanten Inkrafttreten der neuen AGB per E-Mail informiert. Widerspricht der Nutzer nicht innerhalb von vier Wochen nach Zugang der E-Mail, gelten die geänderten AGB als angenommen. Auf das Widerspruchsrecht und die Rechtsfolgen des Schweigens wird in der Änderungsmitteilung gesondert hingewiesen.
              </p>
            </div>
          </div>

          {/* § 12 */}
          <div className="rt-teil">
            <div>
              <h2>§ 12 Schlussbestimmungen</h2>
              {/* LEGAL REVIEW REQUIRED: Rechtswahl/Gerichtsstand UK Ltd vs. deutsches Verbraucherrecht — bestehender Text bewusst NICHT umformuliert, anwaltliche Prüfung (LEXR) ausstehend. */}
              <p>
                Es gilt das Recht der Bundesrepublik Deutschland unter Ausschluss des UN-Kaufrechts. Zwingende Verbraucherschutzbestimmungen des Staates, in dem der Verbraucher seinen gewöhnlichen Aufenthalt hat, bleiben hiervon unberührt.
              </p>
              <p>
                Ist der Nutzer Kaufmann, eine juristische Person des öffentlichen Rechts oder ein öffentlich-rechtliches Sondervermögen, ist der ausschließliche Gerichtsstand für alle Streitigkeiten aus diesem Vertrag München.
              </p>
              <p>
                Die Europäische Kommission stellt unter https://ec.europa.eu/consumers/odr/ eine Plattform zur Online-Streitbeilegung (OS) bereit. Die Anbieterin ist weder verpflichtet noch bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
              </p>
              <p>
                Sollten einzelne Bestimmungen dieses Vertrages unwirksam sein oder werden, so wird hierdurch die Gültigkeit des Vertrages im Übrigen nicht berührt. Anstelle der unwirksamen Bestimmung gelten die gesetzlichen Vorschriften.
              </p>
            </div>
          </div>
        </div>
      </div>
      </main>
      <PremiumFooter />
    </div>
  );
}

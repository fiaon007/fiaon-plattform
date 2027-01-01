import { useEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import RechtsInhalt from "@/components/site/privat/RechtsInhalt";

// 19.09.2026 (E-191): Bis hier versprach diese Seite „keine Analyse-Tools" — Microsoft Clarity lief
// aber bei jedem Aufruf. Seitdem lädt nichts außer dem Notwendigen ohne Zustimmung (client/src/lib/
// werbung.ts); die Auswahl öffnet der Knopf unten (Ereignis „fiaon-einwilligung-oeffnen", gehört dem
// Hinweis components/site/EinwilligungsHinweis.tsx). ANWALT: Text mit der Datenschutzerklärung (VI.) abgleichen.
//
// 24.09.2026 (E-239): Meta nachgetragen. Seit 22.09. lädt Marketing den Meta-Pixel, und der Server
// schickt dieselben Ereignisse per Conversions API (gehashte Kontaktdaten) — diese Seite nannte nur
// Google Ads. Neu: Einleitung nennt Meta, Tabellenzeile Meta, fiaon_kampagne im Session Storage,
// USA-Absatz mit Meta. Das Retargeting-Versprechen ist jetzt so gefasst, dass es wahr bleibt: Wir
// legen keine Zielgruppen aus Besuchern an (Werbekonto am 24.09. geprüft: keine eigenen Zielgruppen);
// Messung und die Optimierung der Auslieferung durch Meta sind genannt. „Keine Werbenetzwerke" stimmte
// mit dem Pixel nicht mehr — gemeint war: keine fremde Werbung auf fiaon.com. ANWALT: mit VI a abgleichen.
// Gegenlesen 24.09.: „ausschließlich durch die Abonnement-Gebühren" und „keine Weiterleitung an Banken
// über Provisionslinks" stimmten seit der Einladung zur Partnerbank (DKB, E-067/E-206, 10 € je Eröffnung)
// nicht mehr — gestrichen, statt „vor allem durch die Gebühren unserer Kunden".
const auswahlOeffnen = () => window.dispatchEvent(new Event("fiaon-einwilligung-oeffnen"));

export default function CookieEinstellungenPage() {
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
            <h1>Cookie-Einstellungen & Lokale Speicherung</h1>
            <p className="rt-zusatz">
              Notwendig ist nur, was den Betrieb sichert — alles andere nur mit Ihrer Zustimmung
            </p>
          </div>

          {/* Content */}
          <RechtsInhalt />
          <div className="rt-text">
            {/* Intro */}
            <div className="rt-teil">
              <div>
                <h2>Unser Grundsatz</h2>
                <p>
                  Als unabhängige Software-as-a-Service (SaaS) Plattform finanzieren wir uns vor allem durch die Gebühren unserer Kunden. Wir verkaufen keine Daten und zeigen auf fiaon.com keine fremde Werbung.
                </p>
                <p>
                  Ohne Ihre Zustimmung laden wir nur, was für den sicheren und fehlerfreien Betrieb zwingend nötig ist, und unsere eigene Reichweitenmessung, die ohne Cookies und ohne Speicher auf Ihrem Gerät auskommt (<a href="/datenschutz#reichweite">Datenschutzerklärung III a</a>). Statistik (Microsoft Clarity, Google Analytics) und die Messung unserer Anzeigen (Google Ads sowie Meta Pixel und Conversions API für Facebook und Instagram) laden erst, wenn Sie zustimmen. Gemessen wird, ob ein Antrag, Termin oder Kauf auf eine unserer Anzeigen folgt; mit diesen Meldungen optimiert Meta die Auslieferung unserer Anzeigen. Zielgruppen aus den Besuchern von fiaon.com (Retargeting) legen wir nicht an — auch nicht mit Ihrer Zustimmung.
                </p>
                <p>
                  Ihre Wahl können Sie jederzeit ändern oder widerrufen:
                </p>
                <button type="button" onClick={auswahlOeffnen} className="rt-knopf">
                  Cookie-Einstellungen öffnen
                </button>
                <p>
                  Die nachfolgende Übersicht informiert Sie darüber, welche Daten wir auf Ihrem Endgerät speichern.
                </p>
              </div>
            </div>

            {/* 1. Was sind Cookies und Local Storage */}
            <div className="rt-teil">
              <div>
                <h2>1. Was sind Cookies und Local Storage?</h2>
                <p>
                  Cookies sind kleine Textdateien, die von einer Website auf Ihrem Endgerät (Computer, Tablet, Smartphone) abgelegt werden. Sie dienen dazu, Sie bei einem erneuten Besuch der Website wiederzuerkennen oder Sicherheitsfunktionen zu gewährleisten.
                </p>
                <p>
                  Local Storage (Lokale Speicherung) ist eine modernere Web-Technologie, die es unserer Web-App ermöglicht, Daten lokal und sicher im Cache Ihres Browsers zu speichern. Im Gegensatz zu Cookies werden Local Storage-Daten nicht bei jeder Anfrage an unsere Server übertragen, was die Plattform schneller und sicherer macht.
                </p>
              </div>
            </div>

            {/* 2. Zwingend erforderliche Technologien */}
            <div className="rt-teil wichtig">
              <div>
                <h2>2. Zwingend erforderliche Technologien (Essenziell)</h2>
                <p>
                  Diese Cookies und Speichertechnologien sind für die grundlegende Funktion der Website und der FIAON-Software zwingend notwendig. Ohne diese Technologien können Sie sich nicht in Ihr Dashboard einloggen, keine sicheren Zahlungen tätigen und die Plattform nicht nutzen.
                </p>
                <p>
                  Gemäß § 25 Abs. 2 TDDDG (Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz) ist für den Einsatz dieser zwingend erforderlichen Technologien keine vorherige, aktive Einwilligung (Opt-in) erforderlich. Sie sind standardmäßig aktiviert.
                </p>
                <p className="rt-fett">
                  Wir nutzen essenzielle Technologien für folgende Zwecke:
                </p>
                <div className="rt-gruppe">
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Sitzungsverwaltung (Session Management):</p>
                      <p>Um Sie nach dem Login in Ihr Konto als authentifizierten Nutzer zu identifizieren, damit Sie nicht bei jedem Klick Ihr Passwort neu eingeben müssen.</p>
                    </div>
                  </div>
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Sicherheit (CSRF-Tokens):</p>
                      <p>Um sicherzustellen, dass Anfragen an unsere Server tatsächlich von Ihnen stammen und um Cross-Site-Request-Forgery-Angriffe zu verhindern.</p>
                    </div>
                  </div>
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Ihre Cookie-Auswahl:</p>
                      <p>Ihre Entscheidung zu Statistik und Marketing speichern wir als „fiaon_einwilligung“ im Local Storage Ihres Browsers — damit wir Sie nicht bei jedem Aufruf erneut fragen. Sie bleibt, bis Sie sie ändern oder Ihre Browserdaten löschen.</p>
                    </div>
                  </div>
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Benutzeroberfläche (UI Preferences):</p>
                      <p>Um Ihre Interface-Einstellungen (z. B. die Auswahl zwischen Light Mode und Dark Mode oder das Ausblenden von Tooltips) lokal in Ihrem Browser zu speichern.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Cookies von Zahlungsdienstleistern */}
            <div className="rt-teil">
              <div>
                <h2>3. Cookies von Zahlungsdienstleistern (Stripe)</h2>
                <p>
                  Für die sichere Abwicklung Ihres monatlichen Abonnements nutzen wir den externen und zertifizierten Zahlungsdienstleister Stripe.
                </p>
                <p>
                  Wenn Sie den Checkout-Prozess aufrufen oder Ihr Abonnement verwalten, setzt Stripe eigenständig sogenannte Sicherheits-Cookies. Diese Cookies dienen nicht dem Marketing, sondern sind gesetzlich und technisch zwingend erforderlich, um:
                </p>
                <ul className="rt-liste">
                  <li>Betrugsprävention und Risikoanalysen in Echtzeit durchzuführen.</li>
                  <li>Die Authentifizierung von Zahlungen (z. B. 3D-Secure-Verfahren Ihrer Bank) sicherzustellen.</li>
                  <li>Die Vorgaben der europäischen Zahlungsdiensterichtlinie (PSD2) zu erfüllen.</li>
                </ul>
                <p>
                  Weitere Informationen zu den von Stripe verwendeten Cookies finden Sie in der Cookie-Richtlinie von Stripe unter: <a href="https://stripe.com/de/cookie-settings" target="_blank" rel="noopener noreferrer">stripe.com/de/cookie-settings</a>.
                </p>
              </div>
            </div>

            {/* 4. Statistik und Anzeigenmessung — nur mit Einwilligung (E-191) */}
            <div className="rt-teil">
              <div>
                <h2>4. Statistik und Anzeigenmessung — nur mit Ihrer Einwilligung</h2>
                <p>
                  Die folgenden Dienste laden erst, wenn Sie im Cookie-Hinweis zustimmen (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Ohne Zustimmung wird kein Skript dieser Anbieter geladen und kein Cookie gesetzt.
                </p>
                <div className="rt-tafel">
                  <table>
                    <thead>
                      <tr>
                        <th>Dienst und Anbieter</th>
                        <th>Zweck</th>
                        <th>Cookies · Speicherdauer</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><b>Microsoft Clarity</b> (Statistik)<br />Microsoft Corporation, Redmond, USA; in der EU Microsoft Ireland Operations Ltd., Dublin</td>
                        <td>Welche Seiten gelesen werden, wo Besucher hängen bleiben — mit Heatmaps und Sitzungsaufzeichnungen, in denen Eingaben in Formularfeldern maskiert sind.</td>
                        <td>_clck (1 Jahr), _clsk (1 Tag)</td>
                      </tr>
                      <tr>
                        <td><b>Google Analytics 4</b> (Statistik)<br />Google Ireland Limited, Dublin</td>
                        <td>Zugriffszahlen und Wege durch die Website, ohne Google-Signale und ohne Personalisierung.</td>
                        <td>_ga, _ga_* (2 Jahre)</td>
                      </tr>
                      <tr>
                        <td><b>Google Ads Conversion-Messung</b> (Marketing)<br />Google Ireland Limited, Dublin</td>
                        <td>Ob ein Gespräch oder ein Auftrag aus einer unserer Anzeigen kam. Keine personalisierte Werbung, kein Retargeting.</td>
                        <td>_gcl_au (90 Tage)</td>
                      </tr>
                      <tr>
                        <td><b>Meta Pixel und Conversions API</b> (Marketing)<br />Meta Platforms Ireland Ltd., Dublin</td>
                        <td>
                          Messung und Optimierung unserer Anzeigen auf Facebook und Instagram: ob ein Antrag, ein Termin oder ein Kauf auf eine Anzeige folgt. Unser Server übermittelt dasselbe Ereignis zusätzlich — mit gehashten Kontaktdaten (SHA-256) —, damit es auch zählt, wenn Ihr Browser den Pixel blockiert; auch das nur mit Ihrer Einwilligung. Für die Erhebung auf fiaon.com und die Übermittlung an Meta sind wir mit Meta gemeinsam verantwortlich (Art. 26 DSGVO, <a href="https://www.facebook.com/legal/controller_addendum" target="_blank" rel="noopener noreferrer">Meta Controller Addendum</a>). Einzelheiten: <a href="/datenschutz#meta">Datenschutzerklärung, Abschnitt VI a</a>.
                        </td>
                        <td>_fbp, _fbc (90 Tage)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p>
                  Mit Ihrer Einwilligung in Marketing merken wir uns außerdem für die Dauer Ihres Besuchs, aus welcher Anzeige oder Kampagne Sie kamen (Klick-Kennungen wie gclid und fbclid, utm-Angaben), als „fiaon_kampagne“ im Session Storage Ihres Browsers. Der Eintrag verschwindet, wenn Sie den Tab oder das Fenster schließen, und sofort, wenn Sie Marketing abwählen.
                </p>
                <p>
                  Microsoft, Google und Meta können Daten in den USA verarbeiten. Alle drei sind nach dem EU-US Data Privacy Framework zertifiziert, für das die Europäische Kommission am 10. Juli 2023 ein angemessenes Datenschutzniveau festgestellt hat (Art. 45 DSGVO). Einzelheiten stehen in unserer <a href="/datenschutz">Datenschutzerklärung</a> (Abschnitte VI und VI a).
                </p>
                <p className="rt-fett">
                  Was wir auch mit Ihrer Zustimmung nicht tun:
                </p>
                <div className="rt-gruppe">
                  <div className="rt-punkt">
                    <div>
                      {/* E-283 (05.10.2026): Die Überschrift hier verneinte ein Tracking von Bankanträgen — mit einem Wort
                          unter Wortverbot, und so stimmte es nicht: Der Antragslink der Partnerbank trägt eine Kennung
                          (clickref in server/lib/fiaon-konto-karte.ts), damit eine Kontoeröffnung zugeordnet werden kann.
                          Wahr bleibt: Auf fiaon.com setzt dafür kein Cookie. */}
                      <p className="rt-fett">Keine Cookies, die Bankanträge verfolgen:</p>
                      <p>Auf fiaon.com setzen wir keine Cookies ein, um zu verfolgen, ob Sie bei einer Bank ein Konto oder eine Kreditkarte beantragen. Der Antragslink unserer Partnerbank, den Kunden von uns erhalten, trägt eine Kennung, damit uns eine Kontoeröffnung zugeordnet werden kann. Was nach dem Klick außerhalb von fiaon.com geschieht, regeln die Datenschutzhinweise der Bank und der Dienste, über die der Link führt.</p>
                    </div>
                  </div>
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Kein Retargeting:</p>
                      <p>Aus Ihrem Besuch legen wir keine Zielgruppen an und buchen keine Anzeigen, die sich gezielt an Besucher von fiaon.com richten. Was wir an Google und Meta melden, dient der Messung und der Optimierung unserer Anzeigen.</p>
                    </div>
                  </div>
                  <div className="rt-punkt">
                    <div>
                      <p className="rt-fett">Kein Verkauf von Profilen:</p>
                      <p>Wir verkaufen keine Daten über Sie. Ihre Anmeldung und Ihre Sitzung auf fiaon.com teilen wir mit niemandem; an Microsoft, Google und Meta geht nur, was oben beschrieben ist — und nur mit Ihrer Zustimmung.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 5. Verwaltung Ihrer Browser-Einstellungen */}
            <div className="rt-teil">
              <div>
                <h2>5. Verwaltung Ihrer Browser-Einstellungen</h2>
                <p>
                  Ihre Auswahl zu Statistik und Marketing ändern oder widerrufen Sie jederzeit über den Knopf „Cookie-Einstellungen öffnen“ oben auf dieser Seite. Der Widerruf gilt ab dann; bereits gesetzte Cookies der Anbieter löschen Sie über Ihren Browser.
                  {" "}Der Widerruf erreicht auch unseren Server: Meldungen, die sonst später an Meta gingen (etwa beim Eingang Ihrer Zahlung), unterbleiben danach.
                </p>
                <p>
                  Wenn Sie dennoch nicht möchten, dass essenzielle Cookies oder Local Storage-Daten auf Ihrem Endgerät gespeichert werden, können Sie dies über die Einstellungen Ihres Webbrowsers verhindern oder bestehende Daten löschen.
                </p>
                <div className="rt-kasten">
                  <p>
                    <span className="rt-fett">Bitte beachten Sie:</span> Wenn Sie essenzielle Cookies in Ihrem Browser blockieren, ist ein Login in das FIAON-Dashboard und die Nutzung unserer Software aus Sicherheitsgründen nicht mehr möglich.
                  </p>
                </div>
                <p className="rt-fett">
                  Anleitungen zur Verwaltung von Cookies in den gängigsten Browsern finden Sie hier:
                </p>
                <div className="rt-gruppe eng">
                  <div className="rt-punkt">
                    <p><strong>Google Chrome:</strong> Einstellungen &gt; Datenschutz und Sicherheit &gt; Cookies und andere Websitedaten</p>
                  </div>
                  <div className="rt-punkt">
                    <p><strong>Apple Safari:</strong> Einstellungen &gt; Datenschutz &gt; Cookies blockieren</p>
                  </div>
                  <div className="rt-punkt">
                    <p><strong>Mozilla Firefox:</strong> Einstellungen &gt; Datenschutz &amp; Sicherheit &gt; Cookies und Website-Daten</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Verantwortliche Stelle */}
            <div className="rt-teil">
              <div>
                <h2>Verantwortliche Stelle</h2>
                <div className="rt-zeilen">
                  <p className="rt-fett">FIAON LTD</p>
                  <p>128 City Road</p>
                  <p>London, EC1V 2NX</p>
                  <p>Vereinigtes Königreich (United Kingdom)</p>
                  <p>Company No. 17318250 · Director: Justin Schwarzott</p>
                  <p>E-Mail: support@fiaon.com</p>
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

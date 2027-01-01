// ═══════════════════════════════════════════════════════════════════════════
// DATENSCHUTZERKLÄRUNG — /datenschutz und /privacy (eine Seite, deutsch)
//
// 19.10.2026 (E-398), live auf Justins „go“ vom 19.10.2026 (LEXR liest den Text noch): neuer Abschnitt V a „Refinanzierung“ —
// Zahlungsansprüche dürfen an Finanzierungspartner (Bank, Factoring) verkauft werden; nur Vertrags- und
// Forderungsdaten, Art. 6 Abs. 1 lit. f DSGVO, Widerspruchsrecht nach Art. 21 DSGVO ausdrücklich und getrennt
// (Art. 21 Abs. 4). Der Einleitungssatz „Wir verkaufen keine Daten an Banken …“ ist genauer gefasst: Daten
// verkaufen wir nicht; eine Forderung kann verkauft werden. Bestandskunden werden VOR der ersten Übermittlung
// informiert (Art. 13 Abs. 3) — eigene Mail, noch nicht gebaut (kein Finanzierer ausgewählt).
// Rechtsrecherche 19.10.2026, Thema 1b.
//
// 17.09.2026 (E-188): zwei Abschnitte ergänzt, weil /business seit heute FIAON
// Global ist und dort Daten anfallen, die die Erklärung bisher nicht nannte:
//   VII a  FIAON Global — Auftrag für Unternehmen (Firma, Register, Unterzeichner,
//          Unterschrift als Bild, IP/Zeit der Unterschrift, Dokumentenraum)
//   VII b  Firmensuche und Auslesen des Impressums im Auftrag
// BEIDE ABSCHNITTE STEHEN ZUR ANWALTLICHEN DURCHSICHT MIT DEN GLOBAL-VERTRÄGEN
// (Register E-188 „offen: Anwalt"): Rechtsgrundlagen, die Weitergabe an Partner und
// Stellen in den USA (Art. 49 DSGVO) und der KI-Dienst beim Impressum sind nach
// bestem Wissen beschrieben, aber nicht anwaltlich geprüft. Genannt sind nur
// Anbieter, die heute wirklich angefragt werden (server/lib/firmensuche/index.ts):
// openregister.de für Deutschland, UID-Register und LINDAS für die Schweiz, VIES.
// Kommt ein Anbieter dazu (Schlüssel gesetzt), gehört er HIER hinein — vorher nicht.
// Die Nummern „VII a/b" sind Absicht: VIII–X behalten ihre Nummern, auf die
// Verträge und Mails verweisen können.
//
// 19.09.2026 (E-191): VI neu gefasst — Statistik (Microsoft Clarity, Google
// Analytics 4) und Anzeigenmessung (Google Ads) nur mit Einwilligung, dazu die
// Kampagnen-Zuordnung (gclid/utm, 13 Monate) und der Widerruf über den Knopf.
// VII a gilt jetzt für Unternehmen UND Privatpersonen. Beides zur anwaltlichen
// Durchsicht (Register E-191).
//
// 24.09.2026 (E-239): VI a neu — Meta (Facebook, Instagram). Seit 22.09. lädt die
// Marketing-Einwilligung den Meta-Pixel, der Server meldet dieselben Ereignisse per
// Conversions API (gehashte Kontaktdaten, IP, Browser, fbp/fbc), und Leads aus
// Meta-Lead-Formularen kommen direkt an (server/lib/fiaon-meta-leads.ts); ihre Stufen
// gehen nur mit der Lead-Kennung zurück (crmEreignis in server/lib/fiaon-meta-capi.ts).
// Die Erklärung nannte Meta nirgends. Einen Abschnitt zu WhatsApp Business gab es nicht
// — darum eigener Abschnitt statt Ergänzung. Nummer „VI a" wie bei VII a/b: die
// späteren Nummern bleiben. VI.3/VI.4 verweisen darauf, Stand auf 24.09. gesetzt.
// Beschrieben ist, was der Code HEUTE tut — auch, dass der Server einen Widerruf im
// Browser nicht erfährt (siehe VI a Nr. 7). ANWALT: VI a mit Controller Addendum prüfen.
//
// 08.10.2026 (IT-Etappe 1, Querprüfung): IV a neu — Unterlagen (Ausweis, Kontoauszug,
// Auskunft, weitere), der Upload-Link ohne Anmeldung, das Auslesen mit einem KI-Dienst
// (Anthropic oder OpenAI, USA — openaiFetch, KI-Weiche E-279), Art.-9-Maske nach dem
// Lesen, die FIAON Finanz- und Bonitätsauswertung samt FIAON-Finanzwert (Profiling ohne
// Entscheidung nach Art. 22) und die Speicherdauer entfernter Dateien (90 Tage). IV Nr. 3
// sagte „kein Transfer dieser Analysedaten in Drittländer“ — für das Auslesen der
// Kontoauszüge stimmt das nicht mehr; der Satz verweist jetzt auf IV a. Beschrieben ist,
// was der Code tut. ANWALT + DSFA (Art. 35) vor dem Start: Rechtsgrundlage für das LESEN
// von Art.-9-Daten im Auszug (maskiert wird erst danach), Garantien der Drittlandübermittlung,
// Speicherdauer der Unterlagen (heute: bis zur Löschung auf Verlangen — keine feste Frist im Code).
//
// 30.12.2026 (E-668): VI a Nr. 5 nennt auch die Stufen der Firmenkunden (Lead eingegangen, Gespräch geführt, Prüfung gestartet, Vertrag
// angenommen); vorher standen dort nur „Antrag fertig“ und „bezahlt“. Stand der Erklärung auf 30.12. gesetzt.
//
// 15.10.2026 (E-378): III a neu — die eigene Reichweitenmessung ohne Cookies (client/src/lib/besuch.ts,
// server/lib/fiaon-besuch.ts): was gemeldet wird, der Tages-Hash statt gespeicherter IP, die Verbindung mit
// einem Antrag, Art. 6 Abs. 1 lit. f, 400 Tage, Widerspruch über GPC/DNT (der Server hält sich daran).
// ANWALT: ob das Lesen von document.referrer durch das Skript unter § 25 Abs. 1 TDDDG fällt (strenge Lesart
// EDSA-Leitlinien 2/2023) — Fensterbreite und Sprache liest das Skript bewusst NICHT, sie kommen aus den Kopfzeilen.
//
// 05.11.2026 (E-476, Entscheidung 4A, Justins Wortlaut mit seinem Go): VII a Nr. 6 neu — der Hintergrund-Check vor dem
// Erstgespräch (öffentliche Angaben zum Unternehmen und zur geschäftlichen Rolle, Websuche über OpenAI), deutsch und in
// britischem Englisch aus shared/fiaon-lead-weg.ts. Dazu VII c: kein ARAS-Erinnerungsanruf mehr vor Global-Gesprächen
// (Scheibe 3, „kein ARAS für Leads“) — die Erinnerung kommt per Mail. ANWALT: prüft beides nachträglich.
//
// 22.10.2026 (E-408, Justin „mach alles fertig und go“): VII c neu — Telefonate, ARAS (KI) und Gesprächsaufzeichnung. Die Seite
// nannte Telefonate gar nicht. Beschrieben ist, was der Code tut: Vertragskunden zu ihrem Vertrag; alle anderen nur mit
// dokumentierter Einwilligung (fiaon_telefon_einwilligung, § 7a UWG: Nachweis fünf Jahre); KI-Hinweis zu Beginn; Twilio + OpenAI
// (gpt-live, store: false); Aufnahme und Abschrift nur nach hörbarem Ja; ohne Ja nur Zeiten, Ergebnis und eine Notiz aus den letzten
// Sätzen; automatische Qualitätsprüfung (Prüf-Mara, OpenAI); „nicht mehr anrufen“ sperrt sofort. Der Kästchen-Satz kommt aus
// ANTRAG_NEU_ANRUF_TEXT (dieselbe Konstante wie im Antrag). ANWALT: Rechtsträger von OpenAI für API-Kunden im EWR, Drittland-Garantien.
//
// 07.12.2026 (E-550, Nachbesserung nach der Gegenprüfung): VII a Nr. 7 neu — die Prüfung VOR dem Auftrag beim Kapital-Angebot für
// Privatpersonen („Zur Prüfung einreichen“): Zweck, Quellen (Sanktionslisten, öffentliche Register, Impressum), Entscheidung durch einen
// Menschen (kein Fall des Art. 22), Rechtsgrundlagen, Aufbewahrung ohne Vertrag. Beschrieben ist, was der Code tut — eine feste Löschfrist
// nach einer Ablehnung gibt es im Code NICHT (heute: Löschung auf Wunsch). ANWALT: Frist festlegen (z. B. sechs Monate, AGG § 21 Abs. 5),
// dann im Code umsetzen und hier nennen.
//
// 09.11.2026 (E-489, Nachbesserung): VII d neu — der Datenraum für Investoren (Angaben für die Vertraulichkeitsvereinbarung,
// Unterschrift mit Nachweis, Bestätigungscode bei neuer E-Mail, Protokoll jedes Abrufs, Vermerk mit Vorgangsnummer, Cookie fiaon_dr,
// keine Messung). Beschrieben ist, was server/lib/fiaon-datenraum.ts tut. ANWALT: Rechtsgrundlagen und Aufbewahrung prüfen.
//
// 31.12.2026 (E-684): VII e neu — WhatsApp. Die Seite nannte WhatsApp bisher nur nebenbei (Upload-Link, Ja zum Anruf). Beschrieben ist, was der
// Code tut: WhatsApp Business Platform von Meta (server/lib/fiaon-meta.ts, fiaon-whatsapp.ts); Dateien bleiben bei Meta, gespeichert werden Art,
// Name, Unterschrift und Kennung (fiaon-wa-medien.ts); Mara (KI, OpenAI) antwortet bei Anfragen zu FIAON Global (fiaon-mara-business.ts, letzte
// 16 Zeilen), bei Privatkunden nur, wenn der Schalter mara_wa_privat an ist (letzte 20 Zeilen) — am 31.12.2026 steht er auf „aus“ (fester
// Hinweis + Mensch); Mara öffnet keine Dateien; Prüf-Mara liest nur UNSERE Nachrichten; die Einschätzung vor der Annahme liest seit E-681 bis zu
// 90 Tage Verlauf, Unterschriften und bis zu drei PDFs (fiaon-global-pruef-whatsapp.ts: Ausweis, Bank, Bonität bleiben draußen, Nummern geschwärzt).
// Dazu VII a Nr. 7 um diese Einschätzung ergänzt (sie liest auch die öffentliche Prüfung). Eine feste Löschfrist für WhatsApp-Nachrichten gibt es
// im Code NICHT (heute: Löschung auf Wunsch) — so steht es auch da. ANWALT: Vertragspartner bei WhatsApp (Ireland Limited oder LLC, FIAON sitzt
// im Vereinigten Königreich), Rechtsträger von OpenAI, Speicherfrist.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import { ANTRAG_NEU_ANRUF_TEXT } from "@shared/fiaon-antrag-neu";
import { LEAD_HINTERGRUND_DATENSCHUTZ } from "@shared/fiaon-lead-weg";

// VII c Nr. 4: Aufnahmen und Abschriften von ARAS-Gesprächen — 90 Tage, umgesetzt vom täglichen Lauf aras_aufbewahrung
// (server/lib/fiaon-aras-aufbewahrung.ts: Twilio-Aufnahme löschen, dann Abschriften leeren; offener Streitfall/Beschwerde → behalten).
const TELEFON_SPEICHERDAUER = "Aufnahmen und Abschriften von Gesprächen mit ARAS löschen wir nach 90 Tagen — außer, zu Ihrem Vertrag ist gerade eine Beschwerde oder ein Streit offen; dann löschen wir sie, sobald er geklärt ist.";

// Öffnet die Cookie-Auswahl (components/site/EinwilligungsHinweis.tsx hört auf dieses Ereignis).
const auswahlOeffnen = () => window.dispatchEvent(new Event("fiaon-einwilligung-oeffnen"));

export default function PrivacyPage() {
  useEffect(() => {
    // Ein Verweis mit Anker (z. B. /datenschutz#meta von der Cookie-Seite) springt zum Abschnitt —
    // die Seite lädt verzögert, der Browser findet den Anker allein nicht.
    // decodeURIComponent wirft bei kaputtem Anker (z. B. „#%E0") — dann einfach nach oben.
    const ziel = (() => { try { return window.location.hash ? document.getElementById(decodeURIComponent(window.location.hash.slice(1))) : null; } catch { return null; } })();
    if (ziel) ziel.scrollIntoView();
    else window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 antialiased" style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" }}>
      <GlassNav />
      <div className="relative overflow-hidden">
        {/* Ambient background orbs */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
          <div className="absolute top-0 left-1/4 w-[600px] h-[600px] rounded-full opacity-[0.04]" style={{ background: "radial-gradient(circle, #2563eb, transparent 70%)" }} />
          <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full opacity-[0.03]" style={{ background: "radial-gradient(circle, #2563eb, transparent 70%)" }} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 py-24">
          {/* Header */}
          <div className="text-center mb-16 animate-[fadeInUp_.6s_ease]">
            <h1 className="text-5xl font-bold fiaon-gradient-text-animated mb-4">Datenschutzerklärung</h1>
            <p className="text-sm text-gray-500 uppercase tracking-widest font-semibold">
              Der FIAON-Plattform
            </p>
          </div>

          {/* Intro */}
          <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden mb-8 animate-[fadeInUp_.8s_ease]">
            <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
              background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
              backgroundSize: "200% 200%",
              animation: "limitGlow 6s ease-in-out infinite"
            }} />
            <div className="relative z-10">
              <p className="text-gray-700 leading-relaxed">
                Der Schutz Ihrer personenbezogenen Daten ist für uns nicht nur eine gesetzliche Pflicht, sondern ein zentrales Prinzip unseres Geschäftsmodells. Als Anbieterin einer unabhängigen Software-as-a-Service (SaaS) Plattform für finanzielle Strategien (Credit-Building) verarbeiten wir hochsensible Daten. Wir verkaufen keine personenbezogenen Daten — weder an Banken noch an Werbenetzwerke oder Auskunfteien — und führen keine eigenständigen Bonitätsabfragen durch. Verkaufen wir eine Zahlungsforderung aus Ihrem Vertrag an einen Finanzierungspartner, übermitteln wir dafür nur die nötigen Vertrags- und Forderungsdaten (Abschnitt V a).
              </p>
              <p className="text-gray-700 leading-relaxed mt-4">
                Die nachfolgende Datenschutzerklärung informiert Sie ausführlich, transparent und lückenlos darüber, welche Daten wir erheben, zu welchem Zweck dies geschieht und auf welcher Rechtsgrundlage die Verarbeitung beruht.
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-6 animate-[fadeInUp_.8s_ease]">
            {/* I. Name und Anschrift */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">I. Name und Anschrift des Verantwortlichen</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Verantwortlicher im Sinne der EU-Datenschutz-Grundverordnung (DSGVO) und anderer nationaler Datenschutzgesetze der Mitgliedsstaaten sowie sonstiger datenschutzrechtlicher Bestimmungen ist die:
                </p>
                {/* LEGAL REVIEW REQUIRED: Verantwortlicher außerhalb EU (UK Ltd) — Art. 27 DSGVO (EU-Vertreter) und internationale Datentransfers (UK Adequacy Decision) anwaltlich prüfen. */}
                <div className="space-y-2 text-gray-700">
                  <p className="font-semibold">FIAON LTD</p>
                  <p>128 City Road</p>
                  <p>London, EC1V 2NX</p>
                  <p>Vereinigtes Königreich (United Kingdom)</p>
                  <p className="mt-4">Vertreten durch den Director: Justin Schwarzott</p>
                  <p>Company Registration Number: 17318250 (Companies House, England and Wales)</p>
                  <p>E-Mail: support@fiaon.com</p>
                  <p>Website: fiaon.com</p>
                </div>
                <p className="text-sm text-gray-600 mt-4">Hinweis: Die FIAON LTD hat ihren Sitz im Vereinigten Königreich. Für das Vereinigte Königreich besteht ein Angemessenheitsbeschluss der Europäischen Kommission gemäß Art. 45 DSGVO, sodass personenbezogene Daten auf dieser Grundlage übermittelt werden dürfen.</p>
              </div>
            </div>

            {/* II. Allgemeines zur Datenverarbeitung */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">II. Allgemeines zur Datenverarbeitung</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Umfang der Verarbeitung personenbezogener Daten</h3>
                    <p className="text-sm">Wir erheben und verwenden personenbezogene Daten unserer Nutzer grundsätzlich nur, soweit dies zur Bereitstellung einer funktionsfähigen Website, unserer SaaS-Software, unserer E-Learning-Inhalte und unserer Leistungen erforderlich ist.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Rechtsgrundlage für die Verarbeitung personenbezogener Daten</h3>
                    <p className="text-sm">Soweit wir für Verarbeitungsvorgänge personenbezogener Daten eine Einwilligung der betroffenen Person einholen, dient Art. 6 Abs. 1 lit. a DSGVO als Rechtsgrundlage. Bei der Verarbeitung von personenbezogenen Daten, die zur Erfüllung eines Vertrages, dessen Vertragspartei die betroffene Person ist, erforderlich ist, dient Art. 6 Abs. 1 lit. b DSGVO als Rechtsgrundlage. Soweit eine Verarbeitung zur Wahrung eines berechtigten Interesses unseres Unternehmens erforderlich ist, dient Art. 6 Abs. 1 lit. f DSGVO als Rechtsgrundlage.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Datenlöschung und Speicherdauer</h3>
                    <p className="text-sm">Die personenbezogenen Daten der betroffenen Person werden gelöscht oder gesperrt, sobald der Zweck der Speicherung entfällt. Eine Speicherung kann darüber hinaus erfolgen, wenn dies durch den europäischen oder nationalen Gesetzgeber vorgesehen wurde (z. B. handels- und steuerrechtliche Aufbewahrungspflichten bis zu 10 Jahren).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* III. Bereitstellung der Website */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">III. Bereitstellung der Website und Erstellung von Logfiles</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Beschreibung und Umfang der Datenverarbeitung</h3>
                    <p className="text-sm">Bei jedem Aufruf unserer Internetseite erfasst unser System automatisiert Daten und Informationen vom Computersystem des aufrufenden Rechners. Folgende Daten werden hierbei erhoben: Informationen über den Browsertyp und die verwendete Version, das Betriebssystem des Nutzers, den Internet-Service-Provider des Nutzers, die IP-Adresse des Nutzers, Datum und Uhrzeit des Zugriffs, Websites, von denen das System des Nutzers auf unsere Internetseite gelangt. Diese Daten werden in den Logfiles unseres Systems gespeichert.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage der Datenverarbeitung</h3>
                    <p className="text-sm">Die vorübergehende Speicherung der IP-Adresse durch das System ist notwendig, um eine Auslieferung der Website an den Rechner des Nutzers zu ermöglichen. Die Speicherung in Logfiles erfolgt, um die Funktionsfähigkeit der Website sicherzustellen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Dauer der Speicherung</h3>
                    <p className="text-sm">Die Daten werden gelöscht, sobald sie für die Erreichung des Zweckes ihrer Erhebung nicht mehr erforderlich sind. Im Falle der Erfassung der Daten zur Bereitstellung der Website ist dies der Fall, wenn die jeweilige Sitzung beendet ist. Im Falle der Speicherung der Daten in Logfiles ist dies nach spätestens sieben Tagen der Fall.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* III a. Eigene Reichweitenmessung ohne Cookies (15.10.2026, E-378) */}
            <div id="reichweite" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">III a. Reichweitenmessung ohne Cookies</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Was wir messen</h3>
                    <p className="text-sm">Um zu verstehen, welche Seiten gelesen werden und auf welchen Wegen Besucher zu uns finden, misst fiaon.com die Reichweite selbst, auf unserem eigenen Server und ohne Drittanbieter. Bei jedem Seitenwechsel meldet die Seite: die aufgerufene Seite (ohne Parameter; Kennungen aus persönlichen Links entfernen wir), die Domain der Seite, von der Sie kamen (nicht deren vollständige Adresse), Kampagnenangaben aus dem Link (utm_source, utm_medium, utm_campaign, utm_content, utm_term), ob der Link eine Klick-Kennung von Google oder Meta enthielt (nicht die Kennung selbst) und wie lange die Seite sichtbar war. Geräteart und Sprache leiten wir aus der Browserkennung und den Spracheinstellungen ab, die Ihr Browser bei jedem Aufruf mitsendet, das Land aus der Angabe unseres Netzbetreibers. Den internen Bereich, den Kundenbereich und Seiten mit persönlichen Vertragsunterlagen messen wir nicht.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Keine Cookies, keine gespeicherte IP-Adresse</h3>
                    <p className="text-sm">Wir setzen dafür keine Cookies und legen nichts im Local Storage oder Session Storage Ihres Browsers ab. Um Seitenaufrufe eines Tages zu einem Besuch zusammenzufassen, bildet unser Server aus Ihrer IP-Adresse, der Browserkennung, der Domain und einem Zufallswert einen nicht umkehrbaren Prüfwert (Hash). Der Zufallswert wird jeden Tag neu erzeugt und am Folgetag gelöscht; danach lässt sich der Prüfwert keinem Anschluss mehr zuordnen, auch nicht durch uns, und Besuche verschiedener Tage lassen sich nicht verbinden. Die IP-Adresse selbst speichern wir dafür nicht.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Verbindung mit einem Antrag</h3>
                    <p className="text-sm">Beginnen Sie während des Besuchs einen Antrag, ordnen wir den Besuch diesem Antrag zu (Herkunft, Kampagne, Einstiegsseite, Gerät), um zu erkennen, welche Wege und Anzeigen zu Anträgen und Aufträgen führen. Ausgewertet wird das nur zusammengefasst, nicht je Person.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Rechtsgrundlage und Speicherdauer</h3>
                    <p className="text-sm">Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse ist, die Reichweite unserer Website und die Wirksamkeit unserer Werbung zu messen und die Website zu verbessern. Die Messdaten löschen wir nach 400 Tagen. Sie können der Messung jederzeit widersprechen (Art. 21 DSGVO): Sendet Ihr Browser das Signal „Global Privacy Control“ oder „Do Not Track“, messen wir Ihre Besuche nicht.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* IV. Registrierung und Software-Nutzung */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden border-2 border-amber-200/50">
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(245,158,11,0.1), rgba(251,191,36,0.2), rgba(245,158,11,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">IV. Registrierung, Software-Nutzung und Datenanalyse (Das FIAON-Dashboard)</h2>
                </div>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Beschreibung und Umfang der Datenverarbeitung</h3>
                    <p className="text-sm">Auf unserer Internetseite bieten wir Nutzern die Möglichkeit, sich unter Angabe personenbezogener Daten zu registrieren und ein kostenpflichtiges Abonnement abzuschließen. Im Rahmen der Nutzung der SaaS-Plattform erheben wir hochsensible, vom Nutzer freiwillig eingegebene Profildaten zur Durchführung der KI-gestützten Finanz- und Strategieanalyse. Zu diesen Daten gehören unter anderem: Vor- und Nachname, E-Mail-Adresse, Selbstauskünfte zu Einkommensverhältnissen, Wohnsituation und beruflichem Status, Bestehende Kreditkarten, aktuelle Kreditlimits und Ziel-Limits, Nutzungshistorie der Software.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage der Datenverarbeitung</h3>
                    <p className="text-sm">Die Verarbeitung der eingegebenen Profil- und Finanzdaten dient ausschließlich der Erfüllung des SaaS-Vertrages gemäß Art. 6 Abs. 1 lit. b DSGVO. Die Daten werden genutzt, um das persönliche Dashboard zu generieren, datenbasierte Insights (z. B. den „Kartenkompass") bereitzustellen und den Score-Simulator zu betreiben.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. EU-Hosting und Verschlüsselung</h3>
                    <p className="text-sm">Sämtliche von Ihnen eingegebenen Profildaten werden nach höchsten Sicherheitsstandards (AES-256) verschlüsselt auf Servern gespeichert, die sich physisch ausschließlich innerhalb der Europäischen Union (EU) befinden. Ein Transfer dieser Profildaten in Drittländer findet nicht statt. Für das Auslesen hochgeladener Kontoauszüge und Bonitätsauskünfte nutzen wir einen KI-Dienst mit Sitz in den USA — wie, steht in Abschnitt IV a.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Kundenbereich „Mein FIAON“ (App-Ansicht)</h3>
                    <p className="text-sm">Im Kundenbereich unter fiaon.com/app verarbeiten wir zusätzlich folgende Daten: (a) <strong>Nutzungsereignisse</strong> – welcher Bildschirm des Bereichs wann geöffnet wurde. Wir speichern dazu nur Ihre Kundennummer, den Bildschirm und den Zeitpunkt, keine IP-Adresse und keine Gerätekennung; die Einträge werden nach 90 Tagen gelöscht. Zweck ist die Verbesserung des Bereichs (Art. 6 Abs. 1 lit. f DSGVO); ein Widerspruch ist jederzeit per E-Mail möglich. (b) <strong>Anmelde-Link</strong> – auf Ihren Wunsch senden wir einen einmalig nutzbaren, 60 Minuten gültigen Link an Ihre bei uns hinterlegte E-Mail-Adresse; wir speichern dazu einen Prüfwert des Links, den Zeitpunkt der Nutzung sowie IP-Adresse und Browserkennung als Sicherheitsnachweis (Art. 6 Abs. 1 lit. b und f DSGVO). (c) <strong>Mitteilungen auf Ihr Gerät</strong> – nur, wenn Sie sie in Ihrem Bereich einschalten; wir speichern die von Ihrem Browser vergebene Empfangsadresse und können sie jederzeit in Ihrem Bereich wieder löschen. Mitteilungen enthalten keine Beträge und keine Namen Dritter und werden nicht zwischen 21 und 8 Uhr versandt. (d) <strong>Elektronische Unterschrift</strong> – unterschreiben Sie eine Vollmacht oder ein Schreiben in Ihrem Bereich, speichern wir das Schriftbild, Ihren Namen, den Zeitpunkt, die IP-Adresse und die Browserkennung als Nachweis der Erklärung (Art. 6 Abs. 1 lit. b DSGVO). (e) <strong>Dokumente</strong> – von Ihnen fotografierte Briefe und die erzeugten Schreiben liegen in Ihrer Akte auf unseren EU-Servern und sind nur für Sie und Ihr FIAON-Team zugänglich.</p>
                  </div>
                  <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                    <p className="text-sm font-semibold text-amber-900 mb-2">WICHTIGER HINWEIS (Keine SCHUFA-Abfrage):</p>
                    <p className="text-sm text-amber-800">Wir übermitteln diese eingegebenen Daten nicht an Auskunfteien (wie z. B. die SCHUFA Holding AG) und führen keine externen Bonitätsabfragen durch. Die Daten werden ausschließlich intern von unserer proprietären Engine verarbeitet, um Ihnen den vertraglich geschuldeten Strategie- und Analyse-Service bereitzustellen.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* IV a. Unterlagen, Auslesen mit KI, Finanz- und Bonitätsauswertung (08.10.2026) */}
            <div id="unterlagen" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">IV a. Unterlagen, Auslesen mit KI und die FIAON Finanz- und Bonitätsauswertung</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Welche Unterlagen wir verarbeiten</h3>
                    <p className="text-sm">Für Ihren Vertrag laden Sie (oder Ihr Ansprechpartner für Sie) Unterlagen hoch: Ihren Ausweis (Personalausweis oder Reisepass, gegebenenfalls Aufenthaltstitel), Kontoauszüge, Bonitätsauskünfte — etwa Ihre Datenkopie nach Art. 15 DSGVO — und weitere Nachweise. Das geht in Ihrem Kundenbereich oder über einen persönlichen Upload-Link ohne Anmeldung, den wir Ihnen auf Wunsch Ihres Ansprechpartners per E-Mail (im laufenden Chat auch per WhatsApp) schicken. Der Link gilt 14 Tage, nur für die angeforderten Unterlagen, und lässt sich jederzeit zurückziehen; die Seite zeigt nie den Inhalt vorhandener Dokumente. Jede Datei speichern wir einzeln in Ihrer Akte auf unseren Servern in der EU.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Wir verarbeiten die Unterlagen, um die vereinbarte Leistung zu erbringen: Ihre Identität festzustellen, Ihre finanzielle Lage auszuwerten und Schreiben für Sie vorzubereiten (Art. 6 Abs. 1 lit. b DSGVO). Die Feststellung der Identität dient zugleich dem Schutz vor Missbrauch (Art. 6 Abs. 1 lit. f DSGVO).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Auslesen mit einem KI-Dienst (Übermittlung in die USA)</h3>
                    <p className="text-sm">Um die Buchungen Ihres Kontoauszugs und die Einträge einer Bonitätsauskunft zu lesen, übermitteln wir deren Inhalt — beim Kontoauszug einschließlich des Kopfes mit Name, Anschrift und Kontonummer, bei Fotos über eine Texterkennung — an einen KI-Dienstleister, der ausschließlich in unserem Auftrag arbeitet (Auftragsverarbeitung nach Art. 28 DSGVO): Anthropic PBC oder OpenAI, L.L.C., beide mit Sitz in den USA. Grundlage der Übermittlung sind die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO) und, soweit der Anbieter danach zertifiziert ist, das EU-U.S. Data Privacy Framework (Art. 45 DSGVO). Ausweisfotos geben wir an keine KI; enthält eine Ausweisdatei bereits Text, kann unsere Prüfung diesen Text nutzen, um die Art des Dokuments zu erkennen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Besondere Kategorien von Daten (Art. 9 DSGVO)</h3>
                    <p className="text-sm">Kontoauszüge können Rückschlüsse auf Gesundheit, religiöse Überzeugungen, Gewerkschafts- oder Parteizugehörigkeit oder das Sexualleben zulassen. Solche Buchungen machen wir unmittelbar nach dem Lesen unkenntlich: Sie werden weder einzeln bewertet noch in der Auswertung ausgewiesen und fließen ohne Empfänger und Verwendungszweck nur in die Summen ein.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Die FIAON Finanz- und Bonitätsauswertung und der FIAON-Finanzwert</h3>
                    <p className="text-sm">Aus Kontoauszug, Ausweis und — falls vorhanden — Ihrer Bonitätsauskunft erstellen wir eine Auswertung mit Ampeln je Bereich und dem FIAON-Finanzwert (100–999). Das ist eine Bewertung persönlicher Aspekte (Profiling, Art. 4 Nr. 4 DSGVO), die wir als Leistung für Sie erstellen. Zahlen, Ampeln und Wert entstehen nach festen Regeln auf unseren Servern; erläuternde Sätze können mit Unterstützung einer KI formuliert sein, die dafür nur ein Faktenblatt ohne Namen, Anschrift und Kontonummer erhält. Ein Mensch bei FIAON prüft jede Auswertung, bevor Sie sie erhalten. Wir treffen mit dem Wert keine Entscheidung über Sie, die Ihnen gegenüber rechtliche Wirkung entfaltet oder Sie in ähnlicher Weise erheblich beeinträchtigt (Art. 22 DSGVO); er ist kein Score einer Auskunftei und wird an niemanden weitergegeben.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">6. Speicherdauer</h3>
                    <p className="text-sm">Ihre Unterlagen und Auswertungen bleiben in Ihrer Akte, bis Sie die Löschung verlangen (Art. 17 DSGVO); Rechnungen und Buchungsbelege bewahren wir nach § 147 AO zehn Jahre auf. Was Sie selbst wieder entfernen, löschen wir sofort; vermerkt bleibt nur, dass es die Datei gab (Name, Größe, Zeitpunkt). Entfernt Ihr Ansprechpartner eine Datei, weil sie nicht zu Ihnen gehört oder nicht benötigt wird, löschen wir ihren Inhalt ebenfalls sofort; eine veraltete oder ersetzte Datei spätestens 90 Tage nach dem Entfernen. Nach dem Vertragsende bleiben Ihre Unterlagen 90 Tage in Ihrem Bereich abrufbar (siehe auch Abschnitt IX).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* IV b. Vorsorge-Überblick und Gespräch mit einem Partner — E-487 (09.11.2026) */}
            <div id="vorsorge" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden" data-datenschutz="vorsorge">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">IV b. Ihre Themenseite und Gespräche mit einem Partner von FIAON</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Ihre Themen</h3>
                    <p className="text-sm">In Ihrem Kundenbereich oder über einen persönlichen Link, den wir Ihnen per E-Mail schicken (30 Tage gültig), können Sie festhalten, über welche Themen Sie sprechen möchten (zum Beispiel Vorsorge, Sparen, Familie). Wir speichern nur diese Auswahl und den Zeitpunkt in Ihrer Akte — keine Angaben zu Gesundheit, Einkommen oder Verträgen. FIAON fragt nur das Thema und empfiehlt keine Produkte. Rechtsgrundlage ist die Erbringung unserer Leistung (Art. 6 Abs. 1 lit. b DSGVO). Ob und wie oft der persönliche Link geöffnet wurde, zählen wir, um die Einladung zu verbessern (Art. 6 Abs. 1 lit. f DSGVO).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Ein kostenloses Gespräch mit einem Partner — nur mit Ihrer Einwilligung</h3>
                    <p className="text-sm">Auf Wunsch buchen Sie dort selbst einen Termin bei einem selbstständigen Berater aus unserem Partner-Netzwerk, dessen Namen Sie vor der Buchung sehen. Erst mit Ihrer ausdrücklichen Einwilligung (eigenes, nicht vorangekreuztes Kästchen) übermitteln wir an diesen Berater Ihren Vor- und Nachnamen, Ihre Telefonnummer, Ihre E-Mail-Adresse, Ihre Themen, den gebuchten Termin und eine Nachricht, falls Sie eine schreiben, damit er Sie zu diesem Gespräch telefonisch und per E-Mail kontaktiert (Art. 6 Abs. 1 lit. a DSGVO). Der Berater teilt uns nur mit, ob das Gespräch stattgefunden hat, nie worüber gesprochen wurde. Zum Nachweis speichern wir den Wortlaut der Einwilligung, ihre Fassung, Datum und Uhrzeit, Ihre IP-Adresse und die Kennung Ihres Browsers. Der Berater ist für seine eigene Verarbeitung selbst verantwortlich und informiert Sie bei seinem ersten Kontakt.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Widerruf und Speicherdauer</h3>
                    <p className="text-sm">Sie können die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen — mit einem Klick auf „Termin absagen“, per E-Mail an support@fiaon.com oder telefonisch. Wir sagen dem Berater dann sofort Bescheid. Den Nachweis der Einwilligung bewahren wir auf, solange wir ihn zum Nachweis brauchen, längstens bis die gesetzlichen Verjährungsfristen abgelaufen sind (Art. 6 Abs. 1 lit. c und f DSGVO). Die E-Mail mit dem persönlichen Link ist eine Information über eine eigene ähnliche Leistung (§ 7 Abs. 3 UWG); Sie können ihr jederzeit über den Abmeldelink widersprechen.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* V. Zahlungsabwicklung */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">V. Zahlungsabwicklung (SEPA-Banküberweisung / Vorkasse)</h2>
                {/* LEGAL REVIEW REQUIRED: Datenschutz-Passage Zahlungsabwicklung nach Stripe-Ablösung — Bankverbindung/Zahlungsdienstleister-Angaben anwaltlich prüfen. */}
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Umfang der Verarbeitung</h3>
                    <p className="text-sm">Die Bezahlung der Abonnement-Gebühren erfolgt per Vorkasse durch SEPA-Banküberweisung auf das Geschäftskonto der Anbieterin. Bei der Bestellung erhalten Sie eine individuelle Zahlungsreferenz. Im Rahmen der Zahlungszuordnung verarbeiten wir die von Ihrer Bank übermittelten Überweisungsdaten (Name des Kontoinhabers, IBAN, Verwendungszweck, Betrag, Buchungsdatum). Kreditkartendaten werden von der Anbieterin zu keinem Zeitpunkt erhoben oder gespeichert.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Die Verarbeitung der Zahlungsdaten erfolgt ausschließlich zum Zwecke der Zahlungsabwicklung, der Zuordnung des Zahlungseingangs zu Ihrer Bestellung sowie der Abrechnung des gewählten Abonnements. Rechtsgrundlage ist die Vertragserfüllung gemäß Art. 6 Abs. 1 lit. b DSGVO sowie die Erfüllung gesetzlicher Aufbewahrungspflichten gemäß Art. 6 Abs. 1 lit. c DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Kontoführendes Institut</h3>
                    <p className="text-sm">Das Geschäftskonto der Anbieterin wird bei einem in der Europäischen Union regulierten Zahlungsinstitut geführt. Ihre Überweisung erfolgt über Ihre eigene Bank; für deren Datenverarbeitung ist Ihre Bank eigenständig verantwortlich.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Information über eigene ähnliche Dienstleistungen (§ 7 Abs. 3 UWG)</h3>
                    <p className="text-sm">Wir nutzen die bei Ihrem Antrag angegebene E-Mail-Adresse, um Sie über Ihren Vorgang und über eigene ähnliche Dienstleistungen zu informieren (§ 7 Abs. 3 UWG, Art. 6 Abs. 1 lit. f DSGVO). Dem können Sie jederzeit widersprechen — mit einer Antwort „Stopp“ auf jede E-Mail oder über den Abmeldelink am Ende jeder Nachricht, ohne dass hierfür andere als die Übermittlungskosten nach den Basistarifen entstehen. Nachrichten zu einer laufenden Bestellung (Zugangsdaten, Rechnungen, Terminbestätigungen) sind davon nicht berührt.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* V a. Refinanzierung — E-398 (19.10.2026), live auf Justins „go“ */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden" data-datenschutz="refinanzierung">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">V a. Refinanzierung: Verkauf von Zahlungsansprüchen</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Umfang der Verarbeitung</h3>
                    <p className="text-sm">Wir können Zahlungsansprüche aus Ihrem Vertrag (z. B. künftige Monatsentgelte) an Finanzierungspartner verkaufen und abtreten — an Banken oder Factoringgesellschaften mit Sitz in der Europäischen Union oder im Vereinigten Königreich. Dafür übermitteln wir nur die Daten, die für Kauf und Verwaltung der Forderung nötig sind: Name, Anschrift, Vertragsnummer, Paket, Vertragsbeginn und Laufzeit, Höhe und Fälligkeit der Forderung sowie den Zahlungsstand. Kontoauszüge, Ausweise, Ihre Bonitätsauswertung, Unterlagen aus Ihrem Kundenbereich und besondere Kategorien personenbezogener Daten (Art. 9 DSGVO) übermitteln wir nicht.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Zweck ist die Finanzierung unseres Geschäftsbetriebs. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse liegt darin, Forderungen zu verkaufen und so unsere Liquidität zu sichern. Solange der Finanzierungspartner nichts anderes mitteilt, zahlen Sie weiter wie gewohnt an uns; Ihr Vertrag, Ihre Ansprechpartner und Ihre Rechte (auch Widerruf und Kündigung) bleiben unverändert.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Empfänger</h3>
                    <p className="text-sm">Empfänger sind die jeweiligen Finanzierungspartner (Kategorie: Kreditinstitute und Factoringunternehmen). Den konkreten Partner und den Link zu seinen Datenschutzhinweisen nennen wir hier, sobald ein Vertrag mit ihm besteht, und informieren Sie vor der ersten Übermittlung Ihrer Daten.</p>
                  </div>
                  <div className="rounded-xl border border-blue-200 bg-white/60 p-4">
                    <h3 className="font-semibold mb-2">4. Ihr Widerspruchsrecht (Art. 21 Abs. 1 DSGVO)</h3>
                    <p className="text-sm">Weil diese Übermittlung auf unserem berechtigten Interesse beruht, können Sie ihr aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen — formlos an support@fiaon.com. Wir übermitteln Ihre Daten dann nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VI. Cookies und Local Storage */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VI. Verwendung von Cookies und Local Storage</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Umfang der Verarbeitung</h3>
                    <p className="text-sm">Unsere Website und die Web-App nutzen Cookies sowie die Local Storage-Technologie Ihres Browsers. Local Storage ermöglicht es uns, nutzerspezifische Präferenzen (z. B. Dark Mode / Light Mode Einstellungen oder aktive Sitzungs-Tokens) direkt in Ihrem Browser zu speichern, um die App-Erfahrung flüssig und sicher zu gestalten.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Technisch notwendige Daten (Essenziell)</h3>
                    <p className="text-sm">Wir setzen Cookies und Local Storage primär dazu ein, um die Login-Sitzung in unserem geschützten Dashboard aufrechtzuerhalten und die IT-Sicherheit zu gewährleisten. Dazu gehört auch Ihre Entscheidung im Cookie-Hinweis, die wir im Local Storage Ihres Browsers speichern, damit wir Sie nicht bei jedem Aufruf erneut fragen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (sowie § 25 Abs. 2 Nr. 2 TDDDG). Unser berechtigtes Interesse liegt in der sicheren und fehlerfreien Bereitstellung unserer Dienste.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Statistik und Anzeigenmessung — nur mit Ihrer Einwilligung</h3>
                    <p className="text-sm">Mit Ihrer Einwilligung setzen wir folgende Dienste ein. Ohne Einwilligung wird keines ihrer Skripte geladen und kein Cookie gesetzt.</p>
                    <ul className="list-disc pl-5 text-sm space-y-2 mt-2">
                      <li><b>Microsoft Clarity</b> (Statistik) — Anbieter: Microsoft Corporation, One Microsoft Way, Redmond, WA 98052, USA; in der EU Microsoft Ireland Operations Limited, One Microsoft Place, South County Business Park, Leopardstown, Dublin 18, Irland. Zweck: Nutzung der Website verstehen (aufgerufene Seiten, Klicks, Scrolltiefe, Heatmaps und Sitzungsaufzeichnungen, in denen Formulareingaben maskiert sind). Cookies: _clck (1 Jahr), _clsk (1 Tag).</li>
                      <li><b>Google Analytics 4</b> (Statistik) — Anbieter: Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Zweck: Zugriffszahlen und Wege durch die Website; Google-Signale und Personalisierung sind ausgeschaltet. Cookies: _ga und _ga_* (2 Jahre).</li>
                      <li><b>Google Ads Conversion-Messung</b> (Marketing) — Anbieter: Google Ireland Limited (Anschrift wie oben). Zweck: zu erkennen, ob ein Gespräch oder ein Auftrag aus einer unserer Anzeigen kam. Personalisierte Werbung und Retargeting sind ausgeschaltet. Cookie: _gcl_au (90 Tage).</li>
                      <li><b>Meta Pixel und Conversions API</b> (Marketing) — Anbieter: Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland. Zweck: Messung und Optimierung unserer Anzeigen auf Facebook und Instagram. Cookies: _fbp und _fbc (90 Tage). Einzelheiten, auch zur gemeinsamen Verantwortlichkeit mit Meta, in Abschnitt VI a.</li>
                    </ul>
                    <p className="text-sm mt-2">Rechtsgrundlage ist Ihre Einwilligung nach § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO. Microsoft, Google und Meta können Daten in den USA verarbeiten; alle drei sind nach dem EU-US Data Privacy Framework zertifiziert, für das die Europäische Kommission am 10. Juli 2023 ein angemessenes Datenschutzniveau festgestellt hat (Art. 45 DSGVO).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Zuordnung von Anzeigen und Kampagnen</h3>
                    <p className="text-sm">Kommen Sie über eine Anzeige oder einen Kampagnen-Link zu uns, enthält die Adresse Kampagnenangaben (zum Beispiel utm_campaign oder die Klick-Kennungen gclid von Google und fbclid von Meta). Vereinbaren Sie während desselben Besuchs ein Gespräch, starten Sie im Honorarrechner Ihre Prüfung oder erteilen Sie einen Auftrag, speichern wir diese Angaben zusammen mit der Buchung, dem Angebot, der Anfrage oder dem Auftrag, um zu erkennen, welche Kampagne zu einem Auftrag geführt hat. Auf Ihrem Gerät abgelegt (Session Storage, „fiaon_kampagne“) werden die Angaben nur mit Ihrer Einwilligung in Marketing. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse ist die Bewertung unserer Werbung. An Google geben wir diese Angaben nicht weiter. Die Meta-Klick-Kennung fbclid gehört nicht zu diesen gespeicherten Kampagnenangaben: Nur mit Ihrer Einwilligung in Marketing halten wir sie als Kennung _fbc bei Ihrem Antrag, Gespräch oder Auftrag fest und übermitteln sie mit den Ereignissen in Abschnitt VI a an Meta. Wir löschen die Kampagnenangaben nach 13 Monaten.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Widerruf Ihrer Einwilligung</h3>
                    <p className="text-sm">Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft ändern oder widerrufen — über den Knopf unten oder die Seite <a href="/cookie-einstellungen" className="text-blue-600 hover:text-blue-700 underline">Cookie-Einstellungen</a>. Bereits gesetzte Cookies der Anbieter löschen Sie über Ihren Browser.</p>
                    <button type="button" onClick={auswahlOeffnen} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-[#12284a] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0b1c36] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2">Cookie-Einstellungen öffnen</button>
                  </div>
                </div>
              </div>
            </div>

            {/* VI a. Meta (Facebook, Instagram) — E-239, 24.09.2026 */}
            {/* LEGAL REVIEW REQUIRED: gemeinsame Verantwortlichkeit (Art. 26) mit dem Meta Controller Addendum abgleichen; Rechtsgrundlage lit. f für die Stufenmeldung der Lead-Formulare; Speicherdauer (bisher keine Löschfrist im Code für fiaon_meta_messung / fiaon_meta_capi). */}
            <div id="meta" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VI a. Meta (Facebook, Instagram): Pixel, Conversions API und Lead-Formulare</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Anbieter und gemeinsame Verantwortlichkeit</h3>
                    <p className="text-sm">Anbieter ist die Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland („Meta“). Für die Erhebung der Daten auf fiaon.com und ihre Übermittlung an Meta sind wir und Meta gemeinsam verantwortlich (Art. 26 DSGVO). Die Vereinbarung dazu ist der Nachtrag von Meta für gemeinsam Verantwortliche (<a href="https://www.facebook.com/legal/controller_addendum" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">Controller Addendum</a>). Danach informieren wir Sie über die gemeinsame Verarbeitung — mit diesem Abschnitt —, und Meta ist für Ihre Rechte nach Art. 15 bis 20 DSGVO zu den Daten zuständig, die Meta nach der Übermittlung speichert. Sie können Ihre Rechte aber gegenüber jedem von uns geltend machen (Art. 26 Abs. 3 DSGVO). Was Meta nach der Übermittlung mit den Daten tut, verantwortet Meta allein; Einzelheiten stehen in der <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">Datenschutzrichtlinie von Meta</a>.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Der Meta-Pixel im Browser</h3>
                    <p className="text-sm">Nur wenn Sie Marketing zustimmen, lädt fiaon.com den Meta-Pixel. Er meldet Meta die aufgerufenen Seiten und diese Schritte: Antrag begonnen, Paket gewechselt, Antrag abgeschickt, Gespräch gebucht und Auftrag erteilt — soweit vorhanden mit dem gewählten Paket und seinem Preis. Dabei erhält Meta Ihre IP-Adresse, Angaben zu Browser und Gerät, die aufgerufene Adresse und die Cookies _fbp (Kennung Ihres Browsers) und _fbc (Klick-Kennung aus der Anzeige), beide 90 Tage gültig. Sind Sie im selben Browser bei Facebook oder Instagram angemeldet, kann Meta den Besuch Ihrem Konto zuordnen. Den automatischen Abgleich von Formulareingaben durch den Pixel („Advanced Matching“) und seine automatischen Ereignisse (etwa selbst erkannte Klicks auf Schaltflächen) haben wir ausgeschaltet.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Conversions API: dasselbe Ereignis von unserem Server</h3>
                    <p className="text-sm">Werbeblocker und Browser-Einstellungen verhindern oft, dass der Pixel meldet. Deshalb übermittelt unser Server die wichtigen Ereignisse zusätzlich direkt an Meta: Antrag begonnen, Antrag abgeschickt, Gespräch gebucht, Auftrag erteilt und — sobald sie bei uns eingeht — Ihre Zahlung. Jedes Ereignis trägt dieselbe Kennung wie im Pixel, sodass Meta es nur einmal zählt. Übermittelt werden: E-Mail-Adresse, Telefonnummer, Vor- und Nachname, Postleitzahl, Ort und Land als SHA-256-Hashwert (Meta bildet aus den eigenen Daten dieselben Hashwerte und ordnet so das Ereignis einem Konto zu), IP-Adresse und Browser-Kennung, die Kennungen _fbp und _fbc, Art, Zeitpunkt und Seite des Ereignisses, Ihre Antrags- oder Auftragsnummer, Paket und Produktart sowie beim Auftrag und beim Kauf der Betrag. Angaben zu Bonität, Einkommen, Schulden oder SCHUFA-Einträgen übermitteln wir nicht. Auch dieser Weg läuft nur mit Ihrer Einwilligung in Marketing.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Rechtsgrundlage für Pixel und Server-Ereignisse</h3>
                    <p className="text-sm">Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO; für das Setzen und Lesen der Cookies in Verbindung mit § 25 Abs. 1 TDDDG). Ohne Einwilligung lädt der Pixel nicht, und unser Server meldet Meta keine Ereignisse zu Ihrem Besuch oder Antrag. Einzige Ausnahme sind Anfragen, die über ein Lead-Formular von Meta zu uns kamen: Deren Stufe melden wir nach Nr. 5 ohne Kontaktdaten zurück.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Lead-Formulare auf Facebook und Instagram</h3>
                    <p className="text-sm">Füllen Sie in einer unserer Anzeigen auf Facebook oder Instagram ein Formular aus, übermittelt Meta uns, was Sie dort eintragen oder bestätigen (Name, E-Mail-Adresse, Telefonnummer, Land, Antworten auf die Fragen des Formulars, Zustimmungen im Formular), dazu die Lead-Kennung von Meta sowie Anzeige, Kampagne und Plattform, über die Sie kamen. Wir nutzen diese Angaben, um Sie wie gewünscht zu kontaktieren und Ihre Anfrage zu bearbeiten (Art. 6 Abs. 1 lit. b DSGVO). Bei Anfragen von Unternehmen melden wir Meta, dass Ihre Anfrage bei uns angekommen ist („Lead eingegangen“). Führen wir danach ein Gespräch mit Ihnen, starten Sie Ihre Prüfung, stellen Sie Ihren Antrag fertig, kommt ein Vertrag zustande oder geht Ihre erste Zahlung ein, melden wir Meta diese Stufe („Gespräch geführt“, „Prüfung gestartet“, „Antrag fertig“, „Vertrag angenommen“ oder „bezahlt“) — nur mit der Lead-Kennung, die Meta selbst vergeben hat, und dem Zeitpunkt, bei Anträgen von Privatkunden gegebenenfalls auch dem Betrag, ohne Namen, E-Mail-Adresse, Telefonnummer oder andere Angaben im Klartext. So erkennt Meta, welche Anzeigen zu Kunden führen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO; unser berechtigtes Interesse ist, unsere Werbung auf die Menschen auszurichten, denen wir tatsächlich helfen können. Sie können dem jederzeit widersprechen (Art. 21 DSGVO) — eine Nachricht an support@fiaon.com genügt.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">6. Übermittlung in die USA</h3>
                    <p className="text-sm">Meta verarbeitet Daten auch bei der Meta Platforms, Inc. in den USA. Meta Platforms, Inc. ist nach dem EU-US Data Privacy Framework zertifiziert, für das die Europäische Kommission am 10. Juli 2023 ein angemessenes Datenschutzniveau festgestellt hat (Art. 45 DSGVO).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">7. Widerruf und Widerspruch</h3>
                    <p className="text-sm">Ihre Einwilligung widerrufen Sie jederzeit mit Wirkung für die Zukunft über die <a href="/cookie-einstellungen" className="text-blue-600 hover:text-blue-700 underline">Cookie-Einstellungen</a> oder den Knopf in Abschnitt VI Nr. 5. Ab dann meldet der Pixel nichts mehr und lädt bei späteren Aufrufen nicht mehr, und Ihr Browser gibt uns keine Meta-Kennungen mehr mit. Ihr Widerruf erreicht auch unseren Server: Ereignisse, die erst später bei uns entstehen — etwa der Eingang Ihrer Zahlung —, meldet er danach nicht mehr an Meta. Bereits gesetzte Cookies löschen Sie über Ihren Browser. Welche Werbung Meta Ihnen zeigt, stellen Sie in Ihrem Facebook- oder Instagram-Konto unter den Werbepräferenzen ein.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">8. Dauer der Speicherung</h3>
                    <p className="text-sm">Die Cookies _fbp und _fbc gelten 90 Tage. Die Kennungen (_fbp, _fbc, IP-Adresse, Browser-Kennung, Kampagnen-Kennung des Anzeigenklicks) speichern wir nur mit Ihrer Einwilligung; sie und der Nachweis der an Meta übermittelten Ereignisse werden nach 13 Monaten gelöscht, nach einem Widerruf werden die Kennungen sofort entfernt. Angaben aus Lead-Formularen behandeln wir wie jede andere Anfrage. Wie lange Meta die Daten speichert, legt Meta in seiner Datenschutzrichtlinie fest.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII. Kontaktformular */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII. Kontaktformular und E-Mail-Kontakt</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Beschreibung und Umfang der Datenverarbeitung</h3>
                    <p className="text-sm">Auf unserer Internetseite ist ein Kontaktformular vorhanden, welches für die elektronische Kontaktaufnahme genutzt werden kann. Nimmt ein Nutzer diese Möglichkeit wahr, so werden die in der Eingabemaske eingegebenen Daten (Name, E-Mail-Adresse, Betreff, Nachrichtentext) an uns übermittelt und gespeichert. Alternativ ist eine Kontaktaufnahme über die bereitgestellte E-Mail-Adresse (support@fiaon.com) möglich.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Die Verarbeitung der personenbezogenen Daten aus der Eingabemaske dient uns allein zur Bearbeitung der Kontaktaufnahme und des Support-Falles. Rechtsgrundlage ist bei Vorliegen einer Einwilligung des Nutzers Art. 6 Abs. 1 lit. a DSGVO. Zielt die Kontaktaufnahme auf den Abschluss eines Vertrages ab oder betrifft sie Support-Leistungen im Rahmen eines bestehenden Abonnements, so ist zusätzliche Rechtsgrundlage Art. 6 Abs. 1 lit. b DSGVO.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII a. FIAON Global — Auftrag für Unternehmen (E-188) */}
            {/* LEGAL REVIEW REQUIRED: zur anwaltlichen Durchsicht mit den Global-Verträgen — Rechtsgrundlagen, Weitergabe an Partner, Übermittlung in die USA (Art. 49 DSGVO), Aufbewahrung. */}
            <div id="fiaon-global" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII a. FIAON Global — Auftrag für Unternehmen und Privatpersonen</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Beschreibung und Umfang der Datenverarbeitung</h3>
                    <p className="text-sm">FIAON Global richtet sich an Unternehmen und an Privatpersonen. Erteilt ein Unternehmen auf unserer Website einen Auftrag, verarbeiten wir: die Angaben zum Unternehmen (Firma, Rechtsform, Sitz und Anschrift, Registergericht und Registernummer, USt-IdNr., Website), die Angaben zur unterzeichnenden Person (Anrede, Vor- und Nachname, Funktion im Unternehmen, geschäftliche E-Mail-Adresse und Telefonnummer), die vor der Unterschrift abgegebenen Bestätigungen, die Unterschrift als Bild sowie Zeitpunkt, IP-Adresse und Browser-Kennung der Unterschrift und einen Prüfwert (Hash) über den unterschriebenen Text. Beauftragen Sie als Privatperson, verarbeiten wir statt der Angaben zum Unternehmen Ihren Namen und Ihre Wohnanschrift, Ihre E-Mail-Adresse und Telefonnummer sowie Ihre Entscheidung, ob wir vor Ablauf der Widerrufsfrist beginnen sollen. Aus diesen Angaben erstellen wir den Auftrag und die Rechnung als PDF. Vereinbaren Sie vorab ein Gespräch, verarbeiten wir dafür Name, Unternehmen (freiwillig), E-Mail-Adresse, Telefonnummer, den gewählten Termin und Ihr Anliegen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Dokumentenraum und „Mein Auftrag“</h3>
                    <p className="text-sm">Nach dem Zahlungseingang führen wir zu Ihrem Auftrag eine Seite „Mein Auftrag“ mit einem Dokumentenraum. Dort liegen die Unterlagen, die Sie hochladen oder die wir für Sie einstellen — zum Beispiel Ausweiskopien und Adressnachweise der Gesellschafter und der Geschäftsführung, Registerauszüge und Gründungsunterlagen —, dazu der Stand des Auftrags, Fristen, Ihre Nachrichten an die zuständige Person und der Verlauf der Bearbeitung. Die Seite hat kein Passwort: Sie öffnet sich über einen signierten Link, der an Ihre Auftragsnummer gebunden ist und 30 Tage gilt. Einen neuen Link senden wir ausschließlich an die E-Mail-Adresse, die am Auftrag hinterlegt ist.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Die Verarbeitung dient dem Abschluss und der Durchführung des Auftrags: Vertrag und Rechnung ausfertigen, den Zahlungseingang zuordnen und an eine offene Zahlung erinnern, die Gründung und die weiteren Schritte vorbereiten, Fristen führen und mit Ihnen in Kontakt bleiben. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO. Unterschriftsbild, Zeitpunkt, IP-Adresse und Prüfwert dienen dem Nachweis, wer den Auftrag wann in welcher Fassung erteilt hat; Rechtsgrundlage ist insoweit Art. 6 Abs. 1 lit. b und lit. f DSGVO. Soweit wir Unterlagen nach Handels- und Steuerrecht aufbewahren müssen, ist Rechtsgrundlage Art. 6 Abs. 1 lit. c DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Empfänger</h3>
                    <p className="text-sm">Im Haus haben die für Ihren Auftrag zuständige Person und die Leitung Zugriff. An Partner — Steuerberater, Anwälte, den Registered Agent — sowie an Behörden und Institute geben wir Daten und Unterlagen nur auf Ihre Veranlassung weiter: wenn Sie uns beauftragen, etwas einzureichen oder weiterzuleiten, oder wenn Sie den Partner selbst mandatieren. Steuerberater und Anwälte arbeiten auf eigenes Mandat und sind für die dort verarbeiteten Daten selbst verantwortlich. Gehen Daten dabei an Stellen in den USA (Behörden, Registered Agent, Institute), geschieht das zur Erfüllung Ihres Auftrags und auf Ihre Veranlassung (Art. 49 Abs. 1 lit. b DSGVO). Für das Hosting (Server in der Europäischen Union, siehe Abschnitt IV) und den E-Mail-Versand setzen wir technische Dienstleister ein, die die Daten nur nach unserer Weisung verarbeiten.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Dauer der Speicherung</h3>
                    <p className="text-sm">Auftrag, Rechnung, Zahlungsdaten und die dazugehörige Korrespondenz bewahren wir nach den handels- und steuerrechtlichen Fristen auf. Unterlagen im Dokumentenraum bewahren wir für die Dauer des Auftrags auf; danach gelten dieselben Fristen, soweit die Unterlagen zu den Geschäftsunterlagen gehören. Unterlagen, für die keine Aufbewahrungspflicht besteht, löschen wir auf Ihren Wunsch — eine Nachricht an support@fiaon.com genügt.</p>
                  </div>
                  {/* E-476 (05.11.2026, Entscheidung 4A, Justins Wortlaut mit seinem Go — der Anwalt prüft nachträglich): der
                      Hintergrund-Check zur Vorbereitung des Erstgesprächs (server/lib/fiaon-lead-hintergrund.ts). Der Satz steht
                      an EINER Stelle (shared/fiaon-lead-weg.ts), deutsch und in britischem Englisch.
                      LEGAL REVIEW REQUIRED: Rechtsgrundlage (Art. 6 Abs. 1 lit. f DSGVO), Drittlandübermittlung OpenAI. */}
                  <div id="gespraech-vorbereitung">
                    <h3 className="font-semibold mb-2">6. Vorbereitung Ihres Gesprächs</h3>
                    <p className="text-sm">{LEAD_HINTERGRUND_DATENSCHUTZ.de}</p>
                    <p className="text-sm mt-2" lang="en-GB"><span className="font-semibold">Preparing your call (English):</span> {LEAD_HINTERGRUND_DATENSCHUTZ.en}</p>
                  </div>
                  {/* E-550 (07.12.2026): Prüfung vor dem Auftrag (Kapital-Angebot für Privatpersonen, „Zur Prüfung einreichen“).
                      LEGAL REVIEW REQUIRED: Rechtsgrundlage des Sanktionslisten-Abgleichs (lit. c/f), feste Speicherdauer nach einer Ablehnung
                      (heute keine Löschfrist im Code — Löschung auf Wunsch). */}
                  <div id="pruefung-vor-dem-auftrag">
                    <h3 className="font-semibold mb-2">7. Prüfung vor dem Auftrag (Kapital-Angebot für Privatpersonen)</h3>
                    <p className="text-sm">Bei manchen Angeboten reichen Sie Ihre Angaben und Ihre Auswahl zuerst zur Prüfung ein, bevor Sie einen Auftrag erteilen können. Dafür verarbeiten wir Ihren Namen, Geburtsdatum und Geburtsort, Ihre Staatsangehörigkeit, Ihre Anschrift und E-Mail-Adresse, Ihre Auswahl (Rahmen, Laufzeit, Name der Gesellschaft, Fast-Track) sowie Zeitpunkt, IP-Adresse und Browser-Kennung des Einreichens. Wir gleichen Ihre Angaben mit Sanktionslisten ab und prüfen öffentlich zugängliche Quellen wie Handels- und Firmenregister und Impressumsangaben. Zur Vorbereitung fasst ein KI-Dienst (OpenAI) Ihre Angaben, unsere Gesprächsnotizen und, soweit vorhanden, unseren WhatsApp-Verlauf in einer kurzen Einschätzung zusammen; was er davon liest und was nicht, steht in <a href="#whatsapp" className="text-blue-600 hover:text-blue-700 underline">Abschnitt VII e Nr. 4</a>. Über die Freigabe entscheidet ein Mensch bei uns; eine ausschließlich automatisierte Entscheidung im Sinne von Art. 22 DSGVO findet nicht statt.</p>
                    <p className="text-sm mt-2">Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen auf Ihre Anfrage); für den Abgleich mit Sanktionslisten zusätzlich Art. 6 Abs. 1 lit. c und lit. f DSGVO (Einhaltung von Sanktionsvorschriften, keine Geschäfte mit gelisteten Personen). Geben wir Ihre Auswahl frei und erteilen Sie den Auftrag, gelten die Abschnitte 1 bis 5. Kommt kein Vertrag zustande, bewahren wir Ihre Angaben und den Vermerk über unsere Entscheidung auf, solange wir sie zur Abwehr von Ansprüchen aus der Anfrage benötigen können; auf Ihren Wunsch löschen wir sie früher, soweit keine Pflicht entgegensteht — eine Nachricht an support@fiaon.com genügt.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII b. Firmensuche im Auftrag (E-188) */}
            {/* LEGAL REVIEW REQUIRED: zur anwaltlichen Durchsicht mit den Global-Verträgen — Anbieter der Registerdaten, KI-Dienst beim Auslesen des Impressums (Drittland), Rechtsgrundlage lit. b/f. */}
            <div id="firmensuche" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII b. Firmensuche und Auslesen des Impressums im Auftrag</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Beschreibung und Umfang der Datenverarbeitung</h3>
                    <p className="text-sm">Im Auftrag für Unternehmen können Sie Ihr Unternehmen suchen, statt alle Angaben von Hand einzutragen. Ihr Suchbegriff und das gewählte Land gehen dazu von unserem Server an einen Anbieter von Registerdaten: für Deutschland an openregister.de (Daten aus dem Handelsregister), für die Schweiz an das UID-Register des Bundesamts für Statistik und an den Linked-Data-Dienst LINDAS des Bundes. Übermittelt werden nur Suchbegriff und Land — nicht Ihre IP-Adresse und keine Kontaktdaten. Zurück kommen die im Register veröffentlichten Angaben (Firma, Rechtsform, Sitz, Register und Registernummer, vertretungsberechtigte Personen). Geben Sie eine USt-IdNr. an, prüfen wir sie über das System VIES der Europäischen Kommission, eine Schweizer UID über das UID-Register; übermittelt wird nur die Nummer.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Auslesen des Impressums</h3>
                    <p className="text-sm">Nennen Sie stattdessen die Website Ihres Unternehmens, ruft unser Server höchstens drei öffentlich zugängliche Seiten ab (Startseite, Impressum oder Kontakt) und liest daraus die Pflichtangaben aus. Beim Auslesen hilft ein KI-Dienst (OpenAI, USA), an den der Text dieser öffentlichen Seite geht — ohne Ihre Kontaktdaten. Übernommen werden nur Werte, die wörtlich auf der Seite stehen; jeden Wert bestätigen oder ändern Sie selbst.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Zweck, Rechtsgrundlage und Speicherung</h3>
                    <p className="text-sm">Suche und Auslesen dienen allein dazu, den Auftrag richtig und ohne Tipparbeit vorzubefüllen; sie sind freiwillig, und jedes Feld lässt sich von Hand ausfüllen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen auf Ihre Anfrage) sowie Art. 6 Abs. 1 lit. f DSGVO (richtige Unternehmensdaten im Vertrag). Treffer halten wir höchstens 24 Stunden im Zwischenspeicher. Dauerhaft gespeichert werden nur die Werte, die Sie im Auftrag bestätigen — zusammen mit der Angabe, aus welcher Quelle sie stammen (siehe Abschnitt VII a).</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII c. Telefonate, ARAS (KI) und Gesprächsaufzeichnung (E-408, 22.10.2026) */}
            {/* LEGAL REVIEW REQUIRED: Rechtsträger von OpenAI für API-Kunden im EWR, Garantien der Drittlandübermittlung (Twilio, OpenAI), Speicherdauer. */}
            <div id="telefon" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII c. Telefonate, ARAS (KI) und Gesprächsaufzeichnung</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Wer anruft und warum</h3>
                    {/* E-458 (29.10.2026): der Erinnerungsanruf vor gebuchten Global-Gesprächen — Hinweis im Buchungsformular statt Kästchen (Justin).
                        E-476 Scheibe 3 (05.11.2026, Logbuch 03.11. 18:30 „kein ARAS für Leads“): der Erinnerungsanruf ist abgeschaltet,
                        der Hinweis im Formular weg — die Erinnerung kommt per Mail. Der Satz sagt jetzt, was der Code tut. */}
                    <p className="text-sm">Kunden mit Vertrag rufen wir zu ihrem Vertrag an: zur Begrüßung nach dem unterschriebenen Antrag, zu offenen oder zugesagten Raten, zu Rückrufen, die Sie selbst gebucht haben, und zu Anliegen aus Ihrer Akte. Buchen Sie ein Gespräch mit FIAON Global, erinnern wir Sie per E-Mail daran — am Vortag und eine Stunde vorher (Grundlage ist Ihre Buchung, Art. 6 Abs. 1 lit. b DSGVO); ARAS ruft dafür nicht an. Alle anderen — etwa Interessenten oder Antragsteller ohne Vertrag — rufen wir nur an, wenn sie vorher ausdrücklich eingewilligt haben, zum Beispiel mit dem Kästchen im Antrag, mit „JA“ in einer WhatsApp-Nachricht oder im Gespräch mit unserem Team. Neben unserem Team ruft auch ARAS an, die digitale Mitarbeiterin von FIAON — eine künstliche Intelligenz. ARAS sagt das zu Beginn jedes Gesprächs. Rechtsgrundlage ist bei Kunden Art. 6 Abs. 1 lit. b DSGVO (Vertrag), bei Anrufen auf Grund Ihrer Einwilligung Art. 6 Abs. 1 lit. a DSGVO und § 7 Abs. 2 Nr. 1 UWG.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Technik und Dienstleister</h3>
                    <p className="text-sm">Die Telefonverbindung stellt Twilio her (Twilio Ireland Limited, Dublin; Muttergesellschaft Twilio Inc., USA). Damit ARAS sprechen und verstehen kann, gehen Ihre Stimme und der Gesprächsinhalt in Echtzeit an OpenAI (OpenAI Ireland Limited, Dublin, bzw. OpenAI, L.L.C., USA) — zusammen mit den Angaben, die ARAS für das Gespräch braucht: Ihr Name, Ihr Paket, offene Beträge und Fälligkeiten, gebuchte Termine und kurze Hinweise aus Ihrer Akte. Wir lassen die Sitzung bei OpenAI nicht speichern; nach den Bedingungen von OpenAI können Inhalte zur Erkennung von Missbrauch für begrenzte Zeit vorgehalten werden. Beide Anbieter arbeiten in unserem Auftrag (Art. 28 DSGVO). Übermittlungen in die USA stützen wir auf die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO) und, soweit der Anbieter zertifiziert ist, auf das EU-U.S. Data Privacy Framework (Art. 45 DSGVO). Starten Sie bei FIAON Global eine Prüfung, bestätigen Sie Ihre Handynummer mit einem Code per SMS; Versand und Prüfung des Codes übernimmt ebenfalls Twilio, dafür geht Ihre Handynummer dorthin (Art. 6 Abs. 1 lit. b und f DSGVO). Den Code selbst speichern wir nicht.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Aufzeichnung nur mit Ihrem Ja</h3>
                    <p className="text-sm">ARAS fragt, ob das Gespräch aufgezeichnet werden darf. Nur nach Ihrem ausdrücklichen Ja zeichnen wir den Ton auf und speichern die Abschrift. Ohne Ja gibt es keine Aufnahme und keine Abschrift; wir speichern dann nur Zeitpunkt, Dauer, das Ergebnis und eine kurze Gesprächsnotiz — wie sie auch ein Mitarbeiter schreiben würde —, die aus den letzten Sätzen des Gesprächs entsteht. Zweck der Aufzeichnung: der Nachweis dessen, was vereinbart wurde, die Qualitätssicherung und die Schulung. Jedes Gespräch prüfen wir zusätzlich automatisch darauf, ob unsere Gesprächsregeln eingehalten wurden (etwa der KI-Hinweis, keine Drohung, kein Druck); dafür geht der gespeicherte Text an einen KI-Dienst (OpenAI). Rechtsgrundlage der Aufzeichnung ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO), die Sie jederzeit widerrufen können; die Prüfung stützen wir auf Art. 6 Abs. 1 lit. f DSGVO (unser berechtigtes Interesse an fairen, regelkonformen Gesprächen).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Speicherdauer</h3>
                    <p className="text-sm">{TELEFON_SPEICHERDAUER} Nachweise Ihrer Einwilligung in Anrufe (Wortlaut, Zeitpunkt, Telefonnummer, Quelle) bewahren wir fünf Jahre nach der Erteilung und nach jeder Verwendung auf (§ 7a Abs. 2 UWG). Zeitpunkt, Dauer und Ergebnis eines Anrufs bleiben in Ihrer Akte, solange Ihr Vertrag läuft, und danach so lange, wie wir sie für Nachweise und gesetzliche Aufbewahrungspflichten brauchen (siehe Abschnitt II Nr. 3).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Ihre Rechte</h3>
                    <p className="text-sm">Sagen Sie im Gespräch „nicht mehr anrufen“, sperren wir Ihre Nummer sofort für alle Anrufe — von ARAS und von unserem Team. Die Aufzeichnung können Sie jederzeit ablehnen. Eine Einwilligung widerrufen Sie jederzeit: im Gespräch, per WhatsApp oder per E-Mail an <a href="mailto:support@fiaon.com" className="text-blue-600 hover:text-blue-700 underline">support@fiaon.com</a>. Ihr Widerspruchsrecht nach Art. 21 DSGVO bleibt unberührt.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">6. Das Kästchen im Antrag</h3>
                    <p className="text-sm">Im Antrag können Sie freiwillig ankreuzen: „{ANTRAG_NEU_ANRUF_TEXT}“ Das Kästchen ist nie vorangekreuzt und keine Bedingung für den Vertrag. Kreuzen Sie es an, speichern wir den Wortlaut, den Zeitpunkt, die Antragsnummer und Ihre Telefonnummer als Nachweis (Art. 6 Abs. 1 lit. a DSGVO, § 7 Abs. 2 Nr. 1 UWG). Widerrufen können Sie wie unter Nr. 5 beschrieben.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII d. Datenraum für Investoren (E-489, 09.11.2026) */}
            {/* LEGAL REVIEW REQUIRED: Rechtsgrundlagen (lit. b/f), Aufbewahrung der unterschriebenen Vereinbarung und des Protokolls, Empfänger. */}
            <div id="datenraum" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII d. Datenraum für Investoren</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Was wir verarbeiten</h3>
                    <p className="text-sm">Laden wir Sie persönlich in unseren Datenraum ein, verarbeiten wir die Angaben aus der Einladung (Name, E-Mail-Adresse, gegebenenfalls Firma und Anschrift) und die Angaben, die Sie für die Vertraulichkeitsvereinbarung machen: Anrede, Vor- und Nachname, Firma und Funktion (freiwillig), Anschrift, E-Mail-Adresse, Telefonnummer (freiwillig) und gegebenenfalls die Namen früherer Empfänger von Informationen (Anlage 1). Bei der Unterzeichnung speichern wir Ihre gezeichnete Unterschrift als Bild, den getippten Namen, Zeitpunkt, IP-Adresse und Browser-Kennung, den Wortlaut der Vereinbarung mit seinem Prüfwert (Hash), Ihre Bestätigung und das unterschriebene PDF. Ändern Sie die E-Mail-Adresse aus der Einladung, senden wir einen Bestätigungscode an die neue Adresse. Im Datenraum protokollieren wir jeden Abruf einer Unterlage (Zeitpunkt, Unterlage, IP-Adresse, Browser-Kennung); jede ausgelieferte PDF-Seite trägt Ihren Namen, das Datum und eine Vorgangsnummer. Ein Sitzungs-Cookie (fiaon_dr, nur für den Datenraum) hält Sie bis zu sieben Tage angemeldet. Statistik- oder Marketing-Dienste laufen im Datenraum nicht.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Zweck und Rechtsgrundlage</h3>
                    <p className="text-sm">Die Verarbeitung dient dem Abschluss und der Durchführung der Vertraulichkeitsvereinbarung und der Prüfung einer möglichen Zusammenarbeit (Art. 6 Abs. 1 lit. b DSGVO). Unterschriftsbild, Zeitpunkt, IP-Adresse, Prüfwert und das Protokoll der Abrufe dienen dem Nachweis, wer die Vereinbarung wann in welcher Fassung geschlossen und welche Unterlagen erhalten hat, und dem Schutz vertraulicher Informationen (Art. 6 Abs. 1 lit. f DSGVO, unser berechtigtes Interesse an der Durchsetzung der Vereinbarung). Eine Kopie der Vereinbarung erhalten Sie per E-Mail; über Ihre Unterzeichnung und Ihre Abrufe wird Justin Schwarzott als Ansprechpartner per E-Mail informiert.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Empfänger und Speicherdauer</h3>
                    <p className="text-sm">Zugriff hat im Haus nur die Inhaberebene. Für Hosting (Server in der Europäischen Union, siehe Abschnitt IV) und E-Mail-Versand setzen wir technische Dienstleister ein, die nur nach unserer Weisung verarbeiten. Die unterschriebene Vereinbarung, ihren Nachweis und das Protokoll bewahren wir auf, solange Pflichten aus der Vereinbarung bestehen (Vertraulichkeit bis drei Jahre nach der letzten Offenlegung, Nichtumgehung 24 Monate) und darüber hinaus bis zum Ablauf der Verjährung möglicher Ansprüche. Angaben eines Gastes, der nie unterzeichnet hat, löschen wir auf Wunsch — eine Nachricht an js@fiaon.com genügt.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VII e. WhatsApp (E-684, 31.12.2026) */}
            {/* LEGAL REVIEW REQUIRED: Vertragspartner bei WhatsApp (Ireland Limited / LLC), Rechtsträger von OpenAI, Rechtsgrundlagen (lit. a/b/f), feste Speicherdauer
                der Nachrichten (heute keine Löschfrist im Code — Löschung auf Wunsch). */}
            <div id="whatsapp" className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden scroll-mt-28">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">VII e. WhatsApp und Mara (KI)</h2>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Was wir verarbeiten und wozu</h3>
                    <p className="text-sm">Schreiben wir uns auf WhatsApp, verarbeiten wir Ihre Telefonnummer, Ihre Nachrichten und die Knöpfe, die Sie antippen, die Zeitpunkte und den Zustellstatus (gesendet, zugestellt, gelesen). Bei Bildern, Sprachnachrichten, Videos und Dokumenten speichern wir nur die Art, den Dateinamen, Ihre Bildunterschrift und eine Kennung; die Datei selbst liegt bei WhatsApp und wird von dort abgerufen, wenn wir sie für Ihr Anliegen brauchen. Wir nutzen das, um Ihre Fragen zu beantworten, Termine abzustimmen und Sie zu Ihrer Anfrage oder Ihrem Vertrag zu informieren. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Ihre Anfrage oder Ihr Vertrag) und, soweit Sie uns die Kontaktaufnahme per WhatsApp erlaubt haben, Art. 6 Abs. 1 lit. a DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. WhatsApp als Dienstleister</h3>
                    <p className="text-sm">Wir nutzen die WhatsApp Business Platform. Anbieter sind WhatsApp Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland, bzw. WhatsApp LLC, USA — beide gehören zu Meta. Für die Übertragung unserer Nachrichten arbeitet der Anbieter in unserem Auftrag (Art. 28 DSGVO); nach seinen Angaben hält er sie dafür höchstens 30 Tage vor. Dabei können Daten an WhatsApp LLC und Meta Platforms, Inc. in den USA gehen; diese Übermittlung stützt der Anbieter auf das EU-U.S. Data Privacy Framework (Art. 45 DSGVO) und ersatzweise auf die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO). Für Ihr eigenes WhatsApp-Konto ist WhatsApp selbst verantwortlich: <a href="https://www.whatsapp.com/legal/privacy-policy-eea" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 underline">Datenschutzrichtlinie von WhatsApp</a>.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Mara liest und antwortet mit</h3>
                    <p className="text-sm">Auf WhatsApp antworten Ihnen unser Team und Mara, die digitale Assistentin von FIAON — eine künstliche Intelligenz. Mara antwortet vor allem bei Anfragen zu FIAON Global. Damit sie antworten kann, gehen die letzten Nachrichten unseres Gesprächs an einen KI-Dienst, zusammen mit den Angaben, die sie dafür braucht: Ihr Name, Ihre Firma und E-Mail-Adresse, Ihre Angaben aus der Anfrage oder der Stand Ihres Vertrags, Termine und kurze Hinweise aus Ihrer Akte. Bilder, Sprachnachrichten und Dateien öffnet Mara nicht. Was Mara schreibt, prüft eine zweite KI stichprobenartig darauf, ob es richtig und fair ist (Art. 6 Abs. 1 lit. f DSGVO, unser berechtigtes Interesse an guter Beratung). Möchten Sie lieber mit einem Menschen schreiben, sagen Sie es einfach.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Einschätzung, bevor wir Ihren Auftrag annehmen (FIAON Global)</h3>
                    <p className="text-sm">Reichen Sie bei FIAON Global eine Prüfung ein, fasst ein KI-Dienst für uns zusammen, worum es geht und welche Fragen noch offen sind. Dafür liest er unseren WhatsApp-Verlauf der letzten 90 Tage, Ihre Bildunterschriften und den gekürzten Text von bis zu drei PDFs, die Sie uns auf WhatsApp geschickt haben. Ausweise, Bankunterlagen und Bonitätsauskünfte sortiert unser System vorher aus, sobald es sie am Namen oder am Inhalt erkennt. In den Texten schwärzt es Telefonnummern, E-Mail-Adressen, Bankdaten, Ausweisnummern und Geburtsdaten, die es erkennt. Bilder und Sprachnachrichten gehen nicht an die KI. Die Einschätzung ist eine Hilfe für unser Team; über Ihren Auftrag entscheidet ein Mensch. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Der KI-Dienst</h3>
                    <p className="text-sm">Der KI-Dienst ist OpenAI (OpenAI Ireland Limited, Dublin, bzw. OpenAI, L.L.C., USA). Er arbeitet in unserem Auftrag (Art. 28 DSGVO) und nutzt die Inhalte nach seinen Bedingungen nicht, um seine Modelle zu trainieren; er kann sie bis zu 30 Tage vorhalten, unter anderem zur Erkennung von Missbrauch. Übermittlungen in die USA stützen wir auf die Standardvertragsklauseln der EU-Kommission (Art. 46 Abs. 2 lit. c DSGVO) und, soweit der Anbieter zertifiziert ist, auf das EU-U.S. Data Privacy Framework (Art. 45 DSGVO).</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">6. Speicherdauer und Ihre Rechte</h3>
                    <p className="text-sm">Unser Gespräch bleibt in Ihrer Akte, solange wir es für Ihre Anfrage oder Ihren Vertrag brauchen, und danach so lange, wie wir es für Nachweise und gesetzliche Aufbewahrungspflichten benötigen (siehe Abschnitt II Nr. 3). Auf Ihren Wunsch löschen wir es früher, soweit keine Pflicht entgegensteht. Möchten Sie keine WhatsApp-Nachrichten mehr von uns, schreiben Sie „STOPP“. Eine Einwilligung können Sie jederzeit widerrufen und der Verarbeitung nach Art. 21 DSGVO widersprechen — auf WhatsApp oder per E-Mail an <a href="mailto:support@fiaon.com" className="text-blue-600 hover:text-blue-700 underline">support@fiaon.com</a>.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* VIII. Datensicherheit */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden border-2 border-blue-200/50">
              <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(59,130,246,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">VIII. Datensicherheit</h2>
                </div>
                <p className="text-gray-700 leading-relaxed">
                  Wir bedienen uns technischer und organisatorischer Sicherheitsmaßnahmen (TOMs), um Ihre durch uns verwalteten Daten gegen zufällige oder vorsätzliche Manipulationen, Verlust, Zerstörung oder gegen den Zugriff unberechtigter Personen zu schützen. Zu unseren Sicherheitsmaßnahmen gehören: Durchgängige TLS-Verschlüsselung (Transport Layer Security) für den gesamten Datenverkehr der Website, Verschlüsselung ruhender Daten auf unseren Datenbank-Servern mit dem Advanced Encryption Standard (AES-256), Strenge Zugangskontrollen und restriktives Rechte-Management innerhalb unserer Entwicklungs- und Support-Teams, Regelmäßige Sicherheitsüberprüfungen unserer Server-Architektur.
                </p>
              </div>
            </div>

            {/* IX. Rechte der betroffenen Person */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">IX. Rechte der betroffenen Person</h2>
                <p className="text-gray-700 leading-relaxed mb-4">
                  Werden personenbezogene Daten von Ihnen verarbeitet, sind Sie Betroffener i.S.d. DSGVO und es stehen Ihnen folgende Rechte gegenüber uns als Verantwortlichem zu:
                </p>
                <div className="space-y-4 text-gray-700">
                  <div>
                    <h3 className="font-semibold mb-2">1. Auskunftsrecht (Art. 15 DSGVO)</h3>
                    <p className="text-sm">Sie können von uns eine Bestätigung darüber verlangen, ob personenbezogene Daten, die Sie betreffen, von uns verarbeitet werden. Ist dies der Fall, haben Sie ein Recht auf Auskunft über diese Daten sowie auf weitere Informationen gemäß Art. 15 DSGVO.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">2. Recht auf Berichtigung (Art. 16 DSGVO)</h3>
                    <p className="text-sm">Sie haben ein Recht auf Berichtigung und/oder Vervollständigung, sofern die verarbeiteten personenbezogenen Daten, die Sie betreffen, unrichtig oder unvollständig sind. Viele dieser Daten können Sie auch selbstständig und jederzeit in Ihrem FIAON-Dashboard korrigieren.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">3. Recht auf Löschung / "Recht auf Vergessenwerden" (Art. 17 DSGVO)</h3>
                    <p className="text-sm">Sie können von uns verlangen, dass die Sie betreffenden personenbezogenen Daten unverzüglich gelöscht werden, sofern einer der in Art. 17 DSGVO genannten Gründe zutrifft. Wir bieten unseren Nutzern zudem in den Account-Einstellungen eine "One-Click-Deletion" an, um das gesamte Profil rückstandslos zu entfernen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">4. Recht auf Einschränkung der Verarbeitung (Art. 18 DSGVO)</h3>
                    <p className="text-sm">Unter den gesetzlichen Voraussetzungen des Art. 18 DSGVO haben Sie das Recht, die Einschränkung der Verarbeitung Ihrer Daten zu verlangen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">5. Recht auf Datenübertragbarkeit (Art. 20 DSGVO)</h3>
                    <p className="text-sm">Sie haben das Recht, die Sie betreffenden personenbezogenen Daten, die Sie uns bereitgestellt haben, in einem strukturierten, gängigen und maschinenlesbaren Format zu erhalten, um diese an einen anderen Verantwortlichen zu übermitteln.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">6. Widerspruchsrecht (Art. 21 DSGVO)</h3>
                    <p className="text-sm">Sie haben das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit gegen die Verarbeitung der Sie betreffenden personenbezogenen Daten Widerspruch einzulegen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">7. Recht auf Widerruf der datenschutzrechtlichen Einwilligungserklärung (Art. 7 Abs. 3 DSGVO)</h3>
                    <p className="text-sm">Sie haben das Recht, Ihre datenschutzrechtliche Einwilligungserklärung jederzeit zu widerrufen.</p>
                  </div>
                  <div>
                    <h3 className="font-semibold mb-2">8. Recht auf Beschwerde bei einer Aufsichtsbehörde (Art. 77 DSGVO)</h3>
                    <p className="text-sm">Unbeschadet eines anderweitigen verwaltungsrechtlichen oder gerichtlichen Rechtsbehelfs steht Ihnen das Recht auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde zu.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* X. Aktualität */}
            <div className="fiaon-glass-panel rounded-2xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 opacity-15 pointer-events-none" style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.1), rgba(147,197,253,0.2), rgba(37,99,235,0.1))",
                backgroundSize: "200% 200%",
                animation: "limitGlow 6s ease-in-out infinite"
              }} />
              <div className="relative z-10">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">X. Aktualität und Änderung dieser Datenschutzerklärung</h2>
                <p className="text-gray-700 leading-relaxed">
                  Diese Datenschutzerklärung ist aktuell gültig und hat den Stand 31. Dezember 2026. Durch die Weiterentwicklung unserer SaaS-Plattform, die Implementierung neuer KI-Features oder aufgrund geänderter gesetzlicher bzw. behördlicher Vorgaben kann es notwendig werden, diese Datenschutzerklärung zu ändern. Die jeweils aktuelle Datenschutzerklärung kann jederzeit auf unserer Website unter <a href="/privacy" className="text-blue-600 hover:text-blue-700 underline">fiaon.com/privacy</a> von Ihnen abgerufen und ausgedruckt werden.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <PremiumFooter />
    </div>
  );
}
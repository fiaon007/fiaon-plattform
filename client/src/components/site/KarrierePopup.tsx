// ═══════════════════════════════════════════════════════════════════════════
// KarrierePopup — „Wir stellen ein" (23.08.2026, Justin)
//
// Erscheint auf den öffentlichen Seiten (nicht im Antrag, nicht auf /karriere
// selbst, nicht in Kunden-/Mitarbeiterbereichen) einmal je Sitzung, nach einer
// kurzen Verweildauer. Unten rechts am Rechner, als Leiste unten am Handy. Ein
// Klick führt zur Karriereseite; „Später" schließt — und die Sitzung merkt es sich.
// E-699 (01.01.2027): Eine kleine weiße Karte statt Glas, Kugel und Neigung. Sie
// kommt erst, wenn jemand den Anfang der Seite hinter sich hat: Vorher lag sie am
// Telefon über dem ersten Bild und zog die Seite beim Hereinfahren in die Breite.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { rollStelle } from "@/components/site/privat/rollen";

// 17.09.2026 (E-188): /business ist seit heute FIAON Global — eine Seite für Unternehmer, die
// einen Auftrag über mehrere tausend Euro prüfen. Dort wirbt nichts um Bewerber.
// 29.10.2026 (E-461): die Privat-Startseite heißt /privat — fiaon.com/ ist FIAON Global (eigener Kopf, ohne dieses Fenster).
const ERLAUBT = ["/privat", "/was-ist-fiaon", "/privatkunden", "/plattform-konzept", "/bonitaet", "/bonitaet-service", "/team", "/partner", "/investoren", "/datenraum"];
const KEY = "fiaon_karriere_popup";
const WARTEN_MS = 7000;

export default function KarrierePopup() {
  const [auf, setAuf] = useState(false);

  useEffect(() => {
    const pfad = window.location.pathname.replace(/\/+$/, "") || "/";
    if (!ERLAUBT.includes(pfad)) return;
    try { if (sessionStorage.getItem(KEY)) return; } catch { /* egal */ }
    const ab = Date.now() + WARTEN_MS;
    const uhr = window.setInterval(() => {
      if (Date.now() < ab || rollStelle() < window.innerHeight * 0.8) return;
      window.clearInterval(uhr);
      setAuf(true);
    }, 500);
    return () => window.clearInterval(uhr);
  }, []);

  const schliessen = () => { setAuf(false); try { sessionStorage.setItem(KEY, "1"); } catch { /* egal */ } };

  if (!auf) return null;
  return (
    <aside className="pri-karriere" aria-label="Wir stellen ein">
      <button type="button" className="zu" onClick={schliessen} aria-label="Schließen">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12" /></svg>
      </button>
      <p className="marke">Wir stellen ein</p>
      <p className="titel">Möchten Sie Teil des FIAON-Teams werden?</p>
      <p className="text">Ein junges, schnell wachsendes Start-up – fest angestellt oder frei, remote in Deutschland, Österreich und der Schweiz. Sieben Bereiche suchen Verstärkung.</p>
      <div className="tun">
        <a href="/karriere" className="pri-knopf" onClick={schliessen}>Bereiche ansehen</a>
        <button type="button" className="spaeter" onClick={schliessen}>Später</button>
      </div>
    </aside>
  );
}

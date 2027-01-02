// ═══════════════════════════════════════════════════════════════════════════
// DER EINWILLIGUNGS-HINWEIS (19.09.2026, E-191)
// Eine ruhige Karte unten links — kein Vorhang, der die Seite verdeckt.
// „Nur notwendige" steht gleichwertig neben „Alle erlauben" (DSK, EDSA: die
// Ablehnung darf nicht schwerer sein als die Zustimmung). Erscheint nur, wenn
// es überhaupt etwas einzuwilligen gibt, und nie in den internen Bereichen.
// Wieder öffnen: Ereignis „fiaon-einwilligung-oeffnen" (Cookie-Einstellungen).
//
// 24.09.2026 (E-239): Seit 22.09. lädt Marketing auch den Meta-Pixel, und der
// Server meldet dieselben Ereignisse per Conversions API (gehashte Kontaktdaten).
// Der Text nannte nur Google Ads — eine Einwilligung ohne den Empfänger ist nicht
// informiert (Art. 4 Nr. 11, Art. 7 DSGVO). Jetzt nennt schon die erste Ebene
// Google und Meta (wer „Alle erlauben" drückt, sieht die Schalter nie), die
// Marketing-Zeile nennt Meta Platforms Ireland und die USA. FASSUNG in
// lib/werbung.ts steht deshalb auf 2: Jeder wird einmal neu gefragt.
// Englische Fassung: seit 25.12.2026 (E-645) auf allen Adressen unter /en/, vorher erschien der Hinweis dort deutsch.
//
// 03.12.2026 (E-542 Nachtrag 1): Im Bereich von FIAON Global meldet die Karte ihre Höhe als --ew-h an <html> — der Fuß bekommt so viel Platz
// (global-rahmen.css), dass Impressum, Datenschutz und Widerrufsbelehrung frei liegen, solange der Hinweis offen ist. Dort gibt es zusätzlich
// „Ganzen Text zeigen“ und eine feste Zeile „Cookie-Einstellungen · Datenschutz“; sichtbar sind beide nur am Handy auf den Seiten mit dem
// Hero „Die Überfahrt“, wo der Text in sich rollt (global-ueberfahrt.css). Wortlaut und die zwei gleichen Knöpfe sind unverändert; auf den
// Privat-Seiten und auf /start steht Zeichen für Zeichen dieselbe Karte wie vorher.
//
// 25.12.2026 (E-645): Auf den Leistungsseiten lag die Karte beim ersten Besuch am Handy auf allen 32 Seiten über der Überschrift, am PC auf
// 13 bis 23. Dort trägt sie jetzt das Nachtglas dieser Seiten und nimmt am PC den Platz des rechten Feldes der Bühne ein
// (styles/einwilligung.css). Rollt der Text in sich, steht data-kurz an der Karte: Dann zeigen die Regeln dort „Ganzen Text zeigen“.
//
// 01.01.2027 (E-699): Eine Form für die ganze Website. Startseite, Unterseiten und Privat-Seiten hatten je ein eigenes Stilblatt, und am Handy lag
// die Karte mit 358 × 418 px über der halben Seite. Jetzt trägt sie dort die Kennung „ew“ und bekommt ihr Aussehen allein aus
// styles/einwilligung.css. /start (wird nie verändert) und die Leistungsseiten (Nachtglas) behalten die Form, die sie hatten.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { einwilligungLesen, einwilligungNoetig, einwilligungSetzen, messungStarten, metaSeitenwechsel } from "@/lib/werbung";
import { istBusinessBereich, mitBereich } from "@/lib/bereich";
import "@/styles/einwilligung.css";

// E-315: /akte/… ist die EINE Akte (Chefbüro/Office) — intern, ohne Messung und ohne Hinweis.
const INTERN = /^\/(agent|admin|chef|akte|Admindashboard|admindashboard|onboarding|inkasso|team-intern|buchhaltung|banking)(\/|$)/;
// Individualangebot (01.10.2026), Nachtrag d: Auf der persönlichen Vertragsseite gibt es KEINE Messung —
// kein Pixel, kein Clarity, keine Analytics, und der Hinweis wird dort nicht gezeigt. Auch eine früher auf
// anderen Seiten gegebene Einwilligung wird dort nicht angewendet (messungStarten bleibt aus).
// 08.10.2026: Ebenso die Empfängerseite „Zugang übergeben“ — dort steht ein Start-Passwort im Bild; eine
// Sitzungsaufzeichnung (Clarity) darf es nie sehen, auch nicht mit einer früher gegebenen Einwilligung.
// 13.10.2026: Ebenso „Auszahlung ausführen“ der Buchhaltung — dort stehen volle IBAN und Empfänger im Bild.
// 09.11.2026 (E-489, Nachbesserung): Ebenso der Datenraum für Investoren (/datenraum/zugang, /datenraum/raum) — dort stehen
// die Vereinbarung mit Name, Anschrift und E-Mail des Gastes und die Liste der Unterlagen im Bild, und kurz der
// Einladungscode in der Adresse. Kein Clarity, kein Pixel, kein Analytics, kein Hinweis.
// 17.11.2026 (E-526): Ebenso der Gründungsbogen (/business/gruendung/…) — Geburtsdatum, Reisepass und Unterschrift im Bild.
// 21.12.2026 (E-617): Ebenso die persönliche Terminseite (/gespraech/…, /vorsorge/…) und der Partnerbereich (/partner/<Link>) — dort
// stehen Namen, Nummern und Themen von Kunden im Bild, und der Link in der Adresse ist der Schlüssel.
/** /start und /karte-sichern: dieselbe Karte wie bisher, Zeichen für Zeichen. */
const START = /^\/(start|karte-sichern)(\/|$)/i;
const OHNE_MESSUNG = /^\/(business\/angebot|business\/gruendung|zugang\/uebergabe|auszahlung-ausfuehren|datenraum\/(zugang|raum)|gespraech|vorsorge|partner\/FIAON-IA-[^/]+)(\/|$)/;

/**
 * Der Wortlaut je Sprache. Die englische Fassung sagt Satz für Satz dasselbe wie die deutsche. Wer einen Empfänger oder Zweck ergänzt, ändert
 * beide Fassungen und zählt FASSUNG in lib/werbung.ts eins weiter.
 */
const WORTE = {
  de: {
    titel: "Ihre Wahl zu Cookies",
    text: "Nur mit Ihrer Einwilligung messen wir, welche Seiten gelesen werden (Microsoft Clarity, Google Analytics), und ob ein Antrag, Gespräch oder Kauf aus einer Anzeige bei Google, Facebook oder Instagram kam, um unsere Anzeigen zu optimieren (Google Ads, Meta). Dafür gehen Daten an diese Anbieter, auch in die USA, an Meta auch Ihre Kontaktdaten aus Antrag oder Buchung in gehashter Form. Ohne Einwilligung funktioniert fiaon.com genauso. Einzelheiten stehen in den ",
    einstellungen: "Cookie-Einstellungen", undDer: " und der ", datenschutz: "Datenschutzerklärung", festEinstellungen: "Cookie-Einstellungen", festDatenschutz: "Datenschutz",
    notwendig: "Notwendig", notwendigText: "Anmeldung, Sicherheit, diese Entscheidung. Immer aktiv.",
    statistik: "Statistik", statistikText: "Microsoft Clarity und Google Analytics: welche Seiten gelesen werden, wo Besucher hängen bleiben.",
    marketing: "Marketing", marketingText: "Google Ads und Meta (Facebook, Instagram): ob ein Antrag, Gespräch oder Kauf aus einer Anzeige kam, und die Optimierung unserer Anzeigen. Meta Platforms Ireland erhält dafür auch Ihre Kontaktdaten aus Antrag oder Buchung, gehasht (SHA-256); Übermittlung auch in die USA.",
    nurNotwendige: "Nur notwendige", speichern: "Auswahl speichern", alle: "Alle erlauben", einzeln: "Einzeln auswählen", ganz: "Ganzen Text zeigen",
  },
  en: {
    titel: "Your cookie choices",
    text: "Only with your consent do we measure which pages are read (Microsoft Clarity, Google Analytics) and whether an application, call or purchase came from an advert on Google, Facebook or Instagram, so that we can optimise our adverts (Google Ads, Meta). For this, data goes to these providers, including to the USA; Meta also receives your contact details from the application or booking in hashed form. Without your consent, fiaon.com works just the same. Details are in the ",
    einstellungen: "cookie settings", undDer: " and the ", datenschutz: "privacy policy", festEinstellungen: "Cookie settings", festDatenschutz: "Privacy",
    notwendig: "Necessary", notwendigText: "Sign-in, security and this choice. Always active.",
    statistik: "Statistics", statistikText: "Microsoft Clarity and Google Analytics: which pages are read, where visitors get stuck.",
    marketing: "Marketing", marketingText: "Google Ads and Meta (Facebook, Instagram): whether an application, call or purchase came from an advert, and the optimisation of our adverts. For this, Meta Platforms Ireland also receives your contact details from the application or booking, hashed (SHA-256); data is also transferred to the USA.",
    nurNotwendige: "Necessary only", speichern: "Save selection", alle: "Allow all", einzeln: "Choose individually", ganz: "Show full text",
  },
} as const;

export default function EinwilligungsHinweis() {
  // Auf Business-Seiten öffnen die Rechtsseiten im Rahmen von FIAON Global (lib/bereich.ts).
  const verweis = (href: string) => (typeof window !== "undefined" && istBusinessBereich(window.location.pathname, window.location.search) ? mitBereich(href) : href);
  const [offen, setOffen] = useState(false);
  const [auswahl, setAuswahl] = useState(false);
  const [statistik, setStatistik] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [ganz, setGanz] = useState(false);
  const [pfadJetzt] = useLocation();
  const t = /^\/en(\/|$)/.test(pfadJetzt) ? WORTE.en : WORTE.de;
  const karte = useRef<HTMLDivElement>(null);
  const imGlobal = typeof window !== "undefined" && istBusinessBereich(window.location.pathname, window.location.search);
  const zuSehen = offen && !OHNE_MESSUNG.test(pfadJetzt);
  const aufStart = START.test(pfadJetzt);
  const eineForm = !aufStart; // die gemeinsame Form (#ew), seit 02.01.2027 auch auf den Leistungsseiten

  // Die Höhe der Karte für den Fuß (FIAON Global, seit E-699 auch die Privat-Seiten) — sie ändert sich mit Breite, Auswahl und „Ganzen Text zeigen“.
  // data-kurz: Der Text passt nicht ganz hinein und rollt in sich.
  useEffect(() => {
    const el = karte.current;
    if (!zuSehen || !el || typeof ResizeObserver === "undefined") return;
    const stil = document.documentElement.style;
    const text = el.querySelector("p");
    const messen = () => {
      stil.setProperty("--ew-h", `${Math.round(el.offsetHeight)}px`);
      if (!aufStart) el.toggleAttribute("data-kurz", !!text && text.scrollHeight > text.clientHeight + 2);
    };
    // Erst im nächsten Bild messen: Sonst meldet der Browser „ResizeObserver loop completed …“, sobald die Karte beim Aufklappen wächst.
    let bild = 0;
    const beobachter = new ResizeObserver(() => { cancelAnimationFrame(bild); bild = requestAnimationFrame(messen); });
    beobachter.observe(el);
    messen();
    return () => { cancelAnimationFrame(bild); beobachter.disconnect(); stil.removeProperty("--ew-h"); };
  }, [zuSehen, aufStart]);

  // Leistungsseiten (E-645): Die Karte steht am Ende des Dokuments, mit der Tastatur lagen über 150 Stationen davor. Der erste Tab führt dort
  // darum auf den ersten Knopf der Karte; nach der Wahl geht es oben auf der Seite weiter.
  useEffect(() => {
    if (!zuSehen || !imGlobal) return;
    const tab = (e: KeyboardEvent) => {
      const k = karte.current; if (e.key !== "Tab" || e.shiftKey || document.activeElement !== document.body || !k || !document.querySelector(".fl") || getComputedStyle(k).visibility === "hidden") return;
      e.preventDefault(); k.querySelector<HTMLElement>(".ew-knopf")?.focus();
    };
    window.addEventListener("keydown", tab);
    return () => window.removeEventListener("keydown", tab);
  }, [zuSehen, imGlobal]);

  // Ein Einseiter lädt nie neu — ohne diese Meldung sähe Meta nur die erste Seite.
  useEffect(() => { if (!INTERN.test(pfadJetzt) && !OHNE_MESSUNG.test(pfadJetzt)) metaSeitenwechsel(pfadJetzt); }, [pfadJetzt]);

  useEffect(() => {
    const pfad = window.location.pathname;
    if (OHNE_MESSUNG.test(pfad)) return;
    messungStarten();
    let weg = false;
    if (!INTERN.test(pfad) && !einwilligungLesen()) {
      einwilligungNoetig().then((noetig) => { if (!weg && noetig) setOffen(true); });
    }
    const oeffnen = () => {
      const e = einwilligungLesen();
      setStatistik(!!e?.statistik); setMarketing(!!e?.marketing); setAuswahl(true); setOffen(true);
    };
    window.addEventListener("fiaon-einwilligung-oeffnen", oeffnen);
    return () => { weg = true; window.removeEventListener("fiaon-einwilligung-oeffnen", oeffnen); };
  }, []);

  if (!zuSehen) return null;
  const fertig = (w: { statistik: boolean; marketing: boolean }) => { einwilligungSetzen(w); setOffen(false); setGanz(false); };

  return (
    <div ref={karte} id={eineForm ? "ew" : undefined} role="dialog" aria-modal="false" aria-labelledby="ew-titel" className="ew-karte"
      data-ganz={ganz ? "" : undefined} data-wahl={eineForm && auswahl ? "" : undefined}>
      <style>{`
        .ew-karte{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:200;width:min(420px,calc(100vw - 32px));
          background:#fff;color:#3b4658;border:1px solid #e3e7ee;border-radius:16px;box-shadow:0 24px 60px rgba(12,26,46,.22);
          font:400 13.5px/1.6 'Inter',system-ui,sans-serif;padding:20px 20px 18px;animation:ewIn .35s cubic-bezier(.22,1,.36,1) both}
        @keyframes ewIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
        @media(prefers-reduced-motion:reduce){.ew-karte{animation:none}}
        .ew-karte h2{margin:0;font:400 19px/1.25 'Newsreader',Georgia,serif;color:#0c1a2e}
        .ew-karte p{margin:8px 0 0}
        .ew-karte a{color:#12284a;text-underline-offset:3px}
        .ew-knoepfe{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
        .ew-knopf{min-height:42px;border-radius:8px;border:1px solid #12284a;background:#fff;color:#12284a;font:500 13.5px 'Inter',system-ui,sans-serif;cursor:pointer;transition:background .15s,color .15s}
        .ew-knopf:hover{background:#12284a;color:#fff}
        .ew-knopf:focus-visible,.ew-text:focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}
        .ew-text{margin-top:10px;background:none;border:0;padding:0;font:inherit;color:#12284a;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
        .ew-wahl{display:grid;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid #e3e7ee}
        .ew-zeile{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:start}
        .ew-zeile b{display:block;color:#0c1a2e;font-weight:500}
        .ew-zeile small{display:block;font-size:12px;color:#6b7587;line-height:1.5}
        .ew-schalter{appearance:none;width:40px;height:22px;border-radius:999px;background:#cdd5e0;position:relative;cursor:pointer;transition:background .2s;margin-top:2px}
        .ew-schalter::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .2s}
        .ew-schalter:checked{background:#12284a}.ew-schalter:checked::after{transform:translateX(18px)}
        .ew-schalter:disabled{opacity:.6;cursor:default}
      `}</style>
      {!aufStart && <style>{".ew-mehr,.ew-fest{display:none}"}</style>}
      <h2 id="ew-titel">{t.titel}</h2>
      <p>{t.text}<a href={verweis("/cookie-einstellungen")}>{t.einstellungen}</a>{t.undDer}<a href={verweis("/datenschutz")}>{t.datenschutz}</a>.</p>
      {auswahl && (
        <div className="ew-wahl">
          <label className="ew-zeile"><span><b>{t.notwendig}</b><small>{t.notwendigText}</small></span><input className="ew-schalter" type="checkbox" checked disabled aria-label={t.notwendig} /></label>
          <label className="ew-zeile"><span><b>{t.statistik}</b><small>{t.statistikText}</small></span><input className="ew-schalter" type="checkbox" checked={statistik} onChange={(e) => setStatistik(e.target.checked)} aria-label={t.statistik} /></label>
          <label className="ew-zeile"><span><b>{t.marketing}</b><small>{t.marketingText}</small></span><input className="ew-schalter" type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} aria-label={t.marketing} /></label>
        </div>
      )}
      <div className="ew-knoepfe">
        {/* Beide Knöpfe sehen gleich aus — keine Lenkung zur Zustimmung (DSK-Orientierungshilfe, EDSA-Leitlinien 03/2022). */}
        <button type="button" className="ew-knopf" onClick={() => fertig({ statistik: false, marketing: false })}>{t.nurNotwendige}</button>
        {auswahl
          ? <button type="button" className="ew-knopf" onClick={() => fertig({ statistik, marketing })}>{t.speichern}</button>
          : <button type="button" className="ew-knopf" onClick={() => fertig({ statistik: true, marketing: true })}>{t.alle}</button>}
      </div>
      {!auswahl && <button type="button" className="ew-text" onClick={() => setAuswahl(true)}>{t.einzeln}</button>}
      {!aufStart && !ganz && <button type="button" className="ew-text ew-mehr" onClick={() => setGanz(true)}>{t.ganz}</button>}
      {!aufStart && <div className="ew-fest"><a href={verweis("/cookie-einstellungen")}>{t.festEinstellungen}</a> · <a href={verweis("/datenschutz")}>{t.festDatenschutz}</a></div>}
    </div>
  );
}

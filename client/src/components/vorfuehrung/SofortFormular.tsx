// ═══════════════════════════════════════════════════════════════════════════
// E-667 (Justin 30.12.2026) — DAS SOFORTFORMULAR DER ANZEIGE, WIE ES DER LEAD SIEHT (nur in der Vorführung)
// Justin: „ich denke nicht, dass das genauso aussieht … sondern dass das Facebook üblich aussieht.“ Aufbau, Reihenfolge und die Sätze, die
// Facebook selbst schreibt (Du-Form), nach der Formular-Vorschau in der Meta Business Suite, Art „Höhere Absicht“, 30.12.2026:
// 1 Begrüßung mit erster Frage · 2 und 3 je eine Frage · 4 Kontaktinformationen · 5 WhatsApp und Datenschutz · 6 Danke.
// Unsere Texte kommen aus shared/meta-formular-fassung4.json — aus derselben Datei wird das echte Formular angelegt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import F from "@shared/meta-formular-fassung4.json";

export interface FormularLead { name: string; email: string; telefon: string; firma: string }
const FRAGEN = F.questions.filter((q) => q.type === "CUSTOM") as { key: string; label: string; options: { key: string; value: string }[] }[];
const SEITEN = FRAGEN.length + 2;
const FELDER = [["name", "Vollständiger Name", "text"], ["email", "E-Mail-Adresse", "email"], ["telefon", "Telefonnummer", "tel"], ["firma", "Name des Unternehmens", "text"]] as const;

function Seitenbild() { return <img className="sf-bild" src="/icon-192.png" alt="" width={58} height={58} />; }

export default function SofortFormular({ start, danke, onSenden, onKnopf, onZu }: {
  start: FormularLead; danke: boolean; onSenden: (antworten: number[], lead: FormularLead) => void; onKnopf: () => void; onZu: () => void;
}) {
  const [seite, setSeite] = useState(0);
  const [antworten, setAntworten] = useState<number[]>([]);
  const [lead, setLead] = useState<FormularLead>(start);
  const [fehler, setFehler] = useState("");
  const koerper = useRef<HTMLDivElement>(null);
  useEffect(() => { koerper.current?.scrollTo({ top: 0 }); window.scrollTo({ top: 0 }); }, [seite, danke]);

  const weiter = () => {
    if (danke) { onKnopf(); return; }
    if (seite < FRAGEN.length && antworten[seite] === undefined) {
      setFehler("Bitte wähle eine Option aus."); window.setTimeout(() => koerper.current?.querySelector(".sf-fehler")?.scrollIntoView({ block: "center", behavior: "smooth" }), 20); return;
    }
    if (seite === FRAGEN.length) {
      if (lead.name.trim().length < 3) { setFehler("Bitte gib deinen vollständigen Namen ein."); return; }
      if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(lead.email.trim())) { setFehler("Bitte gib eine gültige E-Mail-Adresse ein."); return; }
    }
    setFehler("");
    if (seite === SEITEN - 1) { onSenden(antworten, lead); return; }
    setSeite(seite + 1);
  };
  const frage = FRAGEN[seite];
  return (
    <div className="sf" data-fiaon="sofortformular" data-seite={danke ? "danke" : seite + 1}>
      {!danke && seite > 0 && <button type="button" className="sf-zu sf-zurueck" onClick={() => { setFehler(""); setSeite(seite - 1); }} aria-label="Zurück"><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M11.5 3 5.5 9l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
      <button type="button" className="sf-zu" onClick={onZu} aria-label="Formular schließen und neu beginnen"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></button>
      <div className="sf-koerper" ref={koerper} key={danke ? "danke" : seite}>
        {danke ? (
          <section className="sf-karte sf-kopf"><Seitenbild /><p className="sf-seite">FIAON</p><h1>{F.thank_you_page.title}</h1><p className="links">{F.thank_you_page.body}</p>
            <p className="sf-gesendet"><i aria-hidden="true">i</i>Du hast deine Antworten erfolgreich gesendet.</p></section>
        ) : (
          <>
            {seite === 0 && <section className="sf-karte sf-kopf"><Seitenbild /><p className="sf-seite">FIAON</p><h1>{F.context_card.title}</h1><p>{F.context_card.content[0]}</p></section>}
            {frage && (
              <section className="sf-karte"><h2 id="sf-frage">{frage.label}</h2>
                <div role="radiogroup" aria-labelledby="sf-frage">{frage.options.map((o, i) => (
                  <button key={o.key} type="button" role="radio" aria-checked={antworten[seite] === i} className={`sf-antwort${antworten[seite] === i ? " an" : ""}`} onClick={() => { const n = [...antworten]; n[seite] = i; setAntworten(n); setFehler(""); }}><span>{o.value}</span><i aria-hidden="true" /></button>
                ))}</div></section>
            )}
            {seite === FRAGEN.length && (
              <section className="sf-karte sf-kontakt"><h2>Kontaktinformationen <i aria-hidden="true">i</i></h2><p>Bestätige die Details, die du mit uns teilen möchtest:</p>
                {FELDER.map(([f, t, typ]) => (
                  <label key={f}><span>{t}</span><input type={typ} inputMode={typ === "tel" ? "tel" : undefined} value={lead[f]} placeholder="Gib deine Antwort ein." maxLength={90} onChange={(e) => { const v = e.target.value; setLead((l) => ({ ...l, [f]: v })); setFehler(""); }} />{(f === "email" || f === "telefon") && <small>FIAON kontaktiert dich eventuell bei Fragen.</small>}</label>
                ))}</section>
            )}
            {seite === SEITEN - 1 && (
              <section className="sf-karte sf-recht"><h2>{F.custom_disclaimer.title}</h2><p>{F.custom_disclaimer.body.text}</p><hr />
                <p className="grau">Indem du auf „Senden“ klickst, stimmst du zu, dass deine Informationen an die Seite FIAON übermittelt und gemäß ihrer Datenschutzrichtlinie verwendet werden dürfen. Facebook verwendet sie ebenfalls gemäß seiner Datenrichtlinie, unter anderem auch, um Formulare für Werbeanzeigen automatisch auszufüllen.</p>
                <p className="blau">Facebook-Datenrichtlinie anzeigen.<br /><a href={F.privacy_policy.url} target="_blank" rel="noreferrer">{F.privacy_policy.link_text}</a></p></section>
            )}
            {fehler && <p className="sf-fehler" role="alert">{fehler}</p>}
          </>
        )}
      </div>
      <div className="sf-fuss">
        {!danke && seite < SEITEN - 1 && <div className="sf-balken" aria-hidden="true"><i style={{ transform: `scaleX(${(seite + 1) / (SEITEN - 1)})` }} /></div>}
        <button type="button" className="sf-knopf" onClick={weiter} data-fiaon="sofortformular-weiter">{danke ? F.thank_you_page.button_text : seite === SEITEN - 1 ? "Senden" : F.context_card.button_text}</button>
      </div>
    </div>
  );
}

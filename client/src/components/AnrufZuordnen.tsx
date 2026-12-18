// ═══════════════════════════════════════════════════════════════════════════
// EIN GESPRÄCH NACHTRÄGLICH EINEM KUNDEN ZUORDNEN (E-595, 18.12.2026)
//
// Justin: „Das Telefon sagt, die Nummer gehört zu keinem Kunden — obwohl es Karsten Wisian war. Nach dem Call soll das
// gesamte Gespräch in die Akte.“ Kennt das System eine Nummer nicht, steht im Telefon (Anrufliste und „Letztes
// Gespräch“) „Zuordnen“: Name tippen, Kunden wählen — das Gespräch (Aufnahme, Abschrift, Protokoll) steht in seiner
// Akte, Aufgaben daraus im Office, und die Nummer ist für das nächste Mal gemerkt. Server: POST /telefon/:id/zuordnen.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";

interface Treffer { personId: number | null; firmaId?: number | null; name: string; nummer: string }

export function AnrufZuordnen({ anrufId, onFertig, knopfText = "Zuordnen" }: {
  anrufId: number; onFertig?: (name: string) => void; knopfText?: string;
}) {
  const [offen, setOffen] = useState(false);
  const [q, setQ] = useState("");
  const [treffer, setTreffer] = useState<Treffer[]>([]);
  const [lauft, setLauft] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const feld = useRef<HTMLInputElement>(null);

  useEffect(() => { if (offen) feld.current?.focus(); }, [offen]);
  useEffect(() => {
    if (!offen || q.trim().length < 2) { setTreffer([]); return; }
    const t = setTimeout(() => {
      void fetch(`/api/fiaon/telefon/suche?alle=1&q=${encodeURIComponent(q.trim())}`, { credentials: "include" })
        .then((r) => r.json()).then((j) => setTreffer(Array.isArray(j?.treffer) ? j.treffer : [])).catch(() => setTreffer([]));
    }, 220);
    return () => clearTimeout(t);
  }, [q, offen]);

  const waehlen = async (t: Treffer) => {
    setLauft(true); setMeldung(null);
    const r = await fetch(`/api/fiaon/telefon/${anrufId}/zuordnen`, {
      method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t.personId ? { personId: t.personId } : { firmaId: t.firmaId }),
    }).then((x) => x.json()).catch(() => null);
    setLauft(false);
    if (!r?.ok) { setMeldung(r?.error || "Das hat nicht geklappt — bitte noch einmal."); return; }
    setMeldung(r.meldung || "Zugeordnet.");
    setOffen(false);
    onFertig?.(String(r.name || t.name));
  };

  if (!offen) {
    return (
      <span className="fi-tel-zuordnen">
        <button type="button" className="fi-tel-zuordnen-knopf" data-fiaon="anruf-zuordnen"
                onClick={() => setOffen(true)} title="Dieses Gespräch einem Kunden zuordnen — es kommt dann in seine Akte">
          {knopfText}
        </button>
        {meldung && <small className="fi-tel-zuordnen-meldung" role="status">{meldung}</small>}
      </span>
    );
  }
  return (
    <div className="fi-tel-zuordnen-feld" data-fiaon="anruf-zuordnen-feld">
      <div className="fi-tel-zuordnen-zeile">
        <input ref={feld} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name des Kunden oder der Firma …"
               aria-label="Kunden suchen" className="fi-tel-zuordnen-eingabe" />
        <button type="button" className="fi-tel-zuordnen-zu" onClick={() => { setOffen(false); setQ(""); }} aria-label="Abbrechen">×</button>
      </div>
      {treffer.length > 0 && (
        <ul className="fi-tel-zuordnen-liste">
          {treffer.map((t) => (
            <li key={t.personId ? `p${t.personId}` : `f${t.firmaId}`}>
              <button type="button" disabled={lauft} onClick={() => void waehlen(t)}>
                <b>{t.name}</b>{t.nummer ? <small>{t.nummer}</small> : null}
              </button>
            </li>
          ))}
        </ul>
      )}
      {q.trim().length >= 2 && treffer.length === 0 && <small className="fi-tel-zuordnen-meldung">Kein Kunde gefunden.</small>}
      {meldung && <small className="fi-tel-zuordnen-meldung" role="status">{meldung}</small>}
    </div>
  );
}

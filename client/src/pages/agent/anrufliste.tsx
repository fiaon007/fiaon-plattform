// ═══════════════════════════════════════════════════════════════════════════
// E-670 (30.12.2026): EINE ZEILE DER ANRUFLISTE — rechts im Arbeitsplatz der Startansicht (Back Office)
//
// Vier Schritte untereinander, immer alle sichtbar, nichts zum Aufklappen: Lesen → Anrufen → noch einmal senden → Ergebnis eintragen.
// Gebaut für jemanden, der mit Technik wenig zu tun hat: je Schritt ein Knopf, und nach jedem Klick ein Satz, was passiert ist.
// Rechte und Schreibwege: server/lib/fiaon-anrufliste.ts · Sätze: shared/fiaon-anrufliste.ts
// ═══════════════════════════════════════════════════════════════════════════
import { useMemo, useRef, useState, type ReactNode } from "react";
import { api } from "./shared";
import { RUECKRUF_ZEITEN, rueckrufTage } from "@shared/fiaon-lead-takt";
import { ANRUF_TEXT, anrufTag, anrufWahlen, type AnrufErgebnis, type AnrufKarte } from "@shared/fiaon-anrufliste";

function Schritt({ nr, titel, ziel, children }: { nr: number; titel: string; ziel: string; children: ReactNode }) {
  return (
    <section className="ar-schritt" data-fiaon={ziel}>
      <span className="ar-nr" aria-hidden="true">{nr}</span>
      <div className="ar-inhalt"><h3>{titel}</h3>{children}</div>
    </section>
  );
}

export function AnrufAkte({ k, heute, nurLesen, fertig, gesendet }: {
  k: AnrufKarte; heute: string; nurLesen: boolean;
  /** Ergebnis gespeichert — die Liste lädt neu und springt zur nächsten Zeile. */
  fertig: (text: string) => Promise<void>;
  /** Mail gesendet — die Zeile bleibt offen, das Gespräch läuft ja noch. */
  gesendet: (text: string) => Promise<void>;
}) {
  const wahlen = useMemo(() => anrufWahlen(k.sorte, k.helfer), [k.sorte, k.helfer]);
  const tage = useMemo(() => rueckrufTage(heute, 15).filter((t) => !t.endsWith("-01-01")), [heute]);
  const [wahl, setWahl] = useState<AnrufErgebnis | null>(null);
  const [tag, setTag] = useState("");
  const [zeit, setZeit] = useState("");
  const [notiz, setNotiz] = useState("");
  const [laeuft, setLaeuft] = useState<"mail" | "speichern" | null>(null);
  const [fragt, setFragt] = useState(false);
  const [mailText, setMailText] = useState<{ gut: boolean; text: string } | null>(null);
  const [fehler, setFehler] = useState<{ text: string; feld: string | null } | null>(null);
  const form = useRef<HTMLDivElement>(null);
  const jetzt = wahlen.find((w) => w.key === wahl) ?? null;

  const anrufen = () => { if (k.telefon) window.dispatchEvent(new CustomEvent("fiaon-anrufen", { detail: { nummer: k.telefon, personId: k.personId, firmaId: k.firmaId, angebotId: k.angebotId, name: k.name } })); };
  const senden = async () => {
    if (laeuft) return;
    setLaeuft("mail"); setMailText(null);
    try {
      const r = await api(`/agent/global/anrufliste/${k.todoId}/mail`, { method: "POST", body: "{}" });
      const text = String(r.json?.meldung || r.json?.error || "Das hat nicht geklappt. Bitte noch einmal.");
      setMailText({ gut: r.ok, text }); setFragt(false);
      if (r.ok) await gesendet(text);
    } catch { setMailText({ gut: false, text: "Keine Verbindung zum Server. Bitte noch einmal." }); }
    setLaeuft(null);
  };
  const speichern = async () => {
    if (laeuft || !jetzt) return;
    setLaeuft("speichern"); setFehler(null);
    try {
      const r = await api(`/agent/global/anrufliste/${k.todoId}/kontakt`, { method: "POST", body: JSON.stringify({ ergebnis: wahl, notiz, ...(jetzt.tag ? { tag, zeit } : {}) }) });
      if (r.ok) { setLaeuft(null); await fertig(String(r.json?.meldung || "Gespeichert.")); return; }
      setFehler({ text: String(r.json?.error || "Das ließ sich nicht speichern."), feld: typeof r.json?.feld === "string" ? r.json.feld : null });
    } catch { setFehler({ text: "Keine Verbindung zum Server. Bitte noch einmal.", feld: null }); }
    setLaeuft(null);
  };

  return (
    <div className="ar">
      <Schritt nr={1} titel={ANRUF_TEXT.schritt.lesen} ziel="ar-lesen">
        {k.achtung && <p className="ar-achtung">{k.achtung}</p>}
        <ul className="ar-wissen">{k.wissen.map((x, i) => <li key={i}>{x}</li>)}</ul>
        {k.verlauf.length > 0 && <div className="ar-verlauf"><b>Schon eingetragen</b>{k.verlauf.map((x, i) => <p key={i}>{x}</p>)}</div>}
      </Schritt>

      <Schritt nr={2} titel={ANRUF_TEXT.schritt.anrufen} ziel="ar-anrufen">
        {k.telefon
          ? <button type="button" className="on-knopf ar-gross" onClick={anrufen} disabled={nurLesen}>{k.name} anrufen<small>{k.telefon}</small></button>
          : <p className="ar-achtung">Hier fehlt die Telefonnummer. Schreib kurz {k.helfer || "Justin"}.</p>}
        {k.sagen.length > 0 && <div className="ar-sagen"><b>Das sagst du</b>{k.sagen.map((x, i) => <p key={i}>{x}</p>)}</div>}
      </Schritt>

      {k.mail && (
        <Schritt nr={3} titel={ANRUF_TEXT.schritt.mail} ziel="ar-mail">
          <p className="ar-klein">{ANRUF_TEXT.mailHinweis[k.sorte]}</p>
          {fragt ? (
            <div className="ar-frage" role="group" aria-label="Wirklich senden?">
              <p>Jetzt an <b>{k.mail.an}</b> senden?</p>
              <div className="ow-form-reihe">
                <button type="button" className="on-knopf" disabled={!!laeuft} onClick={() => void senden()}>{laeuft === "mail" ? "Wird gesendet …" : "Ja, jetzt senden"}</button>
                <button type="button" className="on-leise-knopf" disabled={!!laeuft} onClick={() => setFragt(false)}>Abbrechen</button>
              </div>
            </div>
          ) : <button type="button" className="on-leise-knopf ar-gross" disabled={nurLesen || !!laeuft} onClick={() => { setFragt(true); setMailText(null); }}>{ANRUF_TEXT.mailKnopf[k.sorte]}<small>an {k.mail.an}</small></button>}
          {mailText && <p className={mailText.gut ? "ow-gut" : "oh-fehler"} role="status">{mailText.text}</p>}
          {!mailText && k.mail.zuletzt && <p className="ar-klein">Zuletzt gesendet: {k.mail.zuletzt}.</p>}
        </Schritt>
      )}

      <Schritt nr={k.mail ? 4 : 3} titel={ANRUF_TEXT.schritt.eintragen} ziel="ar-eintragen">
        <div className="ar-form" ref={form}>
          <p className="ar-klein">Was kam beim Anruf heraus? Drück auf das, was passt.</p>
          <div className="on-wahl" role="group" aria-label="Ergebnis">
            {wahlen.map((w) => <button key={w.key} type="button" aria-pressed={wahl === w.key} disabled={nurLesen} onClick={() => { setWahl(w.key); setFehler(null); setTag(""); setZeit(""); }}>{w.text}</button>)}
          </div>
          {jetzt && (
            <>
              <p className="ow-form-hinweis">{jetzt.hinweis}</p>
              {jetzt.tag && (
                <div className="ow-form-reihe">
                  <label className="on-feld" style={{ flex: 1 }}>
                    <span>{jetzt.tag}</span>
                    <select className="on-eingabe" value={tag} onChange={(e) => { setTag(e.target.value); setFehler(null); }} aria-invalid={fehler?.feld === "tag"}>
                      <option value="">Tag wählen …</option>
                      {tage.map((t) => <option key={t} value={t}>{t === heute ? `heute, ${anrufTag(t)}` : anrufTag(t)}</option>)}
                    </select>
                  </label>
                  {wahl === "rueckruf" && (
                    <label className="on-feld" style={{ flex: 1 }}>
                      <span>Uhrzeit (freiwillig)</span>
                      <select className="on-eingabe" value={zeit} onChange={(e) => setZeit(e.target.value)}>
                        <option value="">ohne Uhrzeit</option>
                        {RUECKRUF_ZEITEN.map((t) => <option key={t} value={t}>{t} Uhr</option>)}
                      </select>
                    </label>
                  )}
                </div>
              )}
              <label className="on-feld">
                <span>{jetzt.notizPflicht ? "Notiz: Was möchte der Kunde wissen?" : "Notiz (freiwillig)"}</span>
                <textarea className="on-eingabe" value={notiz} maxLength={1000} onChange={(e) => { setNotiz(e.target.value); setFehler(null); }} aria-invalid={fehler?.feld === "notiz"} placeholder="Ein, zwei Sätze reichen." />
              </label>
              {fehler && <p className="oh-fehler" role="alert">{fehler.text}</p>}
              <button type="button" className="on-knopf ar-speichern" disabled={!!laeuft} onClick={() => void speichern()}>{laeuft === "speichern" ? "Speichert …" : "Speichern"}</button>
            </>
          )}
        </div>
      </Schritt>
    </div>
  );
}

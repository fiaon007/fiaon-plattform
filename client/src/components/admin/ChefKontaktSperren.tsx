// ═══════════════════════════════════════════════════════════════════════════
// CHEFBÜRO › GLOBAL-AUFTRÄGE › KONTAKT-SPERREN (E-580 Punkt 1, 17.12.2026, Meeting 14.12.)
//
// Kein neuer Raum (E-568): ein Reiter in Global-Aufträge. Zeigt alle aktiven „Nicht mehr kontaktieren“ mit Grund, Datum und wer,
// setzt eine Sperre über E-Mail und/oder Telefon (Pflicht-Grund: Auswahl + Worte) und hebt eine auf (nur Leitung, mit Grund —
// die Zeile bleibt als Protokoll). Darunter die zuletzt aufgehobenen. Regeln und Texte: shared/fiaon-kontakt-sperre.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import { Geruest, Fehlermeldung, useDaten, API } from "./chef-teile";
import {
  KONTAKT_SPERRE_GRUENDE, KONTAKT_SPERRE_WORTE, SPERRE_TEXT_MIN, AUFHEBEN_TEXT_MIN,
} from "@shared/fiaon-kontakt-sperre";

interface Sperre {
  id: number; personId: number | null; firmaId: number | null; angebotId: number | null;
  emailNorm: string | null; telefonNorm: string | null; name: string | null;
  grundWort: string; quelle: string; satz: string; werbesperreGesetzt: boolean; vertriebssperreGesetzt: boolean;
}
interface Antwort { ok: boolean; aktiv: Sperre[]; aufgehoben: Sperre[] }

const QUELLE_TEXT: Record<string, string> = { office: "Office", chef: "Chefbüro", pruefvorbehalt: "Ablehnung im Prüfvorbehalt" };

async function post(pfad: string, body: unknown): Promise<any> {
  return fetch(`${API}${pfad}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body ?? {}) })
    .then(async (r) => ({ status: r.status, ...(await r.json().catch(() => ({ ok: false, error: `Antwort ${r.status} ohne Inhalt` }))) }))
    .catch(() => ({ ok: false, error: "Keine Verbindung zum Server." }));
}

export default function ChefKontaktSperren() {
  const { daten, fehler, laedt, neu } = useDaten<Antwort>("/chef/kontakt-sperren?alle=1");
  const [form, setForm] = useState({ email: "", telefon: "", name: "", grundArt: "", grundText: "" });
  const [auf, setAuf] = useState<{ id: number; grund: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<{ gut: boolean; text: string } | null>(null);

  const formBereit = (!!form.email.trim() || !!form.telefon.trim()) && !!form.grundArt && form.grundText.trim().length >= SPERRE_TEXT_MIN;
  const setzen = async () => {
    setBusy("neu"); setMeldung(null);
    const r = await post("/chef/kontakt-sperren", { email: form.email.trim() || null, telefon: form.telefon.trim() || null, name: form.name.trim() || null, grundArt: form.grundArt, grundText: form.grundText.trim() });
    setBusy(null);
    setMeldung(r.ok ? { gut: true, text: r.meldung } : { gut: false, text: `Nicht gespeichert: ${r.error || "unbekannter Fehler"}` });
    if (r.ok) setForm({ email: "", telefon: "", name: "", grundArt: "", grundText: "" });
    neu();
  };
  const aufheben = async () => {
    if (!auf) return;
    setBusy(`auf${auf.id}`); setMeldung(null);
    const r = await post(`/chef/kontakt-sperren/${auf.id}/aufheben`, { grund: auf.grund.trim() });
    setBusy(null);
    setMeldung(r.ok ? { gut: true, text: r.meldung } : { gut: false, text: `Nicht aufgehoben: ${r.error || "unbekannter Fehler"}` });
    if (r.ok) setAuf(null);
    neu();
  };
  const wer = (s: Sperre) => [s.name, s.emailNorm, s.telefonNorm ? `…${s.telefonNorm.slice(-4)}` : null].filter(Boolean).join(" · ") || `Sperre #${s.id}`;

  return (
    <section className="cz-block" data-fiaon="kontakt-sperren">
      <h3>{KONTAKT_SPERRE_WORTE.marke} <span className="cg-ref">Kontakt-Sperren mit Grund</span></h3>
      <p className="cm-klartext">{KONTAKT_SPERRE_WORTE.formHinweis}</p>
      {meldung && <p className={`cm-klartext ${meldung.gut ? "cg-gut" : "cg-rot"}`} role="status">{meldung.text}</p>}

      <div className="cg-form" data-form="kontakt-sperre-neu">
        <p className="cm-fein">Neue Sperre über E-Mail und/oder Telefon — gehört die Adresse genau einer Person, gilt sie auch an ihr (Werbe- und Vertriebssperre, nie bei Zahlern).</p>
        <label>E-Mail<input type="email" inputMode="email" autoComplete="off" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Telefon<input type="tel" autoComplete="off" value={form.telefon} onChange={(e) => setForm({ ...form, telefon: e.target.value })} /></label>
        <label>Name (für die Liste)<input type="text" autoComplete="off" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
        <label>{KONTAKT_SPERRE_WORTE.grundLabel}
          <select value={form.grundArt} onChange={(e) => setForm({ ...form, grundArt: e.target.value })}>
            <option value="">Bitte wählen …</option>
            {KONTAKT_SPERRE_GRUENDE.map((g) => <option key={g.key} value={g.key}>{g.text}</option>)}
          </select>
        </label>
        <label>{KONTAKT_SPERRE_WORTE.textLabel}<textarea rows={2} value={form.grundText} placeholder={KONTAKT_SPERRE_WORTE.textPlatzhalter} onChange={(e) => setForm({ ...form, grundText: e.target.value })} /></label>
        <div className="cg-form-knoepfe">
          <button type="button" className="cg-knopf cg-knopf-storno" disabled={!formBereit || busy === "neu"} onClick={() => void setzen()}>{busy === "neu" ? "Speichert …" : KONTAKT_SPERRE_WORTE.setzen}</button>
          {!formBereit && <span className="cm-fein">E-Mail oder Telefon, Grund und mindestens {SPERRE_TEXT_MIN} Zeichen in Worten.</span>}
        </div>
      </div>

      {fehler && <Fehlermeldung text={fehler} erneut={neu} />}
      {laedt && !daten && <Geruest zeilen={3} />}
      {daten && (
        <>
          <h4 className="cg-zwischen">Aktiv ({daten.aktiv.length})</h4>
          {!daten.aktiv.length && <p className="cm-fein">Keine aktive Sperre.</p>}
          <ul className="cg-liste" data-liste="kontakt-sperren-aktiv">
            {daten.aktiv.map((s) => (
              <li key={s.id} className="cg-zeile" data-sperre={s.id}>
                <div>
                  <b>{wer(s)}</b>
                  <p className="cm-klartext">{s.satz}</p>
                  <p className="cm-fein">Quelle: {QUELLE_TEXT[s.quelle] ?? s.quelle}{s.werbesperreGesetzt ? " · Werbesperre an der Person gesetzt" : ""}{s.vertriebssperreGesetzt ? " · Vertriebssperre gesetzt" : ""}</p>
                </div>
                {auf?.id === s.id ? (
                  <div className="cg-form" data-form="kontakt-sperre-aufheben">
                    <label>{KONTAKT_SPERRE_WORTE.aufhebenLabel}<textarea rows={2} value={auf.grund} onChange={(e) => setAuf({ id: s.id, grund: e.target.value })} /></label>
                    {s.werbesperreGesetzt && <p className="cm-fein">{KONTAKT_SPERRE_WORTE.aufhebenHinweis}</p>}
                    <div className="cg-form-knoepfe">
                      <button type="button" className="cg-knopf cg-knopf-haupt" disabled={auf.grund.trim().length < AUFHEBEN_TEXT_MIN || busy === `auf${s.id}`} onClick={() => void aufheben()}>{KONTAKT_SPERRE_WORTE.aufhebenJa}</button>
                      <button type="button" className="cg-knopf" onClick={() => setAuf(null)}>{KONTAKT_SPERRE_WORTE.abbrechen}</button>
                    </div>
                  </div>
                ) : (
                  <button type="button" className="cg-knopf" onClick={() => setAuf({ id: s.id, grund: "" })}>{KONTAKT_SPERRE_WORTE.aufheben}</button>
                )}
              </li>
            ))}
          </ul>
          {daten.aufgehoben.length > 0 && (
            <details className="cg-klapp">
              <summary>Zuletzt aufgehoben ({daten.aufgehoben.length})</summary>
              <ul className="cg-liste">
                {daten.aufgehoben.map((s) => <li key={s.id} className="cg-zeile"><div><b>{wer(s)}</b><p className="cm-fein">{s.grundWort} · {s.satz}</p></div></li>)}
              </ul>
            </details>
          )}
        </>
      )}
    </section>
  );
}

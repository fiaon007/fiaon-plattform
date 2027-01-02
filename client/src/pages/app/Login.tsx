// ═══════════════════════════════════════════════════════════════════════════
// /app/login — das Kunden-Login (05.09.2026, neu gestaltet E-699)
//
// Läuft parallel zu /login, bis der neue Bereich fertig ist (Justin: „komplett neues Login, damit das aktuelle nicht ersetzt wird“).
// Der Server bleibt derselbe: POST /api/fiaon/login mit den Gründen AUTH-01…05, Hinweis und Aktion. Nach Erfolg geht es nach /app.
// Zwei Wege: mit Passwort, oder ohne Passwort über einen Anmelde-Link per E-Mail (Bauvorlage 5.4; er ersetzt den Reset-Weg, der jeden
// Fünften abwies). Gestaltung: der gemeinsame Eingang, die Tür geht mit jedem Schritt weiter auf.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useId, useState } from "react";
import { EmailVorschlaege } from "@/components/EmailVorschlaege";
import Eingang from "@/components/zugang/Eingang";

type Problem = { code?: string; error: string; hint?: string; action?: string; actionHref?: string; retryable?: boolean };
const RECHT = [["/impressum", "Impressum"], ["/datenschutz", "Datenschutz"], ["mailto:support@fiaon.com", "support@fiaon.com"]] as const;

export default function AppLogin() {
  const nr = useId();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [zeigen, setZeigen] = useState(false);
  const [bleiben, setBleiben] = useState(true);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [drin, setDrin] = useState(false);          // Anmeldung stimmt: die Tür geht ganz auf, während der Bereich lädt
  const [schonDrin, setSchonDrin] = useState<{ ref: string; vorname: string | null } | null>(null);
  const [linkMeldung, setLinkMeldung] = useState<{ gut: boolean; text: string } | null>(() => { try { return new URLSearchParams(window.location.search).get("link") === "abgelaufen" ? { gut: false, text: "Dieser Link ist abgelaufen oder wurde schon benutzt. Fordern Sie hier einfach einen neuen an." } : null; } catch { return null; } });
  const [linkLaeuft, setLinkLaeuft] = useState(false);

  // Anmelde-Link: Die Antwort ist immer dieselbe, egal ob es zu der Adresse einen Zugang gibt.
  const anmeldeLink = async () => {
    const e = email.trim();
    if (!e || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) { setLinkMeldung({ gut: false, text: "Bitte tragen Sie zuerst oben Ihre E-Mail-Adresse ein." }); return; }
    setLinkLaeuft(true); setLinkMeldung(null); setProblem(null);
    try {
      const r = await fetch("/api/fiaon/app/login-link", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: e, weiter }) });
      const j = await r.json().catch(() => null);
      setLinkMeldung({ gut: true, text: j?.text || "Wenn zu dieser Adresse ein Zugang gehört, ist der Anmelde-Link unterwegs. Er gilt 60 Minuten. Bitte prüfen Sie auch den Spam-Ordner." });
    } catch { setLinkMeldung({ gut: false, text: "Keine Verbindung. Ihre Eingaben bleiben stehen, versuchen Sie es gleich noch einmal." }); }
    setLinkLaeuft(false);
  };

  // ?weiter=/app/… — nach dem Login zurück dorthin, wo der Kunde hinwollte (Mail-Links).
  const weiter = (() => { try { const w = new URLSearchParams(window.location.search).get("weiter") || ""; return w.startsWith("/app") && !w.startsWith("/app/login") ? w : "/app"; } catch { return "/app"; } })();

  useEffect(() => {
    fetch("/api/fiaon/kunde/me", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (j?.eingeloggt && j.ref) setSchonDrin({ ref: j.ref, vorname: j.vorname || null }); })
      .catch(() => {});
  }, []);

  const absenden = async (e: React.FormEvent) => {
    e.preventDefault(); setLaeuft(true); setProblem(null); setLinkMeldung(null);
    try {
      const r = await fetch("/api/fiaon/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "include", body: JSON.stringify({ email: email.trim(), password, bleiben }) });
      const data = await r.json().catch(() => null);
      if (!r.ok || !data?.ok) {
        setProblem({ code: data?.code, error: data?.error || "Die Anmeldung ist gerade nicht möglich.", hint: data?.hint, action: data?.action, actionHref: data?.actionHref, retryable: data?.retryable });
        setLaeuft(false); return;
      }
      setDrin(true);
      window.location.href = weiter;
    } catch {
      setProblem({ error: "Wir konnten den Server gerade nicht erreichen.", hint: "Ihre Anmeldedaten sind in Ordnung. Bitte versuchen Sie es in einem Moment noch einmal.", retryable: true });
      setLaeuft(false);
    }
  };

  return (
    <Eingang titel="Anmelden · FIAON" halt={drin ? 3 : linkMeldung?.gut ? 2 : 1} satz="Ihre Akte, Ihre Fristen und Ihr nächster Schritt an einem Ort" sicher="Verschlüsselte Verbindung" recht={RECHT} rechts={<a href="/antrag">Antrag starten</a>}>
      <h1>Guten Tag</h1>
      <p className="ein-lead">Melden Sie sich mit der E-Mail-Adresse aus Ihrem Antrag an.</p>

      {schonDrin && (
        <div className="ein-liste">
          <a href={weiter} className="ein-zeile">
            <span><b>Sie sind schon angemeldet{schonDrin.vorname ? ` als ${schonDrin.vorname}` : ""}</b></span>
            <span className="ein-pfeil">Weiter zu meinem Bereich</span>
          </a>
        </div>
      )}

      <form className="ein-form" onSubmit={absenden} noValidate>
        <div>
          <label className="ein-feld">
            <span>E-Mail-Adresse</span>
            <input type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <div className="ein-vorschlaege"><EmailVorschlaege wert={email} land={null} onWahl={(v) => setEmail(v)} /></div>
        </div>
        <div className="ein-feld">
          <span><label htmlFor={`${nr}pw`}>Passwort</label><a href="/passwort-vergessen">Passwort vergessen?</a></span>
          <span className="ein-eingabe">
            <input id={`${nr}pw`} type={zeigen ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" className="ein-zeigen" onClick={() => setZeigen(!zeigen)} aria-pressed={zeigen} aria-label={zeigen ? "Passwort verbergen" : "Passwort zeigen"}>{zeigen ? "Verbergen" : "Zeigen"}</button>
          </span>
        </div>
        <label className="ein-haken">
          <input type="checkbox" checked={bleiben} onChange={(e) => setBleiben(e.target.checked)} />
          <span><b>Auf diesem Gerät angemeldet bleiben</b><small>Gilt 30 Tage. Bitte nur auf Ihrem eigenen Gerät.</small></span>
        </label>

        {problem && (
          <div className="ein-meldung fehler" role="alert">
            <b>{problem.error}</b>
            {problem.hint && <p>{problem.hint}</p>}
            {problem.action && problem.actionHref && <p><a href={problem.actionHref}>{problem.action}</a></p>}
          </div>
        )}

        <button type="submit" className="ein-knopf" disabled={laeuft || !email.trim() || !password}>{laeuft ? "Einen Moment …" : "Anmelden"}</button>
      </form>

      <div className="ein-weiter">
        <p>Ohne Passwort anmelden:</p>
        {linkMeldung && <p className={`ein-meldung ${linkMeldung.gut ? "gut" : "fehler"}`} role="status">{linkMeldung.text}</p>}
        <button type="button" className="ein-knopf zweit" disabled={linkLaeuft} onClick={anmeldeLink}>{linkLaeuft ? "Einen Moment …" : "Anmelde-\u2060Link per E-\u2060Mail schicken"}</button>
      </div>
      <div className="ein-weiter"><p>Noch kein Zugang? Er entsteht mit Ihrem Antrag. <a href="/app/demo">Beispiel ansehen</a></p></div>
    </Eingang>
  );
}

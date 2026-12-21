import { useState, useEffect, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { api } from "./shared";
import { TuerHuelle, Titel, Meldung, Ansage, Kreisel, AugeKnopf, zeigeMeldung, FeststellHinweis, useFeststelltaste, RegelListe, passwortRegeln, einfach, KEINE_VERBINDUNG, SERVER_WEG } from "./anmeldung-teile";

// ============================================================================
// /agent/setup/:token — Passwort festlegen nach Einladung (F2)
// Policy: min. 10 Zeichen, Zahl, Groß- und Kleinbuchstabe. Danach eingeloggt.
// E-567 (10.12.2026): im Stil der Tür ins Office (anmeldung-teile.tsx, office-raum-login.css). Neu: Live-Liste mit
// viertem Punkt „Beide Passwörter gleich“, Auge an beiden Feldern, die E-Mail des Kontos (hilft dem Passwort-Manager),
// klare Sätze statt grauem Knopf, Netz- und Serverfehler getrennt von „Einladung abgelaufen“, Bestätigung vor dem Wechsel.
// Gleiche API wie bisher: GET /agent/setup/validate, POST /agent/setup, danach navigate("/agent").
// ============================================================================

function policyChecks(pw: string) {
  return [
    { ok: pw.length >= 10, label: "Mindestens 10 Zeichen" },
    { ok: /[0-9]/.test(pw), label: "Mindestens eine Zahl" },
    { ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw), label: "Groß- und Kleinbuchstaben" },
  ];
}
/** Was noch fehlt — ein Satz je Regel (Reihenfolge wie policyChecks). */
const FEHLT = ["Dein Passwort braucht mindestens 10 Zeichen.", "Dein Passwort braucht mindestens eine Zahl.", "Dein Passwort braucht Groß- und Kleinbuchstaben."];
const ABGELAUFEN_ERKLAERT = "Einladungs-Links gelten 48 Stunden und funktionieren nur einmal. Bitte die Leitung um eine neue Einladung – sie schickt sie in der Team-Übersicht mit einem Klick neu.";

export default function AgentSetupPage() {
  const [, params] = useRoute("/agent/setup/:token");
  const [, navigate] = useLocation();
  const token = params?.token || "";

  const [state, setState] = useState<"checking" | "valid" | "invalid">("checking");
  const [firstName, setFirstName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  // E-567: Anzeige — E-Mail des Kontos, Art des Prüf-Fehlers, Auge je Feld, Feld mit Fehler, Bestätigung.
  const [email, setEmail] = useState("");
  const [pruefFehler, setPruefFehler] = useState<"netz" | "server" | null>(null);
  const [zeigen, setZeigen] = useState(false);
  const [zeigen2, setZeigen2] = useState(false);
  const [fehlerFeld, setFehlerFeld] = useState<"pw" | "pw2" | null>(null);
  const [fehlerNr, setFehlerNr] = useState(0);
  const [erledigt, setErledigt] = useState(false); // Feld schon korrigiert → Satz grau, Platz bleibt
  const [geschafft, setGeschafft] = useState(false);
  const hilfe = useRef<HTMLAnchorElement>(null); // „Zur Anmeldung“ in der Meldung: der Weg, der bei abgelaufener Einladung hilft
  const neuLaden = useRef<HTMLButtonElement>(null);
  const zurTuer = useRef<HTMLAnchorElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const los = useRef<HTMLButtonElement>(null);
  const feststell = useFeststelltaste();

  useEffect(() => { document.title = "Zugang einrichten · FIAON"; }, []);

  useEffect(() => {
    api(`/agent/setup/validate?token=${encodeURIComponent(token)}`).then((r) => {
      if (r.ok) {
        setFirstName(r.json.firstName);
        setEmail(String(r.json.email || ""));
        setState("valid");
      } else {
        // E-567: Server weg (keine JSON-Antwort oder 5xx) ist keine abgelaufene Einladung.
        if (!r.json || r.status >= 500) setPruefFehler("server");
        setError(r.json?.error || "Einladung ungültig oder abgelaufen");
        setState("invalid");
      }
    }).catch(() => { setPruefFehler("netz"); setError(KEINE_VERBINDUNG); setState("invalid"); });
  }, [token]);

  /** Fehler zeigen: Satz direkt über dem Knopf, Feld rot umrandet, Cursor hinein (Effekt unten). */
  const fehlerAn = (text: string, feld: "pw" | "pw2" | null = null) => { setError(text); setErledigt(false); setFehlerFeld(feld); setFehlerNr((n) => n + 1); };
  /** Sobald du das markierte Feld änderst, wird sein Fehler grau (weg erst beim nächsten Absenden — sonst springt die Seite beim Tippen). */
  const fehlerWeg = (feld: "pw" | "pw2") => { if (fehlerFeld === feld) { setErledigt(true); setFehlerFeld(null); } };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    // E-567: Der Knopf ist nicht mehr grau ohne Grund — was fehlt, steht als Satz da. Gesendet wird weiter nur, wenn alles stimmt.
    if (!pw) { fehlerAn("Bitte gib ein neues Passwort ein.", "pw"); return; }
    const offen = checks.findIndex((c) => !c.ok);
    if (offen >= 0) { fehlerAn(FEHLT[offen], "pw"); return; }
    if (!pw2) { fehlerAn("Bitte wiederhole dein neues Passwort im zweiten Feld.", "pw2"); return; }
    if (pw !== pw2) { fehlerAn("Passwörter stimmen nicht überein", "pw2"); return; }
    if (!allOk) return;
    setBusy(true);
    setErledigt(true); // alter Satz bleibt grau stehen, bis die Antwort da ist (kein Sprung)
    setFehlerFeld(null);
    let r: any;
    try { r = await api("/agent/setup", { method: "POST", body: JSON.stringify({ token, password: pw }) }); }
    catch { setBusy(false); fehlerAn(KEINE_VERBINDUNG); return; }
    setBusy(false);
    setError(null);
    // E-567: kurz „Gespeichert“ zeigen, dann wie bisher weiter ins Office.
    if (r.ok) { setGeschafft(true); window.setTimeout(() => navigate("/agent"), 900); }
    else fehlerAn(r.json ? (r.json.error || "Fehler beim Speichern") : SERVER_WEG, r.status === 400 && /^Passwort/i.test(String(r.json?.error || "")) ? "pw" : null);
  };

  const checks = policyChecks(pw);
  const allOk = checks.every((c) => c.ok) && pw === pw2 && pw2.length > 0;
  const einladungWeg = !!error && /^Einladung ungültig/i.test(error);

  // E-567: Fehler → an die Stelle rollen, Cursor ins markierte Feld; ohne Feld (Netz, Server) zurück auf den Knopf.
  useEffect(() => {
    if (!fehlerNr) return;
    return zeigeMeldung(formRef.current, () => hilfe.current ?? los.current);
  }, [fehlerNr]);

  // E-567: Einladung ungültig oder nicht prüfbar → der Fokus steht gleich auf dem Knopf, der weiterhilft.
  useEffect(() => { if (state === "invalid") (neuLaden.current ?? zurTuer.current)?.focus({ preventScroll: true }); }, [state]);

  return (
    <TuerHuelle markeHref="/agent" mitte>
      <div className="r-login-mitte-kopf">
        <span className="r-login-auge">Nur für Mitarbeiter · Dein Start</span>
        <Titel text="Zugang einrichten." />
        {state !== "invalid" && <p className="r-login-satz">Lege dein Passwort fest – danach bist du direkt im Office.</p>}
      </div>

      <div className="r-login-platz">
        <div className="r-login-karte">
          {state === "checking" && (
            <div className="r-login-innen r-login-pruefen" aria-busy="true">
              <div className="r-login-skelett kurz" />
              <div className="r-login-skelett" />
              <div className="r-login-skelett" />
              <p role="status"><Kreisel dunkel />Einladung wird geprüft …</p>
            </div>
          )}

          {state === "invalid" && (
            <div className="r-login-innen r-login-ungueltig">
              <Meldung art="fehler">{pruefFehler === "netz" ? KEINE_VERBINDUNG : pruefFehler === "server" ? SERVER_WEG : einfach(error)}</Meldung>
              <p className="r-login-erklaerung">
                {pruefFehler ? "Deine Einladung ist dadurch nicht verloren. Lade die Seite neu, sobald es wieder geht." : ABGELAUFEN_ERKLAERT}
              </p>
              {pruefFehler && <button ref={neuLaden} type="button" className="on-knopf r-login-los" onClick={() => window.location.reload()}>Seite neu laden</button>}
              <a ref={zurTuer} href="/agent" className={`${pruefFehler ? "on-leise-knopf" : "on-knopf"} r-login-los`}>Zur Anmeldung</a>
            </div>
          )}

          {state === "valid" && (
            <div className="r-login-innen">
              <div className="r-login-karte-kopf">
                <h2>{firstName ? `Willkommen, ${firstName}.` : "Willkommen."}</h2>
                <p>Bitte lege jetzt dein Passwort fest.{email && <> Dein Konto: <b>{email}</b></>}</p>
              </div>
              <form ref={formRef} onSubmit={submit} className="r-login-form">
                {/* Für den Passwort-Manager: zu welchem Konto gehört das neue Passwort? (unsichtbar, nicht bedienbar) */}
                <input type="email" name="username" autoComplete="username" value={email} readOnly tabIndex={-1} aria-hidden="true" style={{ display: "none" }} />
                <div className="r-login-feld">
                  <label htmlFor="r-setup-pw">Neues Passwort</label>
                  <div className="r-login-pw">
                    <input
                      id="r-setup-pw" type={zeigen ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} onInput={() => fehlerWeg("pw")}
                      className="on-eingabe r-login-eingabe" autoComplete="new-password" name="new-password" autoFocus
                      onKeyDown={feststell.pruefen} onKeyUp={feststell.pruefen} onBlur={feststell.aus}
                      aria-invalid={fehlerFeld === "pw" || undefined} aria-describedby={`r-setup-regeln${error ? " r-setup-meldung" : ""}`}
                    />
                    <AugeKnopf zeigen={zeigen} onClick={() => setZeigen((z) => !z)} />
                  </div>
                </div>
                <div className="r-login-feld">
                  <label htmlFor="r-setup-pw2">Passwort wiederholen</label>
                  <div className="r-login-pw">
                    <input
                      id="r-setup-pw2" type={zeigen2 ? "text" : "password"} value={pw2} onChange={(e) => setPw2(e.target.value)} onInput={() => fehlerWeg("pw2")}
                      className="on-eingabe r-login-eingabe" autoComplete="new-password" name="new-password-repeat"
                      onKeyDown={feststell.pruefen} onKeyUp={feststell.pruefen} onBlur={feststell.aus}
                      aria-invalid={fehlerFeld === "pw2" || undefined} aria-describedby={error ? "r-setup-meldung" : undefined}
                    />
                    <AugeKnopf zeigen={zeigen2} onClick={() => setZeigen2((z) => !z)} />
                  </div>
                  <FeststellHinweis an={feststell.an} />
                </div>
                <RegelListe id="r-setup-regeln" regeln={passwortRegeln(pw, pw2)} />
                {error && (
                  <Meldung
                    key={fehlerNr} art="fehler" id="r-setup-meldung" erledigt={erledigt}
                    zusatz={einladungWeg ? ABGELAUFEN_ERKLAERT : undefined}
                    knopf={einladungWeg ? <a ref={hilfe} href="/agent" className="on-leise-knopf r-login-meldung-knopf">Zur Anmeldung</a> : undefined}
                  >
                    {einfach(error)}
                  </Meldung>
                )}
                <Ansage>{geschafft && <Meldung art="gut">Gespeichert – du wirst angemeldet …</Meldung>}</Ansage>
                <button ref={los} type="submit" className={`${einladungWeg ? "on-leise-knopf" : "on-knopf"} r-login-los`} disabled={busy || geschafft} aria-busy={busy || geschafft || undefined}>
                  {busy || geschafft
                    ? <><Kreisel dunkel={einladungWeg} />{geschafft ? "Einen Moment …" : "Speichern …"}</>
                    : <>Passwort festlegen und anmelden<ArrowRight size={17} aria-hidden="true" /></>}
                </button>
                <a href="/agent" className="r-login-leise">Zurück zur Anmeldung</a>
              </form>
            </div>
          )}
        </div>
      </div>
    </TuerHuelle>
  );
}

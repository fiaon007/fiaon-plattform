import { useState, useMemo, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { ArrowRight } from "lucide-react";
import { api } from "./shared";
import { TuerHuelle, Titel, Meldung, Ansage, Kreisel, AugeKnopf, zeigeMeldung, uhrzeitJetzt, FeststellHinweis, useFeststelltaste, RegelListe, passwortRegeln, einfach, KEINE_VERBINDUNG, SERVER_WEG } from "./anmeldung-teile";

// ============================================================================
// /agent/passwort — Passwort-Reset per E-Mail-Link (F2, Token 1h gültig)
// Ohne ?token= zeigt die Seite das Anforderungs-Formular (Anti-Enumeration).
// E-567 (10.12.2026): im Stil der Tür ins Office (anmeldung-teile.tsx, office-raum-login.css). Neu: dieselbe Live-Liste
// wie beim Einrichten, Auge an beiden Feldern, klare Sätze bei Netz-/Serverfehlern, Hinweis „alle anderen Geräte
// werden abgemeldet“, kurze Bestätigung vor dem Wechsel. Gleiche API wie bisher: POST /agent/forgot-password,
// POST /agent/reset-password, danach navigate("/agent").
// ============================================================================

export default function AgentPasswortPage() {
  const [, navigate] = useLocation();
  const token = useMemo(() => new URLSearchParams(window.location.search).get("token") || "", []);

  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [info, setInfo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // E-567: Anzeige — Auge je Feld, Feld mit Fehler, Bestätigung, Fokus.
  const [zeigen, setZeigen] = useState(false);
  const [zeigen2, setZeigen2] = useState(false);
  const [fehlerFeld, setFehlerFeld] = useState<"email" | "pw" | "pw2" | null>(null);
  const [fehlerNr, setFehlerNr] = useState(0);
  const [erledigt, setErledigt] = useState(false); // Feld schon korrigiert → Satz grau, Platz bleibt
  const [gesendet, setGesendet] = useState({ nr: 0, um: "" }); // jeder Versand zählt: neue Uhrzeit, neue Bewegung, Fokus
  const [geschafft, setGeschafft] = useState(false);
  const hilfe = useRef<HTMLAnchorElement>(null); // „Neuen Link anfordern“: der Weg, der bei abgelaufenem Link hilft
  const formRef = useRef<HTMLFormElement>(null);
  const emailFeld = useRef<HTMLInputElement>(null);
  const los = useRef<HTMLButtonElement>(null);
  const feststell = useFeststelltaste();

  useEffect(() => { document.title = token ? "Neues Passwort festlegen · FIAON" : "Passwort zurücksetzen · FIAON"; }, [token]);

  /** Fehler zeigen: Satz direkt über dem Knopf, Feld rot umrandet, Cursor hinein (Effekt unten). */
  const fehlerAn = (text: string, feld: "email" | "pw" | "pw2" | null = null) => { setInfo(null); setError(text); setErledigt(false); setFehlerFeld(feld); setFehlerNr((n) => n + 1); };
  /** Sobald du das markierte Feld änderst, wird sein Fehler grau (weg erst beim nächsten Absenden — sonst springt die Seite beim Tippen). */
  const fehlerWeg = (feld: "email" | "pw" | "pw2") => { if (fehlerFeld === feld) { setErledigt(true); setFehlerFeld(null); } };

  const requestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    // E-567: Autofill zählt mit; ohne E-Mail ein Satz am Feld statt eines grauen Knopfs.
    const adresse = email || emailFeld.current?.value || "";
    if (adresse !== email) setEmail(adresse);
    if (!adresse) { fehlerAn("Bitte gib deine E-Mail ein – an sie schicken wir den Link.", "email"); return; }
    setBusy(true);
    setErledigt(true); // alter Satz bleibt grau stehen, bis die Antwort da ist (kein Sprung)
    setFehlerFeld(null);
    let r: any;
    try { r = await api("/agent/forgot-password", { method: "POST", body: JSON.stringify({ email: adresse }) }); }
    catch { setBusy(false); fehlerAn(KEINE_VERBINDUNG); return; }
    setBusy(false);
    setError(null);
    if (!r.json) { fehlerAn(SERVER_WEG); return; }
    setInfo(r.json?.message || "Falls ein Konto existiert, wurde eine E-Mail versendet.");
    setGesendet((g) => ({ nr: g.nr + 1, um: uhrzeitJetzt() }));
  };

  const doReset = async (e: React.FormEvent) => {
    e.preventDefault();
    // E-567: wie bisher erst senden, wenn beide Felder gefüllt sind — jetzt mit einem Satz statt grauem Knopf.
    if (!pw || !pw2) { fehlerAn(!pw ? "Bitte gib ein neues Passwort ein." : "Bitte wiederhole dein neues Passwort im zweiten Feld.", !pw ? "pw" : "pw2"); return; }
    if (pw !== pw2) { fehlerAn("Passwörter stimmen nicht überein", "pw2"); return; }
    setBusy(true);
    setErledigt(true); // alter Satz bleibt grau stehen, bis die Antwort da ist (kein Sprung)
    setFehlerFeld(null);
    let r: any;
    try { r = await api("/agent/reset-password", { method: "POST", body: JSON.stringify({ token, password: pw }) }); }
    catch { setBusy(false); fehlerAn(KEINE_VERBINDUNG); return; }
    setBusy(false);
    setError(null);
    // E-567: kurz „Gespeichert“ zeigen, dann wie bisher weiter ins Office.
    if (r.ok) { setGeschafft(true); window.setTimeout(() => navigate("/agent"), 900); }
    else fehlerAn(r.json ? (r.json.error || "Fehler") : SERVER_WEG, r.status === 400 && /^Passwort/i.test(String(r.json?.error || "")) ? "pw" : null);
  };

  // E-567: nach „Link schicken“ bleibt der Fokus am Knopf (während des Sendens war er gesperrt und hat ihn verloren).
  useEffect(() => { if (gesendet.nr) los.current?.focus({ preventScroll: true }); }, [gesendet.nr]);
  const linkWeg = !!error && /Link|Token|abgelaufen|ungültig/i.test(error);

  // E-567: Fehler → an die Stelle rollen, Cursor ins markierte Feld; ohne Feld (Netz, Server, Link) zurück auf den Knopf.
  useEffect(() => {
    if (!fehlerNr) return;
    return zeigeMeldung(formRef.current, () => hilfe.current ?? los.current);
  }, [fehlerNr]);

  return (
    <TuerHuelle markeHref="/agent" mitte>
      <div className="r-login-mitte-kopf">
        <span className="r-login-auge">Nur für Mitarbeiter</span>
        <Titel text={token ? "Neues Passwort festlegen." : "Passwort zurücksetzen."} />
        <p className="r-login-satz">{token ? "Wähle ein sicheres neues Passwort." : "Gib deine E-Mail ein – wir schicken dir einen Link."}</p>
      </div>

      <div className="r-login-platz">
        <div className="r-login-karte">
          <div className="r-login-innen">
            {token ? (
              <>
                <div className="r-login-karte-kopf">
                  <h2>Dein neues Passwort</h2>
                  <p>Danach wirst du auf allen anderen Geräten abgemeldet – hier bist du sofort wieder drin.</p>
                </div>
                <form ref={formRef} onSubmit={doReset} className="r-login-form">
                  <div className="r-login-feld">
                    <label htmlFor="r-pw-neu">Neues Passwort</label>
                    <div className="r-login-pw">
                      <input
                        id="r-pw-neu" type={zeigen ? "text" : "password"} value={pw} onChange={(e) => setPw(e.target.value)} onInput={() => fehlerWeg("pw")}
                        className="on-eingabe r-login-eingabe" autoComplete="new-password" name="new-password" autoFocus
                        onKeyDown={feststell.pruefen} onKeyUp={feststell.pruefen} onBlur={feststell.aus}
                        aria-invalid={fehlerFeld === "pw" || undefined} aria-describedby={`r-pw-regeln${error ? " r-pw-meldung" : ""}`}
                      />
                      <AugeKnopf zeigen={zeigen} onClick={() => setZeigen((z) => !z)} />
                    </div>
                  </div>
                  <div className="r-login-feld">
                    <label htmlFor="r-pw-neu2">Passwort wiederholen</label>
                    <div className="r-login-pw">
                      <input
                        id="r-pw-neu2" type={zeigen2 ? "text" : "password"} value={pw2} onChange={(e) => setPw2(e.target.value)} onInput={() => fehlerWeg("pw2")}
                        className="on-eingabe r-login-eingabe" autoComplete="new-password" name="new-password-repeat"
                        onKeyDown={feststell.pruefen} onKeyUp={feststell.pruefen} onBlur={feststell.aus}
                        aria-invalid={fehlerFeld === "pw2" || undefined} aria-describedby={error ? "r-pw-meldung" : undefined}
                      />
                      <AugeKnopf zeigen={zeigen2} onClick={() => setZeigen2((z) => !z)} />
                    </div>
                    <FeststellHinweis an={feststell.an} />
                  </div>
                  <RegelListe id="r-pw-regeln" regeln={passwortRegeln(pw, pw2)} />
                  {error && (
                    <Meldung
                      key={fehlerNr} art="fehler" id="r-pw-meldung" erledigt={erledigt}
                      knopf={linkWeg && (
                        <a ref={hilfe} href="/agent/passwort" className="on-leise-knopf r-login-meldung-knopf">Neuen Link anfordern</a>
                      )}
                    >
                      {einfach(error)}
                    </Meldung>
                  )}
                  <Ansage>{geschafft && <Meldung art="gut">Gespeichert – du wirst angemeldet …</Meldung>}</Ansage>
                  <button ref={los} type="submit" className={`${linkWeg ? "on-leise-knopf" : "on-knopf"} r-login-los`} disabled={busy || geschafft} aria-busy={busy || geschafft || undefined}>
                    {busy || geschafft
                      ? <><Kreisel dunkel={linkWeg} />{geschafft ? "Einen Moment …" : "Speichern …"}</>
                      : <>Passwort speichern und anmelden<ArrowRight size={17} aria-hidden="true" /></>}
                  </button>
                  <a href="/agent" className="r-login-leise">Zurück zur Anmeldung</a>
                </form>
              </>
            ) : (
              <>
                <div className="r-login-karte-kopf">
                  <h2>Link per E-Mail</h2>
                  <p>Mit dem Link legst du ein neues Passwort fest. Er gilt 1 Stunde.</p>
                </div>
                <form ref={formRef} onSubmit={requestReset} className="r-login-form">
                  <div className="r-login-feld">
                    <label htmlFor="r-pw-email">E-Mail</label>
                    <input
                      id="r-pw-email" ref={emailFeld} type="email" value={email} onChange={(e) => setEmail(e.target.value)} onInput={() => fehlerWeg("email")}
                      className="on-eingabe r-login-eingabe" autoComplete="username" name="email" inputMode="email"
                      autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="vorname@fiaon.com" autoFocus
                      aria-invalid={fehlerFeld === "email" || undefined} aria-describedby={error ? "r-pw-meldung" : info ? "r-pw-info" : undefined}
                    />
                  </div>
                  <Ansage>{info && <Meldung key={gesendet.nr} art="gut" id="r-pw-info" zusatz={`Gesendet um ${gesendet.um} Uhr. Der Link gilt 1\u00A0Stunde. Schau auch im Spam-Ordner nach.`}>{info}</Meldung>}</Ansage>
                  {error && <Meldung key={fehlerNr} art="fehler" id="r-pw-meldung" erledigt={erledigt}>{einfach(error)}</Meldung>}
                  <button ref={los} type="submit" className="on-knopf r-login-los" disabled={busy} aria-busy={busy || undefined}>
                    {busy ? <><Kreisel />Sende …</> : <>{info ? "Noch einmal schicken" : "Link schicken"}<ArrowRight size={17} aria-hidden="true" /></>}
                  </button>
                  <a href="/agent" className="r-login-leise">Zurück zur Anmeldung</a>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </TuerHuelle>
  );
}

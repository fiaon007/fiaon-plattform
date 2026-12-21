// ═══════════════════════════════════════════════════════════════════════════
// /agent — Mitarbeiter-Anmeldung („die Tür ins Office“)
//
// 23.08.2026: eigene dunkle Bühne (Foto, Kugel, Werbe-Blöcke). E-567 (10.12.2026, Justin: „es soll nichts mehr
// Blaues geben – nur noch hochwertigstes Design“): helle, ruhige Fläche wie im neuen Office. Links Begrüßung und
// „Was hier gilt“, rechts EINE weiße Glas-Karte (Anmelden ⇄ Passwort vergessen). Die Sonder-Zustände (Großes Update,
// Zugang gesperrt, Zugang beendet) stehen als Mitteilungs-Karte da. Am Handy: Karte im ersten Bild.
// Gleiche API und gleiche Antwort-Zweige wie bisher (/agent/login, /agent/forgot-password). Neu: klare Sätze bei
// Netz- und Serverfehlern, Fehler am Feld mit Cursor hinein, nach jedem Wechsel Sprung nach oben bzw. ins Feld.
// Teile und Aussehen: ./anmeldung-teile.tsx + styles/office-raum-login.css. Du-Form — intern.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import { api } from "./shared";
import { ohneBewegung } from "./office-neu/bausteine";
import { TuerHuelle, Titel, Meldung, Ansage, Mitteilung, Kreisel, AugeKnopf, zeigeMeldung, uhrzeitJetzt, FeststellHinweis, useFeststelltaste, einfach, nachOben, zumFeld, grussWieStart, KEINE_VERBINDUNG, SERVER_WEG } from "./anmeldung-teile";

/** „Was hier gilt“ — vier kurze Regeln (die alte Hauswand plus die schärferen Global-Regeln, E-188). */
const REGELN: [string, string][] = [
  ["Persönlicher Zugang", "Dein Zugang gehört nur dir. Nicht teilen – jede Aktion trägt deinen Namen."],
  ["Kundendaten bleiben hier", "Nichts in privaten Chats oder Notizen. Alles zum Kunden steht in seiner Akte."],
  ["Worte, die wir nicht benutzen", "Keine Garantie, kein Zinssatz, keine Frist mit Zahl, kein Bankname als Versprechen."],
  ["Der Kunde wird gesiezt", "In jedem Gespräch und jeder Nachricht. Das Office sagt „du“ zu dir – der Kunde hört immer „Sie“."],
];

export default function Anmeldung({ onLogin }: { onLogin: (a: { name: string; email: string }) => void }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [zeigen, setZeigen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [vergessen, setVergessen] = useState(false);
  const [umbau, setUmbau] = useState(false);
  const [umbauName, setUmbauName] = useState("");
  // 04.09.2026 (E-123): Zugang vorübergehend gesperrt — richtiges Passwort, Tür zu, Grund sichtbar.
  const [gesperrt, setGesperrt] = useState<{ vorname: string; grund: string | null; gekuendigt?: boolean } | null>(null);
  const [uhr, setUhr] = useState(() => new Date());
  useEffect(() => { if (!umbau && !gesperrt) return; const i = setInterval(() => setUhr(new Date()), 1000); return () => clearInterval(i); }, [umbau, gesperrt]);
  const formular = useRef<HTMLDivElement>(null);
  // E-567: die Felder (Cursor hinein), das Feld mit dem Fehler, der Absende-Knopf (Fokus nach Netzfehlern), der Titel der Mitteilung.
  const emailFeld = useRef<HTMLInputElement>(null);
  const pwFeld = useRef<HTMLInputElement>(null);
  const linkFeld = useRef<HTMLInputElement>(null);
  const los = useRef<HTMLButtonElement>(null);
  const titel = useRef<HTMLHeadingElement>(null);
  const [fehlerFeld, setFehlerFeld] = useState<"email" | "password" | null>(null);
  const [fehlerNr, setFehlerNr] = useState(0);
  const [erledigt, setErledigt] = useState(false); // Feld schon korrigiert → Satz grau, Platz bleibt
  const [gesendet, setGesendet] = useState({ nr: 0, um: "" }); // jeder Versand zählt: neue Uhrzeit, neue Bewegung, Fokus
  const feststell = useFeststelltaste();

  useEffect(() => { document.title = "Mitarbeiter-Anmeldung · FIAON"; }, []);

  /** Fehler zeigen: Satz direkt über dem Knopf, Feld rot umrandet, Cursor hinein (Effekt unten). */
  const fehlerAn = (text: string, feld: "email" | "password" | null = null) => { setInfo(null); setFehler(text); setErledigt(false); setFehlerFeld(feld); setFehlerNr((n) => n + 1); };
  /** Sobald du das markierte Feld änderst, wird sein Fehler grau (weg erst beim nächsten Absenden — sonst springt die Seite beim Tippen). */
  const fehlerWeg = (feld: "email" | "password") => { if (fehlerFeld === feld) { setErledigt(true); setFehlerFeld(null); } };

  const anmelden = async (e: React.FormEvent) => {
    e.preventDefault();
    // E-567: Trägt der Browser die Daten selbst ein (Autofill), meldet er das der Seite nicht immer — dann zählt, was im Feld steht.
    const daten = { email: form.email || emailFeld.current?.value || "", password: form.password || pwFeld.current?.value || "" };
    if (daten.email !== form.email || daten.password !== form.password) setForm(daten);
    if (!daten.email || !daten.password) { fehlerAn(!daten.email ? "Bitte gib deine E-Mail ein." : "Bitte gib dein Passwort ein.", !daten.email ? "email" : "password"); return; }
    setLaeuft(true); setErledigt(true); setFehlerFeld(null); // alter Satz bleibt grau stehen, bis die Antwort da ist (kein Sprung)
    let r: any;
    try { r = await api("/agent/login", { method: "POST", body: JSON.stringify(daten) }); }
    catch { setLaeuft(false); fehlerAn(KEINE_VERBINDUNG); return; }
    setLaeuft(false); setFehler(null);
    if (r.ok) { onLogin(r.json.agent); window.location.reload(); }
    else if (r.json?.umbau) { setUmbauName(String(r.json?.vorname || "")); setUmbau(true); }
    // 13.09.2026 (Justin): Gekündigt UND die Unterlagen liegen bereit → der
    // Abschluss (Kündigung lesen, Erhalt unterschreiben, Ausfertigung per Mail)
    // steht unter /mitarbeiter/abschluss/<token>. Ohne Token bleibt der Schirm
    // unten stehen, bis die Leitung die Kündigung in der Akte ausgesprochen hat.
    else if (r.json?.gesperrt && r.json?.gekuendigt === true && typeof r.json?.abschlussToken === "string" && r.json.abschlussToken) {
      window.location.assign(`/mitarbeiter/abschluss/${encodeURIComponent(r.json.abschlussToken)}`);
    }
    else if (r.json?.gesperrt) { setGesperrt({ vorname: String(r.json?.vorname || ""), grund: r.json?.grund ? String(r.json.grund) : null, gekuendigt: r.json?.gekuendigt === true }); }
    // E-567: Antwort ohne JSON (z. B. 502 beim Ausliefern) ist KEIN falsches Passwort.
    else fehlerAn(r.json ? (r.json.error || "Anmeldung fehlgeschlagen – bitte E-Mail und Passwort prüfen.") : SERVER_WEG, r.status === 401 ? "password" : r.status === 400 ? (!daten.email ? "email" : "password") : null);
  };
  const zuruecksetzen = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = form.email || linkFeld.current?.value || "";
    if (email !== form.email) setForm((f) => ({ ...f, email }));
    if (!email) { fehlerAn("Bitte gib deine E-Mail ein – an sie schicken wir den Link.", "email"); return; }
    setLaeuft(true); setErledigt(true); setFehlerFeld(null); // alter Satz bleibt grau stehen, bis die Antwort da ist (kein Sprung)
    let r: any;
    try { r = await api("/agent/forgot-password", { method: "POST", body: JSON.stringify({ email }) }); }
    catch { setLaeuft(false); fehlerAn(KEINE_VERBINDUNG); return; }
    setLaeuft(false); setFehler(null);
    if (!r.json) { fehlerAn(SERVER_WEG); return; }
    setInfo(r.json?.message || "Falls ein Konto existiert, ist eine E-Mail mit dem Link unterwegs.");
    setGesendet((g) => ({ nr: g.nr + 1, um: uhrzeitJetzt() }));
  };
  const zumFormular = () => {
    formular.current?.scrollIntoView({ behavior: ohneBewegung() ? "auto" : "smooth", block: "center" });
    // E-567: der Cursor steht danach gleich im Feld (vorher blieb der Fokus unten am Knopf).
    window.setTimeout(() => (vergessen ? linkFeld.current : emailFeld.current)?.focus({ preventScroll: true }), ohneBewegung() ? 0 : 320);
  };

  // E-567: Fehler → an die Stelle rollen, Cursor ins markierte Feld; falsches Passwort gleich markiert (zum Neu-Tippen).
  // Ohne Feld (Netz, Server): Fokus zurück auf den Knopf, damit die Tastatur dort weitermacht.
  useEffect(() => {
    if (!fehlerNr) return;
    const aufraeumen = zeigeMeldung(formular.current, () => los.current);
    const t = window.setTimeout(() => { if (fehlerFeld === "password") pwFeld.current?.select(); }, 80);
    return () => { aufraeumen(); window.clearTimeout(t); };
  }, [fehlerNr]); // eslint-disable-line react-hooks/exhaustive-deps

  // E-567: nach „Link schicken“ bleibt der Fokus am Knopf (während des Sendens war er gesperrt und hat ihn verloren).
  useEffect(() => { if (gesendet.nr) los.current?.focus({ preventScroll: true }); }, [gesendet.nr]);

  // E-567: Sonder-Zustand (Update, gesperrt, beendet) → nach oben, Fokus auf die Überschrift.
  // Zurück zur Anmeldung → Karte in den Blick, Cursor ins E-Mail-Feld.
  const sonder = umbau || !!gesperrt;
  const warSonder = useRef(false);
  useEffect(() => {
    if (sonder === warSonder.current) return;
    warSonder.current = sonder;
    if (sonder) { nachOben(); const t = window.setTimeout(() => titel.current?.focus({ preventScroll: true }), 40); return () => window.clearTimeout(t); }
    const t = window.setTimeout(() => zumFeld(emailFeld.current), 40);
    return () => window.clearTimeout(t);
  }, [sonder]);

  // E-567: „Passwort vergessen?“ ⇄ „Zurück zur Anmeldung“ → Cursor ins passende Feld der neuen Karte.
  const warVergessen = useRef(vergessen);
  useEffect(() => {
    if (warVergessen.current === vergessen) return;
    warVergessen.current = vergessen;
    const t = window.setTimeout(() => {
      const feld = vergessen ? linkFeld.current : form.email ? pwFeld.current : emailFeld.current;
      feld?.focus({ preventScroll: true });
      if (feld && feld === pwFeld.current) feld.select(); // das alte Passwort ist markiert: Lostippen ersetzt es
    }, 40);
    return () => window.clearTimeout(t);
  }, [vergessen]); // eslint-disable-line react-hooks/exhaustive-deps

  // 07.09.2026 (Justin): Kündigung — der Abschluss steht genau hier, wo sich der
  // Mitarbeiter anmelden wollte. Kein „vorübergehend", kein „zurück zur Anmeldung".
  // 13.09.2026: Liegt der Abschluss-Link schon vor, kommt man gar nicht hierher
  // (Weiterleitung in `anmelden`). Dieser Schirm ist nur noch die Wartestellung,
  // bis die Leitung die Kündigung in der Mitarbeiter-Akte ausgesprochen hat.
  if (gesperrt?.gekuendigt) return (
    <TuerHuelle mitte>
      <Mitteilung
        ref={titel}
        punkt="still"
        auge={<>Zugang beendet · {uhr.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</>}
        titel={gesperrt.vorname ? "Deine Zeit bei FIAON ist beendet," : "Deine Zeit bei FIAON ist"}
        leise={gesperrt.vorname ? `${gesperrt.vorname}.` : "beendet."}
        punkte={["Kündigungsunterlagen erscheinen hier", "Offene Provisionen werden ausgezahlt", "Kunden und Termine sind übergeben"]}
      >
        Deine Kündigungsunterlagen werden gerade vorbereitet und erscheinen hier. Du musst dafür nichts tun – melde dich einfach in den nächsten Tagen noch einmal an. Deine Kunden und Termine sind an die Leitung übergeben. Fragen beantwortet dir die Leitung.
      </Mitteilung>
    </TuerHuelle>
  );
  if (gesperrt) return (
    <TuerHuelle mitte>
      <Mitteilung
        ref={titel}
        punkt="warn"
        auge={<>Zugang gesperrt · {uhr.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</>}
        titel={gesperrt.vorname ? "Dein Zugang ist gerade gesperrt," : "Dein Zugang ist"}
        leise={gesperrt.vorname ? `${gesperrt.vorname}.` : "gerade gesperrt."}
        grund={gesperrt.grund ? `Grund: ${gesperrt.grund}.` : "Bis auf Weiteres – die Leitung meldet sich bei dir."}
        punkte={["Nichts geht verloren", "In der Zeit bekommst du keine neuen Kunden", "Die Leitung gibt den Zugang wieder frei"]}
        fuss={<button type="button" className="on-leise-knopf" onClick={() => setGesperrt(null)}>Zurück zur Anmeldung</button>}
      >
        Deine Kunden, Termine und dein Verlauf bleiben erhalten – niemand nimmt dir etwas weg. Wenn du Fragen hast, melde dich bei der Leitung.
      </Mitteilung>
    </TuerHuelle>
  );
  if (umbau) return (
    <TuerHuelle mitte>
      <Mitteilung
        ref={titel}
        punkt="blau"
        auge={<>Großes Update · {uhr.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} Uhr</>}
        titel={umbauName ? "Wir bauen gerade für dich um," : "Wir bauen gerade"}
        leise={umbauName ? `${umbauName}.` : "euer neues Büro."}
        punkte={["Dein Passwort stimmt", "Die Leitung schaltet dich frei", "Danach einfach neu anmelden"]}
        fuss={<button type="button" className="on-leise-knopf" onClick={() => setUmbau(false)}>Zurück zur Anmeldung</button>}
      >
        Das FIAON-Office wird gerade neu gebaut – schneller und übersichtlicher. Dein Zugang wird freigeschaltet, sobald dein Bereich fertig ist.
      </Mitteilung>
    </TuerHuelle>
  );

  return (
    <TuerHuelle>
      <section className="r-login-gruss" aria-labelledby="r-login-titel">
        <span className="r-login-auge">{grussWieStart()} · Nur für Mitarbeiter</span>
        <Titel id="r-login-titel" text="Willkommen im Office." />
        <p className="r-login-satz">Hier arbeitest du mit deinen Kunden, Terminen und Aufgaben. Melde dich mit deiner FIAON-E-Mail an.</p>
      </section>

      <div className="r-login-platz" ref={formular}>
        <div className="r-login-karte">
          <div className="r-login-innen" key={vergessen ? "vergessen" : "anmelden"}>
            <div className="r-login-karte-kopf">
              <h2>{vergessen ? "Passwort zurücksetzen" : "Anmelden"}</h2>
              <p>{vergessen ? "Wir schicken dir einen Link an deine E-Mail. Mit ihm legst du ein neues Passwort fest." : "Mit deiner FIAON-E-Mail und deinem Passwort."}</p>
            </div>
            {vergessen ? (
              <form onSubmit={zuruecksetzen} className="r-login-form">
                <div className="r-login-feld">
                  <label htmlFor="r-login-link-email">E-Mail</label>
                  <input
                    id="r-login-link-email" ref={linkFeld} className="on-eingabe r-login-eingabe"
                    type="email" name="email" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                    value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="vorname@fiaon.com" onInput={() => fehlerWeg("email")}
                    aria-invalid={fehlerFeld === "email" || undefined} aria-describedby={fehler ? "r-login-meldung" : info ? "r-login-info" : undefined}
                  />
                </div>
                <Ansage>{info && <Meldung key={gesendet.nr} art="gut" id="r-login-info" zusatz={`Gesendet um ${gesendet.um} Uhr. Der Link gilt 1\u00A0Stunde. Schau auch im Spam-Ordner nach.`}>{info}</Meldung>}</Ansage>
                {fehler && <Meldung key={fehlerNr} art="fehler" id="r-login-meldung" erledigt={erledigt}>{einfach(fehler)}</Meldung>}
                <button ref={los} type="submit" className="on-knopf r-login-los" disabled={laeuft} aria-busy={laeuft || undefined}>
                  {laeuft ? <><Kreisel />Sende …</> : <>{info ? "Noch einmal schicken" : "Link schicken"}<ArrowRight size={17} aria-hidden="true" /></>}
                </button>
                <button type="button" className="r-login-leise" onClick={() => { setVergessen(false); setInfo(null); setFehler(null); setFehlerFeld(null); }}>Zurück zur Anmeldung</button>
              </form>
            ) : (
              <form onSubmit={anmelden} className="r-login-form">
                <div className="r-login-feld">
                  <label htmlFor="r-login-email">E-Mail</label>
                  <input
                    id="r-login-email" ref={emailFeld} className="on-eingabe r-login-eingabe"
                    type="email" name="email" inputMode="email" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                    value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="vorname@fiaon.com" autoFocus onInput={() => fehlerWeg("email")}
                    aria-invalid={fehlerFeld === "email" || undefined} aria-describedby={fehler ? "r-login-meldung" : undefined}
                  />
                </div>
                <div className="r-login-feld">
                  <label htmlFor="r-login-passwort">Passwort</label>
                  <div className="r-login-pw">
                    <input
                      id="r-login-passwort" ref={pwFeld} className="on-eingabe r-login-eingabe"
                      type={zeigen ? "text" : "password"} name="password" autoComplete="current-password"
                      value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="••••••••" onInput={() => fehlerWeg("password")}
                      onKeyDown={feststell.pruefen} onKeyUp={feststell.pruefen} onBlur={feststell.aus}
                      aria-invalid={fehlerFeld === "password" || undefined} aria-describedby={fehler ? "r-login-meldung" : undefined}
                    />
                    <AugeKnopf zeigen={zeigen} onClick={() => setZeigen(!zeigen)} />
                  </div>
                  <FeststellHinweis an={feststell.an} />
                </div>
                {fehler && <Meldung key={fehlerNr} art="fehler" id="r-login-meldung" erledigt={erledigt}>{einfach(fehler)}</Meldung>}
                <button ref={los} type="submit" className="on-knopf r-login-los" disabled={laeuft} aria-busy={laeuft || undefined}>
                  {laeuft ? <><Kreisel />Anmelden …</> : <>Anmelden<ArrowRight size={17} aria-hidden="true" /></>}
                </button>
                <button type="button" className="r-login-leise" onClick={() => { setVergessen(true); setFehler(null); setFehlerFeld(null); }}>Passwort vergessen?</button>
              </form>
            )}
            <p className="r-login-karte-fuss"><ShieldCheck size={14} aria-hidden="true" /><span>Persönlicher Zugang</span><span className="r-login-trenner"> · </span><span>Sitzungen werden protokolliert</span></p>
          </div>
        </div>
      </div>

      <section className="r-login-regeln" aria-labelledby="r-login-regeln-titel">
        <h2 id="r-login-regeln-titel" className="r-login-regeln-kopf">Was hier gilt</h2>
        <ul className="r-login-regel-liste">
          {REGELN.map(([t, x], i) => (
            <li key={t} className="r-login-regel" style={{ ["--i" as string]: i } as React.CSSProperties}>
              <i className="on-punkt-farbe still" aria-hidden="true" /><b>{t}</b><p>{x}</p>
            </li>
          ))}
        </ul>
        <div className="r-login-antrag">
          <span>Noch kein Zugang? Auf der Karriereseite bewirbst du dich in drei Minuten.</span>
          <a className="on-leise-knopf" href="/karriere">Zugang beantragen<ArrowUpRight size={15} aria-hidden="true" /></a>
          <button type="button" className="on-leise-knopf r-login-sprung" onClick={zumFormular}>Zur Anmeldung</button>
        </div>
      </section>
    </TuerHuelle>
  );
}

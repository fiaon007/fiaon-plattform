// ═══════════════════════════════════════════════════════════════════════════
// /passwort-vergessen — steht seit E-699 (01.01.2027) auf derselben Bühne wie die Anmeldung: links das Formular offen auf der Nacht, rechts
// der Schlüssel. Vorher ein Glaskasten mit drei wandernden Farbkugeln, drehenden Ringen und Verlaufs-Überschrift.
// Der Weg ist unverändert: Angaben prüfen, der Server schickt einen Anmelde-Link an die hinterlegte Adresse (E-IT-G, E-302).
// Stil: styles/login.css
// ═══════════════════════════════════════════════════════════════════════════
import { useState, useEffect } from "react";
import { Dunkel } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import { GeburtsdatumFeld } from "@/components/GeburtsdatumFeld";
import { geburtsdatumLesen } from "@shared/fiaon-geburtsdatum";
import "@/styles/login.css";

type Phase = "verify" | "mail" | "newpass" | "done";


export default function PasswortVergessenPage() {
  const [phase, setPhase] = useState<Phase>("verify");
  // Was der Server über den Zugang sagt — null heißt: die Tür ist offen.
  const [zugang, setZugang] = useState<{ hinweis: string; erklaerung: string; weiter: { text: string; href: string } | null } | null>(null);

  /* Verify fields */
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [email, setEmail]         = useState("");
  const [birthDay, setBirthDay]   = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  /* New password fields */
  const [token, setToken]               = useState("");
  const [newPassword, setNewPassword]   = useState("");
  const [confirmPass, setConfirmPass]   = useState("");
  const [showNew, setShowNew]           = useState(false);
  const [showConfirm, setShowConfirm]   = useState(false);
  const [passError, setPassError]       = useState<string | null>(null);
  const [passLoading, setPassLoading]   = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [phase]);

  /* Password strength */
  const strength = (() => {
    if (!newPassword) return 0;
    let s = 0;
    if (newPassword.length >= 8)  s++;
    if (newPassword.length >= 12) s++;
    if (/[A-Z]/.test(newPassword)) s++;
    if (/[0-9]/.test(newPassword)) s++;
    if (/[^A-Za-z0-9]/.test(newPassword)) s++;
    return s;
  })();
  const strengthLabel = ["", "Schwach", "Mäßig", "Gut", "Stark", "Sehr stark"][strength];

  /* === STEP 1: Verify identity === */
  async function handleVerify() {
    setVerifyError(null);
    if (!firstName || !lastName || !email || !birthDay || !birthMonth || !birthYear) {
      setVerifyError("Bitte alle Felder ausfüllen"); return;
    }
    // E-IT-G (08.10.2026): derselbe Leser wie überall — ohne Altersregel (Kontext „pruefung“), der Mensch soll durchkommen.
    const geb = geburtsdatumLesen({ tag: birthDay, monat: birthMonth, jahr: birthYear }, "pruefung");
    if (!geb.iso || geb.stand !== "ok") { setVerifyError(geb.meldung || "Bitte das Geburtsdatum prüfen."); return; }
    if (!email.includes("@")) {
      setVerifyError("Bitte eine gültige E-Mail eingeben"); return;
    }
    setVerifyLoading(true);
    try {
      const res = await fetch("/api/fiaon/verify-identity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName, lastName, email, birthDay: String(geb.tag), birthMonth: String(geb.monat), birthYear: String(geb.jahr) }),
      });
      const data = await res.json();
      // 08.10.2026 (E-IT-G): Der Server setzt kein Passwort mehr direkt gegen
      // Name+Geburtsdatum. Er schickt einen Anmelde-Link an die hinterlegte
      // E-Mail-Adresse — und antwortet für jede Eingabe gleich (ok, perMail),
      // damit niemand ausprobieren kann, ob es ein Konto gibt. Wir zeigen immer
      // dieselbe ruhige Bestätigung; der 400er „alle Felder" bleibt der einzige
      // echte Fehler hier.
      if (!data.ok && !data.perMail) {
        setVerifyError(data.error || "Bitte alle Felder ausfüllen.");
      } else {
        setPhase("mail");
      }
    } catch {
      setVerifyError("Verbindungsfehler. Bitte erneut versuchen.");
    } finally {
      setVerifyLoading(false);
    }
  }

  /* === STEP 2: Set new password === */
  async function handleReset() {
    setPassError(null);
    if (newPassword.length < 8) {
      setPassError("Passwort muss mindestens 8 Zeichen haben"); return;
    }
    if (newPassword !== confirmPass) {
      setPassError("Passwörter stimmen nicht überein"); return;
    }
    setPassLoading(true);
    try {
      const res = await fetch("/api/fiaon/reset-password-direct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!data.ok) {
        setPassError(data.error || "Fehler beim Zurücksetzen");
      } else {
        // 27.08.2026: Der Server sagt jetzt mit, ob die Tür überhaupt offen
        // ist. Vorher stand hier „Du kannst dich jetzt anmelden" — und jeder
        // Fünfte lief Sekunden später gegen „Zahlung noch nicht eingegangen".
        setZugang(data.zugangOffen === false ? {
          hinweis: data.hinweis || "Ihr Zugang ist noch nicht offen.",
          erklaerung: data.erklaerung || "",
          weiter: data.weiter || null,
        } : null);
        setPhase("done");
      }
    } catch {
      setPassError("Verbindungsfehler. Bitte erneut versuchen.");
    } finally {
      setPassLoading(false);
    }
  }

  return (
    <Dunkel seite="login" titel="Passwort vergessen" beschreibung="Setzen Sie Ihr Passwort für den FIAON-Kundenbereich zurück.">
      <section className="dk-hero lg-hero">
        <LichtBild motiv="schluessel" />
        <div className="dk-rahmen">
          {phase === "verify" && (
            <form className="lg-karte" noValidate onSubmit={(e) => { e.preventDefault(); void handleVerify(); }}>
              <span className="dk-pille">Konto-Wiederherstellung</span>
              <h1 className="lg-titel">Passwort zurücksetzen</h1>
              <p className="lg-lead">
                Bitte bestätigen Sie Ihre Angaben – wir schicken Ihnen einen Anmelde-Link an Ihre hinterlegte E-Mail-Adresse. Ihr neues Passwort vergeben Sie danach im Bereich.
              </p>
              <div className="lg-zwei">
                <label className="lg-feld"><span>Vorname</span>
                  <input type="text" value={firstName} onChange={(e) => { setFirstName(e.target.value); setVerifyError(null); }} placeholder="Max" autoComplete="given-name" required /></label>
                <label className="lg-feld"><span>Nachname</span>
                  <input type="text" value={lastName} onChange={(e) => { setLastName(e.target.value); setVerifyError(null); }} placeholder="Mustermann" autoComplete="family-name" required /></label>
              </div>
              <label className="lg-feld"><span>E-Mail-Adresse</span>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setVerifyError(null); }} placeholder="max@beispiel.de" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required /></label>
              <div className="lg-feld"><span>Geburtsdatum</span>
                {/* E-IT-G (08.10.2026): drei Felder statt drei Listen — die Jahr-Liste reichte nur von
                    1930 bis 2009 (wer 1927 geboren ist, kam hier nie durch) und musste gescrollt werden. */}
                <GeburtsdatumFeld variante="kunde" kontext="pruefung" klasseEingabe="lg-ziffer" zeilenFarben={ZEILE}
                  teile={{ tag: birthDay, monat: birthMonth, jahr: birthYear }}
                  onTeile={(t) => { setBirthDay(t.tag); setBirthMonth(t.monat); setBirthYear(t.jahr); setVerifyError(null); }} />
              </div>
              {verifyError && <div className="lg-problem" role="alert"><b>{verifyError}</b></div>}
              <button type="submit" className="dk-knopf lg-knopf" disabled={verifyLoading}>{verifyLoading ? "Wird geprüft …" : "Identität bestätigen"}</button>
              <p className="lg-klar">Ihre Daten werden sicher geprüft. Den Anmelde-Link senden wir nur an die E-Mail-Adresse, die bei Ihrem Konto hinterlegt ist.</p>
              <p className="lg-unten"><a href="/login">Zurück zum Login</a></p>
            </form>
          )}

          {/* Link an die E-Mail geschickt (E-IT-G) */}
          {phase === "mail" && (
            <div className="lg-karte" role="status">
              <span className="dk-pille">E-Mail unterwegs</span>
              <h1 className="lg-titel">Bitte prüfen Sie Ihr Postfach</h1>
              <p className="lg-lead">Wenn Ihre Angaben zu einem Konto passen, haben wir Ihnen einen Anmelde-Link an die dort hinterlegte E-Mail-Adresse geschickt. Er gilt 60 Minuten.</p>
              <p className="lg-klar">Öffnen Sie den Link – er führt Sie direkt zu „Passwort“ in Ihrem Bereich. Dort legen Sie Ihr neues Passwort fest. Bitte sehen Sie auch im Spam-Ordner nach.</p>
              <a href="/kontakt" className="dk-knopf still lg-knopf">Keine E-Mail erhalten? Support kontaktieren</a>
            </div>
          )}

          {/* Neues Passwort (seit E-IT-G nicht mehr erreichbar; das Passwort wird im Bereich vergeben) */}
          {phase === "newpass" && (
            <form className="lg-karte" noValidate onSubmit={(e) => { e.preventDefault(); void handleReset(); }}>
              <span className="dk-pille">Identität bestätigt</span>
              <h1 className="lg-titel">Neues Passwort festlegen</h1>
              <p className="lg-lead">Bitte wählen Sie ein sicheres Passwort für Ihr FIAON Konto.</p>
              <div className="lg-feld"><span>Neues Passwort</span>
                <div className="lg-pw">
                  <input type={showNew ? "text" : "password"} value={newPassword} onChange={(e) => { setNewPassword(e.target.value); setPassError(null); }} placeholder="Mindestens 8 Zeichen" autoComplete="new-password" aria-label="Neues Passwort" />
                  <button type="button" onClick={() => setShowNew(!showNew)}>{showNew ? "Verbergen" : "Anzeigen"}</button>
                </div>
                {newPassword.length > 0 && <span className="lg-staerke" aria-live="polite">{strengthLabel}</span>}
              </div>
              <div className="lg-feld"><span>Passwort bestätigen</span>
                <div className="lg-pw">
                  <input type={showConfirm ? "text" : "password"} value={confirmPass} onChange={(e) => { setConfirmPass(e.target.value); setPassError(null); }} placeholder="Passwort wiederholen" autoComplete="new-password" aria-label="Passwort bestätigen" />
                  <button type="button" onClick={() => setShowConfirm(!showConfirm)}>{showConfirm ? "Verbergen" : "Anzeigen"}</button>
                </div>
              </div>
              <ul className="lg-regeln">
                {([
                  ["Mindestens 8 Zeichen", newPassword.length >= 8],
                  ["Einen Großbuchstaben", /[A-Z]/.test(newPassword)],
                  ["Eine Zahl", /[0-9]/.test(newPassword)],
                  ["Passwörter stimmen überein", newPassword === confirmPass && confirmPass.length > 0],
                ] as [string, boolean][]).map(([label, erfuellt]) => <li key={label} data-ja={erfuellt || undefined}>{label}</li>)}
              </ul>
              {passError && <div className="lg-problem" role="alert"><b>{passError}</b></div>}
              <button type="submit" className="dk-knopf lg-knopf" disabled={passLoading || strength < 2}>{passLoading ? "Wird gespeichert …" : "Passwort speichern"}</button>
              <button type="button" className="lg-zurueck" onClick={() => { setPhase("verify"); setToken(""); }}>Zurück zur Identifikation</button>
            </form>
          )}

          {phase === "done" && (
            <div className="lg-karte" role="status">
              <span className="dk-pille">Erfolgreich</span>
              <h1 className="lg-titel">Passwort gespeichert</h1>
              {zugang ? (
                <>
                  {/* Die ehrliche Auskunft: Das Passwort steht, die Tür noch nicht
                      offen. Besser hier in Ruhe erklärt als gleich als Abweisung. */}
                  <p className="lg-lead">{zugang.hinweis}</p>
                  {zugang.erklaerung && <p className="lg-klar">{zugang.erklaerung}</p>}
                  {zugang.weiter && <a href={zugang.weiter.href} className="dk-knopf lg-knopf">{zugang.weiter.text}</a>}
                  <a href="/kontakt" className="dk-knopf still lg-knopf">Beleg schicken oder Frage stellen</a>
                </>
              ) : (
                <>
                  <p className="lg-lead">Ihr neues Passwort wurde gesetzt. Sie können sich jetzt damit anmelden.</p>
                  <a href="/login" className="dk-knopf lg-knopf">Jetzt einloggen</a>
                  {/* Weiterleiten NUR, wenn die Anmeldung auch gelingen kann. */}
                  <AutoRedirect />
                </>
              )}
            </div>
          )}
        </div>
      </section>
    </Dunkel>
  );
}

/** Die Zeile unter dem Geburtsdatum auf dunklem Grund. */
const ZEILE = { gut: "#a3b6d6", warn: "#ffb4a9" };

function AutoRedirect() {
  const [secs, setSecs] = useState(5);
  useEffect(() => {
    const t = setInterval(() => setSecs(s => s - 1), 1000);
    const r = setTimeout(() => { window.location.href = "/login"; }, 5000);
    return () => { clearInterval(t); clearTimeout(r); };
  }, []);
  return <p className="lg-klar">Weiterleitung in {secs} s …</p>;
}

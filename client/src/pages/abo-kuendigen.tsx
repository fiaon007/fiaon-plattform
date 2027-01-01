// ═══════════════════════════════════════════════════════════════════════════
// /abo-kuendigen — steht seit E-699 (01.01.2027) auf derselben Bühne wie die Anmeldung: ein Formular, offen auf der Nacht, ohne Glaskasten,
// rote Ringe und drei wandernde Farbkugeln. Der Ablauf (§ 312k BGB, Querprüfung 08.10.2026) und jeder Satz sind unverändert.
// Stil: styles/login.css
// ═══════════════════════════════════════════════════════════════════════════
import { useState, useEffect } from "react";
import { PRIVAT_START } from "@shared/fiaon-business-grenze";
import { Dunkel } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import { GeburtsdatumFeld } from "@/components/GeburtsdatumFeld";
import { geburtsdatumLesen, type GeburtTeile } from "@shared/fiaon-geburtsdatum";
import "@/styles/login.css";

type Phase = "verify" | "form" | "done";


const REASONS = [
  "Ich nutze den Service nicht mehr",
  "Die Kosten sind zu hoch",
  "Ich habe eine bessere Alternative gefunden",
  "Ich bin mit dem Service unzufrieden",
  "Persönliche oder finanzielle Gründe",
  "Sonstiger Grund",
];

export default function AboKuendigenPage() {
  const [phase, setPhase] = useState<Phase>("verify");

  /* Verify fields */
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  // E-IT-G (08.10.2026): drei Felder (gemeinsames Bauteil) statt type=date — dort wurde aus „63“ das Jahr 0063.
  const [geburt, setGeburt] = useState<GeburtTeile>({ tag: "", monat: "", jahr: "" });
  const gebGelesen = geburtsdatumLesen(geburt, "pruefung");
  const birthdate = gebGelesen.stand === "ok" ? gebGelesen.iso ?? "" : "";
  // Gegenprüfung 08.10.: Die Seite sagt nach außen nur „weiter“ oder EINE neutrale Meldung —
  // ob bei uns ein Geburtsdatum steht oder es abweicht, erfährt nur das Team (Aufgabe „Identität prüfen“).
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  /* Cancellation form fields */
  const [reason, setReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [cancellationDate, setCancellationDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  /* Confirmed cancellation id */
  const [requestId, setRequestId] = useState<number | null>(null);
  // Querprüfung 08.10.2026 (§ 312k BGB): Eingang (Datum, Uhrzeit) und ob die Eingangsbestätigung per E-Mail raus ist.
  const [eingangText, setEingangText] = useState<string | null>(null);
  const [bestaetigungGesendet, setBestaetigungGesendet] = useState<boolean | null>(null);

  /* Confirmation checkbox */
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, [phase]);

  /* === STEP 1: Verify identity via existing application === */
  async function handleVerify() {
    setVerifyError(null);
    // Querprüfung 08.10.2026: Das Geburtsdatum ist freiwillig — der Server nimmt die Kündigung auch ohne an
    // (Name + E-Mail, das Team prüft die Identität). Nur ein angefangenes, unlesbares Datum wird angemerkt.
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setVerifyError("Bitte Vorname, Nachname und E-Mail-Adresse ausfüllen");
      return;
    }
    if (gebGelesen.stand !== "leer" && !birthdate) {
      setVerifyError(gebGelesen.meldung || "Bitte prüfen Sie Ihr Geburtsdatum — oder lassen Sie es leer.");
      return;
    }
    if (!email.includes("@")) {
      setVerifyError("Bitte eine gültige E-Mail eingeben");
      return;
    }
    setVerifyLoading(true);
    try {
      const res = await fetch("/api/fiaon/abo-kuendigen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          ...(birthdate ? { birthdate } : {}),
          reason: "__verify_only__",
        }),
      });
      const data = await res.json();
      if (res.status === 409) {
        setVerifyError(data.error || "Bereits ein offener Antrag vorhanden.");
      } else if (res.status === 404 || res.status === 429) {
        setVerifyError(
          data.error || "Keine Übereinstimmung gefunden. Bitte prüfen Sie Vor- und Nachname sowie die E-Mail-Adresse, mit der Sie bestellt haben."
        );
      } else if (!data.ok) {
        setVerifyError(data.error || "Verifizierung fehlgeschlagen");
      } else {
        setPhase("form");
      }
    } catch {
      setVerifyError("Verbindungsfehler. Bitte erneut versuchen.");
    } finally {
      setVerifyLoading(false);
    }
  }

  /* === STEP 2: Submit cancellation === */
  async function handleSubmit() {
    setFormError(null);
    const finalReason = reason === "Sonstiger Grund" ? customReason.trim() : reason;
    if (!finalReason) {
      setFormError("Bitte einen Kündigungsgrund auswählen");
      return;
    }
    if (!confirmed) {
      setFormError("Bitte bestätigen Sie, dass Sie kündigen möchten");
      return;
    }
    setFormLoading(true);
    try {
      const res = await fetch("/api/fiaon/abo-kuendigen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          ...(birthdate ? { birthdate } : {}),
          reason: finalReason,
          cancellationDate: cancellationDate || null,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setFormError(data.error || "Fehler beim Absenden");
      } else {
        setRequestId(data.id ?? null);
        setEingangText(data.eingangText ?? null);
        setBestaetigungGesendet(typeof data.bestaetigungGesendet === "boolean" ? data.bestaetigungGesendet : null);
        setPhase("done");
      }
    } catch {
      setFormError("Verbindungsfehler. Bitte erneut versuchen.");
    } finally {
      setFormLoading(false);
    }
  }

  return (
    <Dunkel seite="login" titel="Kündigung" beschreibung="Kündigen Sie Ihr FIAON-Abonnement.">
      <section className="dk-hero lg-hero">
        <LichtBild motiv="ordner" />
        <div className="dk-rahmen">
          {phase === "verify" && (
            <form className="lg-karte" noValidate onSubmit={(e) => { e.preventDefault(); void handleVerify(); }}>
              <span className="dk-pille">Konto-Verwaltung</span>
              <h1 className="lg-titel">Abo kündigen</h1>
              <p className="lg-lead">
                Bitte bestätigen Sie Ihre Identität. Ihre Kündigung gilt mit dem Eingang – die Eingangsbestätigung bekommen Sie sofort per E-Mail.
              </p>
              <div className="lg-zwei">
                <label className="lg-feld"><span>Vorname</span>
                  <input type="text" value={firstName} onChange={(e) => { setFirstName(e.target.value); setVerifyError(null); }} placeholder="Max" autoComplete="given-name" required /></label>
                <label className="lg-feld"><span>Nachname</span>
                  <input type="text" value={lastName} onChange={(e) => { setLastName(e.target.value); setVerifyError(null); }} placeholder="Mustermann" autoComplete="family-name" required /></label>
              </div>
              <label className="lg-feld"><span>E-Mail-Adresse</span>
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setVerifyError(null); }} placeholder="max@beispiel.de" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false} required /></label>
              {/* E-IT-G (08.10.2026): drei Felder, „63“ wird 1963, kein Kalender zum Zurückblättern. */}
              <div className="lg-feld"><span>Geburtsdatum (optional)</span>
                <GeburtsdatumFeld variante="kunde" kontext="pruefung" klasseEingabe="lg-ziffer" zeilenFarben={ZEILE} teile={geburt}
                  onTeile={(t) => { setGeburt(t); setVerifyError(null); }} />
              </div>
              {verifyError && <div className="lg-problem" role="alert"><b>{verifyError}</b></div>}
              <button type="submit" className="dk-knopf lg-knopf" disabled={verifyLoading}>{verifyLoading ? "Wird geprüft …" : "Weiter zur Kündigung"}</button>
              <p className="lg-klar">
                Ihre Kündigung gilt ab dem Eingang. Unser Team trägt sie in Ihren Vertrag ein und bestätigt Ihnen das Vertragsende per E-Mail. Klappt es hier nicht,
                kündigen Sie formlos an <a href="mailto:support@fiaon.com">support@fiaon.com</a> – auch das gilt mit dem Eingang.
              </p>
              <p className="lg-unten"><a href="/dashboard">Zurück zum Dashboard</a></p>
            </form>
          )}

          {phase === "form" && (
            <form className="lg-karte" noValidate onSubmit={(e) => { e.preventDefault(); void handleSubmit(); }}>
              <span className="dk-pille">Identität bestätigt</span>
              <h1 className="lg-titel">Kündigungsantrag</h1>
              <p className="lg-lead">Teilen Sie uns den Grund mit. Unser Team prüft Ihren Antrag und meldet sich bei Ihnen.</p>
              <div className="lg-wer">
                <span><b>{firstName} {lastName}</b><small>{email} · geb. {gebGelesen.anzeige || birthdate}</small></span>
                <button type="button" onClick={() => setPhase("verify")}>Ändern</button>
              </div>
              <fieldset className="lg-gruende">
                <legend>Kündigungsgrund</legend>
                {REASONS.map((r) => (
                  <label key={r}>
                    <input type="radio" name="grund" value={r} checked={reason === r} onChange={() => { setReason(r); setFormError(null); }} />
                    <span>{r}</span>
                  </label>
                ))}
              </fieldset>
              {reason === "Sonstiger Grund" && (
                <label className="lg-feld"><span className="nur-vorlesen">Ihr Grund</span>
                  <textarea value={customReason} onChange={(e) => setCustomReason(e.target.value)} placeholder="Bitte beschreiben Sie Ihren Grund …" rows={3} /></label>
              )}
              <label className="lg-feld"><span>Gewünschtes Kündigungsdatum (optional)</span>
                <input type="date" value={cancellationDate} onChange={(e) => setCancellationDate(e.target.value)} min={new Date().toISOString().split("T")[0]} /></label>
              <label className="lg-bleiben">
                <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                <span>Ich bestätige, dass ich mein FIAON-Abo kündigen möchte und verstehe, dass mein Antrag vom Team geprüft werden muss, bevor die Kündigung wirksam wird.</span>
              </label>
              {formError && <div className="lg-problem" role="alert"><b>{formError}</b></div>}
              <button type="submit" className="dk-knopf lg-knopf" disabled={formLoading || !confirmed}>{formLoading ? "Wird gesendet …" : "Kündigungsantrag absenden"}</button>
              <button type="button" className="lg-zurueck" onClick={() => setPhase("verify")}>Zurück</button>
            </form>
          )}

          {phase === "done" && (
            <div className="lg-karte" role="status">
              <span className="dk-pille">Antrag eingegangen</span>
              <h1 className="lg-titel">Kündigung eingegangen</h1>
              <p className="lg-lead">Ihre Kündigung ist bei uns eingegangen. Unser Team trägt sie in Ihren Vertrag ein.</p>
              {(requestId || eingangText) && (
                <dl className="lg-beleg">
                  {requestId && <div><dt>Antragsnummer</dt><dd>#{requestId}</dd></div>}
                  {eingangText && <div><dt>Eingegangen am</dt><dd>{eingangText}</dd></div>}
                </dl>
              )}
              {eingangText && <p className="lg-klar">Ihre Kündigung gilt ab diesem Zeitpunkt.</p>}
              <p className="lg-klar">
                {bestaetigungGesendet === false
                  ? "Die Eingangsbestätigung per E-Mail ließ sich gerade nicht senden – bitte notieren Sie sich Antragsnummer und Eingang. Wir tragen die Kündigung ein und bestätigen Ihnen das Vertragsende per E-Mail."
                  : "Die Eingangsbestätigung mit Datum und Uhrzeit ist per E-Mail unterwegs. Sobald die Kündigung in Ihrem Vertrag eingetragen ist, bestätigen wir Ihnen das Vertragsende."}
              </p>
              <a href="/dashboard" className="dk-knopf lg-knopf">Zum Dashboard</a>
              <p className="lg-unten"><a href={PRIVAT_START.de}>Zurück zur Startseite</a></p>
            </div>
          )}
        </div>
      </section>
    </Dunkel>
  );
}

/** Die Zeile unter dem Geburtsdatum auf dunklem Grund. */
const ZEILE = { gut: "#a3b6d6", warn: "#ffb4a9" };

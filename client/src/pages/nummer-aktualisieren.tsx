// ═══════════════════════════════════════════════════════════════════════════
// /nummer-aktualisieren — „Wie erreichen wir Sie?“ (#23, neu gestaltet E-699)
//
// Der Kunde öffnet den signierten Link aus der Mail „Wir erreichen Sie nicht“, meist am Telefon, und trägt seine richtige Nummer ein.
// Kein Login: Der signierte Link ist die Anmeldung, und er ändert NUR die Telefonnummer. Kunden werden gesiezt.
// Gestaltung: der gemeinsame Eingang (components/zugang/Eingang.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useMemo, useState } from "react";
import { checkPhone } from "@/lib/phone";
import Eingang from "@/components/zugang/Eingang";

export default function NummerAktualisierenPage() {
  const token = (() => { try { return new URLSearchParams(window.location.search).get("token") || ""; } catch { return ""; } })();
  const [state, setState] = useState<"loading" | "ready" | "invalid" | "done">("loading");
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) { setState("invalid"); return; }
    fetch(`/api/fiaon/number-update/${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((j) => {
        if (j?.ok) { setMaskedPhone(j.maskedPhone || null); setState("ready"); }
        else setState("invalid");
      })
      .catch(() => setState("invalid"));
  }, [token]);

  // Live-Validierung (identische Logik wie im Antrags-Funnel, @/lib/phone).
  const check = useMemo(() => checkPhone(phone), [phone]);
  const showError = touched && phone.length > 0 && !check.valid;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!check.valid) { setError(check.reason); return; }
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/fiaon/number-update/${encodeURIComponent(token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: check.e164 }),
      });
      const j = await res.json().catch(() => null);
      if (res.ok && j?.ok) setState("done");
      else setError(j?.error || "Die Nummer ließ sich gerade nicht speichern. Bitte versuchen Sie es noch einmal.");
    } catch { setError("Keine Verbindung. Ihre Eingabe bleibt stehen, bitte versuchen Sie es gleich noch einmal."); }
    setSaving(false);
  };

  const fehler = error || (showError ? check.reason : null);
  return (
    <Eingang titel="Ihre Telefonnummer · FIAON" bild="/licht/telefon" sicher="Über diesen Link lässt sich nur Ihre Telefonnummer ändern">
      {state === "loading" && <h1 role="status">Einen Moment …</h1>}

      {state === "invalid" && (
        <>
          <h1>Dieser Link gilt nicht mehr</h1>
          <p className="ein-lead">Er ist abgelaufen oder wurde schon benutzt. Schreiben Sie uns Ihre Nummer einfach per E-Mail, wir tragen sie für Sie ein.</p>
          <div className="ein-form"><a className="ein-knopf" href="mailto:support@fiaon.com?subject=Meine%20Telefonnummer">support@fiaon.com</a></div>
        </>
      )}

      {state === "done" && (
        <div className="ein-schritt" key="done">
          <h1>Vielen Dank</h1>
          <p className="ein-lead" role="status">Ihre Telefonnummer ist gespeichert. Wir rufen Sie in Kürze an.</p>
        </div>
      )}

      {state === "ready" && (
        <>
          <h1>Wie erreichen wir Sie?</h1>
          <p className="ein-lead">Wir haben versucht, Sie anzurufen. Unter der hinterlegten Nummer kommen wir nicht durch. Tragen Sie hier Ihre richtige Nummer ein, dann melden wir uns persönlich.</p>
          {maskedPhone && <dl className="ein-angaben"><div><dt>Bisher hinterlegt</dt><dd>{maskedPhone}</dd></div></dl>}
          <form className="ein-form" onSubmit={submit} noValidate>
            <label className={`ein-feld${fehler ? " fehlt" : ""}`}>
              <span>Ihre Telefonnummer</span>
              <input
                id="phone" type="tel" inputMode="tel" autoComplete="tel" value={phone}
                onChange={(e) => { setPhone(e.target.value); if (error) setError(null); }}
                onBlur={() => setTouched(true)}
                placeholder="z. B. 0176 12345678" aria-invalid={!!fehler} aria-describedby={fehler ? "phone-fehler" : undefined}
              />
              {fehler && <small id="phone-fehler" role="alert">{fehler}</small>}
            </label>
            <button type="submit" className="ein-knopf" disabled={saving || !check.valid}>{saving ? "Wird gespeichert …" : "Nummer speichern"}</button>
          </form>
        </>
      )}
    </Eingang>
  );
}

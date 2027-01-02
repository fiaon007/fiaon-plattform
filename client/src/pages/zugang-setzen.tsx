import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import Eingang from "@/components/zugang/Eingang";

// ═══════════════════════════════════════════════════════════════════════════
// PASSWORT FESTLEGEN ÜBER DEN SETZ-LINK (06.09.2026)
//
// Ein Mitarbeiter kann einem Kunden den Zugang „retten": Der Server baut einen
// signierten, zeitlich begrenzten Link /zugang/<ref>?exp=…&e=…&sig=… und
// verschickt ihn. Bis heute gab es dazu keine Seite — der Kunde landete auf
// „Diese Seite existiert nicht". Hier prüft die Seite den Link
// (GET /zugang/:ref/pruefen), nimmt ein neues Passwort entgegen
// (POST /zugang/:ref/setzen) und schickt zur Anmeldung. Kunden werden gesiezt.
// E-699 (02.01.2027): im Rahmen „Eingang“. Die Tür geht mit: zu, halb, offen.
// ═══════════════════════════════════════════════════════════════════════════

type Lage = "pruefe" | "gueltig" | "ungueltig" | "fertig";

export default function ZugangSetzenPage() {
  const [, params] = useRoute("/zugang/:ref");
  const ref = decodeURIComponent(params?.ref || "");
  const q = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
  const exp = q.get("exp") || "";
  const e = q.get("e") || "";
  const sig = q.get("sig") || "";

  const [lage, setLage] = useState<Lage>("pruefe");
  const [grund, setGrund] = useState<string | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [zeigen, setZeigen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  useEffect(() => {
    if (!ref) { setGrund("Dieser Link ist unvollständig."); setLage("ungueltig"); return; }
    const url = `/api/fiaon/zugang/${encodeURIComponent(ref)}/pruefen?exp=${encodeURIComponent(exp)}&e=${encodeURIComponent(e)}&sig=${encodeURIComponent(sig)}`;
    fetch(url, { credentials: "include" })
      .then(async (r) => {
        const j = await r.json().catch(() => null);
        if (r.ok && j?.ok) setLage("gueltig");
        else { setGrund(j?.error || "Dieser Link ist nicht mehr gültig."); setLage("ungueltig"); }
      })
      .catch(() => { setGrund("Keine Verbindung. Bitte versuchen Sie es gleich noch einmal."); setLage("ungueltig"); });
  }, [ref, exp, e, sig]);

  const speichern = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFehler(null);
    if (pw.length < 8) { setFehler("Das Passwort braucht mindestens 8 Zeichen."); return; }
    if (pw !== pw2) { setFehler("Die beiden Eingaben stimmen nicht überein."); return; }
    setLaeuft(true);
    try {
      const r = await fetch(`/api/fiaon/zugang/${encodeURIComponent(ref)}/setzen`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exp, e, sig, passwort: pw }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) { setFehler(j?.error || "Das Passwort konnte nicht gespeichert werden."); setLaeuft(false); return; }
      setLage("fertig");
    } catch {
      setFehler("Keine Verbindung. Bitte versuchen Sie es gleich noch einmal.");
      setLaeuft(false);
    }
  };

  const gleich = pw2.length > 0 && pw === pw2;
  return (
    <Eingang titel="Passwort festlegen · FIAON" halt={lage === "fertig" ? 3 : lage === "gueltig" ? 2 : 1} sicher="Verschlüsselt übertragen">
      {lage === "pruefe" && <h1 role="status">Einen Moment, wir prüfen Ihren Link</h1>}

      {lage === "ungueltig" && (
        <div className="ein-schritt" key="ungueltig">
          <h1>Dieser Link funktioniert nicht mehr</h1>
          <p className="ein-lead">{grund}</p>
          <div className="ein-form"><a href="/passwort-vergessen" className="ein-knopf">Passwort neu setzen</a></div>
          <div className="ein-weiter"><p>Sie kennen Ihr Passwort? <a href="/login">Zur Anmeldung</a></p></div>
        </div>
      )}

      {lage === "gueltig" && (
        <form onSubmit={speichern} noValidate className="ein-schritt" key="gueltig">
          <h1>Legen Sie Ihr Passwort fest</h1>
          <p className="ein-lead">Für Ihr Konto {ref}. Mindestens 8 Zeichen.</p>
          <div className="ein-form">
            <label className="ein-feld">
              <span>Neues Passwort</span>
              <span className="ein-eingabe">
                <input type={zeigen ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={pw} onChange={(ev) => { setPw(ev.target.value); setFehler(null); }} />
                <button type="button" className="ein-zeigen" onClick={() => setZeigen((z) => !z)} aria-pressed={zeigen} aria-label={zeigen ? "Passwort verbergen" : "Passwort anzeigen"}>{zeigen ? "Verbergen" : "Anzeigen"}</button>
              </span>
            </label>
            <label className="ein-feld">
              <span>Noch einmal{gleich && <small>Stimmt überein</small>}</span>
              <input type={zeigen ? "text" : "password"} autoComplete="new-password" autoCapitalize="none" spellCheck={false} value={pw2} onChange={(ev) => { setPw2(ev.target.value); setFehler(null); }} />
            </label>
            {fehler && <p className="ein-meldung fehler" role="alert">{fehler}</p>}
            <button type="submit" disabled={laeuft} className="ein-knopf">{laeuft ? "Wird gespeichert …" : "Passwort speichern"}</button>
          </div>
        </form>
      )}

      {lage === "fertig" && (
        <div className="ein-schritt" key="fertig">
          <h1>Ihr Passwort ist gespeichert</h1>
          <p className="ein-lead">Melden Sie sich jetzt mit Ihrer E-Mail-Adresse und dem neuen Passwort an.</p>
          <div className="ein-form"><a href="/login" className="ein-knopf">Zur Anmeldung</a></div>
        </div>
      )}
    </Eingang>
  );
}

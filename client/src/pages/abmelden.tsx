// ═══════════════════════════════════════════════════════════════════════════
// ABMELDUNG VON DER LEAD-STRECKE
//
// ── HALTUNG ────────────────────────────────────────────────────────────────
// Wer hier landet, will nichts mehr hören. Diese Seite hat genau eine Aufgabe:
// das zu erledigen und ihn gehen zu lassen.
//
// Kein „Sind Sie sicher?". Kein „Vielleicht interessiert Sie stattdessen …".
// Kein Anmeldefeld. Ein Klick, eine Bestätigung, fertig.
//
// Das Feld für den Grund ist FREIWILLIG und steht NACH der Bestätigung — nicht
// davor. Es ist eine Bitte, keine Bedingung.
// Gesiezt seit dem 02.01.2027 (E-699), im gemeinsamen Rahmen „Eingang“. Die
// Seite, die der Server beim Abmeldelink je Person selbst zeichnet
// (/api/fiaon/abmelden/p/…), sagt dasselbe: server/routes/fiaon-abmelden.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { useParams } from "wouter";
import Eingang from "@/components/zugang/Eingang";

export default function AbmeldenPage(): JSX.Element {
  const { schluessel } = useParams<{ schluessel: string }>();
  const [laedt, setLaedt] = useState(true);
  const [fertig, setFertig] = useState(false);
  const [grund, setGrund] = useState("");
  const [grundGesendet, setGrundGesendet] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  // ── DIE ABMELDUNG PASSIERT SOFORT ─────────────────────────────────────
  // Nicht erst auf Knopfdruck: Der Klick im Mailprogramm WAR der Knopfdruck.
  // Wer hier eine zweite Bestätigung fordert, verliert die Leute, die die
  // Seite schließen — und sie bekommen weiter Mails, obwohl sie abbestellt
  // haben. Das ist der Fall, den es zu vermeiden gilt.
  useEffect(() => {
    let abgebrochen = false;
    (async () => {
      try {
        await fetch(`/api/fiaon/abmelden/${schluessel}`).then((r) => r.json());
        if (abgebrochen) return;
        const antwort = await fetch(`/api/fiaon/abmelden/${schluessel}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        }).then((r) => r.json());
        if (abgebrochen) return;
        if (antwort?.ok) setFertig(true);
        else setFehler(antwort?.error ?? "Der Link ließ sich nicht öffnen.");
      } catch {
        if (!abgebrochen) setFehler("Die Verbindung ist abgebrochen.");
      } finally {
        if (!abgebrochen) setLaedt(false);
      }
    })();
    return () => { abgebrochen = true; };
  }, [schluessel]);

  async function grundSenden(): Promise<void> {
    if (!grund.trim()) return;
    try {
      await fetch(`/api/fiaon/abmelden/${schluessel}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grund: grund.trim() }),
      });
      setGrundGesendet(true);
    } catch { setGrundGesendet(true); }
  }

  return (
    <Eingang titel="Abmelden · FIAON" bild="briefkasten">
      {laedt && <h1 role="status">Einen Moment, wir melden Sie ab</h1>}

      {!laedt && fehler && (
        <div className="ein-schritt">
          <h1>Das hat nicht geklappt</h1>
          <p className="ein-lead">{fehler}</p>
          <div className="ein-form">
            <button type="button" className="ein-knopf" onClick={() => window.location.reload()}>Noch einmal versuchen</button>
            <p className="ein-hinweis">Oder schreiben Sie uns an <a href="mailto:support@fiaon.com?subject=Abmelden">support@fiaon.com</a>, dann nehmen wir Sie von Hand heraus.</p>
          </div>
        </div>
      )}

      {!laedt && fertig && (
        <div className="ein-schritt">
          <h1>Sie sind abgemeldet</h1>
          <p className="ein-lead">Sie bekommen keine weiteren E-Mails von uns. Das gilt ab sofort. Kommt in den nächsten Minuten noch eine Nachricht an, war sie schon unterwegs.</p>
          <div className="ein-weiter">
            {grundGesendet ? (
              <p role="status">Danke, das hilft uns.</p>
            ) : (
              <>
                <label className="ein-feld">
                  <span>Wenn Sie mögen: Woran hat es gelegen?</span>
                  <textarea value={grund} onChange={(e) => setGrund(e.target.value)} rows={3} maxLength={500} placeholder="Zu viele Mails, kein Interesse mehr, …" />
                  <small>Freiwillig, ein Satz genügt.</small>
                </label>
                <button type="button" className="ein-knopf zweit" onClick={() => void grundSenden()} disabled={!grund.trim()}>Absenden</button>
              </>
            )}
          </div>
        </div>
      )}
    </Eingang>
  );
}

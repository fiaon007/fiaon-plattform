// ═══════════════════════════════════════════════════════════════════════════
// /app/unterschrift/:token — lesen und mit dem Finger unterschreiben, OHNE Login
// (Bauvorlage 3.8, Scheibe 5, 05.09.2026). Eigene Seite: keine Schale, keine
// Bottom-Bar. Der Link ist signiert (Modul B), 30 Tage gültig, einmalig.
//
// Ablauf: GET /api/fiaon/app/unterschrift/:token → Dokument (HTML vom eigenen
// Server), Name vorbelegt, bei der Vollmacht der Umfang als Kästchen. Der Kunde
// zeichnet auf dem Canvas, setzt das Kästchen „gelesen“, tippt „Unterschreiben
// und absenden“. POST liefert den Bestätigungssatz — und `weiterToken`, wenn
// nach der Vollmacht noch der Antrag folgt („1 von 2“ → „2 von 2“).
//
// Kein automatischer Versand: Ein Mitarbeiter versendet und quittiert. Der Text
// dazu kommt vom Server, hier steht nur die Oberfläche.
//
// E-699 (02.01.2027): im gemeinsamen Rahmen „Eingang“, ohne den Kundenbereich mitzuladen. Das Schreiben liegt als
// Blatt da, das Feld für die Unterschrift ist components/zugang/UnterschriftFeld.tsx. Abläufe und Sätze wie vorher.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Eingang from "@/components/zugang/Eingang";
import UnterschriftFeld, { SpurDerUnterschrift, type Spur } from "@/components/zugang/UnterschriftFeld";
import { feinstrich } from "@/lib/feinstrich";
import { artKlartext } from "@/lib/vorgangsarten";

async function api(pfad: string, init?: RequestInit) {
  const r = await fetch(`/api/fiaon${pfad}`, { credentials: "include", ...init });
  return { ok: r.ok, status: r.status, json: await r.json().catch(() => null) };
}

type Zustand = "offen" | "unterschrieben" | "abgelaufen" | "widerrufen" | "ungueltig";
interface UmfangOption { wert: string; text: string }
interface Dokument {
  art: string;
  titel: string;
  empfaenger: string | null;
  aktenzeichen: string | null;
  html: string;
  name: string;
  umfangOptionen: UmfangOption[];
  /** Vom Server vorbelegte Schlüssel (fehlt es, sind alle Kästchen an). */
  umfangVorbelegt: string[] | null;
  gueltigBis: string | null;
  zustand: Zustand;
  schritt: { nr: number; von: number } | null;
  vorgangId: number | null;
  weiterToken: string | null;
}

/** Der Server liefert den Umfang „mit Klartext“ — die Form kann Objekt oder Schlüssel sein; beides wird gelesen. */
function umfangLesen(roh: unknown): UmfangOption[] {
  if (!Array.isArray(roh)) return [];
  const aus: UmfangOption[] = [];
  for (let i = 0; i < roh.length; i++) {
    const o: any = roh[i];
    if (typeof o === "string") { aus.push({ wert: o, text: artKlartext(o) || o }); continue; }
    if (o && typeof o === "object") {
      const wert = String(o.wert ?? o.art ?? o.schluessel ?? o.key ?? "");
      if (!wert) continue;
      aus.push({ wert, text: String(o.text ?? o.titel ?? o.klartext ?? artKlartext(wert) ?? wert) });
    }
  }
  return aus;
}

function dokumentLesen(j: any): Dokument {
  return {
    art: String(j.art ?? "antrag"),
    titel: String(j.titel ?? ""),
    empfaenger: j.empfaenger ? String(typeof j.empfaenger === "object" ? j.empfaenger.name ?? "" : j.empfaenger) : null,
    aktenzeichen: j.aktenzeichen ? String(j.aktenzeichen) : null,
    html: String(j.html ?? ""),
    name: String(j.name ?? ""),
    umfangOptionen: umfangLesen(j.umfangOptionen),
    umfangVorbelegt: Array.isArray(j.umfangVorbelegt) ? (j.umfangVorbelegt as unknown[]).map(String) : null,
    gueltigBis: j.gueltigBis ? String(j.gueltigBis) : null,
    zustand: (["offen", "unterschrieben", "abgelaufen", "widerrufen", "ungueltig"].indexOf(j.zustand) !== -1 ? j.zustand : "ungueltig") as Zustand,
    schritt: j.schritt && Number(j.schritt.von) > 1 ? { nr: Number(j.schritt.nr), von: Number(j.schritt.von) } : null,
    vorgangId: j.vorgangId ? Number(j.vorgangId) : j.vorgang?.id ? Number(j.vorgang.id) : null,
    weiterToken: j.weiterToken ? String(j.weiterToken) : null,
  };
}

/** „Antrag auf höheren Schutzbetrag“ → „Ihr Antrag auf höheren Schutzbetrag“ statt „Ihr Antrag: Antrag auf …“. */
function ueberschrift(titel: string): string {
  if (/^(Antrag|Anschreiben)\b/.test(titel)) return `Ihr ${titel}`;
  if (/^(Kündigung|Umwandlung|Befreiung|Anfrage)\b/.test(titel)) return `Ihre ${titel}`;
  return `Ihr Antrag: ${titel}`;
}

// ── Die Seite ──────────────────────────────────────────────────────────────
export default function AppUnterschrift() {
  const [ort, navigiere] = useLocation();
  // Token aus der Adresse: /app/unterschrift/<token> — unabhängig davon, wie die Route eingehängt ist.
  const token = (() => { const m = ort.match(/\/app\/unterschrift\/([^/?#]+)/); try { return m ? decodeURIComponent(m[1]) : ""; } catch { return m ? m[1] : ""; } })();

  const [d, setD] = useState<Dokument | null>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [umfang, setUmfang] = useState<string[]>([]);
  const [gelesen, setGelesen] = useState(false);
  const [spur, setSpur] = useState<Spur | null>(null);
  const [neuAb, setNeuAb] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<{ text: string; weiterToken: string | null } | null>(null);
  const hatStriche = !!spur;

  useEffect(() => {
    setD(null); setLadeFehler(null); setErgebnis(null); setFehler(null); setGelesen(false); setSpur(null); setNeuAb((n) => n + 1);
    window.scrollTo({ top: 0 });
    if (!token) { setD({ ...dokumentLesen({}), zustand: "ungueltig" }); return; }
    let aktiv = true;
    api(`/app/unterschrift/${encodeURIComponent(token)}`).then((r) => {
      if (!aktiv) return;
      if (r.json && (r.json.ok || r.json.zustand)) {
        const dok = dokumentLesen(r.json);
        setD(dok); setName(dok.name);
        setUmfang(dok.umfangVorbelegt ? dok.umfangOptionen.map((o) => o.wert).filter((w) => dok.umfangVorbelegt!.indexOf(w) !== -1) : dok.umfangOptionen.map((o) => o.wert));
        return;
      }
      if (r.status === 404 || r.status === 410 || r.status === 400 || r.status === 403) { setD({ ...dokumentLesen(r.json ?? {}), zustand: r.status === 410 ? "abgelaufen" : "ungueltig" }); return; }
      setLadeFehler(r.json?.error || "Dieses Dokument lässt sich gerade nicht öffnen. Bitte versuchen Sie es in einem Moment noch einmal.");
    }).catch(() => { if (aktiv) setLadeFehler("Dieses Dokument lässt sich gerade nicht öffnen. Bitte prüfen Sie Ihre Verbindung und versuchen Sie es noch einmal."); });
    return () => { aktiv = false; };
  }, [token]);

  const istVollmacht = d?.art === "vollmacht";
  const bereit = !!d && d.zustand === "offen" && hatStriche && name.trim().length >= 3 && gelesen && (!istVollmacht || umfang.length > 0);

  const absenden = async () => {
    if (!d || !bereit || laeuft) return;
    const png = spur?.png() ?? null;
    if (!png) { setFehler("Bitte unterschreiben Sie zuerst auf der Fläche."); return; }
    setLaeuft(true); setFehler(null);
    try {
      const r = await api(`/app/unterschrift/${encodeURIComponent(token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signaturePng: png, name: name.trim(), umfang: istVollmacht ? umfang : undefined, gelesen: true }),
      });
      if (r.ok && r.json?.ok) {
        setErgebnis({ text: r.json.text || "Unterschrieben. Ein Mitarbeiter versendet den Antrag und bestätigt den Versand unter Vorgänge.", weiterToken: r.json.weiterToken ? String(r.json.weiterToken) : null });
        if (r.json.vorgangId && d) setD({ ...d, vorgangId: Number(r.json.vorgangId) });
        window.scrollTo({ top: 0 });
      } else if (r.json?.zustand === "offen" && r.json?.weiterToken) {
        // 409 vom Server: Für diesen Antrag fehlt noch die Vollmacht — zuerst dorthin (Schritt 1 von 2).
        setFehler(null);
        navigiere(`/app/unterschrift/${encodeURIComponent(String(r.json.weiterToken))}`);
      } else if (r.json?.zustand && r.json.zustand !== "offen") {
        // 409 (schon unterschrieben / zurückgezogen) oder 410 (abgelaufen): die Seite zeigt den Zustand.
        setD({ ...d, zustand: r.json.zustand as Zustand });
        window.scrollTo({ top: 0 });
      } else {
        setFehler(r.json?.error || "Ihre Unterschrift konnte nicht gespeichert werden. Bitte versuchen Sie es noch einmal – nichts ist verloren gegangen.");
      }
    } catch {
      setFehler("Ihre Unterschrift konnte nicht gespeichert werden. Bitte versuchen Sie es noch einmal – nichts ist verloren gegangen.");
    }
    setLaeuft(false);
  };

  const zielBereich = d?.vorgangId ? `/app/vorgaenge/${d.vorgangId}` : "/app/vorgaenge";
  const titel = d ? (istVollmacht ? "Ihre Vollmacht" : ueberschrift(d.titel || artKlartext(d.art))) : "";
  const offen = !!d && !ergebnis && d.zustand === "offen";
  // Folgen mehrere Anfragen (Selbstauskunft an jede Auskunftei), zählt die Kette sie alle: „Schritt 3 von 4“.
  const schrittSatz = istVollmacht
    ? (d?.schritt && d.schritt.von > 2 ? "Zuerst die Vollmacht, danach die Anfragen selbst – jede mit Ihrer Unterschrift." : "Zuerst die Vollmacht, danach der Antrag selbst – beides mit Ihrer Unterschrift.")
    : (d?.schritt && d.schritt.von > 2 ? "Jede Anfrage braucht Ihre Unterschrift." : "Die Vollmacht ist da. Jetzt folgt der Antrag selbst.");
  // Was noch fehlt, in der Reihenfolge der Felder.
  const fehlt = [
    istVollmacht && umfang.length === 0 ? "Wählen Sie mindestens einen Punkt für den Umfang." : "",
    name.trim().length < 3 ? "Tragen Sie Ihren Namen ein." : "",
    !hatStriche ? "Unterschreiben Sie auf der Fläche." : "",
    !gelesen ? (istVollmacht ? "Bestätigen Sie, dass Sie die Vollmacht gelesen haben." : "Bestätigen Sie, dass Sie das Schreiben gelesen haben.") : "",
  ].filter(Boolean).join(" ");

  return (
    <Eingang breit titel="Unterschreiben · FIAON" heim="/app" bild={ergebnis ? "siegel" : "tisch"} sicher="Verschlüsselt übertragen, nur für Ihre Akte bei FIAON" klasse="unr">
      {ladeFehler && (
        <div className="ein-schritt" key="fehler" role="alert">
          <h1>Das Dokument öffnet sich gerade nicht</h1>
          <p className="ein-lead">{ladeFehler}</p>
          <div className="ein-form unr-form"><button type="button" className="ein-knopf" onClick={() => window.location.reload()}>Noch einmal</button></div>
        </div>
      )}
      {!d && !ladeFehler && (
        <div key="laedt">
          <h1 role="status">Einen Moment, Ihr Dokument öffnet sich</h1>
          <div className="unr-blatt leer" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</div>
        </div>
      )}

      {/* Bestätigung */}
      {d && ergebnis && (
        <div className="ein-schritt" key="fertig" role="status">
          <h1>{istVollmacht ? "Ihre Vollmacht ist unterschrieben" : "Ihr Antrag ist unterschrieben"}</h1>
          <p className="ein-lead">{feinstrich(ergebnis.text.replace(/^Unterschrieben\. /, ""))}</p>
          {d.aktenzeichen && <p className="unr-an"><span>Aktenzeichen {d.aktenzeichen}</span></p>}
          {spur && <SpurDerUnterschrift spur={spur} name={name.trim()} />}
          <div className="ein-form unr-form">
            {ergebnis.weiterToken ? (
              <button type="button" className="ein-knopf" onClick={() => navigiere(`/app/unterschrift/${encodeURIComponent(ergebnis.weiterToken!)}`)}>{istVollmacht ? "Weiter zum Antrag" : "Weiter zum nächsten Antrag"}</button>
            ) : <a className="ein-knopf" href={zielBereich}>Zu meinem Bereich</a>}
          </div>
        </div>
      )}

      {/* Abgelaufen · widerrufen · ungültig */}
      {d && !ergebnis && d.zustand === "abgelaufen" && <Ende titel="Dieser Link ist abgelaufen" text="Öffnen Sie den Vorgang in Ihrem Bereich – dort liegt ein neuer." ziel={zielBereich} />}
      {d && !ergebnis && d.zustand === "widerrufen" && istVollmacht && <Ende titel="Diese Vollmacht ist widerrufen" text="Sie haben die Vollmacht zurückgenommen. Für einen neuen Antrag entsteht in Ihrem Bereich ein neuer Link." ziel="/app/mehr/vollmachten" knopf="Zu meinen Vollmachten" />}
      {d && !ergebnis && d.zustand === "widerrufen" && !istVollmacht && <Ende titel="Diesen Antrag haben Sie zurückgezogen" text="Er wird nicht versendet. Der Punkt steht wieder offen auf Ihrer Liste – Sie können ihn dort neu vorbereiten." ziel={zielBereich} />}
      {d && !ergebnis && d.zustand === "ungueltig" && <Ende titel="Dieser Link ist nicht gültig" text="Bitte öffnen Sie den Vorgang in Ihrem Bereich – dort liegt der aktuelle Link." ziel="/app" />}

      {/* Offen oder bereits unterschrieben: Dokument sichtbar */}
      {d && !ergebnis && (d.zustand === "offen" || d.zustand === "unterschrieben") && (
        <div className="ein-schritt" key={`blatt-${token}`}>
          <h1>{feinstrich(titel)}</h1>
          {offen && d.schritt && (
            <p className="ein-lead">Schritt {d.schritt.nr} von {d.schritt.von}. {schrittSatz}</p>
          )}
          {(d.empfaenger || d.aktenzeichen) && <p className="unr-an">{d.empfaenger && <span>An {d.empfaenger}</span>}{d.aktenzeichen && <span>Aktenzeichen {d.aktenzeichen}</span>}</p>}
          {d.zustand === "unterschrieben" && (
            <p className="ein-meldung gut" role="status">{istVollmacht ? "Diese Vollmacht ist bereits unterschrieben." : "Dieser Antrag ist bereits unterschrieben."} Das Dokument sehen Sie hier weiterhin; den Stand finden Sie in Ihrem Bereich unter Vorgänge.</p>
          )}

          <article className="unr-blatt" aria-label={titel} dangerouslySetInnerHTML={{ __html: d.html }} />

          {istVollmacht && (
            <>
              <h2>Umfang der Vollmacht</h2>
              <p>Für welche Erklärungen FIAON die Übermittlung übernehmen darf. Wählen Sie ab, was nicht dazugehören soll.</p>
              {d.umfangOptionen.length > 0 ? (
                <div className="unr-umfang">
                  {d.umfangOptionen.map((o) => (
                    <label key={o.wert} className="ein-haken">
                      <input type="checkbox" checked={umfang.indexOf(o.wert) !== -1} disabled={!offen} onChange={(e) => setUmfang(e.target.checked ? [...umfang.filter((u) => u !== o.wert), o.wert] : umfang.filter((u) => u !== o.wert))} />
                      <span>{o.text}</span>
                    </label>
                  ))}
                </div>
              ) : <p className="ein-hinweis">Der Umfang steht im Dokument oben.</p>}
              <p className="ein-hinweis">{d.gueltigBis ? `Gültig bis ${d.gueltigBis}. ` : ""}Sie können die Vollmacht jederzeit unter Mehr › Vollmachten widerrufen.</p>
            </>
          )}

          {offen && (
            <>
              <h2>Ihre Unterschrift</h2>
              <div className="ein-form unr-form">
                <label className="ein-feld">
                  <span>Ihr Name in Druckschrift</span>
                  <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={120} inputMode="text" />
                </label>
                <UnterschriftFeld name="Unterschrift" hinweis="Hier unterschreiben" leer="Die Fläche ist noch leer." gesetzt="Ihre Unterschrift ist gesetzt." gesperrt={laeuft} neuAb={neuAb} onAenderung={setSpur} />
                <label className="ein-haken">
                  <input type="checkbox" checked={gelesen} onChange={(e) => setGelesen(e.target.checked)} />
                  <span>{istVollmacht ? "Ich habe die Vollmacht gelesen." : "Ich habe das Schreiben gelesen."}</span>
                </label>
                {fehler && <p className="ein-meldung fehler" role="alert">{fehler}</p>}
                <button type="button" className="ein-knopf" disabled={!bereit || laeuft} onClick={absenden}>{laeuft ? "Wird gespeichert …" : "Unterschreiben und absenden"}</button>
                <p className="unr-fehlt">
                  {bereit ? (istVollmacht
                    ? "Mit dem Antippen wird Ihre Unterschrift mit Datum und Uhrzeit gespeichert. Die Vollmacht liegt dann in Ihrer Akte; danach folgt Ihr Antrag."
                    : "Mit dem Antippen wird Ihre Unterschrift mit Datum und Uhrzeit gespeichert. Ein Mitarbeiter versendet danach und bestätigt den Versand unter Vorgänge.") : fehlt}
                </p>
              </div>
            </>
          )}
          {d.zustand === "unterschrieben" && <div className="ein-form unr-form"><a className="ein-knopf zweit" href={zielBereich}>Zu meinem Bereich</a></div>}
        </div>
      )}
    </Eingang>
  );
}

function Ende({ titel, text, ziel, knopf = "Zu meinem Bereich" }: { titel: string; text: string; ziel: string; knopf?: string }) {
  return (
    <div className="ein-schritt">
      <h1>{titel}</h1>
      <p className="ein-lead">{text}</p>
      <div className="ein-form unr-form"><a className="ein-knopf" href={ziel}>{knopf}</a></div>
    </div>
  );
}

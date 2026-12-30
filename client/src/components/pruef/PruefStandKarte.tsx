// E-672 (30.12.2026): „So weit ist der Kunde“ — dieselbe Anzeige in „Offene Angebote“, auf der Firmenkarte und im Chefbüro.
// Der Stand kommt fertig vom Server (server/lib/fiaon-pruef-stand.ts, fortschrittFuer): derselbe Schritt wie auf der Kundenseite und in der Mail.
// „Prüfung fertigstellen“ öffnet die Prüfung genau an dieser Stelle; ausfüllen geht gemeinsam, unterschreiben kann nur der Kunde.
import { useState } from "react";
import { PRUEF_WEG, pruefSchrittText, type PruefFortschritt } from "@shared/fiaon-pruef-stand";
import "@/styles/pruef-stand-karte.css";

const TZ = "Europe/Berlin";
function wann(iso: string): string {
  const d = new Date(iso), tag = (x: Date) => new Intl.DateTimeFormat("de-DE", { timeZone: TZ, day: "2-digit", month: "2-digit" }).format(x);
  const uhr = new Intl.DateTimeFormat("de-DE", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d);
  return tag(d) === tag(new Date()) ? `heute um ${uhr} Uhr` : `am ${tag(d)} um ${uhr} Uhr`;
}
/** Der Kurzsatz für Listenzeilen: „Schritt 9 von 10 · Unterschrift fehlt“. */
export const pruefStandKurz = (f: PruefFortschritt): string =>
  !f.begonnen ? (f.zuletztAm ? "Angesehen, noch nicht begonnen" : "Noch nicht geöffnet") : f.schritt === "unterschrift" ? "Nur die Unterschrift fehlt" : `Schritt ${f.nr} von ${f.von}: ${f.schrittText}`;

export function PruefStandKarte({ f, name, titel = "So weit ist der Kunde" }: { f: PruefFortschritt; name?: string; titel?: string }) {
  const [kopiert, setKopiert] = useState<"ja" | "nein" | null>(null);
  const weg = PRUEF_WEG[f.art];
  const kopieren = async () => {
    try { await navigator.clipboard.writeText(f.link!); setKopiert("ja"); } catch { setKopiert("nein"); }
    window.setTimeout(() => setKopiert(null), 4000);
  };
  return (
    <section className="psk" aria-label={titel} data-fiaon="pruef-fortschritt" data-schritt={f.schritt}>
      <header><h3>{titel}</h3>{f.gerade && <span className="psk-live"><i aria-hidden="true" />gerade auf der Seite</span>}</header>
      <p className="psk-stand">{!f.begonnen ? pruefStandKurz(f) : <><b>{f.schritt === "unterschrift" ? "Nur die Unterschrift fehlt" : f.schrittText}</b> · Schritt {f.nr} von {f.von}</>}</p>
      <ol className="psk-weg" aria-hidden="true">{weg.map((s, i) => <li key={s} className={!f.begonnen || i + 1 > f.nr ? "" : i + 1 === f.nr ? "jetzt" : "da"} title={pruefSchrittText(s, f.art)} />)}</ol>
      {f.begonnen && f.fehlt.length > 1 && <p className="psk-leise">Danach: {f.fehlt.slice(1, 4).join(", ")}{f.fehlt.length > 5 ? " und weiter bis zur Unterschrift" : f.fehlt.length === 5 ? `, ${f.fehlt[4]}` : ""}.</p>}
      <p className="psk-leise">{f.zuletztAm ? `Zuletzt auf der Seite ${wann(f.zuletztAm)}.` : f.begonnen ? `${name ?? "Der Kunde"} war selbst noch nicht auf der Seite.` : `${name ?? "Der Kunde"} hat die Prüfung noch nicht geöffnet.`}{f.mailAm ? ` Erinnert ${wann(f.mailAm)}.` : ""}</p>
      {f.link ? (
        <div className="psk-knoepfe">
          <a href={f.link} target="_blank" rel="noreferrer" data-fiaon="pruef-fertigstellen">Prüfung fertigstellen</a>
          <button type="button" onClick={() => void kopieren()} data-fiaon="pruef-link-kopieren">{kopiert === "ja" ? "Link ist kopiert" : "Link kopieren"}</button>
        </div>
      ) : <p className="psk-leise">Die Reservierung ist abgelaufen. Über seinen Link öffnet der Kunde die Prüfung selbst wieder.</p>}
      {kopiert === "nein" && f.link && <p className="psk-leise psk-link">{f.link}</p>}
      {f.link && <p className="psk-leise">Beide Wege öffnen genau diese Stelle, alles Eingetragene ist da. Unterschreiben kann nur der Kunde selbst.</p>}
    </section>
  );
}

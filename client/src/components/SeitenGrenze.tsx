// ═══════════════════════════════════════════════════════════════════════════
// KOMMT EINE SEITE NICHT AN, STEHT DA EIN SATZ UND EIN KNOPF, NIE EINE WEISSE SEITE (02.01.2027, E-699)
//
// Ausfall:  Reißt das Netz ab, während eine Seite ihren Teil nachlädt, lädt main.tsx bis zu dreimal frisch (E-291). Half auch das nicht,
//           nahm React die ganze Anwendung vom Bildschirm: weiß, ohne ein Wort.
// Jetzt:    Diese Grenze fängt NUR Ladefehler. Alle anderen Fehler gehen weiter wie bisher (nichts wird verschluckt). Der nächste
//           Seitenwechsel beginnt wieder sauber.
// ═══════════════════════════════════════════════════════════════════════════
import { Component, type ReactNode } from "react";

/** Die Meldungen von Chrome, Safari, Firefox und Vite, wenn eine Datei nicht ankommt. */
export const LADEFEHLER = /dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading (?:CSS )?chunk/i;

export class SeitenGrenze extends Component<{ pfad: string; children: ReactNode; ersatz: ReactNode }, { fehler: unknown }> {
  state: { fehler: unknown } = { fehler: null };
  static getDerivedStateFromError(fehler: unknown) { return { fehler: fehler ?? new Error("unbekannt") }; }
  componentDidUpdate(vorher: { pfad: string }) { if (vorher.pfad !== this.props.pfad && this.state.fehler) this.setState({ fehler: null }); }
  render() {
    const { fehler } = this.state;
    if (!fehler) return this.props.children;
    if (LADEFEHLER.test(String((fehler as { message?: unknown }).message ?? fehler))) return this.props.ersatz;
    throw fehler;
  }
}

/** Der Satz und der Knopf. `davor` nimmt den Ladebildschirm weg (StartbuehneWeg in App.tsx). */
export function SeiteKamNicht({ en, davor }: { en: boolean; davor?: ReactNode }) {
  return (
    <div role="alert" style={{ minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", gap: 20, padding: 24, textAlign: "center", background: "#f5f9ff", color: "#0c1a2e", font: '400 1rem/1.6 "FIAON Inter", "FIAON Ersatz", "FIAON Ersatz Android", "Inter", system-ui, sans-serif' }}>
      {davor}
      <p style={{ margin: 0, maxWidth: 420, fontSize: "1.25rem", lineHeight: 1.4 }}>{en ? "The connection dropped while this page was loading." : "Die Verbindung ist beim Laden der Seite abgerissen."}</p>
      <button type="button" onClick={() => window.location.reload()} style={{ minHeight: 48, padding: "0 24px", border: 0, borderRadius: 999, background: "#1d4ed8", color: "#fff", font: "inherit", fontWeight: 500, cursor: "pointer" }}>{en ? "Load the page again" : "Seite neu laden"}</button>
    </div>
  );
}

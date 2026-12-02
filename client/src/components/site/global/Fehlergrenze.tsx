// ═══════════════════════════════════════════════════════════════════════════
// FEHLERGRENZE FÜR NACHGELADENE TEILE (E-542, Hero, 02.12.2026)
//
// Ausfall (gefunden mit bau/hero-pruefung/ausfall.cjs): Kam der Bündel-Teil des zweiten Akts nie an (404, Netz weg), nahm React
// die GANZE Startseite vom Bildschirm — eine weiße Seite. Ein Fehler beim Nachladen wandert sonst bis zur Wurzel.
// Fix: Jeder nachgeladene Teil steht in dieser Grenze. Fällt er aus, steht an seiner Stelle der Ersatz; alles andere bleibt.
// ═══════════════════════════════════════════════════════════════════════════
import { Component, type ReactNode } from "react";

export class Fehlergrenze extends Component<{ children: ReactNode; ersatz?: ReactNode; beiFehler?: () => void }, { kaputt: boolean }> {
  state = { kaputt: false };
  static getDerivedStateFromError() { return { kaputt: true }; }
  componentDidCatch() { this.props.beiFehler?.(); }
  render() { return this.state.kaputt ? this.props.ersatz ?? null : this.props.children; }
}

// ═══════════════════════════════════════════════════════════════════════════
// WERKZEUG (GERÜST, E-530): Welche US-Steuernummer: EIN, ITIN oder SSN, mit Formatprüfung (Themenliste Nr. 4)
//
// Diese Datei füllt der Autor des Ratgebers. Bis dahin ist sie ein Entwurf: Sie steht im Verzeichnis
// (werkzeuge/index.ts), damit die Seite schon `rechner: "us-steuernummer"` tragen kann, aber kein Prüfstand hält eine
// Seite mit einem Entwurf für fertig. Muster: ./delaware-franchise-tax.ts — Anleitung: ./kern.ts (Kopf).
// Den Schlüssel "us-steuernummer" nicht ändern (Dateiname, Verzeichnis und Baustein hängen daran).
// ═══════════════════════════════════════════════════════════════════════════
import { werkzeugEntwurf } from "./kern";

export const WERKZEUG = werkzeugEntwurf("us-steuernummer");

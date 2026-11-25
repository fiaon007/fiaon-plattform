// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DIE TEXTE ALLER WERKZEUG-BEISPIELE FÜR DIE WORTWAND (25.11.2026, E-530)
//
// Nur für Prüfstände: pruef-global-leitfaden liest die Exporte jeder Datei in shared/fiaon-global-seiten (auch in
// Unterordnern) und findet diese Datei von selbst. Keine Laufzeitdatei (Browser, Server, Vorrenderer) importiert sie —
// deshalb darf hier beim Import gerechnet werden. Wirft das rechne eines Werkzeugs bei einem Beispiel, fehlen nur
// dessen Texte; den Fehler meldet pruef-werkzeuge (auch über pruef-global-seiten §15).
// Die Feld- und Optionswörter liest die Wand in den Modulen selbst (Export WERKZEUG je Datei).
// ═══════════════════════════════════════════════════════════════════════════
import { WERKZEUGE, werkzeugKeys, ergebnisTexte, type WerkzeugSprache } from "./index";

/** Die Ergebnistexte aller Werkzeuge in beiden Sprachen (Vorgabe und alle Beispiele). */
export const WERKZEUG_ERGEBNISSE: Record<string, { de: string[]; en: string[] }> = Object.fromEntries(
  werkzeugKeys().map((k) => {
    const w = WERKZEUGE[k];
    const je = (sp: WerkzeugSprache) => Array.from(new Set([w.vorgabe, ...w.beispiele].flatMap((e) => {
      try { return ergebnisTexte(w.rechne(e, sp), sp); } catch { return []; }
    })));
    return [k, { de: je("de"), en: je("en") }];
  }),
);

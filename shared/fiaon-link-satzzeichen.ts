// ═══════════════════════════════════════════════════════════════════════════
// EIN LINK MIT EINEM SATZZEICHEN AM ENDE (21.12.2026)
//
// Ein Kunde landete dreimal auf „Diese Seite existiert nicht“: In einer Mail stand der Login-Link in Klammern, und das Mailprogramm nahm
// die Klammer mit in die Adresse („/business/login)“). Verschickte Mails lassen sich nicht ändern, der Weg dorthin schon.
// Dasselbe passiert mit Punkt, Komma und Anführungszeichen am Satzende. Rein: kein Netz, keine Datenbank.
// ═══════════════════════════════════════════════════════════════════════════
const AM_ENDE = /[)\].,;:!?"'„“”‚‘’«»<>]+$/;

/** Der Pfad ohne Satzzeichen am Ende, oder null, wenn nichts zu berichtigen ist. Nur Seiten: nie /api, nie /assets, nie eine fremde Adresse. */
export function pfadOhneSatzzeichen(pfadRoh: unknown): string | null {
  const roh = String(pfadRoh ?? "");
  if (!roh.startsWith("/") || roh.startsWith("//") || /^\/(api|assets)(\/|$)/i.test(roh)) return null;
  let pfad: string;
  try { pfad = decodeURIComponent(roh); } catch { return null; }
  // Nach dem Entschlüsseln noch einmal: „/%2Ffremd.de)“ dürfte sonst auf eine fremde Seite führen. Rückstriche und Steuerzeichen nie.
  if (pfad.startsWith("//") || /[\\\u0000-\u001f]/.test(pfad)) return null;
  const neu = pfad.replace(AM_ENDE, "");
  if (neu === pfad || neu.length < 2) return null;
  return encodeURI(neu);
}

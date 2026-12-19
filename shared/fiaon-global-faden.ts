// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — DER NACHRICHTEN-FADEN IM PORTAL: „… IST DEM CHAT BEIGETRETEN“ UND FETTE WÖRTER (E-604, 19.12.2026)
//
// Justin (19.12.2026, Antwort an einen Klienten, der seine Ansprechpartnerin angeschrieben hatte): „es soll dann sowas
// stehen wie ‚Justin Schwarzott ist diesem Chat beigetreten‘ und dann meine Antwort … es muss perfekt formatiert sein!“
//
// ── WAS HIER STEHT (rein, kein Netz, keine Datenbank) ──────────────────────
//   · fadenBeitritte: vor welcher Nachricht die Zeile „Name ist dem Chat beigetreten“ steht — vor der ERSTEN Nachricht
//     jeder Person von FIAON, die NICHT die im Portal genannte Ansprechperson ist. Die Ansprechperson „gehört“ zum Faden
//     (sie steht oben im Portal), alle anderen kommen dazu. Keine neue Spalte: die Zeile ergibt sich aus Autor + Reihenfolge,
//     gilt also auch für ältere Fäden.
//   · textTeile: **so** wird in Nachrichten von FIAON fett. Nur dieses eine Zeichen-Paar, nichts sonst (keine Links, kein
//     HTML) — die Oberfläche baut daraus <strong>, nie rohes HTML. Kunden-Nachrichten bleiben, wie sie geschrieben wurden.
//   · Absätze und Aufzählungen kommen weiter aus den Zeilenumbrüchen (white-space: pre-wrap in Portal und Chefbüro).
// Benutzt von: client/src/pages/global-portal.tsx (Kundensicht) und chef-global-kunden-teile.tsx (Chefbüro, „Nachrichten“).
// ═══════════════════════════════════════════════════════════════════════════

export interface FadenNachricht { id?: unknown; von?: unknown; autor?: unknown }

/** „Justin Schwarzott (Leitung)“ → „justin schwarzott“ — zum Vergleichen. */
export function fadenName(n: unknown): string {
  return String(n ?? "").replace(/\s*\((?:Leitung|Vertriebsleitung)\)\s*$/i, "").replace(/\s+/g, " ").trim().toLowerCase();
}

/** Die Nachrichten-IDs, vor denen „… ist dem Chat beigetreten“ steht, mit dem Namen, der dort steht. */
export function fadenBeitritte(liste: FadenNachricht[], ansprechperson: string | null | undefined): Map<string, string> {
  const aus = new Map<string, string>();
  const schon = new Set<string>([fadenName(ansprechperson)].filter(Boolean));
  for (const n of liste) {
    if (n.von !== "fiaon") continue;
    const roh = String(n.autor ?? "").replace(/\s*\((?:Leitung|Vertriebsleitung)\)\s*$/i, "").trim();
    const k = fadenName(roh);
    if (!k || k === "fiaon" || schon.has(k)) continue;
    schon.add(k);
    aus.set(String(n.id), roh);
  }
  return aus;
}

export function beitrittSatz(name: string, en: boolean): string {
  return en ? `${name} joined the chat` : `${name} ist dem Chat beigetreten`;
}

/** **fett** → Teile. Ein einzelnes ** ohne Partner bleibt stehen, wie es ist. */
export function textTeile(text: string): { t: string; fett: boolean }[] {
  const s = String(text ?? "");
  const aus: { t: string; fett: boolean }[] = [];
  const re = /\*\*([^*\n]+?)\*\*/g;
  let ab = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    if (m.index > ab) aus.push({ t: s.slice(ab, m.index), fett: false });
    aus.push({ t: m[1], fett: true });
    ab = m.index + m[0].length;
  }
  if (ab < s.length) aus.push({ t: s.slice(ab), fett: false });
  return aus.length ? aus : [{ t: "", fett: false }];
}

/** Für Mails, Vorschauen und Listen: die Sternchen weg, der Text bleibt. */
export function textOhneSterne(text: string): string {
  return textTeile(text).map((x) => x.t).join("");
}

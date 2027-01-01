// ═══════════════════════════════════════════════════════════════════════════
// FACHBEGRIFFE IM FLIESSTEXT VERLINKEN (27.10.2026, E-439)
//
// Die Live-Prüfung vom 27.10.2026 zählte im Fließtext der 86 Business-Seiten
// null Links: Linkkraft floss nur über Menü, Fuß, Brotkrumen und „Weiterlesen“.
// Hier steht, welcher Fachbegriff auf welche Seite zeigt. Server (Vorab-HTML)
// und Browser (global-seite.tsx) verlinken nach derselben Regel:
//   · nur das ERSTE Vorkommen eines Begriffs je Seite,
//   · höchstens SECHS Links je Seite,
//   · nie auf die eigene Seite, nie in Überschriften,
//   · Groß-/Kleinschreibung wie in der Liste (EIN ist nicht „ein“).
// Neue Seite mit eigenem Fachbegriff → Zeile hier ergänzen (deutsch und englisch).
// 25.11.2026 (E-530): fünf Begriffe der Ratgeber mit Werkzeug (Franchise Tax, Sales Tax, W-8BEN-E, ESTA, BOI) — so führen
// die bestehenden Beiträge im Fließtext auf die neuen Seiten.
// Nachbesserung nach der Schlussprüfung E-530: Ein Begriff darf ein drittes Feld tragen — ein Muster für den Satz, in dem er
// NICHT verlinkt wird. „Franchise Tax“ führt zur Delaware-Seite; im Satz „Texas erhebt eine Franchise Tax“ (laufende Kosten)
// und bei „Franchise Tax Board“ (Kalifornien) wäre der Link falsch. Dort springt er zur nächsten passenden Stelle oder entfällt.
// 13.11.2026 (E-510, Sprachleitfaden Abschnitt 10 Zeile 32): Der Eintrag für das Wort mit der Leiter (Karten) ist
// entfernt, deutsch und englisch — das Wort steht auf keiner Seite mehr und soll auch nie wieder verlinkt werden.
// 01.01.2027 (E-700): Das Hauptsuchwort als ganzer Wortlaut, oben in der Liste. „Firma in den USA gründen“ (englisch: “set up a
// company in the USA”) führt von jeder Seite auf die EINE Hauptseite dafür (/business/us-firmengruendung) — derselbe Ankertext wie
// im Verweis-Baustein (ANKER.leistung in shared/fiaon-global-seiten/e530-a2.ts). Der Eintrag greift nur, wo genau dieser Wortlaut
// im Fließtext steht. Bewusst NICHT aufgenommen: „ITIN beantragen“ — der Wortlaut steht auch in Sätzen wie „ohne ITIN beantragen
// Sie …“, dort wäre der Link falsch.
// ═══════════════════════════════════════════════════════════════════════════

/** Die Franchise Tax eines anderen Staats (Texas, Kalifornien mit dem Franchise Tax Board) ist nicht die aus Delaware. */
const ANDERER_STAAT = /Texas|Kaliforni|Californ|Tennessee|Board/;

/** Begriff → Zielseite (→ optional: Muster für den Satz, in dem er nicht verlinkt wird). Längere Begriffe zuerst. */
const BEGRIFFE: Record<"de" | "en", ([string, string] | [string, string, RegExp])[]> = {
  de: [
    ["Firma in den USA gründen", "/business/us-firmengruendung"],
    ["Registered Agent", "/business/wissen/registered-agent-adresse"],
    ["Form 5472", "/business/wissen/form-5472"],
    ["US-Geschäftskonto", "/business/us-geschaeftskonto"],
    ["Business Credit", "/business/wissen/business-credit-usa"],
    ["D-U-N-S", "/business/wissen/business-credit-usa"],
    ["Credit Score", "/business/wissen/us-bonitaet-aufbauen"],
    ["US-Funding", "/business/wissen/us-funding"],
    ["E-2-Visum", "/business/wissen/e2-visum"],
    ["Franchise Tax", "/business/wissen/delaware-franchise-tax", ANDERER_STAAT],
    ["Sales Tax", "/business/wissen/sales-tax-usa"],
    ["W-8BEN-E", "/business/wissen/w-8ben-e-formular"],
    ["ESTA", "/business/wissen/esta-geschaeftsreise-usa"],
    ["BOI", "/business/wissen/boi-meldung"],
    ["Tochtergesellschaft", "/business/tochtergesellschaft-usa"],
    ["Corporation", "/business/wissen/llc-oder-corporation"],
    ["Wyoming", "/business/wyoming"],
    ["Delaware", "/business/delaware"],
    ["Florida", "/business/florida"],
    ["ITIN", "/business/wissen/itin-beantragen"],
    ["EIN", "/business/wissen/ein-beantragen"],
  ],
  en: [
    ["set up a company in the USA", "/en/business/us-company-formation"],
    ["registered agent", "/en/business/knowledge/registered-agent-address"],
    ["Form 5472", "/en/business/knowledge/form-5472"],
    ["US business bank account", "/en/business/us-business-bank-account"],
    ["business credit", "/en/business/knowledge/us-business-credit"],
    ["D-U-N-S", "/en/business/knowledge/us-business-credit"],
    ["credit score", "/en/business/knowledge/building-us-credit"],
    ["E-2 visa", "/en/business/knowledge/e2-visa-own-us-company"],
    ["franchise tax", "/en/business/knowledge/delaware-franchise-tax", ANDERER_STAAT],
    ["sales tax", "/en/business/knowledge/us-sales-tax"],
    ["W-8BEN-E", "/en/business/knowledge/w-8ben-e-form"],
    ["ESTA", "/en/business/knowledge/esta-business-travel-usa"],
    ["BOI", "/en/business/knowledge/boi-report"],
    ["subsidiary", "/en/business/us-subsidiary"],
    ["corporation", "/en/business/knowledge/llc-vs-corporation"],
    ["Wyoming", "/en/business/wyoming"],
    ["Delaware", "/en/business/delaware"],
    ["Florida", "/en/business/florida"],
    ["ITIN", "/en/business/knowledge/applying-for-an-itin"],
    ["EIN", "/en/business/knowledge/applying-for-an-ein"],
  ],
};

export const BEGRIFFE_JE_SEITE = 6;

export type Textteil = string | { text: string; pfad: string };

/** Merkt sich je Seite, was schon verlinkt ist. Eine Instanz je Seite und Durchlauf. */
export interface BegriffStand { sprache: "de" | "en"; eigenePfad: string; vergeben: Set<string>; anzahl: number; gibtEs: (pfad: string) => boolean }

export function begriffStand(sprache: "de" | "en", eigenePfad: string, gibtEs: (pfad: string) => boolean): BegriffStand {
  return { sprache, eigenePfad, vergeben: new Set(), anzahl: 0, gibtEs };
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Zerlegt einen Absatz in Text und Links — nach den Regeln oben. Ändert `stand`. */
export function begriffeVerlinken(text: string, stand: BegriffStand): Textteil[] {
  let teile: Textteil[] = [text];
  for (const [wort, pfad, ausser] of BEGRIFFE[stand.sprache]) {
    if (stand.anzahl >= BEGRIFFE_JE_SEITE) break;
    if (stand.vergeben.has(pfad) || pfad === stand.eigenePfad || !stand.gibtEs(pfad)) continue;
    // Ganzes Wort, kein Bindestrich-Anschluss („EIN-Antrag“ zählt, „VEREIN“ nicht); englische Begriffe ohne Rücksicht auf den ersten Großbuchstaben.
    const muster = new RegExp(`(^|[^\\p{L}\\p{N}-])(${stand.sprache === "en" && /^[a-z]/.test(wort) ? `[${wort[0]}${wort[0].toUpperCase()}]${esc(wort.slice(1))}` : esc(wort)})(?![\\p{L}\\p{N}])`, "gu");
    // Der erste Treffer, dessen Satz nicht unter „ausser“ fällt (Satz = vom letzten Punkt davor bis zum nächsten danach).
    // Das Zeichen vor dem Wort wird mitgelesen und abgezogen, denn Safari vor 16.4 kennt keinen Rückblick (fiaon-saetze-teilen.ts).
    const treffer = (t: string): { ab: number; wort: string } | null => {
      muster.lastIndex = 0;
      for (let m = muster.exec(t); m; m = muster.exec(t)) {
        const fund = { ab: m.index + m[1].length, wort: m[2] };
        if (!ausser) return fund;
        const von = t.lastIndexOf(". ", fund.ab) + 1;
        const bis = t.indexOf(". ", fund.ab + fund.wort.length);
        if (!ausser.test(t.slice(von, bis < 0 ? t.length : bis))) return fund;
      }
      return null;
    };
    const neu: Textteil[] = [];
    let gefunden = false;
    for (const t of teile) {
      if (gefunden || typeof t !== "string") { neu.push(t); continue; }
      const m = treffer(t);
      if (!m) { neu.push(t); continue; }
      gefunden = true;
      if (m.ab > 0) neu.push(t.slice(0, m.ab));
      neu.push({ text: m.wort, pfad });
      if (m.ab + m.wort.length < t.length) neu.push(t.slice(m.ab + m.wort.length));
    }
    if (gefunden) { stand.vergeben.add(pfad); stand.anzahl++; teile = neu; }
  }
  return teile;
}

// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — KACHELKARTE UND NACHBARN DER 51 US-STAATEN (23.12.2026, E-629)
// Jede Kachel ist gleich groß: So ist Rhode Island genauso gut zu treffen wie Texas (auch am Handy). Lage: Spalte, Zeile.
// Nachbarn: Staaten mit gemeinsamer Landgrenze; Alaska und Hawaii haben keine — dort stehen die Staaten der Westküste.
// E-700 (01.01.2027): dazu STAAT_WEITERE (unten) — Staaten ohne gemeinsame Landgrenze, die eine Seite zusätzlich nennt.
// ═══════════════════════════════════════════════════════════════════════════

/** [Spalte 0–10, Zeile 0–7] */
export const STAAT_KACHEL: Readonly<Record<string, readonly [number, number]>> = {
  AK: [0, 0], ME: [10, 0],
  WI: [5, 1], VT: [9, 1], NH: [10, 1],
  WA: [0, 2], ID: [1, 2], MT: [2, 2], ND: [3, 2], MN: [4, 2], IL: [5, 2], MI: [6, 2], NY: [8, 2], MA: [9, 2],
  OR: [0, 3], NV: [1, 3], WY: [2, 3], SD: [3, 3], IA: [4, 3], IN: [5, 3], OH: [6, 3], PA: [7, 3], NJ: [8, 3], CT: [9, 3], RI: [10, 3],
  CA: [0, 4], UT: [1, 4], CO: [2, 4], NE: [3, 4], MO: [4, 4], KY: [5, 4], WV: [6, 4], VA: [7, 4], MD: [8, 4], DE: [9, 4],
  AZ: [1, 5], NM: [2, 5], KS: [3, 5], AR: [4, 5], TN: [5, 5], NC: [6, 5], SC: [7, 5], DC: [8, 5],
  OK: [3, 6], LA: [4, 6], MS: [5, 6], AL: [6, 6], GA: [7, 6],
  HI: [0, 7], TX: [3, 7], FL: [8, 7],
};
export const STAAT_KACHEL_SPALTEN = 11;
export const STAAT_KACHEL_ZEILEN = 8;

export const STAAT_NACHBARN: Readonly<Record<string, readonly string[]>> = {
  AL: ["FL", "GA", "MS", "TN"], AK: ["WA", "OR", "HI"], AZ: ["CA", "NV", "UT", "NM"], AR: ["LA", "MO", "MS", "OK", "TN", "TX"],
  CA: ["AZ", "NV", "OR"], CO: ["KS", "NE", "NM", "UT", "WY", "OK"], CT: ["MA", "NY", "RI"], DE: ["MD", "NJ", "PA"], DC: ["MD", "VA"],
  FL: ["AL", "GA"], GA: ["AL", "FL", "NC", "SC", "TN"], HI: ["CA", "WA", "AK"], ID: ["MT", "NV", "OR", "UT", "WA", "WY"],
  IL: ["IN", "IA", "KY", "MO", "WI"], IN: ["IL", "KY", "MI", "OH"], IA: ["IL", "MN", "MO", "NE", "SD", "WI"], KS: ["CO", "MO", "NE", "OK"],
  KY: ["IL", "IN", "MO", "OH", "TN", "VA", "WV"], LA: ["AR", "MS", "TX"], ME: ["NH"], MD: ["DE", "PA", "VA", "WV", "DC"],
  MA: ["CT", "NH", "NY", "RI", "VT"], MI: ["IN", "OH", "WI"], MN: ["IA", "ND", "SD", "WI"], MS: ["AL", "AR", "LA", "TN"],
  MO: ["AR", "IL", "IA", "KS", "KY", "NE", "OK", "TN"], MT: ["ID", "ND", "SD", "WY"], NE: ["CO", "IA", "KS", "MO", "SD", "WY"],
  NV: ["AZ", "CA", "ID", "OR", "UT"], NH: ["ME", "MA", "VT"], NJ: ["DE", "NY", "PA"], NM: ["AZ", "CO", "OK", "TX", "UT"],
  NY: ["CT", "MA", "NJ", "PA", "VT"], NC: ["GA", "SC", "TN", "VA"], ND: ["MN", "MT", "SD"], OH: ["IN", "KY", "MI", "PA", "WV"],
  OK: ["AR", "CO", "KS", "MO", "NM", "TX"], OR: ["CA", "ID", "NV", "WA"], PA: ["DE", "MD", "NJ", "NY", "OH", "WV"], RI: ["CT", "MA"],
  SC: ["GA", "NC"], SD: ["IA", "MN", "MT", "NE", "ND", "WY"], TN: ["AL", "AR", "GA", "KY", "MS", "MO", "NC", "VA"],
  TX: ["AR", "LA", "NM", "OK"], UT: ["AZ", "CO", "ID", "NV", "NM", "WY"], VT: ["MA", "NH", "NY"], VA: ["KY", "MD", "NC", "TN", "WV", "DC"],
  WA: ["ID", "OR"], WV: ["KY", "MD", "OH", "PA", "VA"], WI: ["IL", "IA", "MI", "MN"], WY: ["CO", "ID", "MT", "NE", "SD", "UT"],
};

/**
 * E-700 (01.01.2027): Staaten OHNE gemeinsame Landgrenze, die eine Staatsseite zusätzlich nennt — am Ende ihrer Liste, mit einer
 * Überschrift, die das sagt (seite.ts: „Nachbarstaaten von … und weitere Staaten im Westen / in Neuengland“).
 * Ausfall: Auf Alaska, Hawaii und Maine führten je nur zwei Seiten (die Übersicht und ein Staat). Ursache: Alaska und Hawaii
 * haben keinen Nachbarn, Maine nur New Hampshire. Fix: Die Staaten der Westküste nennen Alaska und Hawaii, Massachusetts und
 * Vermont nennen Maine (alle drei in Neuengland), und Maine nennt die beiden zurück. STAAT_NACHBARN bleibt die reine Grenz-Tabelle.
 */
export const STAAT_WEITERE: Readonly<Record<string, { codes: readonly string[]; region: "westen" | "neuengland" }>> = {
  CA: { codes: ["HI"], region: "westen" }, OR: { codes: ["AK"], region: "westen" }, WA: { codes: ["AK", "HI"], region: "westen" },
  ME: { codes: ["MA", "VT"], region: "neuengland" }, MA: { codes: ["ME"], region: "neuengland" }, VT: { codes: ["ME"], region: "neuengland" },
};

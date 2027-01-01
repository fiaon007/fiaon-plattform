// ═══════════════════════════════════════════════════════════════════════════
// WELCHER GEGENSTAND ZU WELCHEM RATGEBER-BEITRAG GEHÖRT (E-699, 01.01.2027)
//
// Vorher lag hinter jedem der rund neunzig Beiträge dasselbe Bild. Jetzt zeigt der Beitrag, wovon er handelt: der Mahnbescheid den gelben
// Umschlag, die Löschfrist den Kalender, die Wohnung die Schlüssel. Erst entscheidet das Wort in der Adresse, sonst die Rubrik.
// Ein neuer Beitrag bekommt sein Bild damit von selbst. Motive: components/site/privat/LichtBild.tsx
// ═══════════════════════════════════════════════════════════════════════════
import type { Motiv } from "@/components/site/privat/LichtBild";

const NACH_WORT: [RegExp, Motiv][] = [
  [/mahnbescheid|pfaendung|gerichtsvollzieher|vermoegensauskunft/, "gelb"],
  [/verjaehr|loeschfrist|\d+-tage|fuenf-jahre|restschuldbefreiung/, "kalender"],
  [/handy|mobilfunk/, "telefon"],
  [/stromvertrag/, "lampe"],
  [/wohnung|vermieter|umzug|girokonto|basiskonto/, "schluessel"],
  [/kreditkarte/, "karte"],
  [/loeschen|loeschantrag|berichtigen|ombudsmann|beschwerde/, "antrag"],
  [/urteil|bgh|eugh|ogh|aufsicht|recht-auf|rechte|13a-rdg|kreditwuerdigkeitspruefung/, "buecher"],
  [/score|scoring|anfrage/, "lineal"],
  [/datenkopie|selbstauskunft|auskunft/, "auskunft-klar"],
  [/archivdaten|schuldnerverzeichnis|betreibungsauszug/, "archiv"],
  [/ratenplan|ratenzahlung|vergleich|lawine|priorisieren/, "plan"],
  [/inkasso|mahn|rundfunkbeitrag/, "brief"],
  [/dispo|rueckstand|rahmenkredit|im-minus|kontoauszug/, "auszug"],
  [/kredit|ratenkauf|insolvenz|konkurs|schulden/, "muenzen"],
];
const NACH_RUBRIK: Record<string, Motiv> = { eintraege: "auskunft-strich", score: "lineal", inkasso: "brief", grundlagen: "kartei", at: "oesterreich", ch: "schweiz", karte: "karte", kredit: "muenzen", auskunft: "auskunft-klar", firmen: "ordner", business: "ordner" };

export function motivZuBeitrag(slug: string, rubrik: string): Motiv {
  return NACH_WORT.find(([wort]) => wort.test(slug))?.[1] ?? NACH_RUBRIK[rubrik] ?? "kartei";
}

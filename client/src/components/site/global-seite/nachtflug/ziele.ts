// ═══════════════════════════════════════════════════════════════════════════
// WO DER NACHTFLUG LANDET (E-699, 01.01.2027)
//
// Der Schluss jeder Unterseite zeigt denselben Flug wie ihr Kopf: Start und Ziel kommen aus dem Auftaktplan der Seite. Auf den 48 Seiten zu
// den Bundesstaaten landet er in der Hauptstadt des Staates. Hawaii und Alaska liegen außerhalb der Karte: Dort landet er mitten im Land.
// ═══════════════════════════════════════════════════════════════════════════
import type { AuftaktSzene } from "@/components/site/global/auftakt/typen";
import { ORTE } from "@/components/site/global/karte/orte";
import type { LonLat } from "@/components/site/global/karte/projektion";
import { AUFTAKT_BUEHNE_WOERTER } from "@/i18n/global-auftakt-buehne";
import { KARTEN_WOERTER, UEBERFAHRT_STAATEN } from "@shared/fiaon-global-ueberfahrt";
import { staatAusPfad, staatKurzname } from "@shared/fiaon-global-seiten/us-staaten/liste";

/** Hauptstädte (Länge, Breite). Delaware, Florida und Wyoming stehen im Auftaktplan. */
const HAUPTSTADT: Readonly<Record<string, LonLat>> = {
  AL: [-86.3, 32.38], AZ: [-112.07, 33.45], AR: [-92.29, 34.75], CA: [-121.49, 38.58], CO: [-104.99, 39.74], CT: [-72.68, 41.76], GA: [-84.39, 33.75], ID: [-116.2, 43.62],
  IL: [-89.65, 39.8], IN: [-86.16, 39.77], IA: [-93.62, 41.59], KS: [-95.68, 39.05], KY: [-84.87, 38.2], LA: [-91.19, 30.45], ME: [-69.78, 44.31], MD: [-76.49, 38.98],
  MA: [-71.06, 42.36], MI: [-84.56, 42.73], MN: [-93.09, 44.95], MS: [-90.18, 32.3], MO: [-92.17, 38.58], MT: [-112.04, 46.59], NE: [-96.7, 40.81], NV: [-119.77, 39.16],
  NH: [-71.54, 43.21], NJ: [-74.77, 40.22], NM: [-105.94, 35.69], NY: [-73.76, 42.65], NC: [-78.64, 35.78], ND: [-100.78, 46.81], OH: [-83, 39.96], OK: [-97.52, 35.47],
  OR: [-123.04, 44.94], PA: [-76.88, 40.27], RI: [-71.41, 41.82], SC: [-81.03, 34], SD: [-100.35, 44.37], TN: [-86.78, 36.16], TX: [-97.74, 30.27], UT: [-111.89, 40.76],
  VT: [-72.58, 44.26], VA: [-77.44, 37.54], WA: [-122.9, 47.04], WV: [-81.63, 38.35], WI: [-89.4, 43.07], DC: [-77.04, 38.91],
};

export interface NachtPlan { von: LonLat; vonName: string; nach: LonLat; nachName: string; /** Wessen Lichter gehen bei der Landung an? */ ufer: "amerika" | "britannien" }

/** Start und Ziel der Seite — ohne Szene (Seiten ohne eigenen Auftakt) der Flug von Frankfurt nach Delaware. */
export function nachtPlan(pfad: string, sp: "de" | "en", szene: AuftaktSzene | null): NachtPlan {
  const K = KARTEN_WOERTER[sp].orte;
  const start = szene?.start === "ch" ? "zuerich" : szene?.start === "at" ? "wien" : "frankfurt";
  const von = { von: ORTE[start] as LonLat, vonName: K[start] };
  const usa = { nach: [-97.2, 39.4] as LonLat, nachName: AUFTAKT_BUEHNE_WOERTER[sp].laender.usa, ufer: "amerika" as const };
  const staat = staatAusPfad(pfad)?.staat;
  if (staat) return { ...von, ...(HAUPTSTADT[staat.code] ? { nach: HAUPTSTADT[staat.code], nachName: staatKurzname(staat, sp), ufer: "amerika" as const } : usa) };
  switch (szene?.ziel) {
    case "florida": return { ...von, nach: ORTE.florida, nachName: UEBERFAHRT_STAATEN.florida.name, ufer: "amerika" };
    case "wyoming": return { ...von, nach: ORTE.cheyenne, nachName: UEBERFAHRT_STAATEN.wyoming.name, ufer: "amerika" };
    case "miami": return { ...von, nach: ORTE.miami, nachName: K.miami, ufer: "amerika" };
    case "london": return { ...von, nach: ORTE.london, nachName: K.london, ufer: "britannien" };
    case "usa": return { ...von, ...usa };
    default: return { ...von, nach: ORTE.dover, nachName: UEBERFAHRT_STAATEN.delaware.name, ufer: "amerika" };
  }
}

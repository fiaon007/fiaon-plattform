// ═══════════════════════════════════════════════════════════════════════════
// E-672 (30.12.2026): AUTOMATISCH SPEICHERN — jede Eingabe, jeder Klick, jeder Schritt der Prüfung
//
// Der Kunde drückt nie „Speichern“. Die Seite vergleicht jeden Abschnitt mit dem, was der Server schon hat, und schickt nur, was sich geändert
// hat: eine knappe Sekunde nach der letzten Taste, sofort beim Schrittwechsel und beim Verlassen (sendBeacon, das kommt auch beim Schließen an).
// Immer nur eine Meldung unterwegs; was nicht ankam, geht mit der nächsten mit. Gegenstück: server/lib/fiaon-pruef-stand.ts.
// NIE dabei: der Code aus der SMS, die Unterschrift, „sofort beginnen“.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import type { PruefEntwurf, PruefSchritt, PruefStandArt } from "@shared/fiaon-pruef-stand";

const RUHE_MS = 700, NOCHMAL_MS = 8_000;
const tabNummer = () => { try { if ("randomUUID" in crypto) return crypto.randomUUID(); } catch { /* unten */ } return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`; };
type Teile = Record<string, string>;
const teileAus = (e: PruefEntwurf): Teile => Object.fromEntries(Object.entries(e).filter(([, v]) => v !== undefined).map(([k, v]) => [k, JSON.stringify(v)]));

export type SpeicherStand = "ruhig" | "gespeichert" | "offen";
export function usePruefStand(o: {
  token: string; art: PruefStandArt; schritt: PruefSchritt; entwurf: PruefEntwurf; aktiv: boolean; falle?: string;
  /** Eine Prüfung läuft gerade: Der Server setzt den nächsten Schritt selbst, die Seite meldet so lange keinen. */
  pause?: boolean;
  /** Diese Abschnitte kennt der Server noch nicht (Browser-Speicher von vor E-672) — sie gehen gleich mit. */
  neu?: readonly (keyof PruefEntwurf)[];
}): SpeicherStand {
  const [stand, setStand] = useState<SpeicherStand>("ruhig");
  const jetzt = useRef(o); jetzt.current = o;
  const teile = teileAus(o.entwurf);
  // Ausgangspunkt ist das erste fertige Bild: Nur ansehen meldet nichts.
  const da = useRef<Teile>({}), schrittDa = useRef<PruefSchritt | null>(null), bereit = useRef(false);
  if (!bereit.current) { da.current = { ...teile }; for (const k of o.neu ?? []) delete da.current[k]; schrittDa.current = o.neu?.length ? null : o.schritt; }
  useEffect(() => { bereit.current = true; }, []);
  const fehlt = useRef(0);
  const tab = useRef(""), nr = useRef(0), unterwegs = useRef(false), aus = useRef(false), uhr = useRef<number | null>(null);
  if (!tab.current) tab.current = tabNummer();

  /** Was der Server noch nicht hat. */
  const offen = () => {
    const x = jetzt.current, t = teileAus(x.entwurf), neu: Teile = {};
    for (const [k, v] of Object.entries(t)) if (da.current[k] !== v) neu[k] = v;
    const inhalt = Object.keys(neu).length > 0, schritt = !x.pause && x.schritt !== "start" && (inhalt || x.schritt !== schrittDa.current) ? x.schritt : null;
    return { neu, schritt, leer: !inhalt && !schritt };
  };
  const body = (p: ReturnType<typeof offen>, ende: boolean) => JSON.stringify({
    tab: tab.current, nr: ++nr.current, art: jetzt.current.art, falle: jetzt.current.falle ?? "", ende, ...(p.schritt ? { schritt: p.schritt } : {}),
    entwurf: Object.fromEntries(Object.entries(p.neu).map(([k, v]) => [k, JSON.parse(v)])),
  });
  const url = () => `/api/fiaon/global/angebot/${encodeURIComponent(jetzt.current.token)}/stand`;
  const spaeter = (ms: number) => { if (uhr.current) window.clearTimeout(uhr.current); uhr.current = window.setTimeout(() => void senden(), ms); };
  const senden = async () => {
    if (uhr.current) { window.clearTimeout(uhr.current); uhr.current = null; }
    if (!jetzt.current.aktiv || jetzt.current.pause || aus.current || unterwegs.current) return;
    const p = offen(); if (p.leer) return;
    unterwegs.current = true;
    let weiter = 0;
    try {
      const r = await fetch(url(), { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: body(p, false), keepalive: true });
      const j = await r.json().catch(() => null);
      if (r.ok && j?.ok) { Object.assign(da.current, p.neu); if (p.schritt) schrittDa.current = p.schritt; fehlt.current = 0; setStand("gespeichert"); weiter = 1; }
      else if ((r.ok && j && j.grund !== "bremse") || r.status === 404) aus.current = true; // schon gestartet oder nur Ansicht: hier gibt es nichts zu speichern
      else { setStand("offen"); weiter = 2; }
    } catch { setStand("offen"); weiter = 2; }
    unterwegs.current = false;
    if (weiter === 2) spaeter(NOCHMAL_MS * Math.min(8, ++fehlt.current)); else if (weiter === 1 && !offen().leer) spaeter(RUHE_MS);
  };

  const inhalt = JSON.stringify(teile);
  useEffect(() => { if (o.aktiv && !offen().leer) spaeter(RUHE_MS); }, [inhalt, o.aktiv, o.pause]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (o.aktiv && !offen().leer) spaeter(0); }, [o.schritt, o.aktiv]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const weg = () => {
      if (!jetzt.current.aktiv || aus.current) return;
      const p = offen();
      try { navigator.sendBeacon(url(), new Blob([body(p, true)], { type: "application/json" })); } catch { /* der letzte Stand ist schon da */ }
    };
    const sicht = () => { if (document.visibilityState === "hidden") weg(); else if (!offen().leer) spaeter(0); };
    const netz = () => { if (!offen().leer) spaeter(0); };
    document.addEventListener("visibilitychange", sicht); window.addEventListener("pagehide", weg); window.addEventListener("online", netz);
    return () => { document.removeEventListener("visibilitychange", sicht); window.removeEventListener("pagehide", weg); window.removeEventListener("online", netz); if (uhr.current) window.clearTimeout(uhr.current); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return stand;
}

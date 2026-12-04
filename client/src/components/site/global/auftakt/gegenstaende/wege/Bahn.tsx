// ═══════════════════════════════════════════════════════════════════════════
// DIE BAHN — DER WEG MIT STATIONEN (E-542 Bau-3, A3, 03.12.2026)
//
// Die Flugbahn der Überfahrt als Weg: ein Lichtfaden, Stationen, ein Ziel. Die Titel kommen von außen (Etappen der Seite,
// deutsch oder englisch, 5 bis 73 Zeichen) und stehen immer ungekürzt da.
// A6 (04.12.2026): Der Bogen ist ein Reiseweg ohne Glaskugel (bogen-lage.ts) — Lichter auf dem Faden, Titel abwechselnd links und rechts.
// ═══════════════════════════════════════════════════════════════════════════
import { useId, type CSSProperties, type ReactNode } from "react";
import { URKUNDE_WOERTER } from "@shared/fiaon-global-ueberfahrt";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { AuftaktSprache, GegenstandEigenschaften } from "../../typen";
import { Siegel } from "../../../ueberfahrt/Siegel";
import { bogenLage } from "./bogen-lage";
import { stilWerte } from "./zeichnung";
import { Karte } from "./Firmenkarte";
import { Pruefliste } from "./Pruefliste";
import { TREPPE_HOECHSTENS, Treppe, treppenHoehe } from "./Treppe";

/** `endeBild` = das runde Porträt für `ende: "gesicht"`, `endeZeile` = der Satz daneben (Standard: „Ein Ansprechpartner“). */
export type BahnEigenschaften = GegenstandEigenschaften<"bahn"> & { endeBild?: ReactNode; endeZeile?: ReactNode };

const z = (v: number): string => String(Math.round(v * 100) / 1000);

/** Die winzige Glasurkunde am Ende — der Name steht nur, wo er lesbar ist. */
function ZielUrkunde({ sp }: { sp: AuftaktSprache }) {
  return <div className="at-w-miniurkunde"><i className="at-w-rahmen" /><span>{URKUNDE_WOERTER[sp].name}</span><Siegel text="" /></div>;
}

export function Bogen({ sp, stationen, ende, endeBild, endeZeile, gross }: Omit<BahnEigenschaften, "form"> & { gross?: boolean }) {
  const id = `at-w-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const l = bogenLage(stationen.length, ende === "karte" && gross ? "karte-gross" : ende);
  const stil: Record<string, string> = { "--hoch": z(l.H) };
  l.flug.forEach((p, i) => { stil[`--x${i}`] = z(p[0]); stil[`--y${i}`] = z(p[1]); });
  const n = stationen.length;
  return (
    <div className="at-w-feld at-w-bogen" data-ende={ende ?? "punkt"} data-gross={gross ? "" : undefined} data-n={n} style={stilWerte(stil)}>
      <div className="at-w-vorhang" aria-hidden="true"><div>
        <svg className="at-w-faden" viewBox={`0 0 460 ${l.H}`} preserveAspectRatio="none" focusable="false">
          <defs>
            <linearGradient id={`${id}-f`} gradientUnits="userSpaceOnUse" x1="458" y1="0" x2="230" y2={l.ziel[1]}>
              <stop offset="0" stopColor="#8ec2ff" stopOpacity="0" />
              <stop offset=".14" stopColor="#6fb3ff" stopOpacity=".8" />
              <stop offset=".5" stopColor="#288dfa" />
              <stop offset="1" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id={`${id}-h`} gradientUnits="userSpaceOnUse" x1="458" y1="0" x2="230" y2={l.ziel[1]}>
              <stop offset="0" stopColor="#288dfa" stopOpacity="0" />
              <stop offset=".25" stopColor="#288dfa" stopOpacity="1" />
            </linearGradient>
          </defs>
          <path className="hof" d={l.pfad} stroke={`url(#${id}-h)`} />
          <path className="mitte" d={l.pfad} stroke={`url(#${id}-h)`} />
          <path d={l.band} fill={`url(#${id}-f)`} />
        </svg>
      </div></div>
      <i className="at-w-funke" aria-hidden="true" />
      <div className="at-w-stationen" aria-hidden="true">
        {stationen.map((t, i) => (
          <div key={i} className="at-w-station" data-seite={l.knoten[i].seite} data-stelle={i === 0 ? "erste" : i === n - 1 ? "letzte" : undefined}
            style={{ "--x": z(l.knoten[i].x), "--y": z(l.knoten[i].y), "--b": z(l.knoten[i].breite), "--t": l.knoten[i].t.toFixed(3) } as CSSProperties}>
            <i className="at-w-perle" /><span className="at-w-titel">{t}</span>
          </div>
        ))}
      </div>
      {ende ? (
        <div className="at-w-ziel" data-art={ende} data-at-fuss="" style={{ "--x": z(l.ziel[0]), "--y": z(l.ziel[1]) } as CSSProperties} aria-hidden={ende === "gesicht" ? undefined : true}>
          {ende === "gesicht" ? <div className="at-w-gesichter">{endeBild}<div className="at-w-zeile">{endeZeile ?? GLOBAL_AUFTAKT_WEGE_WOERTER[sp].bahn.gesicht}</div></div>
            : ende === "karte" ? <Karte sp={sp} /> : <ZielUrkunde sp={sp} />}
        </div>
      ) : (
        // Ohne Ziel endet der Faden in einem Landepunkt — dort hängt das Lot der Karte (data-at-fuss).
        <i className="at-w-landung" data-at-fuss="" aria-hidden="true" style={{ "--x": z(l.ziel[0]), "--y": z(l.ziel[1]) } as CSSProperties} />
      )}
    </div>
  );
}

/** Höhe in 1/46 der Breite — damit der Platz am Rechner die Breite nach der Höhe des Fensters richten kann (--at-w-hoehe). */
export function bahnHoehe(n: number, form: "bogen" | "treppe" | "pruefliste", ende?: BahnEigenschaften["ende"]): number {
  if (form === "pruefliste") return n * (n > 8 ? 4.1 : 4.7) + 7;
  if (form === "treppe" && n <= TREPPE_HOECHSTENS) return treppenHoehe(n, !!ende) / 10;
  return bogenLage(n, ende).H / 10;
}

export function GBahn({ sp, stationen, form = "bogen", ende, endeBild, endeZeile }: BahnEigenschaften) {
  const art = form === "treppe" && stationen.length > TREPPE_HOECHSTENS ? "bogen" : form;
  return (
    <div className="at-g at-g-bahn ue-schrift" data-form={art} data-n={stationen.length} aria-hidden={art === "bogen" && ende === "gesicht" ? undefined : true}
      style={{ "--at-w-hoehe": bahnHoehe(stationen.length, art, ende).toFixed(1) } as CSSProperties}>
      {art === "treppe" ? <Treppe stationen={stationen} ziel={ende === "karte" ? <Karte sp={sp} /> : ende === "urkunde" ? <ZielUrkunde sp={sp} /> : undefined} />
        : art === "pruefliste" ? <Pruefliste stationen={stationen} />
          : <Bogen sp={sp} stationen={stationen} ende={ende} endeBild={endeBild} endeZeile={endeZeile} />}
    </div>
  );
}

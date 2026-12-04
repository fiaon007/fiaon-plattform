// ═══════════════════════════════════════════════════════════════════════════
// AUFTAKT-GEGENSTÄNDE: MENSCHEN UND BELEGE (E-542 Bau-3, Helfer A4, 03.12.2026)
//
//   GTeam      Die echten Menschen unter Glas: jedes Porträt steht hinter einer eigenen Scheibe, die Scheiben gleiten nacheinander
//              herein und staffeln sich in der Tiefe. Echter Inhalt (Alternativtexte, Namen als Text) — nicht aria-hidden.
//   GRegister  Das gläserne Registersiegel: FIAON LTD · London, in der Mitte die Registernummer groß und dünn; darunter als ruhige Zeile,
//              wo sie eingetragen ist. A6 (04.12.2026): kein „COMPANIES HOUSE“ mehr IN der Rosette — es las sich wie ein Stempel der Behörde
//              (Bauplan 5: keine amtlichen Siegel nachbauen). Das Siegel ist FIAONs eigenes, die Eintragung steht als Tatsache daneben.
//   GPresse    Die gläserne Pressemappe: In ihrer Tasche steckt das Faktenblatt und gleitet einmal heraus — darauf nur, was im Register
//              steht. A6 (04.12.2026): ersetzt das Zeitungsblatt mit Lupe (verwischte Schein-Schrift, „FIAON“ unter der Lupe legte eine
//              Berichterstattung nahe, die das Bild nicht belegt). Keine Unschärfe, kein Zeitungs-Klischee, kein Zitat.
//
// Bewegung nur über CSS (styles/global-auftakt-menschen.css), ab var(--at-g); der Grundzustand ist das fertige Endbild.
// Wer welchen Gegenstand bekommt, steht in auftakt/plan.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useId } from "react";
import { AUFTAKT_MENSCHEN } from "@/i18n/global-auftakt-menschen";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import { siegelText } from "@shared/fiaon-global-ueberfahrt";
import { teamFotoMittel } from "@shared/fiaon-global-team";
import { portraitUrl } from "@shared/fiaon-portraits";
import type { GegenstandEigenschaften } from "../typen";
import { menschen, type Mensch } from "./personen";
import { Siegel } from "../../ueberfahrt/Siegel";
import { registerZeichnung } from "./register-zeichnung";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-auftakt-gesichter.css";
import "@/styles/global-auftakt-menschen.css";

// ═══ Team ═══════════════════════════════════════════════════════════════════

/**
 * Ein Porträt hinter Glas. Am Telefon reicht das mittlere Bild (344 px, 8–13 KB); auf scharfen Rechner-Bildschirmen kommt das große,
 * sonst wäre das Gesicht hinter dem schmalen Ausschnitt weich. Beide Aufnahmen sind verschieden gefasst — das Stilblatt rechnet Größe
 * und Lage aus gemessenen Werten (Augenhöhe, Kopfhöhe), mit derselben Bildschirm-Abfrage wie hier.
 */
function Scheibe({ m }: { m: Mensch }) {
  return (
    <div className="at-mensch-glas">
      <div className="at-mensch-bild" data-wer={m.kuerzel}>
        <picture>
          <source media="(min-width: 761px) and (min-resolution: 1.5dppx)" srcSet={portraitUrl(m.kuerzel)} />
          <img src={teamFotoMittel(m.kuerzel)} alt={m.alt} width={344} height={344} decoding="async" draggable={false} {...({ fetchpriority: "low" } as Record<string, string>)} />
        </picture>
      </div>
      <i className="at-schein" aria-hidden="true" />
    </div>
  );
}

/** Vor- und Nachname als Teile: am Telefon stehen alle drei Namen zweizeilig, sonst auf einer Zeile. */
const nameZeilen = (name: string) => name.split(" ").map((t, i) => <span key={t}>{i > 0 && " "}{t}</span>);

export function GTeam({ sp, personen, stationen }: GegenstandEigenschaften<"team">) {
  const w = AUFTAKT_MENSCHEN[sp];
  const liste = menschen(personen, sp);
  return (
    <div className="at-g at-g-team ue-schrift" data-n={liste.length}>
      <div className="at-team">
        {/* Der Sockel liegt VOR den Scheiben und hinter den Namen: Durch sein Glas sieht man weich, was dahinter steht. */}
        <span className="at-team-sockel" aria-hidden="true"><i className="at-schein" /></span>
        <ul className="at-team-reihe" role="list" aria-label={w.menschen}>
          {liste.map((m, i) => (
            <li key={m.kuerzel} className="at-mensch" style={{ ["--i" as string]: i }}>
              <div className="at-mensch-stand"><Scheibe m={m} /></div>
              <div className="at-mensch-wer">
                {/* Art. 50 Abs. 4 KI-VO: direkt an der Unterkante des Bilds, auf dem Glas, hinter dem es weiterläuft — nie auf dem Gesicht. */}
                {m.ki && <small className="at-mensch-ki">{m.ki}</small>}
                <span className="at-mensch-name">{nameZeilen(m.name)}</span>
                {/* Jeder Teil der Rolle auf eigener Zeile; der Punkt dazwischen bleibt Text (Vorleser, Kopieren). */}
                <span className="at-mensch-rolle">{m.rolle.map((r, k) => <span key={r}>{k > 0 && <i> · </i>}{r}</span>)}</span>
              </div>
            </li>
          ))}
        </ul>
        {stationen && stationen.length > 0 && (
          <ol className="at-team-weg" role="list" aria-label={w.stationen} style={{ ["--reihen" as string]: Math.ceil(stationen.length / 2) }}>
            {stationen.map((s) => <li key={s}><span>{s}</span></li>)}
          </ol>
        )}
      </div>
    </div>
  );
}

// ═══ Register ═══════════════════════════════════════════════════════════════

/** „London“ aus „London, EC1V 2NX“ — hier wird nichts getippt. */
const SITZ = FIAON_FIRMA.ortZeile.split(",")[0];
/** „Companies House“ aus „Companies House (England and Wales)“. */
const REGISTER = FIAON_FIRMA.register.split(" (")[0];

/** Das Registersiegel. Es trägt echte Angaben — darum ein Bild mit Namen statt aria-hidden. */
export function GRegister({ sp }: GegenstandEigenschaften<"register">) {
  const id = `at-reg-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const g = registerZeichnung(), w = AUFTAKT_MENSCHEN[sp].register;
  return (
    <div className="at-g at-g-register ue-schrift" role="img" aria-label={`${FIAON_FIRMA.name} · ${SITZ} · ${w.nummer} ${FIAON_FIRMA.companyNo} · ${w.eingetragen}`}>
      {/* Das Lot hängt unter der Zeile, nicht am Siegel — sonst liefe es durch die Schrift. */}
      <div className="at-reg" data-at-fuss="">
        <i className="at-reg-welle a" /><i className="at-reg-welle b" /><i className="at-reg-stoss" />
        <div className="at-reg-koerper">
          <svg className="at-reg-stich" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
            <defs>
              {/* Die Rosette tritt hinter der Nummer zurück und läuft zur Mitte hin aus. */}
              <linearGradient id={`${id}-m`} x1="0" y1="0" x2="0" y2="1">
                <stop offset=".24" stopColor="#fff" /><stop offset=".4" stopColor="#fff" stopOpacity=".1" /><stop offset=".62" stopColor="#fff" stopOpacity=".1" /><stop offset=".78" stopColor="#fff" />
              </linearGradient>
              <mask id={`${id}-k`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><rect width="400" height="400" fill={`url(#${id}-m)`} /></mask>
              <path id={`${id}-o`} d="M54.5 200a145.5 145.5 0 0 1 291 0" />
              <path id={`${id}-u`} d="M42 200a158 158 0 0 0 316 0" />
            </defs>
            <path className="at-reg-striche" d={g.striche} />
            <g mask={`url(#${id}-k)`}><path className="at-reg-rosette" d={g.rosette} /></g>
            <circle className="at-reg-kreis" cx="200" cy="200" r="136" />
            <circle className="at-reg-kreis leise" cx="200" cy="200" r="132.5" />
            <g className="at-reg-ring">
              <text textAnchor="middle" textRendering="geometricPrecision"><textPath href={`#${id}-o`} startOffset="50%">{FIAON_FIRMA.name}</textPath></text>
              <text textAnchor="middle" textRendering="geometricPrecision"><textPath href={`#${id}-u`} startOffset="50%">{SITZ}</textPath></text>
              <path d="M52.6 176a150 150 0 0 0 0 48M347.4 176a150 150 0 0 1 0 48" />
            </g>
            <path className="at-reg-stern" d={g.stern} transform="translate(200 128)" />
          </svg>
          <div className="at-reg-mitte">
            <span className="at-reg-name">{w.nummer}</span>
            <b className="at-reg-zahl">{Array.from(FIAON_FIRMA.companyNo).map((x, i) => <span key={i} style={{ ["--i" as string]: i }}>{x}</span>)}</b>
          </div>
          <i className="at-schein" />
        </div>
        {/* Die Eintragung als Tatsache — außerhalb des Siegels, in derselben ruhigen Schrift wie der Text der Seite. */}
        <p className="at-reg-zeile">{w.eingetragen}</p>
      </div>
    </div>
  );
}

// ═══ Presse ═════════════════════════════════════════════════════════════════

/**
 * Die Tasche der Mappe mit dem Griffausschnitt oben in der Mitte — gezeichnet, damit ihre Glaskante dem Ausschnitt folgt. Feld 84 × 36: Die
 * Tasche hat in jeder Breite dasselbe Seitenverhältnis (nur die Mappe wird am Handy höher), die Zeichnung verzerrt also nie.
 */
const TASCHE = "M1.4 .6H29.2C31.6 .6 32.9 1.5 34 3.3C35.9 6.4 38.6 7.9 42 7.9S48.1 6.4 50 3.3C51.1 1.5 52.4 .6 54.8 .6H82.6A1.4 1.4 0 0 1 84 2V33A3 3 0 0 1 81 36H3A3 3 0 0 1 0 33V2A1.4 1.4 0 0 1 1.4 .6Z";
const TASCHE_KANTE = "M3.2 3.4H28.6C30.4 3.4 31.5 4.1 32.4 5.5C34.6 9 37.9 10.7 42 10.7S49.4 9 51.6 5.5C52.5 4.1 53.6 3.4 55.4 3.4H80.8V32.2A1.2 1.2 0 0 1 79.6 33.4H4.4A1.2 1.2 0 0 1 3.2 32.2Z";

export function GPresse({ sp }: GegenstandEigenschaften<"presse">) {
  const w = AUFTAKT_MENSCHEN[sp].presse;
  const id = `at-pm-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className="at-g at-g-presse ue-schrift" aria-hidden="true">
      <div className="at-mappe">
        <i className="at-mappe-ruecken" />
        <div className="at-mappe-fach">
          <div className="at-mappe-blatt">
            <i className="at-mappe-rahmen" />
            <span className="at-mappe-kopf"><b>{w.kopf}</b><span>{w.marke}</span></span>
            <i className="at-mappe-strich" />
            <span className="at-mappe-label">{w.unternehmen}</span>
            <span className="at-mappe-name">{FIAON_FIRMA.name}</span>
            {/* Die eine leuchtende Linie: Sie zieht sich einmal unter dem Namen hindurch und bleibt als feine Lichtkante stehen. */}
            <i className="at-mappe-licht" />
            <span className="at-mappe-zeilen">
              <span><small>{w.sitz}</small><b>{SITZ}</b></span>
              <span><small>{w.register}</small><b>{`${REGISTER} · ${FIAON_FIRMA.companyNo}`}</b></span>
            </span>
          </div>
        </div>
        <div className="at-mappe-tasche" data-at-fuss="">
          <svg className="at-mappe-glas" viewBox="0 0 84 36" preserveAspectRatio="none" focusable="false">
            <defs>
              <linearGradient id={`${id}-f`} x1="0" y1="0" x2=".35" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".97" /><stop offset=".55" stopColor="#f3f8ff" stopOpacity=".95" /><stop offset="1" stopColor="#dde9ff" stopOpacity=".94" />
              </linearGradient>
            </defs>
            <path d={TASCHE} fill={`url(#${id}-f)`} />
            <path className="kante" d={TASCHE} />
            <path className="rahmen" d={TASCHE_KANTE} />
          </svg>
          <span className="at-mappe-titel">{w.mappe}</span>
          <span className="at-mappe-inhalt">{w.inhalt}</span>
          <span className="at-mappe-siegel"><Siegel text={siegelText(sp)} /></span>
          <i className="at-schein" />
        </div>
      </div>
    </div>
  );
}

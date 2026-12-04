// ═══════════════════════════════════════════════════════════════════════════
// NUMMERN · STAPEL · PAAR · VERTRAG · KASTEN (E-542 Bau-3, 03.12.2026)
//
// GNummern   Gläserne Belege für EIN und ITIN, die Ziffern verdeckt — kein Formular, keine Behörde, kein Amtssiegel.
// GStapel    Unterlagen schieben sich deckungsgleich übereinander („ohne Widersprüche“): Auf jedem Blatt steht derselbe Name an
//            derselben Stelle, ein Licht geht einmal darüber. `dannBild` erscheint zum Schluss davor (dort setzt der Zusammenbau das
//            Konto ein). `verschleiert`: Namen weich verdeckt (Seite „Referenzen“).
// GPaar      Zwei Blätter in verschiedener Tiefe. Die Haarlinie unter dem Titel des einen läuft als Licht weiter und wird zur
//            Haarlinie des anderen — kein Pfeil, kein Schaubild.
// GVertrag   Ein gläserner Vertrag; die Unterschrift zeichnet sich (ein Schwung, kein echter Name).
// GKasten    Ein gläserner Karteikasten mit Reitern; die vorderste Karte hebt sich heraus und trägt Frage und Antwort. A6 (04.12.2026):
//            ruhiger — Reiter auf EINER Diagonale ohne Grauverlauf, Karten ohne Doppelrahmen, die Aufschrift graviert statt im Schein-Knopf.
// Namen sind Platzhalter (Repo ist öffentlich), Bezeichnungen auf US-Dokumenten stehen in beiden Sprachen englisch.
// ═══════════════════════════════════════════════════════════════════════════
import { useId, type ReactNode } from "react";
import { URKUNDE_WOERTER, urkundeWoerter } from "@shared/fiaon-global-ueberfahrt";
import { AUFTAKT_URKUNDEN } from "@/i18n/global-auftakt-urkunden";
import { Siegel } from "../../../ueberfahrt/Siegel";
import type { GegenstandEigenschaften } from "../../typen";
import { Blatt, Huelle, werte } from "./Blatt";
import { SCHWUNG } from "./schwung";

// ═══ Nummern ════════════════════════════════════════════════════════════════
/** Wie viele Ziffern je Gruppe: EIN ••-•••••••, ITIN •••-••-••••. */
const GRUPPEN = { ein: [2, 7], itin: [3, 2, 4] } as const;

function Verdeckt({ gruppen }: { gruppen: readonly number[] }) {
  let n = 0;
  return (
    <span className="at-u-ziffern">
      {gruppen.map((zahl, g) => (
        <span key={g}>{g > 0 && <u />}{Array.from({ length: zahl }, () => { const i = n++; return <i key={i} style={werte({ "--i": i })} />; })}</span>
      ))}
    </span>
  );
}

export function GNummern({ sp, welche }: GegenstandEigenschaften<"nummern">) {
  const W = AUFTAKT_URKUNDEN[sp].nummern, N = URKUNDE_WOERTER[sp];
  const wem = { ein: N.name, itin: N.person };
  // Das erste ist vorn: im Dokument zuletzt, damit es über dem anderen liegt.
  const reihe = [...welche].reverse();
  return (
    <Huelle art="nummern" data-zahl={welche.length}>
      {welche.length === 1 && <Blatt className="at-u-beleg still" />}
      {reihe.map((k, i) => (
        <Blatt key={k} className={`at-u-beleg${i === reihe.length - 1 ? " vorn" : " hinten"}`} glanz={i === reihe.length - 1}>
          <span className="at-u-nrkopf"><span className="at-u-kuerzel">{W[k].kurz}</span><span className="at-u-lang"><span>{W[k].lang}</span></span></span>
          <i className="at-u-strich" />
          <Verdeckt gruppen={GRUPPEN[k]} />
          <span className="at-u-wem"><span className="at-u-label">{W[k].fuer}</span><b>{wem[k]}</b></span>
        </Blatt>
      ))}
    </Huelle>
  );
}

// ═══ Stapel ═════════════════════════════════════════════════════════════════
/**
 * Derselbe Platzhalter auf jedem Blatt; `data-name` trägt ihn ein zweites Mal für das Licht, das einmal darübergeht (Stilblatt).
 * Verschleiert: Er liegt weich unter dem Glas (u), nur die Rechtsform bleibt lesbar; beim Auftritt steht er kurz klar da (s) und verschwimmt.
 * Es ist immer der Platzhalter — nie ein echter Name.
 */
function Gesellschaft({ name, verschleiert, gross }: { name: string; verschleiert?: boolean; gross?: boolean }) {
  const ohneForm = name.replace(/ LLC$/, "");
  return (
    <b className={gross ? "at-u-name" : undefined} data-name={verschleiert ? undefined : name}>
      {verschleiert ? <><i className="at-u-schleier"><u>{ohneForm}</u><s>{ohneForm}</s></i> LLC</> : name}
    </b>
  );
}

export function GStapel({ sp, blaetter, verschleiert, dannBild }: GegenstandEigenschaften<"stapel"> & { dannBild?: ReactNode }) {
  const N = URKUNDE_WOERTER[sp], U = urkundeWoerter("delaware", sp), n = blaetter.length;
  return (
    // „lang“: Titel und Name passen am Handy nicht mehr nebeneinander auf einen Reiter — dann steht der Name nur auf dem obersten Blatt.
    // A5: auch die Länge des Namens zählt („YOUR COMPANY LLC“ ist länger als „IHRE FIRMA LLC“ — englisch endeten die Reiter sonst mit „…“).
    <Huelle art="stapel" data-dann={dannBild ? "" : undefined} data-lang={blaetter.some((t) => t.length > 19 || t.length + N.name.length > 33) ? "" : undefined} style={werte({ "--n": n })}>
      {/* Das erste Blatt liegt oben — im Dokument zuletzt, damit es die anderen deckt. */}
      {blaetter.map((titel, i) => ({ titel, i })).reverse().map(({ titel, i }) => (
        <Blatt key={i} className={`at-u-lage${i === 0 ? " oben" : ""}`} style={werte({ "--i": i, "--seite": i % 2 ? 1 : -1 })} rahmen={i === 0} glanz={i === 0}>
          {i === 0 ? (
            // A6: Auch mit dem Konto davor trägt das oberste Blatt sein Siegel (links, wo das Konto es frei lässt) — vorher stand dort nur der
            // Titel über leerem Glas. Den Namen trägt dann das Konto selbst.
            <span className="at-u-oben">
              <span className="at-u-titel">{titel}</span>
              <i className="at-u-strich" />
              {!dannBild && <><span className="at-u-label">{N.nameLabel}</span><Gesellschaft gross name={N.name} verschleiert={verschleiert} /></>}
              <span className="at-u-marke"><Siegel text={U.siegelText} /></span>
            </span>
          ) : <span className="at-u-reiter"><span>{titel}</span><Gesellschaft name={N.name} verschleiert={verschleiert} /></span>}
        </Blatt>
      ))}
      {dannBild && <div className="at-u-dann">{dannBild}</div>}
    </Huelle>
  );
}

// ═══ Paar ═══════════════════════════════════════════════════════════════════
/** Breite eines Texts in em, geschätzt nach Zeichenart der dünnen Inter — genau genug, um eine Schriftgröße zu wählen. */
const textBreite = (s: string) => Array.from(s).reduce((b, z) => b + (z === " " ? 0.26 : /[ijlI.,·'’]/.test(z) ? 0.27 : /[ftr-]/.test(z) ? 0.36 : /[mwMW]/.test(z) ? 0.88 : /[A-ZÄÖÜ]/.test(z) ? 0.69 : 0.56), 0);
/** Die Spalte des schmaleren Blatts in em (Stilblatt: .at-u-links). */
const SPALTE = 10.1;

/**
 * Beide Titel stehen gleich groß da: „LLC“ und „GmbH“ ganz groß und dünn, „IHRE FIRMA LLC“ auf einer Zeile. Was so kleiner als 1,15 em
 * würde („Ihre Zweigniederlassung“), bricht zwischen den Wörtern um; dann bestimmt das längste Wort die Größe.
 */
function titelGroesse(titel: readonly string[]): number {
  const zeile = SPALTE / Math.max(...titel.map(textBreite));
  const wort = SPALTE / Math.max(...titel.flatMap((t) => t.split(/\s+/)).map(textBreite));
  return Math.round(Math.min(2.5, zeile >= 1.15 ? zeile : Math.min(1.5, wort)) * 100) / 100;
}

export function GPaar({ links, rechts }: GegenstandEigenschaften<"paar">) {
  const groesse = titelGroesse([links.titel, rechts.titel]);
  return (
    <Huelle art="paar" data-gross={groesse > 1.75 ? "" : undefined} style={werte({ "--titel": `${groesse}em` })}>
      {[links, rechts].map((b, i) => (
        <Blatt key={i} className={i ? "at-u-rechts" : "at-u-links"} glanz={i === 1}>
          <span className="at-u-oberhalb"><span className="at-u-label blau">{b.kopf}</span><b>{b.titel}</b></span>
          {b.zeile && <span className="at-u-zeile"><span>{b.zeile}</span></span>}
        </Blatt>
      ))}
      <span className="at-u-lichtlinie"><i /><u /></span>
    </Huelle>
  );
}

// ═══ Vertrag ════════════════════════════════════════════════════════════════
export function GVertrag({ sp }: GegenstandEigenschaften<"vertrag">) {
  const W = AUFTAKT_URKUNDEN[sp].vertrag, N = URKUNDE_WOERTER[sp];
  const id = `at-u-f${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <Huelle art="vertrag">
      <Blatt className="at-u-seite2" />
      <Blatt className="at-u-seite1" glanz>
        <span className="at-u-kopf"><span>{W.kopf}</span></span>
        <span className="at-u-titel">{W.titel}</span>
        <i className="at-u-strich" />
        <span className="at-u-parteien">
          <span><i className="at-u-label">{W.anbieter}</i><b>{N.name}</b></span>
          <span><i className="at-u-label">{W.kunde}</i><b>{W.kundeName}</b></span>
        </span>
        <span className="at-u-ziffernliste">{W.ziffern.map((z, i) => <span key={z}><i>{i + 1}</i>{z}</span>)}</span>
        <span className="at-u-unterschrift">
          <svg viewBox="0 0 210 80" focusable="false" aria-hidden="true">
            <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="210" height="80"><path className="feder" pathLength="1" d={SCHWUNG.mitte} /></mask>
            <path className="tinte" d={SCHWUNG.umriss} mask={`url(#${id})`} />
          </svg>
          <i className="at-u-linie" />
          <i className="at-u-label">{W.unterschrift}</i>
        </span>
      </Blatt>
    </Huelle>
  );
}

// ═══ Kasten ═════════════════════════════════════════════════════════════════
/**
 * Die Reiter stehen von hinten links nach vorn rechts auf einer Linie; die vorderste Karte ist die, die sich hebt — so ragt kein Reiter in sie
 * hinein. `karte` und `schild` setzt der Plan je Seite (Wortlaut der Seite), sonst gilt die Karte der Fragen-Seite.
 */
export function GKasten({ sp, reiter, karte, schild }: GegenstandEigenschaften<"kasten">) {
  const W = AUFTAKT_URKUNDEN[sp].kasten, U = urkundeWoerter("delaware", sp);
  const n = reiter.length, vorn = n - 1, k = karte ?? { frage: W.frage, antwort: W.antwort };
  // Eine Diagonale: Jeder Reiter steht in seiner eigenen Reihe (Abstand der Karten größer als die Höhe eines Reiters, Stilblatt) — so
  // stößt keiner an seinen Nachbarn, auch nicht der vorderste, wenn sich seine Karte hebt.
  const lage = (i: number) => (n < 2 ? 0 : i / (n - 1));
  return (
    <Huelle art="kasten" data-viele={n > 4 ? "" : undefined} style={werte({ "--n": n })}>
      {reiter.map((t, i) => (
        <div key={t} className={`at-u-karte${i === vorn ? " hoch" : ""}`} style={werte({ "--i": i, "--t": n - 1 - i, "--p": lage(i) })}>
          <span className="at-u-kartenblatt" />
          <span className="at-u-tab"><span>{t}</span></span>
          {i === vorn && <span className="at-u-frage"><span>{k.frage}</span><b>{k.antwort}</b></span>}
        </div>
      ))}
      <Blatt className="at-u-front" glanz><span className="at-u-schild">{schild ?? W.schild}</span><span className="at-u-marke"><Siegel text={U.siegelText} /></span></Blatt>
    </Huelle>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE GLÄSERNE URKUNDE (E-542, Kern, 01.12.2026)
//
// Der Held der Überfahrt: eine gläserne Gründungsurkunde — klein über dem Landepunkt im Hero, groß im zweiten Akt
// (dort dreht sie sich zur Rückseite mit dem Honorar). Eigene Zeichnung: kein amtliches Formular, kein Amtssiegel.
//
// · Inhalte NUR über Eigenschaften — die Wörter kommen aus shared/fiaon-global-ueberfahrt.ts (urkundeWoerter),
//   Beträge der Rückseite aus der Preisquelle. Diese Datei enthält keinen sichtbaren Text.
// · groesse „klein“: Glas mit Unschärfe (backdrop-filter) auf dem Körper — Deckkraft und Glas sitzen am SELBEN
//   Element (Glas-Regel E-346: nie opacity oder filter auf einem Vorfahren von Glas). „gross“: zwei Seiten mit
//   CSS-3D-Wende, die Guilloche lebt nur hier.
// · Maße folgen der Breite der Urkunde selbst (Container-Abfrage: 1 em = Breite / 26,25; groß und hochkant / 22)
//   — der Rahmen gibt nur Breite und Höhe vor.
// · Bewegung von außen, ohne React je Bild: urkundeTeile() + setzeUrkunde() (urkunde-steuerung.ts) — Aufsteigen,
//   Neigen, Wende, Tipp-Effekt der Namenszeile, Siegel, Glanzzug. Der Wechsel von Staat, Titel und Feld blendet
//   selbst weich (raus 0,26 s power2.in, rein 0,50 s power3.out), bei „weniger Bewegung“ sofort.
// ═══════════════════════════════════════════════════════════════════════════
import { forwardRef, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ruhigGewuenscht } from "../bewegung";
import { cssLinear, cssLinearMoeglich, power2In, power3Out } from "./kurven";
import { Siegel } from "./Siegel";
import { UrkundenRand } from "./UrkundenRand";
import { guillochePfad } from "./urkunde-zeichnung";
import "@/styles/global-ueberfahrt-schrift.css";
import "@/styles/global-ueberfahrt-urkunde.css";

export interface UrkundeProps {
  /** Kopfzeile links, z. B. „State of Delaware“. */
  staat: string;
  /** Kopfzeile rechts, z. B. „Limited Liability Company“ (fällt bei schmaler Urkunde weg). */
  art: string;
  /** Titel des Dokuments. */
  titel: string;
  /** Etikett über dem Namen. */
  nameLabel: string;
  /** Name der Gesellschaft (Platzhalter) — diese Zeile kann sich tippen. */
  name: string;
  /** Unterschriftsfeld. */
  feld: string;
  /** Wert im Feld (Platzhalter). */
  feldWert: string;
  /** Ringtext des Siegels. */
  siegelText: string;
  /** „klein“ = Hero über der Karte, „gross“ = zweiter Akt mit Wende. Standard „klein“. */
  groesse?: "klein" | "gross";
  /** Knapp (nur Staat, Titel, Name): nie · nur hochkant (Handy, Tablet hochkant) · immer. Standard „nie“. */
  knapp?: "nie" | "hochkant" | "immer";
  /** Welche Seite zeigt (nur mit Rückseite) — Wende per CSS-Übergang. */
  seite?: "vorne" | "hinten";
  /** Inhalt der Rückseite (z. B. das Honorar). Ohne Rückseite gibt es keine Wende. */
  rueckseite?: ReactNode;
  /** Guilloche zeigen. Standard: nur bei „gross“. */
  guilloche?: boolean;
  /** Der gestochene Rand aus verwobenen Linien statt der zwei glatten (E-698, feine Startseite). Standard false. */
  gestochen?: boolean;
  /** Siegel zeigen. Standard true. */
  siegel?: boolean;
  /** Wechsel von Staat, Titel und Feld weich blenden. Standard true (bei „weniger Bewegung“ immer sofort). */
  wechselAnimiert?: boolean;
  /** Nur Schmuck (für Vorleseprogramme verborgen). Standard: bei „klein“ ja. */
  dekorativ?: boolean;
  /** Namenszeile startet leer (für den Tipp-Effekt; danach setzeUrkunde({ zeichen })). */
  tippen?: boolean;
  className?: string;
  style?: CSSProperties;
}

const RAUS = { dauer: 260, kurve: power2In, ersatz: "cubic-bezier(.3333, 0, .6667, 0)" };
const REIN = { dauer: 500, kurve: power3Out, ersatz: "cubic-bezier(.25, 1, .5, 1)" };
const easing = (k: typeof RAUS) => (cssLinearMoeglich() ? cssLinear(k.kurve, 24) : k.ersatz);

/** Ein Wort, das bei Änderung weich raus- und wieder hereinkommt. */
function Wechsel({ text, teil, sanft }: { text: string; teil: string; sanft: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [gezeigt, setGezeigt] = useState(text);
  const erstes = useRef(true);
  useEffect(() => {
    if (text === gezeigt) return;
    const el = ref.current;
    if (!el || !sanft || typeof el.animate !== "function" || ruhigGewuenscht()) { setGezeigt(text); return; }
    let weg = false;
    const raus = el.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-60%)", opacity: 0 }], { duration: RAUS.dauer, easing: easing(RAUS), fill: "forwards" });
    raus.onfinish = () => { if (!weg) setGezeigt(text); };
    // Kommt der alte Text zurück, bevor das Ausblenden endet (zwei Wahlen in unter 0,26 s), blieb das Wort sonst unsichtbar (fill: forwards).
    return () => { weg = true; raus.cancel(); };
  }, [text, gezeigt, sanft]);
  useLayoutEffect(() => {
    if (erstes.current) { erstes.current = false; return; }
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    el.getAnimations().forEach((a) => a.cancel());
    if (!sanft || ruhigGewuenscht()) return;
    el.animate([{ transform: "translateY(60%)", opacity: 0 }, { transform: "translateY(0)", opacity: 1 }], { duration: REIN.dauer, easing: easing(REIN) });
  }, [gezeigt, sanft]);
  return <span ref={ref} className="ue-u-wechsel" data-teil={teil}>{gezeigt}</span>;
}

export const Urkunde = forwardRef<HTMLDivElement, UrkundeProps>(function Urkunde(p, ref) {
  const groesse = p.groesse ?? "klein";
  const mitRueckseite = p.rueckseite !== undefined && p.rueckseite !== null;
  const seite = mitRueckseite ? p.seite ?? "vorne" : "vorne";
  const dekorativ = p.dekorativ ?? groesse === "klein";
  const sanft = p.wechselAnimiert ?? true;
  const nameRef = useRef<HTMLSpanElement>(null);
  const vorneRef = useRef<HTMLDivElement>(null);
  const hintenRef = useRef<HTMLDivElement>(null);
  const tippen = !!p.tippen;
  const tippVorbereitet = useRef(false);

  // Die Namenszeile gehört der Steuerung (Tipp-Effekt): React schreibt sie nur hier, nie per Kind-Knoten.
  // Leer startet sie nur beim ersten Mal — ein späterer Namenswechsel (Sprache) nach dem Tippen zeigt den ganzen Namen.
  useLayoutEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    el.dataset.voll = p.name;
    if (tippen && !tippVorbereitet.current) el.dataset.zeichen = "0";
    tippVorbereitet.current = true;
    const n = el.dataset.zeichen;
    el.textContent = n === undefined ? p.name : p.name.slice(0, Math.max(0, Math.round(+n)));
  }, [p.name, tippen]);

  // Die abgewandte Seite ist für Tastatur und Vorleser nicht da.
  useLayoutEffect(() => {
    if (vorneRef.current) vorneRef.current.inert = mitRueckseite && seite === "hinten";
    if (hintenRef.current) hintenRef.current.inert = seite !== "hinten";
  }, [mitRueckseite, seite]);

  const klassen = ["ue-urkunde", "ue-schrift", p.className].filter(Boolean).join(" ");
  return (
    <div
      ref={ref}
      className={klassen}
      style={p.style}
      data-groesse={groesse}
      data-knapp={p.knapp ?? "nie"}
      data-seite={seite}
      data-lang={p.name.length > 14 ? "" : undefined}
      data-wende={mitRueckseite ? "" : undefined}
      aria-hidden={dekorativ ? true : undefined}
    >
      <div className="ue-u-koerper" data-teil="koerper">
        <div ref={vorneRef} className="ue-u-seite ue-u-vorne" aria-hidden={!dekorativ && mitRueckseite && seite === "hinten" ? true : undefined}>
          {groesse === "klein" && <div className="ue-u-glas" />}
          {p.gestochen ? <UrkundenRand gross={groesse === "gross"} /> : <div className="ue-u-rahmen" />}
          {(p.guilloche ?? (groesse === "gross" && !p.gestochen)) && (
            <svg className="ue-u-guilloche" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
              <path d={guillochePfad()} />
            </svg>
          )}
          <div className="ue-u-inhalt">
            <div className="ue-u-kopf">
              <span><Wechsel text={p.staat} teil="staat" sanft={sanft} /></span>
              <span className="ue-u-art">{p.art}</span>
            </div>
            <div className="ue-u-titel"><Wechsel text={p.titel} teil="titel" sanft={sanft} /></div>
            <div className="ue-u-linie" />
            <div className="ue-u-label">{p.nameLabel}</div>
            <div className="ue-u-name">
              {/* Die Schreibmarke ist der rechte Rand dieser Zeile (Hintergrund), kein eigenes Element: Ein Element, das mit jedem
                  Buchstaben wandert, zählt der Browser als Layout-Verschiebung (CLS). */}
              <span ref={nameRef} data-teil="name" />
            </div>
            <div className="ue-u-fuss">
              <div className="ue-u-feld">
                <Wechsel text={p.feld} teil="feld" sanft={sanft} />
                <b>{p.feldWert}</b>
              </div>
            </div>
          </div>
          {(p.siegel ?? true) && (
            <div className="ue-u-siegel" data-teil="siegel"><Siegel text={p.siegelText} /></div>
          )}
          <div className="ue-u-glanz" data-teil="glanz" />
        </div>
        {mitRueckseite && (
          <div ref={hintenRef} className="ue-u-seite ue-u-hinten" aria-hidden={!dekorativ && seite !== "hinten" ? true : undefined}>
            {p.gestochen && <UrkundenRand gross={groesse === "gross"} />}
            {p.rueckseite}
            <div className="ue-u-glanz" data-teil="glanz-hinten" />
          </div>
        )}
      </div>
    </div>
  );
});

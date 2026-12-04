// ═══════════════════════════════════════════════════════════════════════════
// DER PFLICHTENRING (E-542 Bau-3, A3, 03.12.2026)
//
// Ein gläserner Jahresring wie die Lünette einer Uhr: zwölf Monate, feine Teilung, im Zifferblatt die US-Termine. Ein Licht
// geht einmal herum; wo ein Termin liegt, bleibt ein Punkt stehen und die Zeile dazu erscheint. Alle Termine kommen aus
// pflichten.ts (fakten.ts / fakten-en.ts) — keine Strafe, kein Betrag, keine Dauer.
// A6 (04.12.2026): Derselbe Ring stand auf vier Seiten Zeichen für Zeichen gleich. Jetzt hat er je Seite einen eigenen Zustand (`fokus`):
//   ohne    alle Pflichten: Form 5472, die drei Staaten, Registered Agent (/business/us-pflichten)
//   5472    nur die Meldung an die IRS: ein Punkt im April, das Fenster der Verlängerung bis Oktober leuchtet (/business/wissen/form-5472)
//   struktur  die Formulare nach Struktur: wer welches Formular wann (/business/wissen/llc-steuererklaerung)
// ═══════════════════════════════════════════════════════════════════════════
import type { CSSProperties } from "react";
import { GLOBAL_AUFTAKT_WEGE_WOERTER } from "@/i18n/global-auftakt-wege";
import type { GegenstandEigenschaften } from "../../typen";
import { pflichtenjahr, strukturJahr, tageImText } from "./pflichten";

const GRAD = Math.PI / 180;
const M: readonly [number, number] = [230, 226];
const R = 214;
const ort = (grad: number, r: number): string => `${(M[0] + Math.sin(grad * GRAD) * r).toFixed(2)} ${(M[1] - Math.cos(grad * GRAD) * r).toFixed(2)}`;
/** Monate seit Jahresbeginn → Grad im Uhrzeigersinn, 0 = oben. */
const grad = (monate: number): number => monate * 30;
const teilung = (schritt: number, r0: number, r1: number): string => {
  let d = "";
  for (let g = 0; g < 360; g += schritt) d += `M${ort(g, r0)}L${ort(g, r1)}`;
  return d;
};

export function GRing({ sp, staat, fokus }: GegenstandEigenschaften<"ring">) {
  const t = GLOBAL_AUFTAKT_WEGE_WOERTER[sp], j = pflichtenjahr(staat, sp);
  const alle = staat === "alle" && !fokus;
  const struktur = fokus === "struktur" ? strukturJahr(sp, t.ring.struktur) : null;
  // Das Ende der Verlängerung (15. Oktober) steht im Zusatz der IRS-Frist.
  const verlaengert = fokus === "5472" ? tageImText(j.irs.zusatz, sp)[0] : undefined;
  const punkte = struktur
    ? Array.from(new Set(struktur.flatMap((z) => z.tage.slice(0, 1)))).map((m) => ({ m, art: "irs" }))
    : [
      ...j.irs.tage.slice(0, 1).map((m) => ({ m, art: "irs" })),
      ...(fokus === "5472" ? (verlaengert !== undefined ? [{ m: verlaengert, art: "spaeter" }] : []) : j.staaten.flatMap((s) => s.tage.slice(-1).map((m) => ({ m, art: "staat" })))),
    ];
  const fenster = fokus === "5472" && verlaengert !== undefined ? { tage: [j.irs.tage[0], verlaengert] } : fokus ? undefined : j.staaten.find((s) => s.tage.length === 2);
  // Ohne festen Tag (Wyoming: der Gründungsmonat) kann es jeder Monatserste sein — zwölf leise Punkte statt eines erfundenen.
  const jederMonat = !fokus && j.staaten.some((s) => !s.tage.length);
  const beginn = (m: number | undefined): CSSProperties => ({ "--t": ((m ?? 12) / 12).toFixed(3) } as CSSProperties);
  return (
    <div className="at-g at-g-ring ue-schrift" data-staat={staat} data-fokus={fokus} style={{ "--at-w-hoehe": "45.4" } as CSSProperties}>
      <div className="at-w-feld">
        <div className="at-w-werk" aria-hidden="true">
          <i className="at-w-schatten" /><i className="at-w-glasblatt" /><i className="at-w-reif" />
          <svg className="at-w-teilung" viewBox="0 0 460 452" focusable="false">
            <circle cx={M[0]} cy={M[1]} r={R - 5.5} className="haar" /><circle cx={M[0]} cy={M[1]} r={R - 8} className="haar zart" />
            <circle cx={M[0]} cy={M[1]} r={R - 45} className="haar" />
            <path d={teilung(30, R - 45, R - 33)} className="monat" /><path d={teilung(7.5, R - 45, R - 40)} className="woche" />
            {fenster && <path d={`M${ort(grad(fenster.tage[0]), R)}A${R} ${R} 0 ${fenster.tage[1] - fenster.tage[0] > 6 ? 1 : 0} 1 ${ort(grad(fenster.tage[1]), R)}`} className="fenster" />}
          </svg>
          {t.ring.monate.map((m, i) => <span key={m} className="at-w-monat" style={{ "--a": `${i * 30 + 15}deg`, "--k": i >= 3 && i <= 8 ? "180deg" : "0deg" } as CSSProperties}>{m}</span>)}
          {jederMonat && !alle && t.ring.monate.map((m, i) => <i key={`m-${m}`} className="at-w-monatserster" style={{ "--a": `${i * 30}deg`, "--t": (i / 12).toFixed(3) } as CSSProperties} />)}
          <i className="at-w-komet" />
          {punkte.map((p, i) => <i key={i} className="at-w-termin" data-art={p.art} style={{ "--a": `${grad(p.m)}deg`, ...beginn(p.m) } as CSSProperties} />)}
        </div>
        {struktur ? (
          <div className="at-w-zifferblatt" data-struktur="">
            <p className="haupt" style={beginn(struktur[0].tage[0])}><small>{t.ring.nachStruktur}</small></p>
            <dl>{struktur.map((z) => <div key={z.wer} style={beginn(z.tage[0])}><dt>{z.wer}</dt><dd><b>{z.form}</b><span>{z.wann}</span></dd></div>)}</dl>
          </div>
        ) : (
          <div className="at-w-zifferblatt" data-voll={!alle && !fokus && j.staaten.some((s) => s.wann.length > 26) ? "" : undefined}>
            <p className="haupt" style={beginn(j.irs.tage[0])}><small>{j.irs.was}</small><b>{j.irs.wann}</b>{j.irs.zusatz && <span>{j.irs.zusatz}</span>}</p>
            {fokus === "5472" ? <p className="meldung" style={beginn(verlaengert)}><span>{t.ring.jaehrlich}</span></p>
              : alle
                ? <dl>{j.staaten.map((s) => <div key={s.schluessel} style={beginn(s.tage[s.tage.length - 1])}><dt>{s.staat}</dt><dd>{s.wann}</dd></div>)}</dl>
                : j.staaten.map((s) => <p key={s.schluessel} className="zweite" style={beginn(s.tage[s.tage.length - 1])}><small>{s.was}</small><b data-lang={s.wann.length > 26 ? "" : undefined}>{s.wann === s.kurz ? s.wann : <><span className="lang">{s.wann}</span><span className="kurz">{s.kurz}</span></>}</b></p>)}
            {!fokus && <p className="agent" style={beginn(undefined)}><small>{t.marke.agent}</small><span>{j.agent}</span></p>}
          </div>
        )}
      </div>
    </div>
  );
}

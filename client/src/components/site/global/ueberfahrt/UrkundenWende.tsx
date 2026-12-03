// ═══════════════════════════════════════════════════════════════════════════
// DER ZWEITE AKT — DIE URKUNDE WENDET SICH ZUM MANDAT (E-542, Hero, 01.12.2026)
//
// Der Preis kommt erst im zweiten Bild (Justin, E-542: „erst überzeugen, dann Preis“): Die gläserne Urkunde aus dem Hero steht
// groß da (der Bundesstaat, den der Klient gewählt hat — sonst Delaware als Beispiel), hebt sich, ein Glanz zieht darüber, und
// sie dreht sich zum Mandat. Auf der Rückseite steht das Honorar zum Auftrag mit dem abgenommenen Glanz über der Zahl (E-442),
// darunter IMMER die Zeile zum Erfolgshonorar (die Zahl steht nie allein, Leitfaden 5.6), daneben Fast-Track und
// Jahresbetreuung, unten der Weg zum Vertrag im Überblick. Der Schalter „Urkunde · Mandat“ dreht sie zurück und wieder hin.
//
// Eine Urkunde je Seite: Dieses Blatt IST die Urkunde des Abschnitts „Ein Mandat“ (VerkaufProdukt) — die frühere Papier-Urkunde
// mit dem zweiten 2.799 € ist darin aufgegangen. Jeder Betrag kommt als Eigenschaft (SAETZE_BETRAEGE), hier steht keiner.
// Ablauf (drehbuch.ts, AKT), seit E-542 Nachtrag 1 in zwei Stufen: Ab 12 % im Bild erscheint die Urkunde (1,2 s) und wartet — sonst lag unter der
// Überschrift auf Laptops und am iPhone eine leere Fläche. Ab 55 % wendet sie sich: Drehung 1,6 s; Ziffern gestaffelt 0,08 s; zusammen ≈ 3,7 s.
// „Weniger Bewegung“, Fokus per Tastatur und Drucken: sofort die Rückseite. Stil: styles/global-ueberfahrt.css (.ue-m…).
// ═══════════════════════════════════════════════════════════════════════════
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { baueZeitleiste, neueUhr, type Uhr } from "./zeitleiste";
import { loeseUrkunde, setzeUrkunde, urkundeTeile, type UrkundenTeile } from "./urkunde-steuerung";
import { Urkunde } from "./Urkunde";
import { Siegel } from "./Siegel";
import { Mandat, type MandatTexte } from "./Mandat";
import { AKT, AKT_START, aktDrehbuch, type AktZahl } from "./drehbuch";
import { mitKurven } from "./drehbuch-kurven";
import { ruhigGewuenscht } from "../bewegung";
import { urkundeWoerter } from "@shared/fiaon-global-ueberfahrt";
import type { KartenStaat } from "../karte/daten";
import "@/styles/global-ueberfahrt.css";

export function UrkundenWende({ staat, sprache, m, onStart }: { staat: KartenStaat; sprache: "de" | "en"; m: MandatTexte; onStart?: () => void }) {
  const buehne = useRef<HTMLDivElement>(null), urkunde = useRef<HTMLDivElement>(null);
  const zahl = useRef<HTMLParagraphElement>(null), rumpf = useRef<HTMLDivElement>(null);
  const [seite, setSeite] = useState<"vorne" | "hinten">(() => (ruhigGewuenscht() ? "hinten" : "vorne"));
  const steuer = useRef<{ uhr: Uhr | null; gespielt: boolean; ende: () => void }>({ uhr: null, gespielt: false, ende: () => {} });
  const onStartRef = useRef(onStart);
  onStartRef.current = onStart;
  const W = urkundeWoerter(staat, sprache);

  // Startzustand vor dem ersten Bild (nur mit Bewegung): Karte tiefer, gekippt, unsichtbar; Ziffern und Zeilen warten.
  useLayoutEffect(() => {
    const el = urkunde.current, b = buehne.current;
    if (!el || !b) return;
    const teile: UrkundenTeile = urkundeTeile(el);
    const ziffern = () => Array.from(zahl.current?.querySelectorAll<HTMLElement>("[data-ziffer]") ?? []);
    const posten = () => Array.from(rumpf.current?.querySelectorAll<HTMLElement>("[data-posten]") ?? []);
    const teil = (n: string) => rumpf.current?.querySelector<HTMLElement>(`[data-teil="${n}"]`) ?? null;
    const glanzAn = () => zahl.current?.setAttribute("data-glanz", "");
    if (ruhigGewuenscht()) { glanzAn(); onStartRef.current?.(); return; }

    const S = { ...AKT_START } as Record<AktZahl, number>;
    const ZL = baueZeitleiste(AKT_START, mitKurven(aktDrehbuch()), AKT.ENDE);
    const schreibe = (el2: HTMLElement | null, v: number, hub: number, unschaerfe = 0) => {
      if (!el2) return;
      if (v >= 1) { el2.style.removeProperty("opacity"); el2.style.removeProperty("transform"); el2.style.removeProperty("filter"); return; }
      el2.style.opacity = v.toFixed(3);
      el2.style.transform = `translate3d(0,${(hub * (1 - v)).toFixed(2)}px,0)`;
      if (unschaerfe) el2.style.filter = `blur(${(unschaerfe * (1 - v)).toFixed(2)}px)`;
    };
    let gewendet = false;
    const bild = (t: number) => {
      ZL.zustandBei(t, S);
      setzeUrkunde(teile, { deckkraft: S.kOp, y: S.kY, kippX: S.kRx, drehung: S.dreh, perspektive: 1900, glanz: S.glanz });
      if (!gewendet && S.dreh >= 90) { gewendet = true; setSeite("hinten"); }
      ziffern().forEach((z, i) => {
        const v = S[`z${Math.min(i, AKT.ZIFFERN - 1)}` as AktZahl];
        if (v >= 1) { z.style.removeProperty("opacity"); z.style.removeProperty("transform"); z.style.removeProperty("filter"); return; }
        z.style.opacity = v.toFixed(3);
        z.style.transform = `translate3d(0,${(38 * (1 - v)).toFixed(2)}%,0)`;
        z.style.filter = `blur(${(10 * (1 - v)).toFixed(2)}px)`;
      });
      schreibe(teil("satz"), S.satz, 12);
      posten().forEach((p, i) => schreibe(p, i === 0 ? S.r0 : S.r1, 18));
      schreibe(teil("fuss"), S.fuss, 12);
    };
    const ende = () => {
      const st = steuer.current;
      st.uhr?.abbrechen(); st.uhr = null;
      bild(AKT.ENDE);
      // Das Stilblatt liest die Seite aus dem Attribut — es muss stehen, bevor es übernimmt (React schreibt es erst danach).
      el.setAttribute("data-seite", "hinten");
      // Ab jetzt dreht das Stilblatt (Schalter): Übergang 1,6 s mit der Kurve „wende“.
      loeseUrkunde(teile);
      setSeite("hinten");
      glanzAn();
    };
    steuer.current.ende = ende;
    bild(0);

    // Stufe 1: die Urkunde erscheint und bleibt bei AKT.WARTE stehen. Stufe 2 (wendeFrei): sie dreht sich zum Mandat.
    let wendeFrei = false;
    const spielen = () => {
      const st = steuer.current;
      if (st.gespielt) return;
      st.gespielt = true;
      onStartRef.current?.();
      st.uhr = neueUhr({ ende: AKT.ENDE, beiBild: (t) => { bild(t); if (!wendeFrei && t >= AKT.WARTE) st.uhr?.halt(); }, beiEnde: ende });
      st.uhr.los(0);
    };
    const wenden = () => { wendeFrei = true; spielen(); const u = steuer.current.uhr; if (u && !u.laeuft) u.los(); };
    const sofort = () => { const st = steuer.current; if (!st.gespielt) { st.gespielt = true; onStartRef.current?.(); } ende(); };
    // Der Anteil für die Wende wird je Meldung gerechnet: In sehr flachen Fenstern (Handy quer, starker Zoom) sind nie 55 % der Karte zu sehen —
    // dort genügt, was in vier Fünftel der Fensterhöhe passt. Darum mehrere Stufen; so stimmt es auch nach dem Drehen des Geräts.
    const wendeAb = () => Math.min(AKT.SCHWELLE, (0.8 * window.innerHeight) / Math.max(1, b.offsetHeight));
    const io = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((meldungen) => {
      const zuSehen = meldungen[meldungen.length - 1].intersectionRatio + 0.005;
      if (zuSehen >= wendeAb()) { io?.disconnect(); wenden(); } else if (zuSehen >= AKT.ZEIGEN) spielen();
    }, { threshold: [AKT.ZEIGEN, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, AKT.SCHWELLE] });
    if (io) io.observe(b); else sofort();
    b.addEventListener("focusin", sofort);
    window.addEventListener("beforeprint", sofort);
    return () => {
      io?.disconnect();
      b.removeEventListener("focusin", sofort);
      window.removeEventListener("beforeprint", sofort);
      steuer.current.uhr?.abbrechen();
    };
  }, []);


  const zeige = (s: "vorne" | "hinten") => {
    const st = steuer.current;
    if (st.uhr) {
      st.ende();
      // Klick mitten in der Wende: ende() hat „hinten“ direkt ins Dokument geschrieben. Hält React noch „vorne“ für den Stand, schreibt es
      // bei „vorne“ nichts zurück — Bild und Schalter widersprachen sich, der Link auf der Rückseite war tot. Darum hier selbst setzen.
      urkunde.current?.setAttribute("data-seite", s);
    }
    setSeite(s);
  };

  return (
    <div className="ue-akt-karte">
      <div className="ue-akt-buehne" ref={buehne}>
        <Urkunde ref={urkunde} groesse="gross" {...W} seite={seite} dekorativ={false}
          rueckseite={<Mandat m={m} siegel={<Siegel text={W.siegelText} />} zahlRef={zahl} rumpfRef={rumpf} />}
          style={{ ["--ue-wende-dauer" as string]: `${AKT.WENDE}s` } as CSSProperties} />
      </div>
      <div className="ue-wende">
        <div className="ue-wende-innen" role="group" aria-label={m.schalter.name}>
          <button type="button" aria-pressed={seite === "vorne"} onClick={() => zeige("vorne")}>{m.schalter.vorne}</button>
          <button type="button" aria-pressed={seite === "hinten"} onClick={() => zeige("hinten")}>{m.schalter.hinten}</button>
        </div>
      </div>
    </div>
  );
}

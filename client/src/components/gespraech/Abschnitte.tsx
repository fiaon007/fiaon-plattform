// ═══════════════════════════════════════════════════════════════════════════
// DIE ABSCHNITTE DER TERMINSEITE (E-617, 23.12.2026) — alles außer dem Buchen selbst (das steht in pages/vorsorge.tsx)
//
// Justin (23.12.2026): „viel hochwertiger … mehr Sektionen … Animationen“. Das eine Motiv ist die Stunde: 60 Striche, die sich
// immer neu ordnen (Striche.tsx). Der dunkle Stoff mit dem feinen Karo kommt aus dem Anzug im Porträt.
// Kein Name im Code (E-242), keine Zahl, die niemand belegt, kein Satz, der dem Partner Worte zuschreibt: „Satz“ zeigt nur, was
// er selbst in seinem Profil hinterlegt hat.
// Justin (28.12.2026): „ganze Seite optimieren“ → Buchen steht direkt unter dem Auftakt, alles danach ist kurz: der Ablauf als drei
// Schritte nebeneinander, die Themen überall als eine Liste, der letzte Knopf bei den Fragen statt in einem eigenen Abschnitt.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { gespraechMitKredit, gespraechTag, gespraechTelefonLink, gespraechThemaDarum, gespraechUhr, GESPRAECH_KREDIT_HINWEIS, GESPRAECH_THEMEN_HOECHSTENS, type GespraechProfil } from "@shared/fiaon-partner-gespraech";
import { VORSORGE_TEXTE, type VorsorgePartner, type VorsorgeTermin } from "@shared/fiaon-vorsorge";
import { Striche } from "./Striche";
import { figurFuer, type Figur } from "@shared/fiaon-striche-figuren";
import { useAb, useBlitz, useZeigerLicht, Worte } from "./bewegung";

const n = (i: number) => ({ "--n": i }) as CSSProperties;
/** „Herr X“ → „Herrn X“ (Dativ/Akkusativ); „Frau X“ bleibt. */
export const beugen = (herrFrau: string) => herrFrau.replace(/^Herr /, "Herrn ");
export function PfeilRund() { return <svg className="gs-pfeil" viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true"><path d="M5 12h13M12.5 6.5L18 12l-5.5 5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>; }
export function Haken() { return <svg className="gs-haken" viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="13" stroke="currentColor" strokeWidth="1.2" /><path d="M8.6 14.4l3.7 3.7 7-7.8" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" pathLength={100} /></svg>; }
/** Dunkle Tafel aus dem Stoff des Anzugs; das Karo leuchtet unter dem Zeiger auf. */
export function Stoff({ children, className = "", ...rest }: { children: ReactNode; className?: string; "aria-label"?: string }) {
  const ref = useRef<HTMLElement>(null); useZeigerLicht(ref);
  return <section ref={ref} className={`gs-stoff ${className}`} {...rest}>{children}</section>;
}

/** Das Band unter dem Auftakt: die nächste freie Stunde, Strich für Strich. Ein Klick trägt sie ein. */
export function Stundenband({ iso, dauerMin, wann, dunkel, onClick }: { iso: string; dauerMin: number; wann: string; dunkel: boolean; onClick: () => void }) {
  return (
    <button type="button" className="gs-band gs-naechste" data-striche onClick={onClick}>
      <span className="gs-band-kopf"><i className="gs-puls" />Nächste freie Zeit</span>
      <b>{wann}</b>
      <Striche figur="band" dunkel={dunkel} versatz={0.9} />
      <span className="gs-band-fuss" aria-hidden="true"><span>{gespraechUhr(iso)}</span><span>{gespraechUhr(new Date(new Date(iso).getTime() + dauerMin * 6e4))}</span></span>
    </button>
  );
}

/** Der Satz des Partners. Kurze Sätze stehen groß untereinander, ein längerer Text als ein Absatz. */
export function Satz({ profil }: { profil: GespraechProfil }) {
  if (!profil.vorstellung) return null;
  const teile = profil.vorstellung.match(/[^.!?]+[.!?]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [profil.vorstellung];
  const gross = teile.length > 1 && teile.length <= 4 && teile.every((x) => x.length <= 46);
  return (
    <blockquote className={`gs-satz${gross ? " gross" : ""}`}>
      {gross ? teile.map((x, i) => <Worte key={x} als="p" text={x} ab={i * 2} />) : <Worte als="p" text={profil.vorstellung} />}
      <cite data-auf style={n(3)}>{profil.name}</cite>
    </blockquote>
  );
}

// ── So läuft das Gespräch ───────────────────────────────────────────────────
const SCHRITTE = [
  { titel: "Erst wird zugehört", text: "Sie erzählen, was gerade ansteht und was Sie sich wünschen. Mehr braucht es zum Start nicht." },
  { titel: "Dann wird es klar", text: "Sie sehen, was Sie schon haben, was fehlt und welche Wege es gibt." },
  { titel: "Sie bestimmen das Tempo", text: "Ob und wie es weitergeht, entscheiden Sie in Ruhe nach dem Gespräch." },
];
export function Ablauf({ dauerMin }: { dauerMin: number }) {
  return (
    <div className="gs-ablauf" data-gespraech="ablauf">
      <Worte text={dauerMin === 60 ? "So läuft Ihre Stunde." : "So läuft Ihr Gespräch."} />
      <div className="gs-abl-liste">{SCHRITTE.map((s, i) => <Schritt key={s.titel} {...s} i={i} />)}</div>
    </div>
  );
}
/** Die Uhr füllt sich von Schritt zu Schritt, sobald er ins Bild kommt. */
function Schritt({ titel, text, i }: { titel: string; text: string; i: number }) {
  const [da, setDa] = useState(false); const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!ref.current || typeof IntersectionObserver === "undefined") return; const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setDa(true); io.disconnect(); } }, { rootMargin: "0px 0px -12% 0px" }); io.observe(ref.current); return () => io.disconnect(); }, []);
  return (
    <div className="gs-abl-schritt" ref={ref}>
      <div className="gs-abl-klein" aria-hidden="true"><Striche figur="uhr" dunkel anteil={da ? (i + 1) / 3 : 0.001} /></div>
      <div data-auf style={n(i)}><h3>{titel}</h3><p>{text}</p></div>
    </div>
  );
}

// ── Die Themen ──────────────────────────────────────────────────────────────
type ThemenProps = { themen: VorsorgePartner["themen"]; wahl: string[]; klick: (k: string) => void };
/** Die Fragen als eine Liste, am Handy wie am Computer. Am Computer zeichnen die Striche daneben, worum es geht. */
export function Themen({ themen, wahl, klick }: ThemenProps) {
  const breit = useAb(900);
  const [zeig, setZeig] = useState(themen[0]?.key ?? ""); const [selbst, setSelbst] = useState(true); const [blitz, setBlitz] = useBlitz();
  useEffect(() => { if (!breit || !selbst || themen.length < 2) return; const t = window.setInterval(() => { if (!document.hidden) setZeig((k) => themen[(themen.findIndex((x) => x.key === k) + 1) % themen.length].key); }, 4200); return () => window.clearInterval(t); }, [breit, selbst, themen]);
  const t = themen.find((x) => x.key === zeig) ?? themen[0]; const zeigen = (k: string) => { setSelbst(false); setZeig(k); };
  return (
    <div className="gs-th">
      <div className="gs-fragen" role="group" aria-label={VORSORGE_TEXTE.schritt1}>
        {themen.map((x) => {
          const an = wahl.includes(x.key);
          return (
            <button key={x.key} type="button" aria-pressed={an} className={`${an ? "an" : ""}${breit && zeig === x.key ? " zeigt" : ""}`} disabled={!an && wahl.length >= GESPRAECH_THEMEN_HOECHSTENS}
              onPointerEnter={(e) => e.pointerType === "mouse" && zeigen(x.key)} onFocus={() => zeigen(x.key)} onClick={() => { zeigen(x.key); if (!an) setBlitz(x.key); klick(x.key); }}>
              <Haken /><span className="gs-frage">{x.frage}</span><span className="gs-thema">{x.titel}</span>
              {!breit && gespraechMitKredit([x.key]) && <span className="gs-kredit">{GESPRAECH_KREDIT_HINWEIS}</span>}
            </button>
          );
        })}
      </div>
      {breit && t && (
        <Stoff className="gs-th-buehne"><div className="gs-th-bild" data-striche><Striche figur={blitz === t.key ? "haken" : figurFuer(t.key)} dunkel staerke={1.1} /></div>
          <div className="gs-th-text" key={t.key}><h3>{t.titel}</h3><p>{gespraechThemaDarum(t.key)}</p>{gespraechMitKredit([t.key]) && <p className="gs-kredit">{GESPRAECH_KREDIT_HINWEIS}</p>}</div>
        </Stoff>
      )}
    </div>
  );
}

// ── So sprechen Sie ─────────────────────────────────────────────────────────
const WIE: Record<string, { figur: Figur; titel: string }> = { telefon: { figur: "stimme", titel: "Am Telefon" }, vor_ort: { figur: "buero", titel: "Im Büro" }, video: { figur: "video", titel: "Per Video" } };
export function WieSprechen({ partner, art, setArt }: { partner: VorsorgePartner; art: string; setArt: (k: string) => void }) {
  const pr = partner.profil; const ort = pr.buero ? pr.buero.plzOrt.replace(/^\d{4,5}\s*/, "") : "";
  const text = (k: string) => (k === "telefon" ? `${pr.herrFrau} ruft Sie zur vereinbarten Zeit an.` : k === "video" ? "Mit Bild, bequem von zu Hause aus." : pr.buero ? `${pr.buero.strasse}, ${ort}` : "Persönlich vor Ort.");
  return (
    <div className="gs-wie" role="radiogroup" aria-label={VORSORGE_TEXTE.artFrage}>
      {partner.arten.map((a, i) => { const w = WIE[a.key] ?? WIE.telefon; const an = art === a.key; return (
        <button key={a.key} type="button" role="radio" aria-checked={an} className={an ? "an" : ""} data-striche data-auf style={n(i)} onClick={() => setArt(a.key)}>
          <span className="gs-wie-bild"><Striche figur={w.figur} dunkel={an} groesse={0.8} /></span><b>{w.titel}</b><span>{text(a.key)}</span><Haken />
        </button>
      ); })}
    </div>
  );
}

// ── Nach der Buchung ────────────────────────────────────────────────────────
export function BisDahin({ termin }: { termin: VorsorgeTermin }) {
  const jetzt = new Date(), tage = Math.round((new Date(`${gespraechTag(termin.iso)}T12:00:00Z`).getTime() - new Date(`${gespraechTag(jetzt)}T12:00:00Z`).getTime()) / 864e5), minuten = (new Date(termin.iso).getTime() - jetzt.getTime()) / 6e4;
  if (minuten < 0) return null;
  const pr = termin.profil;
  const liste = [
    { wann: "Jetzt", text: "Die Bestätigung mit Kalendereintrag liegt in Ihrem Postfach." },
    ...(tage >= 2 ? [{ wann: "Am Tag vorher", text: "Wir erinnern Sie kurz per E-Mail." }] : []),
    ...(minuten > 80 ? [{ wann: "Eine Stunde vorher", text: "Noch eine kurze Erinnerung. Dann ist alles bereit." }] : []),
    { wann: `${gespraechUhr(termin.iso)} Uhr`, text: termin.artKey === "telefon" ? `${pr.herrFrau} ruft Sie an.` : termin.artKey === "video" ? (termin.video ? "Sie öffnen den Video-Link aus der Bestätigung." : `${pr.herrFrau} spricht mit Ihnen per Video.`) : `Sie treffen ${beugen(pr.herrFrau)} im Büro${pr.buero ? `, ${pr.buero.strasse}` : ""}.` },
  ];
  return (
    <div className="gs-bis" data-gespraech="bis-dahin">
      <Worte text={tage <= 0 ? "Heute ist es so weit." : tage === 1 ? "Morgen ist es so weit." : `Noch ${tage} Tage.`} />
      <ol data-auf="linie">{liste.map((x, i) => <li key={x.wann} style={n(i)}><b>{x.wann}</b><span>{x.text}</span></li>)}</ol>
    </div>
  );
}

// ── Gut zu wissen ───────────────────────────────────────────────────────────
/** `ohneKredit`: Der Partner bietet kein Kreditthema an, dann steht das hier offen. `cta`: der letzte Weg zum Termin. */
export function GutZuWissen({ profil, ohneKredit = false, cta }: { profil: GespraechProfil; ohneKredit?: boolean; cta?: { wann: string; onClick: () => void } | null }) {
  const [auf, setAuf] = useState(0); const zu = beugen(profil.herrFrau);
  const fragen = [
    { f: "Was kostet mich das Gespräch?", a: "Nichts. Das Gespräch ist kostenlos, und danach entscheiden Sie in Ruhe, ob es weitergeht." },
    { f: "Muss ich etwas vorbereiten?", a: "Nein. Wenn Sie mögen, legen Sie Verträge oder Fragen bereit, zu denen Sie etwas wissen möchten." },
    ...(ohneKredit ? [{ f: "Geht es in dem Gespräch um einen Kredit?", a: "Nein, Kredite werden in diesem Gespräch nicht vermittelt. Sie ordnen, was hereinkommt, was fest abgeht und was übrig bleibt." }] : []),
    { f: "Was ist, wenn mir etwas dazwischenkommt?", a: "Dann verschieben Sie den Termin oder sagen ihn ab, hier auf dieser Seite und ohne Anruf." },
    { f: `Welche Angaben bekommt ${profil.herrFrau} von mir?`, a: "Ihren Namen, Ihre Telefonnummer, Ihre E-Mail-Adresse, Ihre Themen und den Termin. Dazu Ihre Nachricht, wenn Sie eine schreiben. Und alles erst, wenn Sie beim Buchen zustimmen." },
    { f: "Was erfährt FIAON?", a: `Nur, ob das Gespräch stattgefunden hat. Worüber Sie sprechen, bleibt zwischen Ihnen und ${zu}.` },
  ];
  return (
    <section className="gs-tafel gs-wissen" aria-label="Gut zu wissen">
      <div className="gs-breit">
        <Worte text={cta ? "Gut zu wissen, bevor Sie buchen." : "Gut zu wissen."} />
        <div className="gs-faq">
          {fragen.map((x, i) => (
            <div key={x.f} className={auf === i ? "auf" : ""} data-auf style={n(i * 0.6)}>
              <h3><button type="button" aria-expanded={auf === i} aria-controls={`gs-faq-${i}`} onClick={() => setAuf(auf === i ? -1 : i)}><span>{x.f}</span><i aria-hidden="true" /></button></h3>
              <div className="gs-faq-text" id={`gs-faq-${i}`} role="region" aria-hidden={auf !== i}><p>{x.a}</p></div>
            </div>
          ))}
        </div>
        {cta && <div className="gs-noch"><p>Nächste freie Zeit: <b>{cta.wann}</b></p><button type="button" className="gs-knopf" onClick={cta.onClick}><span>Diese Zeit nehmen</span><PfeilRund /></button></div>}
      </div>
    </section>
  );
}

// ── Direkter Kontakt ────────────────────────────────────────────────────────
export function Direkt({ profil }: { profil: GespraechProfil }) {
  if (!profil.telefon && !profil.email && !profil.buero) return null;
  return (
    <Stoff className="gs-tafel gs-direkt" aria-label="Direkter Kontakt">
      <div className="gs-breit">
        <Worte text="Lieber gleich persönlich?" />
        <div className="gs-wege">
          {profil.telefon && <a href={gespraechTelefonLink(profil.telefon)} data-auf><small>Anrufen</small><b>{profil.telefon}</b><PfeilRund /></a>}
          {profil.email && <a href={`mailto:${profil.email}`} data-auf style={n(1)}><small>Schreiben</small><b className={profil.email.length > 24 ? "lang" : ""}>{profil.email}</b><PfeilRund /></a>}
          {profil.buero && <a href={profil.buero.karte} target="_blank" rel="noreferrer" data-auf style={n(2)}><small>Vorbeikommen</small><b>{profil.buero.strasse}, {profil.buero.plzOrt.replace(/^(\d{4,5})\s+/, "$1\u00a0")}</b><PfeilRund /></a>}
        </div>
      </div>
    </Stoff>
  );
}

// ── Der Moment der Buchung ──────────────────────────────────────────────────
export type VorhangStand = null | "laeuft" | "steht" | "auf";
/** Solange der Server bucht, läuft die Uhr einmal herum; steht der Termin, ordnen sich die Striche zum Haken, und der Vorhang geht auf. */
export function Vorhang({ stand, wann }: { stand: VorhangStand; wann: string }) {
  const [an, setAn] = useState(0.001); useEffect(() => { if (stand === "laeuft") { const t = window.setTimeout(() => setAn(0.94), 60); return () => window.clearTimeout(t); } if (!stand) setAn(0.001); }, [stand]);
  if (!stand) return null;
  return (
    <div className={`gs-vorhang gs-stoff ${stand}`} aria-hidden="true">
      <div className="gs-vorhang-bild"><Striche figur={stand === "laeuft" ? "uhr" : "haken"} dunkel anteil={stand === "laeuft" ? an : 0} zeiger={false} versatz={0.3} staerke={1.15} /></div>
      <p key={stand === "laeuft" ? "l" : "s"}>{stand === "laeuft" ? VORSORGE_TEXTE.bucht : wann}</p>
    </div>
  );
}

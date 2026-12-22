import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AgentShell } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl, istHandy, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-sonstige.css";

// ═══════════════════════════════════════════════════════════════════════════
// /agent/mails — jede Kundenmail, wie der Kunde sie sieht (28.08.2026)
//
// Justins Auftrag: „Es soll eine Seite geben für die Mitarbeiter, wo sie
// sämtliche E-Mails als Vorschau sehen können, wie sie der Kunde sieht."
//
// Warum das zählt: Wer am Telefon sagt „Sie bekommen gleich eine E-Mail von
// uns", sollte wissen, wie sie aussieht und was drinsteht. Vorher musste man
// dafür in Brevo klicken — jetzt liegt sie einen Klick entfernt, gerendert
// von EXAKT der Funktion, die auch versendet.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf … achte auch auf Scrollfehler“.
// VORHER: ~69 Karten im Raster, die Vorschau als festes Fenster über der Seite — Esc schloss nicht, das Fenster hing
//   an der Weichzeichner-Fläche und ging bei langer Galerie außerhalb des Bildes auf, die Seite dahinter rollte weiter.
//   Kein Ladezeichen (sah aus wie „leer“), Fehler ohne „Nochmal“, die Gruppe „team“ ohne deutschen Namen, Blau.
// NACHHER: Arbeitsplatz (B): links die Liste (eine Zeile je Mail, unter „Alle“ nach Bereich), rechts die Vorschau IN
//   der Seite (dieselbe iframe-Quelle). Kein Fenster mehr → kein Scroll-, Esc- oder Ebenen-Fehler. ↑/↓ wandert durch
//   die Liste. Handy: Liste → Vorschau mit „Alle Mails“ (Rückweg führt zur Zeile zurück). Laden als Skelett, Fehler
//   mit „Nochmal laden“ (derselbe Aufruf). Verschickt wird hier weiter nichts.
//   Logik unverändert: GET /api/fiaon/agent/mail/galerie, iframe GET /api/fiaon/agent/mail/galerie/:type.
// ═══════════════════════════════════════════════════════════════════════════

interface MailEintrag {
  type: string; label: string; gruppe: string; klartext: string;
  betreff: string | null; hatVorlage: boolean; absender: string | null;
}

const GRUPPEN_NAME: Record<string, string> = {
  konto: "Konto & Zugang",
  zahlung: "Zahlung & Raten",
  termin: "Termine",
  dokumente: "Auskunft & Dokumente",
  lead: "Interessenten",
  // E-567: vorher stand hier klein „team“ — darin stecken Zusage und Absage an Bewerber.
  team: "Bewerbungen",
};
/** Reihenfolge der Bereiche (unbekannte hängen sich hinten an). */
const REIHENFOLGE = ["konto", "zahlung", "termin", "dokumente", "lead", "team"];
const gruppenName = (g: string) => GRUPPEN_NAME[g] ?? g;

/** Nach oben — im Office rollt #root (html/body/#root: height 100 % + overflow auto), sonst das Fenster. */
function nachOben() {
  const r = document.getElementById("root");
  if (r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible") r.scrollTo({ top: 0 });
  else window.scrollTo({ top: 0 });
}
/** Handy-Breite als Zustand (folgt dem Drehen und dem Ändern der Fenstergröße). */
function useHandy(): boolean {
  const [handy, setHandy] = useState(istHandy);
  useEffect(() => {
    const m = window.matchMedia?.("(max-width: 899px)");
    if (!m) return;
    const f = () => setHandy(m.matches);
    m.addEventListener?.("change", f);
    return () => m.removeEventListener?.("change", f);
  }, []);
  return handy;
}

export default function AgentMailsPage() {
  return (
    <AgentShell>
      <Galerie />
    </AgentShell>
  );
}

function Galerie() {
  useNeueSeite("Unsere E-Mails");
  const melden = useMeldung();
  const [mails, setMails] = useState<MailEintrag[]>([]);
  const [fehler, setFehler] = useState(false);
  // Warum die Liste nicht kam (Status der Antwort, 0 = keine Verbindung) — „Verbindung kurz weg“ stimmt nicht immer.
  const [fehlerArt, setFehlerArt] = useState(0);
  const [offen, setOffen] = useState<MailEintrag | null>(null);
  const [gruppe, setGruppe] = useState<string>("alle");
  // E-567: Laden sichtbar machen und „Nochmal laden“ (derselbe Aufruf) — vorher sah eine ladende Galerie leer aus.
  const [laedt, setLaedt] = useState(true);
  const [versuch, setVersuch] = useState(0);
  const handy = useHandy();
  const zuletzt = useRef<string | null>(null);
  const reiterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let an = true;
    // „Nochmal laden“ sagt, ob es geklappt hat — als Meldung, die immer im Bild steht (beim ersten Laden still).
    const nochmal = versuch > 0;
    // Die Fehlerkarte bleibt bis zur neuen Antwort stehen — so sieht man „Lädt …“, und der Knopf behält den Fokus.
    setLaedt(true);
    fetch("/api/fiaon/agent/mail/galerie", { credentials: "include" })
      .then((r) => { if (an) setFehlerArt(r.status); return r.json(); })
      .then((d) => {
        if (!an) return;
        // Nur eine echte Galerie-Antwort zählt (mit Liste) — sonst stürzte die Seite bei `mails.map` ab.
        if (d?.ok && Array.isArray(d.mails)) {
          setMails(d.mails); setFehler(false);
          if (nochmal) {
            melden(`Die Galerie ist geladen – ${d.mails.length} Mails.`);
            window.setTimeout(() => reiterRef.current?.querySelector<HTMLElement>("button.an")?.focus({ preventScroll: true }), 60);
          }
        }
        else { setFehler(true); if (nochmal) melden("Die Galerie lässt sich noch nicht laden. Bitte gleich noch einmal.", "fehler"); }
      })
      .catch(() => { if (!an) return; setFehlerArt(0); setFehler(true); if (nochmal) melden("Keine Verbindung zum Server – bitte gleich noch einmal.", "fehler"); })
      .finally(() => { if (an) setLaedt(false); });
    return () => { an = false; };
  }, [versuch]); // eslint-disable-line react-hooks/exhaustive-deps

  const gruppen = useMemo(() => {
    const da = Array.from(new Set(mails.map((m) => m.gruppe))).filter(Boolean);
    return [...REIHENFOLGE.filter((g) => da.includes(g)), ...da.filter((g) => !REIHENFOLGE.includes(g))];
  }, [mails]);
  // Unter „Alle“ nach Bereich geordnet (mit Zwischenüberschrift), sonst in der Reihenfolge des Servers.
  const sichtbar = useMemo(() => {
    const liste = mails.filter((m) => gruppe === "alle" || m.gruppe === gruppe);
    if (gruppe !== "alle") return liste;
    return gruppen.flatMap((g) => liste.filter((m) => m.gruppe === g)).concat(liste.filter((m) => !m.gruppe));
  }, [mails, gruppe, gruppen]);
  const anzahl = (g: string) => (g === "alle" ? mails.length : mails.filter((m) => m.gruppe === g).length);
  const ohneVorlage = mails.filter((m) => !m.hatVorlage).length;

  // Am Rechner steht immer eine Vorschau: die erste Mail mit Vorlage ist gewählt — auch nach einem Bereichswechsel.
  useEffect(() => {
    if (handy || laedt) return;
    if (!offen || !sichtbar.some((m) => m.type === offen.type)) setOffen(sichtbar.find((m) => m.hatVorlage) ?? null);
  }, [handy, laedt, sichtbar]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handy: Die Vorschau wirkt wie eine eigene Seite — die Zurück-Geste führt darum zur Liste, nicht aus dem Raum.
  const eigenerEintrag = useRef(false);
  const waehlen = (m: MailEintrag) => {
    if (handy && !offen) { window.history.pushState({ ...(window.history.state ?? {}), fiaonMail: m.type }, ""); eigenerEintrag.current = true; }
    setOffen(m);
  };
  useEffect(() => {
    if (!handy) return;
    const zurueck = () => { if (!eigenerEintrag.current) return; eigenerEintrag.current = false; setOffen(null); };
    window.addEventListener("popstate", zurueck);
    return () => window.removeEventListener("popstate", zurueck);
  }, [handy]);

  // Nach einem Bereichswechsel steht die gewählte Zeile in der Liste im Bild (nur die Liste rollt, nie die Seite).
  useEffect(() => {
    if (handy) return;
    const raf = window.requestAnimationFrame(() => {
      const z = document.querySelector<HTMLElement>(".r-sonstige-mails .r-sonstige-waehlen.an");
      let box = z?.parentElement ?? null;
      while (box && box !== document.body && !(box.scrollHeight > box.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
      if (!z || !box || box === document.body || box.id === "root") return;
      const zr = z.getBoundingClientRect(); const br = box.getBoundingClientRect();
      if (zr.top < br.top || zr.bottom > br.bottom) box.scrollTop += zr.top - br.top - (br.height - zr.height) / 2;
    });
    return () => window.cancelAnimationFrame(raf);
  }, [gruppe]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handy: die Vorschau ersetzt die Liste und beginnt oben; „Alle Mails“ führt zur Zeile zurück.
  useEffect(() => {
    if (!handy) { if (offen) zuletzt.current = offen.type; return; }
    if (offen) {
      zuletzt.current = offen.type;
      nachOben();
      window.requestAnimationFrame(() => document.querySelector<HTMLElement>(".r-sonstige-mails .r-sonstige-zurueck")?.focus({ preventScroll: true }));
    } else if (zuletzt.current) {
      // Mit „Alle Mails“ geschlossen: den eigenen Verlaufs-Eintrag wieder wegnehmen (die Zurück-Geste hat das schon getan).
      if (eigenerEintrag.current) { eigenerEintrag.current = false; window.history.back(); }
      const id = zuletzt.current;
      window.requestAnimationFrame(() => {
        const z = document.getElementById(`r-sonstige-mail-${id}`);
        z?.scrollIntoView({ block: "center" });
        z?.focus({ preventScroll: true });
      });
    }
  }, [offen?.type, handy]); // eslint-disable-line react-hooks/exhaustive-deps

  // Der gewählte Reiter steht ganz im Bild (am Handy rollen die Reiter waagerecht) — ohne die Seite zu bewegen.
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const box = reiterRef.current; const t = box?.querySelector<HTMLElement>("button.an");
      if (!t || !box || box.scrollWidth <= box.clientWidth) return;
      const tr = t.getBoundingClientRect(); const br = box.getBoundingClientRect();
      if (tr.left < br.left || tr.right > br.right) box.scrollBy({ left: tr.right > br.right ? tr.right - br.right + 24 : tr.left - br.left - 12, behavior: ohneBewegung() ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [gruppe, gruppen.length]);

  /** ↑ ↓ wandern durch die Liste (am Rechner zeigt die Vorschau gleich mit). Zeilen ohne Vorlage werden übersprungen. */
  const pfeile = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const ziel = e.target as HTMLElement;
    if (!ziel.classList?.contains("r-sonstige-waehlen")) return;
    const alle = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(".r-sonstige-waehlen:not(:disabled)"));
    const n = alle[alle.indexOf(ziel as HTMLButtonElement) + (e.key === "ArrowDown" ? 1 : -1)];
    if (!n) return;
    e.preventDefault();
    n.focus();
    if (!handy) { const m = sichtbar.find((x) => x.type === n.dataset.typ); if (m) setOffen(m); }
  };

  const mitVorschau = handy && !!offen;
  const ohneListe = fehler && !mails.length;
  const fehlerSatz = fehlerArt === 401
    ? "Du bist abgemeldet. Lade die Seite neu und melde dich wieder an."
    : fehlerArt === 0
      ? "Die Verbindung zum Server ist gerade weg. Lade die Liste gleich noch einmal."
      : "Der Server gibt die Liste gerade nicht heraus. Lade sie noch einmal – bleibt es so, sag der Leitung Bescheid.";
  let gruppeVorher = "";

  return (
    <>
      <Rundgang raum="mails" titel={RUNDGAENGE.mails.titel} schritte={RUNDGAENGE.mails.schritte} />
      <Seite className={`r-sonstige r-sonstige-mails${mitVorschau ? " r-sonstige-mit-vorschau" : ""}`}>
        <Seitenkopf
          auge="Mail-Galerie"
          titel="Unsere E-Mails"
          unter={<>Jede Mail, die wir an Kunden schicken – genau so, wie sie ankommt. Sagst du am Telefon „Sie bekommen gleich eine E‑Mail“, weißt du hier vorher, was drinsteht.</>}
          tun={(
            <div className="r-sonstige-kopfzahl" aria-live="polite">
              <b>{!mails.length && (laedt || fehler) ? "–" : <Zahl n={mails.length} />}</b>
              <span>{mails.length === 1 ? "Mail" : "Mails"}{ohneVorlage > 0 ? ` · ${ohneVorlage} ohne Vorlage` : ""}</span>
            </div>
          )}
        />

        {fehler && (
          <div className="r-sonstige-ladefehler" role="alert">
            <div>
              <b>Die Galerie lässt sich gerade nicht laden.</b>
              <p>{fehlerSatz}</p>
            </div>
            <button type="button" className="on-knopf" onClick={() => { if (!laedt) setVersuch((v) => v + 1); }} aria-disabled={laedt || undefined} aria-busy={laedt || undefined}>{laedt ? "Lädt …" : "Nochmal laden"}</button>
          </div>
        )}

        {(mails.length > 0 || (laedt && !fehler)) && (
          <div className="on-reiter r-sonstige-reiter" ref={reiterRef} role="group" aria-label="Nach Bereich filtern">
            {["alle", ...gruppen].map((g) => (
              <button key={g} type="button" className={gruppe === g ? "an" : undefined} aria-pressed={gruppe === g}
                onClick={() => setGruppe(g)} title={g === "alle" ? "Alle Mails zeigen" : `Nur „${gruppenName(g)}“ zeigen`}>
                {g === "alle" ? "Alle" : gruppenName(g)}<em>{anzahl(g)}</em>
              </button>
            ))}
          </div>
        )}

        {!ohneListe && <div className={`on-arbeitsplatz r-sonstige-mails-flaeche${offen ? " akte-offen" : ""}`}>
          <section className="on-arbeitsplatz-liste r-sonstige-liste-spalte" aria-label="Alle Mails">
            <header className="r-sonstige-liste-kopf">
              <div>
                <h2>{gruppe === "alle" ? "Alle Mails" : gruppenName(gruppe)}</h2>
                <p>{handy ? "Antippen zeigt die Mail so, wie der Kunde sie sieht." : "Anklicken zeigt die Vorschau rechts. Mit ↑ ↓ blätterst du weiter."}</p>
              </div>
              {gruppe !== "alle" && <span className="r-sonstige-liste-zahl"><Zahl n={sichtbar.length} /></span>}
            </header>

            {laedt && !mails.length ? (
              <div className="r-sonstige-lade" aria-busy="true" aria-label="Die Mails werden geladen">
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="on-skelett" style={{ ["--i" as any]: i }} />)}
              </div>
            ) : !sichtbar.length ? (
              <p className="r-sonstige-nichts">In diesem Bereich gibt es noch keine Mail.</p>
            ) : (
              <ul className="r-sonstige-zeilen" onKeyDown={pfeile}>
                {sichtbar.map((m, i) => {
                  const an = offen?.type === m.type;
                  const kopf = gruppe === "alle" && m.gruppe !== gruppeVorher ? (gruppeVorher = m.gruppe, true) : false;
                  return (
                    <li key={m.type} className="r-sonstige-zeilen-eintrag">
                      {kopf && <span className="r-sonstige-gruppe" aria-hidden="true">{gruppenName(m.gruppe)}<em>{anzahl(m.gruppe)}</em></span>}
                      <button type="button" id={`r-sonstige-mail-${m.type}`} data-typ={m.type}
                        className={`r-sonstige-waehlen${an ? " an" : ""}${m.hatVorlage ? "" : " ohne"}`}
                        style={{ ["--i" as any]: Math.min(i, 16) }}
                        disabled={!m.hatVorlage} aria-current={an ? "true" : undefined}
                        title={m.hatVorlage ? `Vorschau: ${m.label}` : "Für diese Mail gibt es noch keine Vorlage – darum keine Vorschau."}
                        onClick={() => m.hatVorlage && waehlen(m)}>
                        <span className="r-sonstige-zeile-text">
                          <b>{m.label}</b>
                          <small>{m.betreff ? <>Betreff: „{m.betreff}“</> : m.klartext}</small>
                        </span>
                        <span className="r-sonstige-zeile-rechts">
                          {m.hatVorlage ? <span className="r-sonstige-absender">{m.absender ?? ""}</span> : <em className="r-sonstige-folgt">Vorlage folgt</em>}
                          {m.hatVorlage && <i className="r-sonstige-pfeil" aria-hidden="true">›</i>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="r-sonstige-liste-fuss">Verschickt wird hier nichts. Senden geht in der Kundenakte über „E-Mail senden“ – dort mit den echten Daten des Kunden.</p>
          </section>

          <section className="on-arbeitsplatz-akte r-sonstige-vorschau" aria-label="Vorschau der gewählten Mail">
            {offen ? (
              <div className="r-sonstige-vorschau-innen" key={offen.type}>
                <button type="button" className="r-sonstige-zurueck" onClick={() => setOffen(null)} aria-label="Zurück zur Liste aller Mails">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
                  Alle Mails
                </button>
                <Vorschau m={offen} />
              </div>
            ) : (
              <div className="r-sonstige-vorschau-leer">
                {laedt ? <div className="on-skelett r-sonstige-rahmen-skelett" aria-hidden="true" /> : (
                  <>
                    <span className="r-sonstige-leer-zeichen" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></svg>
                    </span>
                    <b>{sichtbar.some((m) => m.hatVorlage) ? "Wähle links eine Mail." : "Hier gibt es noch keine Vorschau."}</b>
                    <p>{sichtbar.some((m) => m.hatVorlage) ? "Du siehst sie dann genau so, wie sie beim Kunden ankommt – mit Beispieldaten." : "In diesem Bereich hat noch keine Mail eine fertige Vorlage."}</p>
                  </>
                )}
              </div>
            )}
          </section>
        </div>}
      </Seite>
    </>
  );
}

/** Die Vorschau einer Mail: Kopf (Bereich, Name, Betreff, Absender, wann sie rausgeht) und die Mail selbst. */
function Vorschau({ m }: { m: MailEintrag }) {
  const [zustand, setZustand] = useState<"laedt" | "ok" | "fehler">("laedt");
  const [runde, setRunde] = useState(0);
  const [grund, setGrund] = useState<"vorlage" | "abgemeldet" | null>(null);
  const huelleRef = useRef<HTMLDivElement>(null);
  // Handy: Die ganze Mail passt verkleinert ins Bild („so kommt sie an“) — zum Lesen macht ein Tipp sie groß.
  const [gross, setGross] = useState(false);
  const [verkleinert, setVerkleinert] = useState(false);
  const handy = useHandy();
  const rahmenRef = useRef<HTMLIFrameElement>(null);
  // Die Mail ist für ~600 px gebaut. Ist der Rahmen schmaler (Handy, kleiner Rechner), wird sie auf seine Breite
  // verkleinert — sonst müsste man seitlich schieben. Nur die Anzeige hier; die Mail selbst bleibt, wie sie ist.
  const einpassen = useCallback(() => {
    const f = rahmenRef.current;
    if (!f) return;
    try {
      const d = f.contentDocument; const wurzel = d?.documentElement;
      if (!d || !wurzel) return;
      wurzel.style.zoom = "1";
      const breit = Math.max(wurzel.scrollWidth, d.body?.scrollWidth ?? 0);
      const frei = f.clientWidth;
      const amHandy = istHandy();
      const zoom = frei > 0 && breit > frei + 4 ? Math.max(0.45, frei / breit) : 1;
      setVerkleinert(zoom < 0.95);
      const zeig = amHandy && gross && zoom < 0.95 ? 0.9 : zoom;
      wurzel.style.zoom = String(zeig);
      // Handy: Der Rahmen ist so hoch wie die Mail — nur die Seite rollt, nicht zwei Dinge ineinander.
      if (amHandy) {
        // Wie hoch eine verkleinerte Mail ist, messen die Browser verschieden — darum: schätzen, und solange innen noch etwas
        // zu rollen ist, höher machen.
        const w = f.contentWindow;
        let hoch = Math.max(240, Math.ceil((d.body?.scrollHeight ?? 0) * zeig));
        f.style.height = `${hoch}px`;
        for (let n = 0; w && n < 4; n++) {
          w.scrollTo(0, 1e6);
          const rest = Math.ceil(w.scrollY);
          if (rest < 2) break;
          hoch += rest;
          f.style.height = `${hoch}px`;
        }
        w?.scrollTo(0, 0);
      } else f.style.height = "";
    } catch { /* nicht lesbar: so lassen, wie es ist */ }
  }, [gross]);
  const einpassenRef = useRef(einpassen);
  einpassenRef.current = einpassen;
  useEffect(() => { einpassen(); }, [einpassen]);
  useEffect(() => {
    const f = rahmenRef.current;
    if (!f || typeof ResizeObserver === "undefined") return;
    // Nur auf die BREITE hören — die Höhe setzt am Handy die Anpassung selbst.
    let breite = f.clientWidth;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      if (f.clientWidth === breite) return;
      breite = f.clientWidth;
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => einpassenRef.current());
    });
    ro.observe(f);
    return () => { ro.disconnect(); window.cancelAnimationFrame(raf); };
  }, [runde]);
  // Das iframe zeigt bei einem Fehler nur rohen Text („Keine Vorlage.“, „Serverfehler“, JSON bei abgelaufener Anmeldung).
  // Eine echte Mail hat immer ihr Gerüst aus Tabellen — fehlt es, steht statt des rohen Textes ein Satz mit „Nochmal“.
  const geladen = (e: React.SyntheticEvent<HTMLIFrameElement>) => {
    let kaputt = false;
    let warum: "vorlage" | "abgemeldet" | null = null;
    try {
      const d = e.currentTarget.contentDocument;
      const text = (d?.body?.innerText ?? "").trim();
      kaputt = !!d && !d.querySelector("table, img") && text.length < 400;
      if (kaputt) warum = /Keine Vorlage/i.test(text) ? "vorlage" : /anmeld|angemeldet|Unauthorized|401/i.test(text) ? "abgemeldet" : null;
    } catch { kaputt = false; }
    setGrund(warum);
    setZustand(kaputt ? "fehler" : "ok");
    if (!kaputt) einpassen();
    // Nach „Nochmal laden“ steht der Fokus am Rahmen, nicht im Leeren.
    if (runde > 0 && (!document.activeElement || document.activeElement === document.body)) huelleRef.current?.focus({ preventScroll: true });
  };
  return (
    <>
      <div className="r-sonstige-vorschau-kopf">
        <span className="on-auge">{gruppenName(m.gruppe)}</span>
        <h2 className="r-sonstige-vorschau-titel">{m.label}</h2>
        {m.betreff && <p className="r-sonstige-betreff"><span>Betreff</span>„{m.betreff}“</p>}
        <p className="r-sonstige-wann"><i className="on-punkt-farbe still" aria-hidden="true" /><span><b>Wann sie rausgeht:</b> {m.klartext}</span></p>
        <div className="r-sonstige-chips">
          {m.absender && <span className="on-marke-chip">Absender: {m.absender}</span>}
          <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />Mit Beispieldaten – so kommt sie an</span>
        </div>
      </div>
      {handy && zustand === "ok" && verkleinert && (
        <button type="button" className="on-leise-knopf r-sonstige-lupe" aria-pressed={gross} onClick={() => setGross((g) => !g)}>
          {gross ? "Ganze Mail zeigen" : "Größer lesen"}
        </button>
      )}
      <div className="r-sonstige-rahmen" data-zustand={zustand} ref={huelleRef} tabIndex={-1}>
        {zustand === "laedt" && <div className="on-skelett r-sonstige-rahmen-skelett" aria-hidden="true" />}
        {zustand === "fehler" && (
          <div className="r-sonstige-rahmen-fehler" role="alert">
            <b>{grund === "vorlage" ? "Für diese Mail gibt es noch keine Vorlage." : grund === "abgemeldet" ? "Du bist abgemeldet." : "Diese Vorschau lässt sich gerade nicht laden."}</b>
            <p className={grund === "vorlage" ? undefined : "on-fehlertext"}>{grund === "vorlage" ? "Darum gibt es hier noch nichts zu sehen. Wähle eine andere Mail aus der Liste." : grund === "abgemeldet" ? "Lade die Seite neu und melde dich wieder an." : "Lade sie noch einmal. Bleibt es so, ist der Server gerade gestört."}</p>
            {grund === null && <button type="button" className="on-leise-knopf" onClick={() => { setZustand("laedt"); setRunde((r) => r + 1); }}>Nochmal laden</button>}
          </div>
        )}
        <iframe key={runde} ref={rahmenRef} title={`Vorschau: ${m.label}`} src={`/api/fiaon/agent/mail/galerie/${m.type}`} onLoad={geladen} />
      </div>
    </>
  );
}

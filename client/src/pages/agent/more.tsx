// ═══════════════════════════════════════════════════════════════════════════
// /agent/more/:bereich? — Raum „More" (23.08.2026, Plan §4/§11)
//
// Ersetzt mehr.tsx, profil.tsx, dokumente.tsx und den eingeloggten Teil von
// passwort.tsx – als Bereiche über die Adresse:
//   (leer)     Übersicht: Ich-Karte, Erste Schritte (/agent/first-steps GET+POST),
//              Wege zu Profil/Dokumente/Passwort/Abmelden und den weiteren
//              Bereichen (Academy, Schulung nur Leitung via /agent/academy,
//              Skripte, Updates mit Zähler, Feedback, Wallet)
//   profil     /agent/profile, POST …/avatar (Zuschnitt 256 px im Browser),
//              GET/PUT /agent/verfuegbarkeit (seit 24.08. ohne Formular), POST …/bank (IBAN-Prüfsumme)
//   dokumente  /agent/documents (Vertrag + Abrechnungen als PDF),
//              /agent/onboarding (Einwilligungen mit Zeitpunkt, Text zum Nachlesen)
//   passwort   POST /agent/profile/password, POST /agent/forgot-password
//   Abmelden   POST /agent/logout
// Der Reset per Link aus der Mail (?token=) bleibt auf /agent/passwort – er
// läuft vor der Anmeldung und gehört nicht ins Office.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts mehr Blaues … jeder Knopf, jedes Eingabefeld … 100 % … achte auf Scrollfehler“.
// VORHER: dunkles Glas, Reiter oben, elf Kacheln untereinander und EINE Meldestelle ganz oben für alle Formulare — wer
//   unten „Auszahlungsdaten speichern“ drückte, sah weder Erfolg noch Fehler (nach 4,5 s war sie weg). Netzfehler ließen
//   Knöpfe auf „…“ hängen, „Foto entfernen“ schwieg bei Fehlern, Ladefehler sahen aus wie „nichts da“, „Ausblenden“
//   blendete auch aus, wenn das Speichern scheiterte, Abmelden las die Antwort des Servers nicht.
// NACHHER (B wie die Einstellungen am Mac): links die Liste (Übersicht · Profil · Dokumente · Passwort, darunter
//   „Im Office“, Einführung, Abmelden), rechts der gewählte Bereich. Übersicht (C): die Ich-Karte (die eine dunkle Stelle),
//   Kacheln mit je einer dünnen Zahl, Erste Schritte. Am Handy: Übersicht + Liste; die Bereiche ganzseitig mit „Zurück“.
//   Jede Rückmeldung steht im Bild (useMeldung) UND direkt am Knopf; das falsche Feld ist markiert (aria-invalid) und wird
//   angesprungen (zeigeFehler). Felder mit sichtbarem Namen, Passwortregel als vier Punkte, Datum mit Jahr.
//   Logik unverändert: dieselben Aufrufe (Pfad, Methode, Körper), dieselben Prüfungen (IBAN-Prüfsumme, Gleichheit der
//   Passwörter), dieselben Adressen. Neu sind nur Rückmeldungen und Sperren: Netzfehler werden gemeldet, „Foto entfernen“
//   und „Erste Schritte ausblenden“ fragen vorher (Dialog), „Ausblenden“ blendet nur nach Erfolg aus, Abmelden meldet
//   eine Absage des Servers (z. B. in der Nur-Ansicht des Vorgesetzten), und in der Nur-Ansicht sind die Speichern-Knöpfe
//   gesperrt (der Server lehnt dort jede Änderung ab).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { agentSitzung, telefon } from "@/lib/office-zustand";
import { Link, useLocation } from "wouter";
import { AgentShell, api, useAgentInfo, fmtCents } from "./shared";
import { useOffice } from "./OfficeShell";
import { getUnseenCount } from "./updates-data";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, Zahl, Dialog, zeigeFehler, istHandy, ohneBewegung } from "./office-neu/bausteine";
import { START_ANSICHT_NAME, START_TEXT } from "@shared/fiaon-global-start";
import "@/styles/office-rundgang.css";
import "@/styles/office-raum-more.css";

type Bereich = "" | "profil" | "dokumente" | "passwort";
type Art = "gut" | "fehler";
/** E-567: eine Rückmeldung an der Stelle der Arbeit (zusätzlich zur Meldung im Bild). `feld` = das Feld, das nicht stimmt. */
type Rueck = { art: Art; text: string; feld?: string; n: number } | null;
interface Schritt { key: string; label: string; done: boolean }
interface Ich { name: string; email: string; avatar?: string | null; rolle?: string; ansicht?: boolean }

const initialen = (name?: string | null) => String(name || "?").split(/\s+/).map((t) => t[0]).join("").slice(0, 2).toUpperCase();
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
/** api() wirft bei einem Netzfehler — dann eine Antwort wie vom Server, mit einem Satz, den man versteht (E-567). */
async function sicher(p: Promise<any>): Promise<any> {
  try { return await p; } catch { return { status: 0, ok: false, json: { error: NETZ_FEHLER } }; }
}
/** Ein ganzer Satz mit Punkt am Ende — Meldungen des Servers kommen teils ohne. */
const satz = (t: unknown) => { const s = String(t ?? "").trim(); return !s || /[.!?…]$/.test(s) ? s : `${s}.`; };
const stil = (i: number): CSSProperties => ({ ["--i" as any]: i });
const sanft = (): ScrollBehavior => (ohneBewegung() ? "auto" : "smooth");
const kl = (...teile: (string | false | null | undefined)[]) => teile.filter(Boolean).join(" ");
/** Nach oben — im Office rollt #root (index.css: html/body/#root height 100 %, overflow auto), sonst das Fenster. */
const rollFlaeche = (): HTMLElement | null => {
  const r = document.getElementById("root");
  return r && r.scrollHeight > r.clientHeight + 1 && getComputedStyle(r).overflowY !== "visible" ? r : null;
};
const rollStand = () => rollFlaeche()?.scrollTop ?? window.scrollY;
function rollZu(top: number) { const r = rollFlaeche(); if (r) r.scrollTo({ top }); else window.scrollTo({ top }); }
const nachOben = () => rollZu(0);
/** Datum MIT Jahr (Belege brauchen das Jahr) in Berliner Zeit: „16.11.2026, 11:54“. */
function datumZeit(v?: string | null): string {
  if (!v) return "—";
  const d = new Date(v);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function datum(v?: string | null): string {
  if (!v) return "";
  const d = new Date(v);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
}

// ── Zeichen: selbst gezeichnet, 1,5-px-Strich, currentColor (AGENTS.md: keine Icon-Bibliotheken) ──
function Zeichen({ d, groesse = 18, strich = 1.5, className }: { d: ReactNode; groesse?: number; strich?: number; className?: string }) {
  return <svg className={className} width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
}
const HAKEN = <path d="M5 12.5l4.2 4.2L19 7" />;
const PFEIL_LINKS = <path d="M15 18l-6-6 6-6" />;
const RASTER = <><rect x="4" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6" /></>;
const PERSON = <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 19.5c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></>;
const DOKUMENT = <><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z" /><path d="M14 3.5V8h4" /><path d="M9.5 12.5h5M9.5 16h5" /></>;
const SCHLUESSEL = <><circle cx="8" cy="15.5" r="3.5" /><path d="M10.5 13L19 4.5M16 7.5l2.5 2.5M13.8 9.7l2 2" /></>;
const HUT = <><path d="M3 9.5l9-4.5 9 4.5-9 4.5z" /><path d="M7 11.7V16c0 1.2 2.2 2.5 5 2.5s5-1.3 5-2.5v-4.3" /><path d="M21 9.5v5" /></>;
const TAFEL = <><rect x="3.5" y="4.5" width="17" height="11" rx="1.5" /><path d="M12 15.5v4M8.5 19.5h7" /></>;
const SKRIPT = <><path d="M6 4.5h12a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-13a1 1 0 0 1 1-1z" /><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4" /></>;
const FUNKELN = <><path d="M12 3.5l1.9 5.2 5.1 1.8-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.8z" /><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" /></>;
const BLASE = <path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8.5a1.5 1.5 0 0 1-1.5 1.5H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z" />;
const BOERSE = <><path d="M4 7.5a2 2 0 0 1 2-2h11.5v3" /><rect x="4" y="8.5" width="16.5" height="10.5" rx="2" /><path d="M16 13.75h1.5" /></>;
const KOMPASS = <><circle cx="12" cy="12" r="8.5" /><path d="M15.2 8.8l-1.9 4.5-4.5 1.9 1.9-4.5z" /></>;
const TUER = <><path d="M14 4.5H7a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 7 19.5h7" /><path d="M11 12h9.5M17.5 8.5L21 12l-3.5 3.5" /></>;
const SCHILD = <><path d="M12 3.5l7 2.8v5.2c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.3z" /><path d="M9 12l2 2 4-4" /></>;
const BELEG = <><path d="M6.5 3.5h11v17l-2.2-1.4-2.1 1.4-2.2-1.4-2.2 1.4-2.3-1.4z" /><path d="M9.5 8.5h5M9.5 12h5M9.5 15.5h3" /></>;
const KAMERA = <><path d="M4.5 8.5A1.5 1.5 0 0 1 6 7h2.2l1.4-2h4.8l1.4 2H18a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 18 19H6a1.5 1.5 0 0 1-1.5-1.5z" /><circle cx="12" cy="12.75" r="3.25" /></>;
const EXTERN = <><path d="M14 4.5h5.5V10" /><path d="M19.5 4.5L11 13" /><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10" /></>;

// ── Rückmeldung an der Stelle der Arbeit + Meldung im Bild (E-567) ───────────
function useRueck() {
  const melden = useMeldung();
  const [rueck, setRueck] = useState<Rueck>(null);
  const zaehler = useRef(0);
  const zeigen = useCallback((text: string, art: Art = "gut", feld?: string) => {
    zaehler.current += 1;
    const t = satz(text);
    setRueck({ art, text: t, feld, n: zaehler.current });
    // Ein Feld-Fehler steht am Feld, und das Feld wird ins Bild geholt (zeigeFehler) — eine Meldung im Bild dazu bliebe
    // Sekunden stehen, auch wenn der Fehler längst behoben ist.
    if (!feld) melden(t, art);
  }, [melden]);
  const weg = useCallback(() => setRueck(null), []);
  /** Wer im Formular weitertippt, macht die alte Fehlermeldung weg — egal, an welchem Feld sie stand. */
  const feldOk = useCallback(() => setRueck((r) => (r?.art === "fehler" ? null : r)), []);
  return { rueck, zeigen, weg, feldOk };
}
function RueckZeile({ r }: { r: Rueck }) {
  // Steht der Knopf am unteren Rand, erschiene die Zeile darunter außer Sicht — darum rollt sie sich selbst ins Bild
  // (in der alten Ansicht gibt es keine Meldung im Bild, dort ist sie die einzige Rückmeldung).
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!r) return;
    const raf = window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ block: "nearest", behavior: sanft() });
      // Der gedrückte Knopf ist gesperrt oder weg → der Fokus läge auf der Seite. Dann steht er hier, statt wieder oben anzufangen.
      if (!document.activeElement || document.activeElement === document.body) ref.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [r?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return null;
  if (r.art === "gut") return <p ref={ref} key={r.n} tabIndex={-1} className="on-gut r-more-gut" role="status"><Zeichen d={HAKEN} groesse={16} strich={2.4} className="r-more-haken" /><span>{r.text}</span></p>;
  return <p ref={ref} key={r.n} tabIndex={-1} className="on-fehlertext r-more-fehler" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{r.text}</span></p>;
}
/** Fehler zu EINEM Feld: direkt unter dem Feld (das Feld trägt aria-invalid und verweist per aria-describedby hierher). */
function FeldFehler({ r, feld, id }: { r: Rueck; feld: string; id: string }) {
  if (!r || r.art !== "fehler" || r.feld !== feld) return null;
  return <em key={r.n} id={id} className="r-more-feld-fehler" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" />{r.text}</em>;
}
/** Am Knopf steht alles außer Feld-Fehlern (die stehen am Feld). */
const amKnopf = (r: Rueck): Rueck => (r && (r.art === "gut" || !r.feld) ? r : null);
function NurAnsichtHinweis() {
  return <p className="on-hinweis r-more-nur"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>{START_TEXT.ansichtNurLesen}</span></p>;
}
function LadeFehler({ text, nochmal, laedt }: { text: string; nochmal: () => void; laedt?: boolean }) {
  return (
    <div className="on-hinweis r-more-ladefehler" role="alert">
      <i className="on-punkt-farbe rot" aria-hidden="true" />
      <span>{text}</span>
      <button type="button" className="on-leise-knopf klein" disabled={laedt} onClick={nochmal}>{laedt ? "Lädt …" : "Noch einmal laden"}</button>
    </div>
  );
}

export default function AgentMorePage() { return <AgentShell><MoreInnen /></AgentShell>; }

const KOPF: Record<Bereich, { name: string; titel: string; unter: string }> = {
  "": { name: "Übersicht", titel: "Dein Konto.", unter: "Dein Profil, deine Unterlagen und dein Passwort – und die Wege zu Academy, Skripten und Wallet." },
  profil: { name: "Profil", titel: "Dein Profil.", unter: "Dein Foto, deine Handynummer und dein Konto für Auszahlungen. Name und E-Mail ändert die Verwaltung." },
  dokumente: { name: "Dokumente", titel: "Deine Dokumente.", unter: "Dein Vertrag, deine Einwilligungen und deine Abrechnungen – jederzeit als PDF." },
  passwort: { name: "Passwort", titel: "Dein Passwort.", unter: "Leg ein neues Passwort fest – oder lass dir einen Link per E-Mail schicken." },
};
const ROLLE: Record<string, string> = { agent: "Bonitätsmanager", inkasso: "Forderungen & Zahlungen", vertriebsleiter: "Vertriebsleitung", onboarding: "Onboarding", admin: "Verwaltung" };

function MoreInnen() {
  const neuerRahmen = useNeueSeite("More");
  const { start } = useOffice();
  const [location, navigate] = useLocation();
  const bereich: Bereich = (() => { const s = location.replace(/^\/agent\/more\/?/, "").split(/[/?#]/)[0]; return (["profil", "dokumente", "passwort"].includes(s) ? s : "") as Bereich; })();
  const { agent } = useAgentInfo();
  const ich = agent as Ich | null;
  const nurAnsicht = !!ich?.ansicht;
  const kopfRef = useRef<HTMLDivElement>(null);

  // Leitung? (für „Schulung“) und neue Updates — für die Liste, die neben jedem Bereich steht.
  const [istLeitung, setIstLeitung] = useState(false);
  const [updates, setUpdates] = useState(0);
  useEffect(() => {
    fetch("/api/fiaon/agent/academy", { credentials: "include" }).then((r) => r.json()).then((j) => setIstLeitung(j?.istLeitung === true)).catch(() => {});
    setUpdates(getUnseenCount()); const gesehen = () => setUpdates(0); window.addEventListener("agent-updates-seen", gesehen); return () => window.removeEventListener("agent-updates-seen", gesehen);
  }, []);

  const [meldetAb, setMeldetAb] = useState(false);
  const abmeldung = useRueck();
  const abmelden = async () => {
    // Im Gespräch wird nachgefragt (E-169) — ein Neuladen legt auf.
    if (!telefon.abmeldenErlaubt()) return;
    abmeldung.weg(); setMeldetAb(true);
    const r = await fetch("/api/fiaon/agent/logout", { method: "POST", credentials: "include" }).catch(() => null);
    // E-567: VORHER wurde die Antwort nicht gelesen — in der Nur-Ansicht lehnt der Server ab (403), die Seite lud neu und man
    // war still weiter angemeldet. NACHHER steht die Absage am Knopf und im Bild; sonst läuft alles wie bisher.
    if (r && !r.ok) {
      const j = await r.json().catch(() => null);
      setMeldetAb(false); abmeldung.zeigen(j?.error || "Abmelden hat nicht geklappt – bitte noch einmal", "fehler");
      return;
    }
    agentSitzung.setzen(null);
    navigate("/agent"); window.location.reload();
  };

  // Bereich gewechselt: am Rechner steht der neue Titel im Bild; am Handy beginnt ein Bereich oben (Fokus auf „Zurück“),
  // und zurück auf der Übersicht steht man wieder dort, wo man getippt hat (Ich-Karte, Kachel, Schritt oder Zeile) — wie am iPhone.
  const vorher = useRef<Bereich>(bereich);
  /** Womit der Bereich geöffnet wurde, wenn es NICHT die Liste war: das Element und der Rollstand. */
  const ursprung = useRef<{ id: string; top: number } | null>(null);
  /** Kam man direkt von der Übersicht? Dann geht „Zurück“ im Verlauf zurück, statt einen neuen Eintrag anzulegen. */
  const vonStart = useRef(false);
  useEffect(() => {
    const alt = vorher.current;
    vorher.current = bereich;
    if (alt === bereich) return;
    vonStart.current = alt === "" && bereich !== "";
    let beobachter: ResizeObserver | null = null;
    let uhr = 0;
    let selbst = false;
    const merk = () => { selbst = true; };
    const wurzel = document.getElementById("root");
    const raf = window.requestAnimationFrame(() => {
      if (istHandy()) {
        if (bereich) { nachOben(); document.querySelector<HTMLElement>(".r-more-zurueck")?.focus({ preventScroll: true }); return; }
        const her = ursprung.current;
        ursprung.current = null;
        const z = document.getElementById(`r-more-punkt-${alt}`);
        if (!her && (!z || !z.offsetParent)) { nachOben(); return; }
        const zeige = () => {
          if (!her) { z?.scrollIntoView({ block: "center" }); return; }
          rollZu(her.top);
          // Ein Schritt aus „Erste Schritte“ kommt erst mit der Antwort des Servers — dann bekommt er den Fokus.
          if (!document.activeElement || document.activeElement === document.body) document.getElementById(her.id)?.focus({ preventScroll: true });
        };
        zeige(); if (!her) z?.focus({ preventScroll: true });
        // Die Übersicht lädt ihre Ersten Schritte nach und wächst dabei ÜBER der Liste — die Zeile rutschte aus dem Bild.
        // Darum zwei Sekunden lang nachführen, solange man nicht selbst rollt oder tippt.
        const akte = document.querySelector(".r-more-akte");
        if (!akte || typeof ResizeObserver === "undefined") return;
        wurzel?.addEventListener("wheel", merk, { passive: true }); wurzel?.addEventListener("touchstart", merk, { passive: true }); window.addEventListener("keydown", merk);
        beobachter = new ResizeObserver(() => { if (!selbst) zeige(); });
        beobachter.observe(akte);
        uhr = window.setTimeout(() => beobachter?.disconnect(), 2000);
        return;
      }
      const k = kopfRef.current;
      if (k && k.getBoundingClientRect().top < 0) k.scrollIntoView({ block: "start", behavior: sanft() });
    });
    return () => {
      window.cancelAnimationFrame(raf); window.clearTimeout(uhr); beobachter?.disconnect();
      wurzel?.removeEventListener("wheel", merk); wurzel?.removeEventListener("touchstart", merk); window.removeEventListener("keydown", merk);
    };
  }, [bereich]);

  // E-567: In der neuen Ansicht die Rolle aus FIAON Global (Vertrieb, Gespräche, Back Office) — „Bonitätsmanager“ ist ein Wort
  // aus dem Privat-Geschäft. In der alten Ansicht wie bisher.
  const rollen: string[] = (() => {
    const r = ich?.rolle || "";
    if (neuerRahmen && start.ansichten.length) return [...(r === "vertriebsleiter" || r === "admin" ? [ROLLE[r]] : []), ...start.ansichten.map((a) => START_ANSICHT_NAME[a])];
    return [ROLLE[r] ?? "Bonitätsmanager"];
  })();

  // Pfeiltasten in der Liste: ↑ ↓ wandern von Zeile zu Zeile (Enter öffnet).
  const pfeilTasten = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const alle = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(".r-more-punkt")).filter((el) => el.offsetParent !== null && !(el as HTMLButtonElement).disabled);
    const i = alle.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const n = alle[i + (e.key === "ArrowDown" ? 1 : -1)];
    if (!n) return;
    e.preventDefault(); n.focus();
  };
  const wahl = (k: Bereich) => ({ id: `r-more-punkt-${k || "start"}`, "aria-current": bereich === k ? ("page" as const) : undefined });
  const kopf = KOPF[bereich];
  /** Übersicht: merken, worauf getippt wurde (Ich-Karte, Kachel, Schritt) — für „Zurück“ am Handy. */
  const merkeUrsprung = (e: React.MouseEvent<HTMLElement>) => {
    const a = (e.target as HTMLElement).closest?.("a[id]");
    if (bereich === "" && a) ursprung.current = { id: a.id, top: rollStand() };
  };
  const zurueck = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (vonStart.current) window.history.back(); else navigate("/agent/more", { replace: true });
  };

  return (
    <Seite className={kl("r-more", bereich ? "r-more-unter" : "r-more-start", !neuerRahmen && "r-more-alt")}>
      {bereich && <Link href="/agent/more" className="r-more-zurueck" onClick={zurueck} aria-label="Zurück zur Übersicht von More"><Zeichen d={PFEIL_LINKS} groesse={16} strich={2} />Zurück</Link>}
      <div key={`kopf-${bereich || "start"}`} ref={kopfRef} className="r-more-kopf">
        <Seitenkopf auge="More · Dein Konto" titel={kopf.titel} unter={kopf.unter} />
      </div>

      <div className={kl("on-arbeitsplatz r-more-flaeche", bereich && "akte-offen")}>
        <nav className="on-arbeitsplatz-liste r-more-liste" aria-label="Bereiche in More" onKeyDown={pfeilTasten} onClickCapture={() => { ursprung.current = null; }}>
          <p className="r-more-gruppe" id="r-more-gruppe-konto">Dein Konto</p>
          <ul className="r-more-punkte" aria-labelledby="r-more-gruppe-konto">
            <li className="r-more-nur-rechner">
              <Link href="/agent/more" {...wahl("")} className={kl("r-more-punkt", bereich === "" && "an")} style={stil(0)}>
                <span className="r-more-zeichen"><Zeichen d={RASTER} /></span>
                <span className="r-more-punkt-text"><b>Übersicht</b><small>Dein Konto auf einen Blick</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              {/* Rundgang-Ziele „.mo-ich“ (dein Profil und dein Bild) und data-rundgang="handy" (E-585): Das Handy-Feld selbst steht
                  nur im Profil — auf den anderen Seiten zeigt der Schritt auf diese Zeile. */}
              <Link href="/agent/more/profil" {...wahl("profil")} data-rundgang={bereich !== "profil" ? "handy" : undefined} className={kl("r-more-punkt", "mo-ich", bereich === "profil" && "an")} style={stil(1)}>
                <span className="r-more-gesicht klein" aria-hidden="true">{ich?.avatar ? <img src={ich.avatar} alt="" /> : initialen(ich?.name)}</span>
                <span className="r-more-punkt-text"><b>Profil</b><small>Foto, Handynummer, Konto für Auszahlungen</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              {/* Rundgang-Ziel „.mo-doks“ (rundgaenge.ts): deine Unterlagen. */}
              <Link href="/agent/more/dokumente" {...wahl("dokumente")} className={kl("r-more-punkt", "mo-doks", bereich === "dokumente" && "an")} style={stil(2)}>
                <span className="r-more-zeichen"><Zeichen d={DOKUMENT} /></span>
                <span className="r-more-punkt-text"><b>Dokumente</b><small>Vertrag, Einwilligungen, Abrechnungen</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link href="/agent/more/passwort" {...wahl("passwort")} className={kl("r-more-punkt", bereich === "passwort" && "an")} style={stil(3)}>
                <span className="r-more-zeichen"><Zeichen d={SCHLUESSEL} /></span>
                <span className="r-more-punkt-text"><b>Passwort</b><small>Ändern oder Link per E-Mail</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
          </ul>

          <p className="r-more-gruppe" id="r-more-gruppe-office">Im Office</p>
          <ul className="r-more-punkte" aria-labelledby="r-more-gruppe-office">
            <li>
              <Link href="/agent/academy" className="r-more-punkt" style={stil(4)}>
                <span className="r-more-zeichen"><Zeichen d={HUT} /></span>
                <span className="r-more-punkt-text"><b>Academy</b><small>Der Ablauf deines Bereichs, Kapitel für Kapitel</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            {istLeitung && (
              <li>
                <Link href="/agent/schulung" className="r-more-punkt" style={stil(5)}>
                  <span className="r-more-zeichen"><Zeichen d={TAFEL} /></span>
                  <span className="r-more-punkt-text"><b>Schulung</b><small>Vorführen, Funktionen, Stand deines Teams</small></span>
                  <span className="r-more-pfeil" aria-hidden="true">›</span>
                </Link>
              </li>
            )}
            <li>
              <Link href="/agent/skripte" className="r-more-punkt" style={stil(6)}>
                <span className="r-more-zeichen"><Zeichen d={SKRIPT} /></span>
                <span className="r-more-punkt-text"><b>Skripte</b><small>Leitfäden für deine Telefonate</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link href="/agent/updates" className="r-more-punkt" style={stil(7)} aria-label={updates > 0 ? `Updates – ${updates} neu` : undefined}>
                <span className="r-more-zeichen"><Zeichen d={FUNKELN} /></span>
                <span className="r-more-punkt-text"><b>Updates</b><small>Neuerungen im Office</small></span>
                <span className="r-more-punkt-ende">{updates > 0 && <em>{updates}</em>}<span className="r-more-pfeil" aria-hidden="true">›</span></span>
              </Link>
            </li>
            <li>
              <Link href="/agent/feedback" className="r-more-punkt" style={stil(8)}>
                <span className="r-more-zeichen"><Zeichen d={BLASE} /></span>
                <span className="r-more-punkt-text"><b>Feedback</b><small>Ideen und Fehler melden – Umsetzung wird belohnt</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
            <li>
              <Link href="/agent/wallet" className="r-more-punkt" style={stil(9)}>
                <span className="r-more-zeichen"><Zeichen d={BOERSE} /></span>
                <span className="r-more-punkt-text"><b>Wallet</b><small>Guthaben, Auszahlung, Leistung, Partner</small></span>
                <span className="r-more-pfeil" aria-hidden="true">›</span>
              </Link>
            </li>
          </ul>

          <div className="r-more-liste-fuss">
            {/* Einführung (23.08.2026): startet den geführten Rundgang neu — Einfuehrung.tsx hört auf dieses Ereignis.
                Der Name „Einführung neu starten“ steht wörtlich in Einfuehrung.tsx und shared/fiaon-global-einfuehrung.ts. */}
            <button type="button" className="r-more-punkt" style={stil(10)} onClick={() => window.dispatchEvent(new CustomEvent("fiaon-einfuehrung-starten"))}>
              <span className="r-more-zeichen"><Zeichen d={KOMPASS} /></span>
              <span className="r-more-punkt-text"><b>Einführung neu starten</b><small>Der geführte Rundgang durch alle Räume</small></span>
              <span aria-hidden="true" />
            </button>
            <button type="button" className="r-more-punkt" style={stil(11)} disabled={meldetAb} onClick={abmelden}>
              <span className="r-more-zeichen"><Zeichen d={TUER} /></span>
              <span className="r-more-punkt-text"><b>{meldetAb ? "Meldet ab …" : "Abmelden"}</b><small>Danach bist du offline – keine Anrufe, keine neuen Kunden.</small></span>
              <span aria-hidden="true" />
            </button>
            <RueckZeile r={abmeldung.rueck} />
          </div>
        </nav>

        <section className="on-arbeitsplatz-akte r-more-akte" aria-label={kopf.name} onClickCapture={merkeUrsprung}>
          <div key={bereich || "start"} className="r-more-akte-innen">
            {bereich === "" && <Uebersicht ich={ich} rollen={rollen} updates={updates} nurAnsicht={nurAnsicht} />}
            {bereich === "profil" && <Profil nurAnsicht={nurAnsicht} />}
            {bereich === "dokumente" && <Dokumente />}
            {bereich === "passwort" && <Passwort email={ich?.email} nurAnsicht={nurAnsicht} />}
            {bereich !== "" && <Weiter bereich={bereich} />}
          </div>
        </section>
      </div>
      {/* 24.08.2026: Rundgang je Raum (E-063). */}
      <Rundgang raum="more" titel={RUNDGAENGE.more.titel} schritte={RUNDGAENGE.more.schritte} />
    </Seite>
  );
}

/** Am Handy unter einem Bereich: die anderen Bereiche — ohne erst zurückzugehen. Am Rechner steht dafür die Liste links. */
function Weiter({ bereich }: { bereich: Bereich }) {
  return (
    <nav className="r-more-weiter" aria-label="Weiter in deinem Konto">
      <p className="r-more-gruppe">Weiter in deinem Konto</p>
      <ul className="r-more-punkte">
        {bereich !== "profil" && (
          <li><Link href="/agent/more/profil" data-rundgang="handy" className={kl("r-more-punkt", "mo-ich")}>
            <span className="r-more-zeichen"><Zeichen d={PERSON} /></span>
            <span className="r-more-punkt-text"><b>Profil</b><small>Foto, Handynummer, Konto für Auszahlungen</small></span>
            <span className="r-more-pfeil" aria-hidden="true">›</span>
          </Link></li>
        )}
        {bereich !== "dokumente" && (
          <li><Link href="/agent/more/dokumente" className={kl("r-more-punkt", "mo-doks")}>
            <span className="r-more-zeichen"><Zeichen d={DOKUMENT} /></span>
            <span className="r-more-punkt-text"><b>Dokumente</b><small>Vertrag, Einwilligungen, Abrechnungen</small></span>
            <span className="r-more-pfeil" aria-hidden="true">›</span>
          </Link></li>
        )}
        {bereich !== "passwort" && (
          <li><Link href="/agent/more/passwort" className="r-more-punkt">
            <span className="r-more-zeichen"><Zeichen d={SCHLUESSEL} /></span>
            <span className="r-more-punkt-text"><b>Passwort</b><small>Ändern oder Link per E-Mail</small></span>
            <span className="r-more-pfeil" aria-hidden="true">›</span>
          </Link></li>
        )}
      </ul>
    </nav>
  );
}

// ── Übersicht ──────────────────────────────────────────────────────────────
// Erste Schritte (neue Mitarbeiter): wohin ein offener Schritt führt. „iban“ springt im Profil gleich zum Konto.
const LINK: Record<string, string> = { profil: "/agent/more/profil", iban: "/agent/more/profil#konto", skripte: "/agent/skripte", anruf: "/agent/kunden", notiz: "/agent/kunden" };
/** E-567: Der Server nennt den ersten Schritt noch „Profil vervollständigen (Telefon oder Foto)“ — ein Telefon-Feld gibt es
 *  seit 24.08.2026 nicht mehr; was zählt, ist das Foto. */
const SCHRITT_NAME: Record<string, string> = { profil: "Profilfoto hochladen", iban: "Konto für Auszahlungen (IBAN) hinterlegen" };

function Uebersicht({ ich, rollen, updates, nurAnsicht }: { ich: Ich | null; rollen: string[]; updates: number; nurAnsicht: boolean }) {
  const melden = useMeldung();
  // Erste Schritte — die Karte verschwindet von selbst, wenn alles erledigt oder ausgeblendet ist. Die Schritte bleiben
  // trotzdem gemerkt: die Kachel „Profil“ liest daraus, ob das Konto hinterlegt ist.
  const [steps, setSteps] = useState<Schritt[] | null>(null);
  const [weg, setWeg] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [frage, setFrage] = useState(false);
  const [frageFehler, setFrageFehler] = useState<string | null>(null);
  const schritte = useRueck();
  const [ladeFehler, setLadeFehler] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const laden = async () => {
    setLaedt(true);
    const r = await sicher(api("/agent/first-steps"));
    setLaedt(false); setLadeFehler(!r.ok);
    if (r.ok) { setSteps(r.json.steps || []); if (r.json.dismissed || r.json.allDone) setWeg(true); }
  };
  useEffect(() => { void laden(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ausblenden = async () => {
    setBusy("weg"); setFrageFehler(null);
    const r = await sicher(api("/agent/first-steps", { method: "POST", body: JSON.stringify({ key: "dismiss" }) }));
    setBusy(null);
    // E-567: VORHER verschwand die Karte auch, wenn das Speichern scheiterte (beim nächsten Besuch war sie wieder da).
    if (r.ok) { setFrage(false); setWeg(true); schritte.zeigen("Erste Schritte ausgeblendet"); return; }
    const t = satz(r.json?.error || "Das ließ sich nicht speichern – bitte noch einmal");
    setFrageFehler(t); melden(t, "fehler");
  };
  const frageZu = () => { if (busy === "weg") return; setFrage(false); setFrageFehler(null); };

  const erledigt = steps ? steps.filter((s) => s.done).length : 0;
  const iban = steps?.find((s) => s.key === "iban")?.done;
  const ibanBekannt = typeof iban === "boolean";
  const foto = !!ich?.avatar;
  const profilZahl = (foto ? 1 : 0) + (iban ? 1 : 0);
  const profilSatz = !ibanBekannt ? (foto ? "Foto ist da – das Konto siehst du im Profil" : "Dein Foto fehlt noch")
    : foto && iban ? "Foto und Konto sind da" : !foto && !iban ? "Foto und Konto fehlen noch" : foto ? "Das Konto für Auszahlungen fehlt" : "Dein Foto fehlt noch";
  const profilPunkt = !ibanBekannt ? null : profilZahl === 2 ? "gruen" : "warn";

  return (
    <>
      <div className="r-more-start-raster">
        {ich && (
          <Link href="/agent/more/profil" id="r-more-von-ich" className={kl("mo-ich", "r-more-ich")} style={stil(0)}>
            <span className="r-more-gesicht" aria-hidden="true">{ich.avatar ? <img src={ich.avatar} alt="" /> : initialen(ich.name)}</span>
            <span className="r-more-ich-text">
              <span className="r-more-ich-auge">Du im Office</span>
              <b>{ich.name}</b>
              <small>{ich.email}</small>
            </span>
            <span className="r-more-ich-fuss">
              <span className="r-more-rollen">{rollen.map((r) => <i key={r}>{r}</i>)}</span>
              <span className="r-more-ich-knopf">Profil öffnen <span aria-hidden="true">›</span></span>
            </span>
          </Link>
        )}
        <Link href="/agent/updates" className="on-kennzahl r-more-kachel" style={stil(1)} aria-label={`Neue Updates: ${updates}. Updates öffnen`}>
          <span>Neue Updates</span>
          <b><Zahl n={updates} /></b>
          <small>{updates > 0 ? "Neuerungen im Office, die du noch nicht gesehen hast" : "Alles gelesen – gut so"}</small>
          <em className="r-more-kachel-pfeil" aria-hidden="true">›</em>
        </Link>
        <Link href="/agent/more/profil" id="r-more-von-kachel" className={kl("on-kennzahl r-more-kachel", profilPunkt && "mit-punkt")} style={stil(2)}
          aria-label={`Profil: ${ibanBekannt ? `${profilZahl} von 2 da` : "Stand noch offen"} – ${profilSatz}. Profil öffnen`}>
          <span>Profil</span>
          <b>{ibanBekannt ? <><Zahl n={profilZahl} /><span className="r-more-von">/2</span></> : <span className="r-more-von">–</span>}</b>
          <small>{profilSatz}</small>
          {profilPunkt && <i className={`on-punkt-farbe ${profilPunkt}`} aria-hidden="true" />}
          <em className="r-more-kachel-pfeil" aria-hidden="true">›</em>
        </Link>
      </div>

      {!weg && !steps && ladeFehler && <LadeFehler text="Deine ersten Schritte konnten nicht geladen werden." nochmal={() => void laden()} laedt={laedt} />}
      {!weg && steps && steps.length > 0 && (
        <section className="r-more-block r-more-schritte" style={stil(3)} aria-labelledby="r-more-schritte-titel">
          <header className="r-more-block-kopf">
            <div><h2 id="r-more-schritte-titel">Erste Schritte</h2><p>Ein paar kleine Dinge für einen guten Start. Was erledigt ist, hakt sich von selbst ab.</p></div>
            <span className="r-more-block-zahl" role="img" aria-label={`${erledigt} von ${steps.length} erledigt`}><Zahl n={erledigt} /><small>/{steps.length}</small></span>
          </header>
          <div className="r-more-fortschritt" aria-hidden="true"><i style={{ width: `${Math.round((erledigt / Math.max(1, steps.length)) * 100)}%` }} /></div>
          <ul className="r-more-schritt-liste">
            {steps.map((s, n) => {
              const name = SCHRITT_NAME[s.key] ?? s.label;
              return (
                <li key={s.key} className={kl("r-more-schritt", s.done && "fertig")} style={stil(n)}>
                  <span className={kl("r-more-schritt-punkt", s.done && "an")} aria-hidden="true">{s.done && <Zeichen d={HAKEN} groesse={13} strich={2.6} className="r-more-haken" />}</span>
                  {s.done
                    ? <span className="r-more-schritt-text">{name}<small>erledigt</small></span>
                    : <Link href={LINK[s.key] || "/agent"} id={`r-more-von-${s.key}`} className="r-more-schritt-text r-more-schritt-link">{name}<span className="r-more-pfeil" aria-hidden="true">›</span></Link>}
                  {s.key === "skripte" && !s.done && (
                    <button type="button" className="on-leise-knopf klein" disabled={busy === "skripte" || nurAnsicht} onClick={async () => {
                      setBusy("skripte");
                      const r = await sicher(api("/agent/first-steps", { method: "POST", body: JSON.stringify({ key: "skripte" }) }));
                      setBusy(null);
                      if (r.ok) schritte.zeigen(`Erledigt: ${name}`); else schritte.zeigen(r.json?.error || "Das ließ sich nicht speichern – bitte noch einmal", "fehler");
                      void laden();
                    }}><Zeichen d={HAKEN} groesse={14} strich={2} />{busy === "skripte" ? "Speichert …" : "Erledigt"}</button>
                  )}
                </li>
              );
            })}
          </ul>
          {nurAnsicht && <NurAnsichtHinweis />}
          <RueckZeile r={schritte.rueck} />
          <div className="r-more-block-fuss">
            <button type="button" className="on-text-knopf r-more-leise-knopf" disabled={nurAnsicht} onClick={() => setFrage(true)}>Erste Schritte ausblenden</button>
          </div>
        </section>
      )}
      {/* Nach „Ausblenden“ oder dem letzten Haken ist die Karte weg — die Bestätigung bleibt an ihrer Stelle stehen. */}
      {weg && <RueckZeile r={schritte.rueck} />}

      <Dialog offen={frage} titel="Erste Schritte ausblenden?" unter="Die Liste kommt danach nicht wieder. Was du schon erledigt hast, bleibt erledigt." zu={frageZu}
        fuss={<>
          <button type="button" className="on-leise-knopf" disabled={busy === "weg"} onClick={frageZu}>Abbrechen</button>
          <button type="button" className="on-knopf" disabled={busy === "weg"} onClick={() => void ausblenden()}>{busy === "weg" ? "Blendet aus …" : "Ausblenden"}</button>
        </>}>
        {frageFehler
          ? <p className="on-fehlertext r-more-fehler" role="alert"><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{frageFehler}</span></p>
          : <p className="r-more-dialog-text">Profil, Skripte und deine Kunden findest du weiter über die Liste und die Leiste.</p>}
      </Dialog>
    </>
  );
}

// ── Profil ─────────────────────────────────────────────────────────────────
async function bildZuschneiden(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = url; });
    const seite = Math.min(img.width, img.height); const c = document.createElement("canvas"); c.width = 256; c.height = 256;
    c.getContext("2d")!.drawImage(img, (img.width - seite) / 2, (img.height - seite) / 2, seite, seite, 0, 0, 256, 256);
    return c.toDataURL("image/jpeg", 0.85);
  } finally { URL.revokeObjectURL(url); }
}
function ibanPlausibel(input: string): boolean {
  const iban = input.replace(/\s+/g, "").toUpperCase(); if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(iban)) return false;
  let rest = 0; for (const ch of iban.slice(4) + iban.slice(0, 4)) { const v = ch >= "A" ? String(ch.charCodeAt(0) - 55) : ch; for (const d of v) rest = (rest * 10 + Number(d)) % 97; }
  return rest === 1;
}
const WOCHENTAGE = [[1, "Mo", "Montag"], [2, "Di", "Dienstag"], [3, "Mi", "Mittwoch"], [4, "Do", "Donnerstag"], [5, "Fr", "Freitag"], [6, "Sa", "Samstag"], [7, "So", "Sonntag"]] as const;

function Profil({ nurAnsicht }: { nurAnsicht: boolean }) {
  const { reload } = useAgentInfo();
  const melden = useMeldung();
  const [profil, setProfil] = useState<any>(null);
  const [ladeFehler, setLadeFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [bank, setBank] = useState({ holder: "", iban: "", bic: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [frage, setFrage] = useState(false);
  const datei = useRef<HTMLInputElement>(null);
  const hochKnopf = useRef<HTMLButtonElement>(null);
  const fotoRef = useRef<HTMLElement>(null);
  const kontoRef = useRef<HTMLFormElement>(null);
  const kontoBlock = useRef<HTMLElement>(null);
  const handyRef = useRef<HTMLFormElement>(null);
  const gesprungen = useRef(false);
  const foto = useRueck();
  const konto = useRueck();
  const tel = useRueck();
  const [handy, setHandy] = useState("");
  const laden = () => {
    setLaedt(true);
    void sicher(api("/agent/profile")).then((r) => {
      setLaedt(false);
      if (r.ok) { setProfil(r.json.profile); setLadeFehler(null); setHandy(String(r.json.profile.phone || "")); setBank((b) => ({ ...b, holder: r.json.profile.bankHolder || "" })); }
      else { const t = satz(r.json?.error || "Profil konnte nicht geladen werden"); setLadeFehler(t); melden(t, "fehler"); }
    });
  };
  // E-585: die eigene Handynummer — der Server speichert sie einheitlich mit Ländervorwahl.
  const handySpeichern = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy("handy");
    const r = await sicher(api("/agent/profile/phone", { method: "POST", body: JSON.stringify({ phone: handy }) }));
    setBusy(null);
    if (r.ok) {
      setHandy(String(r.json?.phone || ""));
      setProfil((p: any) => (p ? { ...p, phone: r.json?.phone ?? null } : p));
      tel.zeigen(r.json?.phone ? "Handynummer gespeichert" : "Handynummer entfernt");
    }
    else { tel.zeigen(r.json?.error || "Die Handynummer konnte nicht gespeichert werden.", "fehler", "phone"); zeigeFehler(handyRef.current); }
  };
  useEffect(laden, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Erreichbarkeit für Terminbuchungen (/agent/verfuegbarkeit). Seit 24.08.2026 (Justin) steht hier kein Formular mehr — die
  // Zeiten pflegt man unter Availability. Laden und Speichern bleiben unverändert stehen (E-567: Logik nicht anfassen).
  const [fenster, setFenster] = useState<{ wochentag: number; von: string; bis: string; aktiv: boolean }[]>([]);
  const [vorgabe, setVorgabe] = useState(true);
  const [slot, setSlot] = useState(20);
  const [fensterGeladen, setFensterGeladen] = useState(false);
  useEffect(() => { api("/agent/verfuegbarkeit").then((r) => { if (r.ok) { setFenster(r.json.fenster || []); setVorgabe(!!r.json.vorgabe); setSlot(Number(r.json.slotMinuten) || 20); } setFensterGeladen(true); }).catch(() => setFensterGeladen(true)); }, []);
  const fuerTag = (nr: number) => fenster.find((f) => f.wochentag === nr) || null;
  void vorgabe; void slot; void fensterGeladen; void fuerTag;

  // „Konto hinterlegen“ aus den Ersten Schritten (…/profil#konto): gleich zum Konto.
  useEffect(() => {
    if (!profil || gesprungen.current) return;
    gesprungen.current = true;
    if (window.location.hash === "#konto") window.requestAnimationFrame(() => {
      kontoBlock.current?.scrollIntoView({ block: "start", behavior: sanft() });
      // Die Überschrift, nicht das Feld — sonst springt am Handy die Tastatur auf.
      kontoBlock.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    });
  }, [profil]);

  if (!profil) {
    return ladeFehler
      ? <LadeFehler text={ladeFehler} nochmal={laden} laedt={laedt} />
      : <div className="r-more-skelett" aria-busy="true" aria-label="Profil lädt"><div className="on-skelett" /><div className="on-skelett" /></div>;
  }

  const bildHochladen = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) { foto.zeigen("Das Bild ist größer als 2 MB. Nimm bitte ein kleineres", "fehler"); zeigeFehler(fotoRef.current); return; }
    setBusy("avatar");
    let bild: string;
    try { bild = await bildZuschneiden(file); }
    catch { setBusy(null); foto.zeigen("Bild konnte nicht verarbeitet werden. Nimm bitte ein JPG, PNG oder WebP", "fehler"); zeigeFehler(fotoRef.current); return; }
    const r = await sicher(api("/agent/profile/avatar", { method: "POST", body: JSON.stringify({ avatar: bild }) }));
    setBusy(null);
    if (r.ok) { foto.zeigen("Profilbild aktualisiert"); laden(); reload(); }
    else { foto.zeigen(r.json?.error || "Fehler beim Upload", "fehler"); zeigeFehler(fotoRef.current); }
  };
  const bildEntfernen = async () => {
    setBusy("avatar");
    const r = await sicher(api("/agent/profile/avatar", { method: "POST", body: JSON.stringify({ avatar: "" }) }));
    setBusy(null);
    // E-567: VORHER kam bei einem Fehler gar keine Meldung.
    if (r.ok) { foto.zeigen("Profilbild entfernt"); laden(); reload(); window.setTimeout(() => hochKnopf.current?.focus({ preventScroll: true }), 60); }
    else { foto.zeigen(r.json?.error || "Das Foto ließ sich nicht entfernen – bitte noch einmal", "fehler"); zeigeFehler(fotoRef.current); }
  };
  const fensterSpeichern = async () => {
    const kaputt = fenster.find((f) => f.bis <= f.von);
    if (kaputt) { melden(`${WOCHENTAGE.find((w) => w[0] === kaputt.wochentag)?.[2]}: „bis" muss nach „von" liegen.`, "fehler"); return; }
    setBusy("fenster"); const r = await api("/agent/verfuegbarkeit", { method: "PUT", body: JSON.stringify({ fenster }) }); setBusy(null);
    if (r.ok) { setVorgabe(false); melden("Erreichbarkeit gespeichert"); } else melden(r.json?.error || "Fehler", "fehler");
  };
  void fensterSpeichern;
  const bankSpeichern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ibanPlausibel(bank.iban)) { konto.zeigen("Die IBAN stimmt nicht – die Prüfsumme passt nicht. Bitte prüf jede Ziffer", "fehler", "iban"); zeigeFehler(kontoRef.current); return; }
    setBusy("bank"); const r = await sicher(api("/agent/profile/bank", { method: "POST", body: JSON.stringify({ holder: bank.holder, iban: bank.iban, bic: bank.bic }) })); setBusy(null);
    if (r.ok) { konto.zeigen("Auszahlungsdaten gespeichert. Die Verwaltung bekommt einen Hinweis"); setBank((b) => ({ ...b, iban: "", bic: "" })); laden(); return; }
    // Das Feld, um das es geht, wird markiert — die Texte kommen vom Server („Kontoinhaber erforderlich“, „IBAN ungültig …“, „BIC ungültig“).
    const t = String(r.json?.error || "Das hat nicht geklappt – bitte noch einmal");
    const feld = /inhaber/i.test(t) ? "holder" : /\bBIC\b/i.test(t) ? "bic" : /IBAN/i.test(t) ? "iban" : undefined;
    konto.zeigen(t, "fehler", feld); zeigeFehler(kontoRef.current);
  };
  const falsch = (f: string) => (konto.rueck?.art === "fehler" && konto.rueck.feld === f ? true : undefined);
  const leer = !bank.holder || !bank.iban;

  return (
    <>
      {/* Rundgang-Ziel „.mo-ich“ am Handy (dort steht die Liste nicht neben dem Profil). */}
      <section ref={fotoRef} className={kl("r-more-block", "mo-ich")} style={stil(0)} aria-labelledby="r-more-foto-titel">
        <header className="r-more-block-kopf"><div><h2 id="r-more-foto-titel">Foto und Name</h2><p>Dein Foto sehen deine Kollegen im Team und im Feed.</p></div></header>
        <div className="r-more-foto-zeile">
          <button type="button" className={kl("r-more-gesicht gross r-more-foto-knopf", busy === "avatar" && "laedt")} disabled={busy === "avatar" || nurAnsicht}
            onClick={() => datei.current?.click()} aria-label={profil.avatar ? "Foto ändern" : "Foto hochladen"} title={profil.avatar ? "Foto ändern" : "Foto hochladen"}>
            {profil.avatar ? <img src={profil.avatar} alt="" /> : <span>{initialen(profil.name)}</span>}
            <i className="r-more-foto-schleier" aria-hidden="true"><Zeichen d={KAMERA} groesse={22} /></i>
          </button>
          <div className="r-more-foto-text">
            <b>{profil.name}</b>
            <small>{profil.email}</small>
            <small className="r-more-klein">Name und E-Mail ändert die Verwaltung.</small>
            <div className="r-more-knoepfe">
              <button ref={hochKnopf} type="button" className="on-leise-knopf klein" disabled={busy === "avatar" || nurAnsicht} onClick={() => datei.current?.click()}>
                <Zeichen d={KAMERA} groesse={15} />{busy === "avatar" ? "Einen Moment …" : profil.avatar ? "Foto ändern" : "Foto hochladen"}
              </button>
              {profil.avatar && <button type="button" className="on-text-knopf r-more-leise-knopf" disabled={busy === "avatar" || nurAnsicht} onClick={() => setFrage(true)}>Foto entfernen</button>}
            </div>
            <small className="r-more-klein">JPG, PNG oder WebP, höchstens 2 MB. Wir schneiden es quadratisch zu.</small>
          </div>
          <input ref={datei} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) bildHochladen(f); e.target.value = ""; }} />
        </div>
        {nurAnsicht && <NurAnsichtHinweis />}
        <RueckZeile r={foto.rueck} />
      </section>

      <section ref={kontoBlock} className="r-more-block r-more-konto" style={stil(1)} aria-labelledby="r-more-konto-titel">
        <header className="r-more-block-kopf">
          <div><h2 id="r-more-konto-titel" tabIndex={-1}>Konto für Auszahlungen</h2><p>Hierhin überweisen wir deine Provisionen.</p></div>
          <span className="on-marke-chip"><i className={`on-punkt-farbe ${profil.hasBank ? "gruen" : "warn"}`} aria-hidden="true" />{profil.hasBank ? "hinterlegt" : "fehlt noch"}</span>
        </header>
        {profil.ibanMasked
          ? (
            <div className="r-more-hinterlegt">
              <i className="on-punkt-farbe gruen" aria-hidden="true" />
              <div><b>{profil.ibanMasked}</b><small>{profil.bankHolder ? `${profil.bankHolder} · ` : ""}Auf dieses Konto gehen deine Auszahlungen.</small></div>
            </div>
          )
          : <p className="on-hinweis r-more-ohne-konto"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>Noch kein Konto hinterlegt. Ohne Konto kann keine Auszahlung bei dir ankommen.</span></p>}
        <form ref={kontoRef} onSubmit={bankSpeichern} className="on-formular">
          <p className="r-more-formular-titel">{profil.hasBank ? "Neues Konto eintragen" : "Konto hinterlegen"}</p>
          <label className="on-feld">
            <span>Kontoinhaber</span>
            <input className="on-eingabe" name="holder" value={bank.holder} autoComplete="name" aria-invalid={falsch("holder")} aria-describedby={kl("r-more-hilfe-inhaber", falsch("holder") && "r-more-fehler-holder")}
              onChange={(e) => { setBank((b) => ({ ...b, holder: e.target.value })); konto.feldOk(); }} />
            <FeldFehler r={konto.rueck} feld="holder" id="r-more-fehler-holder" />
            <small id="r-more-hilfe-inhaber">So, wie der Name bei deiner Bank steht.</small>
          </label>
          <div className="on-formular-raster">
            <label className="on-feld">
              <span>IBAN</span>
              <input className="on-eingabe r-more-ziffern" name="iban" value={bank.iban} autoComplete="off" spellCheck={false} autoCapitalize="characters" aria-invalid={falsch("iban")} aria-describedby={kl("r-more-hilfe-iban", falsch("iban") && "r-more-fehler-iban")}
                onChange={(e) => { setBank((b) => ({ ...b, iban: e.target.value })); konto.feldOk(); }} />
              <FeldFehler r={konto.rueck} feld="iban" id="r-more-fehler-iban" />
              <small id="r-more-hilfe-iban">Steht in deiner Banking-App. Beginnt mit dem Länderkürzel, z. B. DE.</small>
            </label>
            <label className="on-feld">
              <span>BIC (freiwillig)</span>
              <input className="on-eingabe r-more-ziffern" name="bic" value={bank.bic} autoComplete="off" spellCheck={false} autoCapitalize="characters" aria-invalid={falsch("bic")} aria-describedby={kl("r-more-hilfe-bic", falsch("bic") && "r-more-fehler-bic")}
                onChange={(e) => { setBank((b) => ({ ...b, bic: e.target.value })); konto.feldOk(); }} />
              <FeldFehler r={konto.rueck} feld="bic" id="r-more-fehler-bic" />
              <small id="r-more-hilfe-bic">Meist nicht nötig – die IBAN reicht.</small>
            </label>
          </div>
          <p className="r-more-klein">Wird verschlüsselt gespeichert und nur gekürzt angezeigt. Jede Änderung wird protokolliert und der Verwaltung gemeldet.</p>
          {nurAnsicht && <NurAnsichtHinweis />}
          <div className="on-formular-fuss">
            <button type="submit" className="on-knopf" disabled={busy === "bank" || !bank.holder || !bank.iban || nurAnsicht}>{busy === "bank" ? "Speichert …" : "Konto speichern"}</button>
            {leer && !nurAnsicht && konto.rueck?.art !== "gut" && <small>Fülle Kontoinhaber und IBAN aus – dann geht der Knopf.</small>}
          </div>
          <RueckZeile r={amKnopf(konto.rueck)} />
        </form>
      </section>

      <div className="r-more-paar">
        {/* Vorher: komplettes Erreichbarkeits-Formular (Wochentage + Zeiten) direkt im Profil.
            Nachher (Justin 24.08.): nur noch ein Verweis – gepflegt wird auf der Availability-Seite. Die Sprungmarke bleibt. */}
        <section className="r-more-block still" id="erreichbarkeit" style={stil(2)} aria-labelledby="r-more-zeiten-titel">
          <header className="r-more-block-kopf"><div><h2 id="r-more-zeiten-titel">Zeiten für Termine</h2><p>Wann Kunden bei dir Termine buchen können.</p></div></header>
          <p className="r-more-text">Deine Zeiten pflegst du im Wochenplan unter Availability. Nur dort entstehen Termine und Leads.</p>
          <p className="r-more-text">Ohne eingetragene Zeiten bekommst du keine gebuchten Termine.</p>
          <div className="r-more-knopf-unten"><Link href="/agent/arbeitszeiten" className="on-leise-knopf">Zeiten einrichten oder ändern <span aria-hidden="true">›</span></Link></div>
        </section>
        {/* 24.08.2026 (Justin): Das Feld „Rufnummer" war weg, weil es nie benutzt wurde — Anrufe klingelten nur im Browser.
            E-585 (17.12.2026): Jetzt wird die Nummer WIRKLICH benutzt: Die Hotline lässt sie klingeln, wenn du laut Arbeitszeit
            Dienst hast und dein Office-Telefon nicht offen ist („Taste 1" zum Annehmen), und „Über mein Handy anrufen" ruft dich
            zuerst auf ihr an. Kunden sehen sie nie — sie sehen immer die FIAON-Nummer.
            E-567: VORHER stand hier im neuen Aussehen noch der Block „Anrufe von Kunden“ („Eine eigene Nummer brauchst du nicht“) —
            mit E-585 überholt, darum steht hier jetzt das Handy-Feld im neuen Aussehen (Rundgang-Ziel data-rundgang="handy"). */}
        <section className="r-more-block" data-rundgang="handy" style={stil(3)} aria-labelledby="r-more-handy-titel">
          <header className="r-more-block-kopf"><div><h2 id="r-more-handy-titel">Dein Handy</h2><p>Für Hotline und „Über mein Handy anrufen“.</p></div></header>
          <p className="r-more-text">Ruft ein Kunde die FIAON-Hotline an, klingelt es <b>hier im Office</b>, wenn dein Telefon offen ist.
            Bist du nicht am Rechner, aber laut <Link href="/agent/arbeitszeiten">Arbeitszeit</Link> im Dienst, klingelt
            <b> dein Handy</b> — du hörst, wer anruft, und nimmst mit der Taste 1 an.</p>
          <p className="r-more-text">Mit „Über mein Handy“ im Telefon rufst du Kunden über dein Handy an, in bester Tonqualität. Kunden sehen immer die FIAON-Nummer, nie deine.</p>
          <form ref={handyRef} onSubmit={handySpeichern} className="on-formular r-more-knopf-unten">
            <label className="on-feld">
              <span>Deine Handynummer</span>
              <input className="on-eingabe r-more-ziffern" name="phone" type="tel" inputMode="tel" autoComplete="tel" value={handy} placeholder="+49 170 1234567"
                aria-invalid={tel.rueck?.art === "fehler" && tel.rueck.feld === "phone" ? true : undefined} aria-describedby={kl("r-more-hilfe-phone", tel.rueck?.art === "fehler" && tel.rueck.feld === "phone" && "r-more-fehler-phone")}
                onChange={(e) => { setHandy(e.target.value); tel.feldOk(); }} />
              <FeldFehler r={tel.rueck} feld="phone" id="r-more-fehler-phone" />
              <small id="r-more-hilfe-phone">Mit Ländervorwahl, z. B. +49 170 1234567. Feld leeren und speichern entfernt die Nummer.</small>
            </label>
            {nurAnsicht && <NurAnsichtHinweis />}
            <div className="on-formular-fuss">
              <button type="submit" className="on-knopf" disabled={busy === "handy" || (!handy && !profil.phone) || nurAnsicht}>{busy === "handy" ? "Speichert …" : !handy && profil.phone ? "Handynummer entfernen" : "Handynummer speichern"}</button>
            </div>
            <RueckZeile r={amKnopf(tel.rueck)} />
          </form>
        </section>
      </div>

      <Dialog offen={frage} titel="Foto entfernen?" unter="Dann stehen wieder deine Initialen an deinem Namen. Ein neues Foto kannst du jederzeit hochladen." zu={() => setFrage(false)}
        fuss={<>
          <button type="button" className="on-leise-knopf" onClick={() => setFrage(false)}>Abbrechen</button>
          <button type="button" className="on-knopf" onClick={() => { setFrage(false); void bildEntfernen(); }}>Foto entfernen</button>
        </>}>
        <div className="r-more-dialog-bild">{profil.avatar && <img src={profil.avatar} alt="Dein jetziges Foto" />}</div>
      </Dialog>
    </>
  );
}

// ── Dokumente ──────────────────────────────────────────────────────────────
function Dokumente() {
  const melden = useMeldung();
  const [vertraege, setVertraege] = useState<any[]>([]);
  const [abrechnungen, setAbrechnungen] = useState<any[]>([]);
  const [geladen, setGeladen] = useState(false);
  const [dokFehler, setDokFehler] = useState<string | null>(null);
  const [einwilligungen, setEinwilligungen] = useState<any[] | null>(null);
  const [einwFehler, setEinwFehler] = useState<string | null>(null);
  const [texte, setTexte] = useState<Record<string, string>>({});
  const [lesen, setLesen] = useState<string | null>(null);
  // E-567: VORHER sah ein Ladefehler aus wie „nichts da“ („Noch kein signierter Vertrag …“). NACHHER steht dort ehrlich
  // „konnte nicht geladen werden“ mit „Noch einmal laden“ — derselbe Aufruf wie beim Öffnen.
  const ladenDoks = useCallback(() => {
    setGeladen(false); setDokFehler(null);
    void sicher(api("/agent/documents")).then((r) => {
      if (r.ok) { setVertraege(r.json.contracts || []); setAbrechnungen(r.json.statements || []); }
      else { const t = satz(r.json?.error || "Vertrag und Abrechnungen konnten nicht geladen werden"); setDokFehler(t); melden(t, "fehler"); }
      setGeladen(true);
    });
  }, [melden]);
  const ladenEinw = useCallback(() => {
    setEinwilligungen(null); setEinwFehler(null);
    void sicher(api("/agent/onboarding")).then((r) => {
      if (!r.ok) { const t = satz(r.json?.error || "Deine Einwilligungen konnten nicht geladen werden"); setEinwilligungen([]); setEinwFehler(t); melden(t, "fehler"); return; }
      setEinwilligungen(r.json.status?.consent?.docs || []); const t: Record<string, string> = {}; for (const d of r.json.documents || []) t[d.key] = d.html; setTexte(t);
    });
  }, [melden]);
  useEffect(() => { ladenDoks(); ladenEinw(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const lesenId = (k: string) => `r-more-lesen-${String(k).replace(/[^a-z0-9-]/gi, "")}`;
  // Eine aufgeklappte Einwilligung steht ganz im Bild (sie klappt unter der Zeile auf, oft unten am Rand).
  useEffect(() => {
    if (!lesen) return;
    const raf = window.requestAnimationFrame(() => document.getElementById(lesenId(lesen))?.scrollIntoView({ block: "nearest", behavior: sanft() }));
    return () => window.cancelAnimationFrame(raf);
  }, [lesen]);
  const zugestimmt = (einwilligungen || []).filter((d) => d.accepted).length;
  const laedtZeilen = <p className="r-more-laedt" aria-busy="true" aria-label="Lädt"><i /><i /></p>;

  return (
    // Rundgang-Ziel „.mo-doks“ am Handy (dort steht die Liste nicht neben den Dokumenten).
    <div className={kl("r-more-doks", "mo-doks")}>
      <section className="r-more-block" style={stil(0)} aria-labelledby="r-more-vertrag-titel">
        <header className="r-more-block-kopf">
          <div><h2 id="r-more-vertrag-titel">Vertrag</h2><p>Dein unterschriebener Vertrag. Die oberste Fassung gilt.</p></div>
          {geladen && !dokFehler && <span className="r-more-block-zahl" role="img" aria-label={`${vertraege.length} ${vertraege.length === 1 ? "Fassung" : "Fassungen"}`}><Zahl n={vertraege.length} /></span>}
        </header>
        {!geladen && laedtZeilen}
        {geladen && dokFehler && <LadeFehler text={dokFehler} nochmal={ladenDoks} />}
        {geladen && !dokFehler && vertraege.length === 0 && <p className="r-more-leer">Noch kein unterschriebener Vertrag. Er steht hier, sobald du ihn in der Einarbeitung unterschrieben hast.</p>}
        {vertraege.length > 0 && (
          <ul className="r-more-dok-liste">{vertraege.map((c, i) => (
            <li key={c.id} className="r-more-dok" style={stil(i)}>
              <span className="r-more-dok-zeichen" aria-hidden="true"><Zeichen d={DOKUMENT} /></span>
              <div className="r-more-dok-text">
                <b>Handelsvertretervertrag · Fassung {c.template_version}{i === 0 && <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />Aktuell</span>}</b>
                <small>Unterschrieben am {datumZeit(c.signed_at)} · {c.signature_mode === "drawn" ? "von Hand unterschrieben" : "Name getippt"}{c.signature_name ? ` · ${c.signature_name}` : ""}</small>
                {c.doc_hash && <small className="r-more-pruef">Prüfnummer {String(c.doc_hash).slice(0, 24)}…</small>}
              </div>
              {c.has_pdf
                ? <a className="on-leise-knopf klein" href={`/api/fiaon/agent/documents/contract/${c.id}.pdf`} target="_blank" rel="noreferrer" aria-label={`Vertrag Fassung ${c.template_version} als PDF öffnen (neuer Tab)`}>PDF öffnen<Zeichen d={EXTERN} groesse={14} /></a>
                : <span className="r-more-dok-ohne">Kein PDF hinterlegt</span>}
            </li>
          ))}</ul>
        )}
      </section>

      <section className="r-more-block" style={stil(1)} aria-labelledby="r-more-einw-titel">
        <header className="r-more-block-kopf">
          <div><h2 id="r-more-einw-titel">Einwilligungen</h2><p>Mit Fassung und Zeitpunkt. „Lesen“ zeigt den ganzen Text.</p></div>
          {einwilligungen && !einwFehler && einwilligungen.length > 0 && (
            <span className="r-more-block-zahl" role="img" aria-label={`${zugestimmt} von ${einwilligungen.length} zugestimmt`}><Zahl n={zugestimmt} /><small>/{einwilligungen.length}</small></span>
          )}
        </header>
        {einwilligungen === null && laedtZeilen}
        {einwFehler && <LadeFehler text={einwFehler} nochmal={ladenEinw} />}
        {einwilligungen && !einwFehler && einwilligungen.length === 0 && <p className="r-more-leer">Keine Einwilligungen hinterlegt.</p>}
        {einwilligungen && einwilligungen.length > 0 && (
          <ul className="r-more-dok-liste">{einwilligungen.map((d, i) => (
            <li key={d.key} className="r-more-dok" style={stil(i)}>
              <span className="r-more-dok-zeichen" aria-hidden="true"><Zeichen d={SCHILD} /></span>
              <div className="r-more-dok-text">
                <b>{d.title} · Fassung {d.version}{d.accepted
                  ? <span className="on-marke-chip"><i className="on-punkt-farbe gruen" aria-hidden="true" />zugestimmt</span>
                  : <span className="on-marke-chip"><i className="on-punkt-farbe warn" aria-hidden="true" />offen</span>}</b>
                <small>{d.accepted && d.acceptedAt ? `Zugestimmt am ${datumZeit(d.acceptedAt)}` : "Noch nicht bestätigt – die Einarbeitung fragt danach."}</small>
              </div>
              {texte[d.key] && (
                <button type="button" className="on-leise-knopf klein" aria-expanded={lesen === d.key} aria-controls={lesenId(d.key)} onClick={() => setLesen(lesen === d.key ? null : d.key)}>
                  {lesen === d.key ? "Zuklappen" : "Lesen"}
                </button>
              )}
              {lesen === d.key && texte[d.key] && <div id={lesenId(d.key)} className="r-more-lesen" role="region" aria-label={`${d.title} – ganzer Text`} dangerouslySetInnerHTML={{ __html: texte[d.key] }} />}
            </li>
          ))}</ul>
        )}
      </section>

      <section className="r-more-block" style={stil(2)} aria-labelledby="r-more-abr-titel">
        <header className="r-more-block-kopf">
          <div><h2 id="r-more-abr-titel">Provisions-Abrechnungen</h2><p>Bei jeder Auszahlung entsteht von selbst ein Beleg.</p></div>
          {geladen && !dokFehler && <span className="r-more-block-zahl" role="img" aria-label={`${abrechnungen.length} ${abrechnungen.length === 1 ? "Abrechnung" : "Abrechnungen"}`}><Zahl n={abrechnungen.length} /></span>}
        </header>
        {!geladen && laedtZeilen}
        {geladen && dokFehler && <p className="r-more-leer">Lädt zusammen mit deinem Vertrag – „Noch einmal laden“ steht oben.</p>}
        {geladen && !dokFehler && abrechnungen.length === 0 && <p className="r-more-leer">Noch keine Abrechnungen – sie entstehen automatisch bei jeder Auszahlung.</p>}
        {abrechnungen.length > 0 && (
          <ul className="r-more-dok-liste">{abrechnungen.map((s, i) => (
            <li key={s.id} className="r-more-dok" style={stil(i)}>
              <span className="r-more-dok-zeichen" aria-hidden="true"><Zeichen d={BELEG} /></span>
              <div className="r-more-dok-text">
                <b>{s.statement_no}</b>
                <small>Ausgestellt am {datumZeit(s.issued_at)}{s.period_start && s.period_end ? ` · Zeitraum ${datum(s.period_start)} – ${datum(s.period_end)}` : ""}</small>
                <small>Netto <span className="r-more-betrag">{fmtCents(s.net_cents)}</span></small>
              </div>
              {s.has_pdf
                ? <a className="on-leise-knopf klein" href={`/api/fiaon/agent/documents/statement/${s.id}.pdf`} target="_blank" rel="noreferrer" aria-label={`Abrechnung ${s.statement_no} als PDF öffnen (neuer Tab)`}>PDF öffnen<Zeichen d={EXTERN} groesse={14} /></a>
                : <span className="r-more-dok-ohne">Kein PDF hinterlegt</span>}
            </li>
          ))}</ul>
        )}
      </section>
    </div>
  );
}

// ── Passwort ───────────────────────────────────────────────────────────────
function Passwort({ email, nurAnsicht }: { email?: string; nurAnsicht: boolean }) {
  const [form, setForm] = useState({ alt: "", neu: "", neu2: "" });
  const [busy, setBusy] = useState<string | null>(null);
  const [zeigen, setZeigen] = useState(false);
  const pw = useRueck();
  const link = useRueck();
  const formRef = useRef<HTMLFormElement>(null);
  const aendern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.neu !== form.neu2) { pw.zeigen("Die zwei neuen Passwörter sind nicht gleich", "fehler", "neu2"); zeigeFehler(formRef.current); return; }
    setBusy("pw"); const r = await sicher(api("/agent/profile/password", { method: "POST", body: JSON.stringify({ oldPassword: form.alt, newPassword: form.neu }) })); setBusy(null);
    if (r.ok) { pw.zeigen("Passwort geändert. Auf anderen Geräten meldest du dich neu an"); setForm({ alt: "", neu: "", neu2: "" }); return; }
    // Das Feld, um das es geht: „Aktuelles Passwort ist falsch“ (401) → das alte; „Passwort: mindestens …“ → das neue.
    const t = String(r.json?.error || "Das hat nicht geklappt – bitte noch einmal");
    const feld = r.status === 401 || /aktuell/i.test(t) ? "alt" : /^Passwort:/i.test(t) ? "neu" : undefined;
    pw.zeigen(t, "fehler", feld); zeigeFehler(formRef.current);
  };
  const linkAnfordern = async () => {
    if (!email) return;
    setBusy("link"); link.weg();
    const r = await sicher(api("/agent/forgot-password", { method: "POST", body: JSON.stringify({ email }) }));
    setBusy(null);
    // E-567: Ein Netzfehler oder eine Absage (z. B. Nur-Ansicht) steht jetzt am Knopf — VORHER hing der Knopf auf „Sende …“.
    if (!r.ok && (r.status === 0 || r.json?.error)) { link.zeigen(r.json?.error || NETZ_FEHLER, "fehler"); return; }
    // Der Server antwortet absichtlich allgemein („Falls ein Konto existiert …“) — wer angemeldet ist, hat eins.
    link.zeigen(`Der Link ist unterwegs an ${email}. Schau auch im Spam-Ordner nach`);
  };
  const falsch = (f: string) => (pw.rueck?.art === "fehler" && pw.rueck.feld === f ? true : undefined);
  const typ = zeigen ? "text" : "password";
  const regeln = [
    { ok: form.neu.length >= 10, text: "10 Zeichen" },
    { ok: /[0-9]/.test(form.neu), text: "eine Zahl" },
    { ok: /[a-z]/.test(form.neu), text: "kleiner Buchstabe" },
    { ok: /[A-Z]/.test(form.neu), text: "großer Buchstabe" },
  ];

  return (
    <>
      <section className="r-more-block" style={stil(0)} aria-labelledby="r-more-pw-titel">
        <header className="r-more-block-kopf"><div><h2 id="r-more-pw-titel">Passwort ändern</h2><p>Dafür brauchst du dein aktuelles Passwort.</p></div></header>
        <form ref={formRef} onSubmit={aendern} className="on-formular">
          <label className="on-feld">
            <span>Aktuelles Passwort</span>
            <input className="on-eingabe" type={typ} name="aktuell" value={form.alt} autoComplete="current-password" aria-invalid={falsch("alt")} aria-describedby={falsch("alt") && "r-more-fehler-alt"}
              onChange={(e) => { setForm((f) => ({ ...f, alt: e.target.value })); pw.feldOk(); }} />
            <FeldFehler r={pw.rueck} feld="alt" id="r-more-fehler-alt" />
          </label>
          <div className="on-formular-raster">
            <label className="on-feld">
              <span>Neues Passwort</span>
              <input className="on-eingabe" type={typ} name="neu" value={form.neu} autoComplete="new-password" aria-invalid={falsch("neu")} aria-describedby={kl("r-more-regeln", falsch("neu") && "r-more-fehler-neu")}
                onChange={(e) => { setForm((f) => ({ ...f, neu: e.target.value })); pw.feldOk(); }} />
              <FeldFehler r={pw.rueck} feld="neu" id="r-more-fehler-neu" />
            </label>
            <label className="on-feld">
              <span>Neues Passwort noch einmal</span>
              <input className="on-eingabe" type={typ} name="neu2" value={form.neu2} autoComplete="new-password" aria-invalid={falsch("neu2")} aria-describedby={falsch("neu2") && "r-more-fehler-neu2"}
                onChange={(e) => { setForm((f) => ({ ...f, neu2: e.target.value })); pw.feldOk(); }} />
              <FeldFehler r={pw.rueck} feld="neu2" id="r-more-fehler-neu2" />
              {form.neu2 && !falsch("neu2") && (
                <small className="r-more-gleich"><i className={`on-punkt-farbe ${form.neu === form.neu2 ? "gruen" : "still"}`} aria-hidden="true" />{form.neu === form.neu2 ? "Beide gleich" : "Noch nicht gleich"}</small>
              )}
            </label>
          </div>
          {/* Die Regel als vier Punkte, die beim Tippen grün werden — der Server prüft weiter selbst. */}
          <p className="r-more-klein r-more-regeln-titel" id="r-more-regeln-titel">Das braucht dein neues Passwort:</p>
          <ul className="r-more-regeln" id="r-more-regeln" aria-labelledby="r-more-regeln-titel">
            {regeln.map((g) => (
              <li key={g.text} className={g.ok ? "an" : ""}><i className={`on-punkt-farbe ${g.ok ? "gruen" : "still"}`} aria-hidden="true" />{g.text}<span className="on-nur-leser">{g.ok ? " – erfüllt" : " – fehlt noch"}</span></li>
            ))}
          </ul>
          <button type="button" className="r-more-schalter" role="switch" aria-checked={zeigen} onClick={() => setZeigen((z) => !z)}>
            <i aria-hidden="true" />Passwörter anzeigen
          </button>
          {nurAnsicht && <NurAnsichtHinweis />}
          <div className="on-formular-fuss">
            <button type="submit" className="on-knopf" disabled={busy === "pw" || !form.alt || !form.neu || nurAnsicht}>{busy === "pw" ? "Speichert …" : "Passwort ändern"}</button>
            {(!form.alt || !form.neu) && !nurAnsicht && <small>Trag dein aktuelles und dein neues Passwort ein – dann geht der Knopf.</small>}
          </div>
          <RueckZeile r={amKnopf(pw.rueck)} />
        </form>
      </section>

      <section className="r-more-block still" style={stil(1)} aria-labelledby="r-more-vergessen-titel">
        <header className="r-more-block-kopf"><div><h2 id="r-more-vergessen-titel">Passwort vergessen?</h2><p>Der Link gilt eine Stunde.</p></div></header>
        <p className="r-more-text">Wir schicken dir einen Link an <b>{email || "deine Login-E-Mail"}</b>. Damit legst du ein neues Passwort fest – ohne das alte.</p>
        {nurAnsicht && <NurAnsichtHinweis />}
        <div className="on-formular-fuss r-more-vergessen-fuss">
          <button type="button" className="on-leise-knopf" disabled={busy === "link" || !email || nurAnsicht} onClick={linkAnfordern}>{busy === "link" ? "Sende …" : "Link per E-Mail schicken"}</button>
        </div>
        {/* Unter dem Knopf, damit der Knopf beim Erscheinen nicht wegrutscht. */}
        <RueckZeile r={link.rueck} />
      </section>
    </>
  );
}

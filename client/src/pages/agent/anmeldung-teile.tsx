// ═══════════════════════════════════════════════════════════════════════════
// DIE TÜR INS OFFICE — gemeinsame Teile der drei Seiten VOR dem Office (E-567, 10.12.2026)
//   /agent (Anmeldung) · /agent/setup/:token (Zugang einrichten) · /agent/passwort (Passwort) · Wartefläche von /agent
//
// Eine Hülle, eine Karte, gleiche Felder, gleiche Wörter. Aussehen: client/src/styles/office-raum-login.css (.r-login-),
// Knöpfe/Felder/Punkte aus den Office-Bausteinen (.on-knopf, .on-eingabe, .on-punkt-farbe …).
// Diese Seiten stehen VOR dem Office: kein Rahmen, keine Leiste — useMeldung() wirkt hier nicht. Darum steht jede
// Rückmeldung IN der Karte direkt über dem Knopf (Meldung), Fehler zusätzlich am Feld (aria-invalid + Cursor hinein).
// ═══════════════════════════════════════════════════════════════════════════
import { forwardRef, useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import { ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-neu.css";
import "@/styles/office-bausteine.css";
import "@/styles/office-raum-login.css";

/** Ohne Netz (fetch wirft): ein klarer Satz statt eines Knopfs, der ewig „lädt“. */
export const KEINE_VERBINDUNG = "Keine Verbindung. Prüf dein Internet und versuch es gleich noch einmal.";
/** Antwort ohne JSON (z. B. 502, während die Seite neu ausgeliefert wird) — nie „Passwort falsch“ vortäuschen. */
export const SERVER_WEG = "Der Server antwortet gerade nicht. Bitte versuch es in einer Minute noch einmal.";

// Die Antworten des Servers in einfachen Sätzen (die Prüfungen arbeiten weiter mit dem Original-Text).
const EINFACH: [RegExp, string][] = [
  [/^Anmeldedaten ungültig/i, "E-Mail oder Passwort stimmt nicht – oder dein Zugang ist nicht aktiv."],
  [/^E-Mail und Passwort erforderlich/i, "Bitte gib E-Mail und Passwort ein."],
  [/^Serverfehler$/i, "Beim Server ist gerade etwas schiefgegangen. Bitte versuch es gleich noch einmal."],
  [/^Fehler( beim Speichern)?$/i, "Das hat nicht geklappt. Bitte versuch es noch einmal."],
  [/^Passwort: mindestens 10 Zeichen/i, "Dein Passwort braucht mindestens 10 Zeichen."],
  [/^Passwort: mindestens eine Zahl/i, "Dein Passwort braucht mindestens eine Zahl."],
  [/^Passwort: mindestens ein Kleinbuchstabe/i, "Dein Passwort braucht mindestens einen Kleinbuchstaben."],
  [/^Passwort: mindestens ein Großbuchstabe/i, "Dein Passwort braucht mindestens einen Großbuchstaben."],
  [/^Passwörter stimmen nicht überein/i, "Die beiden Passwörter sind nicht gleich. Tipp das Passwort im zweiten Feld noch einmal genau gleich ein."],
  [/^Link ungültig oder abgelaufen/i, "Dieser Link ist abgelaufen oder wurde schon benutzt. Hol dir einfach einen neuen."],
  [/^Einladung ungültig oder abgelaufen/i, "Diese Einladung ist abgelaufen oder wurde schon benutzt."],
  [/^Token fehlt/i, "In der Adresse fehlt der Code aus der Mail. Öffne den Link aus der Mail bitte noch einmal."],
];
export function einfach(text: string | null | undefined): string {
  const t = String(text ?? "").trim();
  for (const [muster, satz] of EINFACH) if (muster.test(t)) return satz;
  return t;
}

/** Gruß nach Berliner Stunde — genau wie die Startseite dahinter (global-start.tsx), damit „Guten Abend“ nicht zu
 *  „Guten Morgen“ springt. formatToParts, nie Number(format()) (ergibt NaN). */
export function grussWieStart(): string {
  const h = Number(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).find((x) => x.type === "hour")?.value ?? "12");
  return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
}

/** Nach oben — die Seiten rollen in #root (index.css), nicht im Fenster. */
export function nachOben() {
  document.getElementById("root")?.scrollTo({ top: 0, behavior: "auto" });
  window.scrollTo(0, 0);
}
/** Ein Feld in den Blick holen und den Cursor hineinsetzen (ohne Bewegung: sofort). */
export function zumFeld(el: HTMLElement | null, waehlen = false) {
  if (!el) return;
  el.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
  window.setTimeout(() => {
    el.focus({ preventScroll: true });
    if (waehlen && el instanceof HTMLInputElement) el.select();
  }, ohneBewegung() ? 0 : 280);
}

/** Fehler zeigen, ohne dass die Seite springt: nur so weit rollen, bis Meldung UND Knopf im Bild sind (scroll-margin im
 *  CSS), dann den Fokus setzen — ins rote Feld, sonst auf den Knopf, der jetzt weiterhilft. */
export function zeigeMeldung(form: HTMLElement | null, ziel: () => HTMLElement | null | undefined) {
  const t = window.setTimeout(() => {
    // Erst der Fokus, dann rollen: Ein Fokuswechsel bricht am Handy ein laufendes weiches Rollen ab.
    (form?.querySelector<HTMLElement>("[aria-invalid='true']") ?? ziel())?.focus({ preventScroll: true });
    form?.querySelector(".r-login-meldung.fehler")?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, 40);
  return () => window.clearTimeout(t);
}
/** Uhrzeit für „Gesendet um …“ — so sieht man jeden neuen Versand. */
export const uhrzeitJetzt = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

/** Die Hülle: helle Fläche, Kopf (Marke + „Zur Website“), Bühne, Fuß mit Support-Mail. */
export function TuerHuelle({ markeHref = "/", mitte, children }: { markeHref?: string; mitte?: boolean; children: ReactNode }) {
  return (
    <div className="r-login">
      <header className="r-login-kopf">
        <a href={markeHref} className="on-marke r-login-marke" aria-label={markeHref === "/" ? "FIAON – zur Website" : "FIAON Office – zur Anmeldung"}
          title={markeHref === "/" ? "Zur Website" : "Zur Anmeldung"}>
          <b>FIAON</b><span>OFFICE</span>
        </a>
        <a href="/" className="r-login-website" title="Öffnet die öffentliche Website von FIAON">Zur Website<ArrowUpRight size={15} aria-hidden="true" /></a>
      </header>
      <main className={`r-login-buehne${mitte ? " r-login-einspaltig" : ""}`}>{children}</main>
      <footer className="r-login-fuss">
        FIAON LTD · Mitarbeiterbereich · Probleme beim Anmelden? <a href="mailto:support@fiaon.com">support@fiaon.com</a>
      </footer>
    </div>
  );
}

/** Wartefläche, solange /agent prüft, ob du schon angemeldet bist — hell wie die Tür (kein Dunkel-Hell-Blitz). */
export function TuerWarten() {
  const [lange, setLange] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setLange(true), 900); return () => window.clearTimeout(t); }, []);
  return (
    <div className="r-login r-login-warten" aria-busy="true">
      {lange && <p className="r-login-warten-zeichen" role="status"><Kreisel dunkel />Einen Moment …</p>}
    </div>
  );
}

/** Großer dünner Titel; die Wörter steigen einzeln aus einer Maske. `leise` = der Schluss im zweiten, helleren Ton. */
export const Titel = forwardRef<HTMLHeadingElement, { text: string; leise?: string; id?: string }>(function Titel({ text, leise, id }, ref) {
  const teile = [
    ...text.split(" ").filter(Boolean).map((w) => ({ w, leise: false })),
    ...(leise ? leise.split(" ").filter(Boolean).map((w) => ({ w, leise: true })) : []),
  ];
  return (
    <h1 ref={ref} id={id} tabIndex={-1} className="r-login-titel">
      {teile.map((t, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className={`r-login-wort${t.leise ? " leise" : ""}`}><span style={{ ["--i" as string]: i } as React.CSSProperties}>{t.w}</span></span>
        </span>
      ))}
    </h1>
  );
});

/** Auge im Passwortfeld (44 × 44 px): Zeichen zeigen oder verbergen. */
export function AugeKnopf({ zeigen, onClick }: { zeigen: boolean; onClick: () => void }) {
  const text = zeigen ? "Passwort verbergen" : "Passwort anzeigen";
  return (
    <button type="button" className="r-login-auge-knopf" onClick={onClick} aria-label={text} title={text}>
      <span key={zeigen ? "zu" : "auf"} aria-hidden="true">{zeigen ? <EyeOff size={18} /> : <Eye size={18} />}</span>
    </button>
  );
}

/** Merkt, ob die Feststelltaste an ist, während man ein Passwort tippt. */
export function useFeststelltaste() {
  const [an, setAn] = useState(false);
  const pruefen = (e: React.KeyboardEvent<HTMLInputElement>) => { if (typeof e.getModifierState === "function") setAn(e.getModifierState("CapsLock")); };
  return { an, pruefen, aus: () => setAn(false) };
}
export function FeststellHinweis({ an }: { an: boolean }) {
  if (!an) return null;
  return <p className="r-login-feststell" role="status"><i className="on-punkt-farbe warn" aria-hidden="true" />Die Feststelltaste ist an – achte auf Groß- und Kleinschreibung.</p>;
}

/** Fester Platz für Erfolgs-Meldungen: steht immer da (leer ohne Höhe), damit Vorlese-Programme die Meldung ansagen. */
export function Ansage({ children }: { children?: ReactNode }) {
  return <div className="r-login-ansage" role="status" aria-live="polite">{children}</div>;
}

/** Rückmeldung in der Karte, direkt über dem Knopf. Fehler: roter Punkt + role=alert; Erfolg: grüner Haken (steht in <Ansage>).
 *  `erledigt`: das Feld wurde schon korrigiert — der Satz wird grau, bleibt aber bis zum nächsten Absenden stehen (sonst springt die Seite beim Tippen). */
export function Meldung({ art, id, children, zusatz, knopf, erledigt }: { art: "fehler" | "gut"; id?: string; children: ReactNode; zusatz?: ReactNode; knopf?: ReactNode; erledigt?: boolean }) {
  return (
    <div id={id} className={`r-login-meldung ${art}${art === "gut" ? " on-gut" : ""}${erledigt ? " erledigt" : ""}`} role={art === "fehler" ? "alert" : undefined}>
      {art === "gut"
        ? <span className="r-login-haken" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.2 4.2L19 7" /></svg></span>
        : <i className={`on-punkt-farbe ${erledigt ? "still" : "rot"}`} aria-hidden="true" />}
      <div className="r-login-meldung-text">
        <span className={`r-login-meldung-satz${art === "fehler" ? " on-fehlertext" : ""}`}>{children}</span>
        {zusatz && <small>{zusatz}</small>}
        {knopf && <div className="r-login-meldung-knopf-reihe">{knopf}</div>}
      </div>
    </div>
  );
}

/** Kleiner Kreisel im Knopf, solange etwas läuft. */
export function Kreisel({ dunkel }: { dunkel?: boolean }) {
  return <span className={`r-login-kreisel${dunkel ? " dunkel" : ""}`} aria-hidden="true" />;
}

/** Die vier Regeln für ein neues Passwort (dieselben wie im Server: 10 Zeichen, Zahl, groß + klein) + „beide gleich“. */
export function passwortRegeln(pw: string, pw2: string) {
  return [
    { ok: pw.length >= 10, label: "Mindestens 10 Zeichen" },
    { ok: /[0-9]/.test(pw), label: "Mindestens eine Zahl" },
    { ok: /[a-z]/.test(pw) && /[A-Z]/.test(pw), label: "Groß- und Kleinbuchstaben" },
    { ok: pw.length > 0 && pw === pw2, label: "Beide Passwörter gleich" },
  ];
}
export function RegelListe({ id, regeln }: { id?: string; regeln: { ok: boolean; label: string }[] }) {
  return (
    <ul id={id} className="r-login-liste" aria-label="Regeln für dein neues Passwort">
      {regeln.map((r) => (
        <li key={r.label} className={r.ok ? "ok" : undefined}>
          <i className={`on-punkt-farbe ${r.ok ? "gruen" : "still"}`} aria-hidden="true" />
          {r.label}
          <span className="on-nur-leser">{r.ok ? " – erfüllt" : " – noch offen"}</span>
        </li>
      ))}
    </ul>
  );
}

/** Mitteilung statt Anmelde-Karte (Großes Update, Zugang gesperrt, Zugang beendet): Uhrzeit, Titel, Text, Punkte, Fuß. */
export const Mitteilung = forwardRef<HTMLHeadingElement, {
  punkt: "rot" | "warn" | "gruen" | "blau" | "still"; auge: ReactNode; titel: string; leise?: string; grund?: ReactNode; children: ReactNode; punkte: string[]; fuss?: ReactNode;
}>(function Mitteilung({ punkt, auge, titel, leise, grund, children, punkte, fuss }, ref) {
  return (
    <section className="r-login-mitteilung" aria-labelledby="r-login-mitteilung-titel">
      <span className="r-login-auge"><i className={`on-punkt-farbe ${punkt} r-login-puls`} aria-hidden="true" />{auge}</span>
      <Titel ref={ref} id="r-login-mitteilung-titel" text={titel} leise={leise} />
      {grund && <p className="r-login-grund"><i className="on-punkt-farbe warn" aria-hidden="true" />{grund}</p>}
      <p className="r-login-mitteilung-text">{children}</p>
      <ul className="r-login-chips" aria-label="Das Wichtigste in Kürze">
        {punkte.map((p, i) => <li key={p} className="r-login-chip" style={{ ["--i" as string]: i } as React.CSSProperties}><i className="on-punkt-farbe still" aria-hidden="true" />{p}</li>)}
      </ul>
      {fuss && <div className="r-login-mitteilung-fuss">{fuss}</div>}
    </section>
  );
});

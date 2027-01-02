// ═══════════════════════════════════════════════════════════════════════════
// DER EINGANG (E-699, 02.01.2027): ein Rahmen für jede Anmeldung und jeden persönlichen Link
//
// Vorher trug jede dieser Seiten ihr eigenes Kleid: eine Karte aus Milchglas, eine dunkle Bühne, ein graues Kästchen, drei Schriften.
// Jetzt steht links das Formular offen auf hellem Grund, auf einer Achse mit Wortmarke und Fußzeile, rechts die Tür (TuerBild) oder ein
// eigenes Modell. Am Telefon liegt das Bild oben, das Blatt mit dem Formular schiebt sich darüber.
// Dieser Rahmen kennt keine Logik: Felder, Wege und Texte gehören der Seite. Stil: styles/eingang.css (#eingang).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState, type ReactNode } from "react";
import { FiaonWortmarke } from "@/components/marke/FiaonWortmarke";
import { useDokument } from "@/components/site/privat/rollen";
import TuerBild, { type Halt } from "@/components/zugang/TuerBild";
import "@/styles/eingang.css";

export function Schloss() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/** Ein eigenes Modell statt der Tür: quer fürs Telefon, hoch („-h“) für den Rechner. */
function Modell({ name, unten }: { name: string; unten?: boolean }) {
  const ort = name.startsWith("/") ? name : `/felder/${name}`;
  return <picture className={unten ? "davor" : undefined}><source media="(max-width: 960px)" srcSet={`${ort}.webp`} /><img src={`${ort}-h.webp`} alt="" width={1080} height={1540} decoding="async" /></picture>;
}

const RECHT = {
  de: [["/impressum", "Impressum"], ["/datenschutz", "Datenschutz"]],
  en: [["/impressum", "Legal notice"], ["/datenschutz", "Privacy"]],
} as const;

export default function Eingang({ marke = "fiaon", s = "de", heim, halt = 1, film = true, titel, bild, satz, rechts, sicher, recht, breit = false, klasse = "", children }: {
  marke?: "fiaon" | "global";
  s?: "de" | "en";
  /** Wohin die Wortmarke führt. */
  heim?: string;
  /** Wie weit die Tür offen steht. */
  halt?: Halt;
  /** false, solange die Seite nur kurz da ist (etwa beim Laden eines Auftrags): dann bleibt es beim Standbild. */
  film?: boolean;
  /** Titel im Browser-Reiter. */
  titel?: string;
  /** Ein eigenes Modell statt der Tür: Name aus client/public/felder oder ein Weg wie „/licht/telefon“ (quer und „-h“). */
  bild?: string;
  /** Ein ruhiger Satz auf dem Bild, nur am Rechner. */
  satz?: string;
  /** Rechts im Kopf: ein Weg zurück oder weiter. */
  rechts?: ReactNode;
  /** Die Zeile mit dem Schloss. */
  sicher?: ReactNode;
  recht?: readonly (readonly [string, string])[];
  /** Längere Blätter (Angaben, Verträge, Listen): Das Bild tritt zurück, der Text bekommt den Platz. */
  breit?: boolean;
  klasse?: string;
  children: ReactNode;
}) {
  useDokument(true);
  // Wechselt das Bild unterwegs, blendet das neue über dem vorigen ein; ohne das vorige darunter wäre die Fläche so lange schwarz.
  const [lage, setLage] = useState<{ jetzt?: string; davor?: string; neu?: boolean }>({ jetzt: bild });
  if (lage.jetzt !== bild) setLage({ jetzt: bild, davor: lage.jetzt, neu: true });
  useEffect(() => { if (titel) document.title = titel; }, [titel]);
  // Die Adressleiste des Telefons geht in den Himmel des Bildes über.
  useEffect(() => {
    const m = document.head.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) return;
    const alt = m.content;
    m.content = "#071226";
    return () => { m.content = alt; };
  }, []);
  return (
    <div id="eingang" className={`${breit ? "breit " : ""}${klasse}`.trim() || undefined} lang={s}>
      <header className="ein-kopf">
        <a className="ein-marke" href={heim ?? (s === "en" ? "/en" : "/")}><FiaonWortmarke variante={marke} hoehe={null} /></a>
        {rechts && <span className="ein-rechts">{rechts}</span>}
      </header>
      <div className="ein-bild" data-bild={bild ?? "tuer"} data-neu={lage.neu || undefined}>
        {lage.davor && <Modell key={lage.davor} name={lage.davor} unten />}
        {bild ? <Modell key={bild} name={bild} /> : <TuerBild key="tuer" halt={halt} film={film} />}
        {satz && <p className="ein-satz">{satz}</p>}
      </div>
      <main className="ein-mitte"><section className="ein-blatt" aria-live={breit ? undefined : "polite"}>{children}</section></main>
      <footer className="ein-fuss">
        {sicher && <p className="ein-sicher"><Schloss /><span>{sicher}</span></p>}
        <p className="ein-recht">{(recht ?? RECHT[s]).map(([zu, text]) => <a key={zu} href={zu}>{text}</a>)}</p>
      </footer>
    </div>
  );
}

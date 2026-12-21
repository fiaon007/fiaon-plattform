// ═══════════════════════════════════════════════════════════════════════════
// /agent/kundenbereich-neu — „Was ist neu: Mein FIAON“ (06.09.2026)
//
// Justin: „baue mir eine anschauliche Präsentation mit all den Änderungen für
// den Kunden aber auch technisch, dass wir genau verstehen wie wo was wann —
// eine eigene Seite für die Mitarbeiter.“
//
// Eine Seite, drei Ebenen: was der Kunde sieht, was das Team tut, wie es
// technisch gebaut ist. Alles hier ist Stand 06.09.2026 und beschreibt nur,
// was live ist. Ändert sich der Bereich, ändert sich diese Seite mit
// (Rundgang-Pflegepflicht, E-063).
//
// 19.09.2026 (E-194): Zahlungswege nachgezogen. „Rate zahlen“ kennt nur noch
// die Überweisung (mit GiroCode); Sofortzahlung per Bank-App und automatischer
// Einzug sind mit dem Ende der Zusammenarbeit mit dem Zahlungsdienst entfallen.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „es soll nichts mehr Blaues geben – nur noch hochwertigstes Design … ALLES muss erklärbar sein“.
// VORHER: alles inline mit festen Farben (Navy-Kopf, blaue Knöpfe, oranger Kasten, blaue Schaubilder). „Weg eines
//   Klicks“ und das Architektur-Bild musste man am Handy seitlich wischen — ohne Hinweis. Kein Rundgang.
// NACHHER: Seitenkopf mit „Demo öffnen“ / „Login ansehen“ (neuer Tab), vier Blickwinkel als Segment, Karten im
//   Raster. „Weg eines Klicks“ als umbrechende Schritte, das Schaubild in Graphit/Grau — am Handy als Schichten
//   untereinander. Ein Rundgang erklärt die Seite (Schritte unten in dieser Datei, Raum „kundenbereich-neu“).
//   Inhalt unverändert (Stand 06.09.2026 — den prüft Justin, nicht der Umbau).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { AgentShell } from "./shared";
import { useOffice } from "./OfficeShell";
import { Rundgang, type RundgangSchritt } from "@/components/agent/Rundgang";
import { useNeueSeite, Seite, Seitenkopf } from "./office-neu/bausteine";
import "@/styles/office-raum-sonstige.css";

export default function AgentKundenbereichNeuPage() { return <AgentShell><Innen /></AgentShell>; }

type Ebene = "kunde" | "team" | "technik" | "zeit";

const KUNDE: { reiter: string; was: string; warum: string }[] = [
  { reiter: "Heute", was: "Begrüßung, die Ruhe-Zeile („Sie müssen heute nichts tun“ oder „Eine Sache wartet auf Sie“), die dunkle Zielkarte mit „x von 11 Schritten“, die Zahl des Monats, was gerade bei FIAON in Arbeit ist, die Ansprechperson.", warum: "Der Kunde weiß in drei Sekunden, ob er etwas tun muss. Vorher rief er dafür an." },
  { reiter: "Weg", was: "Elf Schritte bis zur Karte, jeder mit Stand und Datum: Angaben, erste Zahlung, Startgespräch, Anspruchs-Check, Unterlagen, Auskunft, Analyse, erstes Schreiben, Rate 2, Girokonto, Karte. Dazu alle Raten als Zahlungsnachweis.", warum: "Kein Versprechen, nur Stand. Über Karte und Rahmen entscheidet die Bank — das steht auf jeder Karte." },
  { reiter: "Brief", was: "Brief fotografieren, prüfen, absenden. Der Kunde bekommt ein Aktenzeichen und sieht unter Vorgänge, bis wann wir uns melden.", warum: "Post macht Angst. Ein Foto und ein Aktenzeichen nehmen sie. Bei dir entsteht ein Auftrag mit Frist." },
  { reiter: "Geld", was: "Nächste Rate, „Rate zahlen“ per Überweisung mit GiroCode, alle Raten mit Haken, der Monatsbericht zum Nachrechnen.", warum: "Jeder Monat hat einen Betrag, den der Kunde nachrechnen kann. Die Bankdaten kommen aus einer Quelle (shared/fiaon-bank.ts)." },
  { reiter: "Mehr", was: "Hilfe (Nachricht an dich, Anruf-Termin, Telefon, häufige Fragen), Termine, Unterlagen, Vorgänge und Ansprüche, Meine Daten, Abo, Mitteilungen, Vollmachten, Abmelden.", warum: "Alles, was selten gebraucht wird, an einem Ort — und der Kunde erreicht dich, ohne zu suchen." },
  { reiter: "Anspruchs-Check", was: "Zehn Fragen, danach eine Liste: P-Konto-Erhöhung, Umwandlung in ein P-Konto, Rundfunkbefreiung, Wohngeld, Kfz- und Handytarif — mit Betrag, Rechtsgrundlage, Quelle und Prüfdatum.", warum: "Das ist das Produkt: Geld, das dem Kunden zusteht, sichtbar gemacht. Aus jedem Punkt wird ein fertiges Schreiben." },
  { reiter: "Anträge", was: "Der Kunde erteilt einmal eine Vollmacht zur Übermittlung, unterschreibt Schreiben mit dem Finger, du versendest und trägst das Ergebnis ein. Alles mit Datum unter Vorgänge.", warum: "FIAON ist Bote, nicht Anwalt. Jede Erklärung gibt der Kunde selbst ab — in seiner Ich-Form." },
];

const TEAM: { titel: string; text: string; wo: string }[] = [
  { titel: "Aufträge aus dem Kundenbereich", text: "Brief hochgeladen, Antrag unterschrieben, dringendes Anliegen, Bescheid fotografiert — jedes davon ist ein Auftrag mit Kundennamen, Frist und Link. Ein Auftrag je Sache, kein Doppel.", wo: "Tasks → Aufträge" },
  { titel: "Vorgang bearbeiten", text: "Versand bestätigen (Empfänger und „Wir fragen nach am“), Ergebnis eintragen (bewilligt oder abgelehnt, Betrag laut Bescheid), zwei Sätze für den Kunden, Dokumente, Verlauf. Was du einträgst, sieht der Kunde sofort.", wo: "Link im Auftrag → /agent/app-vorgaenge/…" },
  { titel: "Anliegen", text: "Nachrichten aus dem Bereich sind Tickets wie bisher. Steht „DRINGEND“ vorn, kam der Brief von Gericht, Gerichtsvollzieher oder Inkasso — dann liegt zusätzlich ein Auftrag mit Frist heute bei dir.", wo: "Tickets" },
  { titel: "Fristenwächter", text: "Sieben Tage vor dem Nachfragedatum ein Auftrag, am Tag selbst die Nachfrage, sieben Tage später eine Meldung an die Leitung. Er kennt nur Fristen, die du beim Versand gesetzt hast.", wo: "läuft von selbst, alle sechs Stunden" },
  { titel: "Sperre aufheben", text: "Zahlende Kunden werden seit 06.09. nicht mehr gesperrt — ein „Nein“ ist ein Vermerk. Steht doch jemand auf „gesperrt“, hebst du es im Management neben dem roten Wort auf.", wo: "Management → Zeile des Kunden" },
  { titel: "Sätze für den Kunden", text: "Alles, was du dem Kunden schreibst, läuft durch die Wortwand: keine Garantie, kein „steht Ihnen zu“, keine Rechtsberatung, kein Ergebnisversprechen. Die Seite sagt dir, was zu ändern ist.", wo: "in jedem Textfeld für Kunden" },
];

const TECHNIK: { bereich: string; details: string[] }[] = [
  { bereich: "Oberfläche", details: ["React + wouter unter /app (client/src/pages/app/*), Handy zuerst (375 px), Reiter als Links, ein Navy-Glas (Zielkarte).", "Öffentlich ohne Login: /app/login, /app/demo (Vorführkonto FIAON-DEMO, keine Datenbank), /app/unterschrift/:token.", "App-Installation: /app.webmanifest + Service Worker /app-sw.js (cached nur /assets und Schriften, nie die Schale, nie /api)."] },
  { bereich: "Server", details: ["Express-Router unter /api/fiaon: fiaon-app.ts (Anspruchs-Check, Brief, Post, Dokumente, Zahlung), fiaon-app-antraege.ts (Vorgänge, Vollmacht, Unterschrift, Nachricht, Mitarbeiter-Routen), fiaon-app-bericht.ts, fiaon-app-push.ts, fiaon-app-login.ts.", "Alles hinter requireKunde (Cookie = Referenz) und an die Person gebunden (person_id); Mitarbeiter-Routen hinter requireAgent + darfAnKunde.", "Rechnung des Weges: shared/fiaon-rahmenweg.ts — eine Funktion, heute im Browser, später auch in der Akte."] },
  { bereich: "Datenbank (Postgres, Produktion)", details: ["fiaon_anspruch_antworten, fiaon_ansprueche, fiaon_vorgaenge, fiaon_dokumente (PDF als BYTEA), fiaon_vollmachten, fiaon_vorgang_ereignisse, fiaon_monatsberichte, fiaon_app_ereignisse, fiaon_push_abos, fiaon_push_log, fiaon_login_links.", "Angelegt beim Start bzw. beim ersten Aufruf, nur CREATE IF NOT EXISTS; Abschriften in db/migrations/080–082.", "Vertriebssperre: Trigger fiaon_sperr_protokoll hält jede Änderung von is_blocked mit dem auslösenden SQL fest."] },
  { bereich: "Schalter (fiaon_settings)", details: ["app_brief_an (Brief-Weg), app_antraege_an (Vollmacht, Unterschrift, Anträge), app_bericht_mail (Monatsbericht per Mail) — alle über POST /admin/app/einstellung, ohne Deploy.", "Mitteilungen nur mit VAPID-Schlüsseln aus der Umgebung; ohne Schlüssel „nicht verfügbar“."] },
  { bereich: "Läufe (nur Produktion)", details: ["fristenwaechter (6 h), monatsbericht (täglich, wirkt am 1.–3.), app-ereignisse-aufraeumen (24 h, löscht nach 90 Tagen), push-rate-erinnerung (24 h, Nachtruhe 21–8 Uhr, eine Mitteilung je Tag).", "Keine Kundenmails aus Läufen — Mails nur über mailSenden() mit Vorlage im Mailwerk (app_login_link, app_monatsbericht)."] },
  { bereich: "Sicherheit", details: ["Unterschrift-Links: HMAC über SESSION_SECRET, 30 Tage, einmalig (Zustand + Ereignis), 410 nach Ablauf. Anmelde-Links: 32 Zufallsbytes, nur der Hash in der Datenbank, 60 Minuten, einmalig, Bremse je IP und Adresse, immer dieselbe Antwort.", "Uploads: nur JPG/PNG/PDF, 12 MB je Seite, zehn Seiten, fünf Briefe je Tag; Bilder werden zu PDF. Download nur für die eigene Person.", "Texte: Wortwand serverseitig (shared/fiaon-wortverbote.ts), Prüfstände scripts/pruef-schreiben.ts und scripts/pruef-mail.ts."] },
];

const ZEIT: { wann: string; was: string }[] = [
  { wann: "05.09., 20:40", was: "Teil 1 live: neues Login, Start, Weg, Demo unter /app/demo. Parallel zum alten Bereich, nichts ersetzt." },
  { wann: "05.09., 21:30", was: "Teil 2: Heute, Weg, Brief, Geld, Mehr, Anspruchs-Check, Vorgänge. Vier neue Tabellen." },
  { wann: "05.09., 22:40", was: "Justin gibt den Brief-Weg frei." },
  { wann: "05.09., 22:50", was: "Teil 3: Hilfe und Termine. Teil 4: Rate zahlen (seit 19.09. nur noch per Überweisung mit GiroCode)." },
  { wann: "05.09., 23:15", was: "Teil 5: Vollmacht, Fingerunterschrift, Anträge, Fristenwächter, Dringend-Auftrag, Mitarbeiterseite." },
  { wann: "06.09., 09:30", was: "Teil 6: Monatsbericht, App-Installation, Mitteilungen, Anmelde-Link, Meine Daten, Abo, Ereignisprotokoll." },
  { wann: "06.09., 09:40", was: "Justin gibt Anträge frei; Mitteilungs-Schlüssel gesetzt; Bericht-Mail an; 24 zahlende Kunden entsperrt; Datenschutzerklärung ergänzt." },
];

const EBENEN: { k: Ebene; text: string; satz: string }[] = [
  { k: "kunde", text: "Für den Kunden", satz: "Was der Kunde auf seinem Handy sieht – und warum es das gibt." },
  { k: "team", text: "Für dich im Team", satz: "Was bei dir ankommt, wenn der Kunde im Bereich etwas tut." },
  { k: "technik", text: "Technik (für Neugierige)", satz: "Wie der Bereich gebaut ist. Für deine Arbeit brauchst du diesen Teil nicht." },
  { k: "zeit", text: "Wann was", satz: "Wann welcher Teil live ging." },
];

// E-567: Diese Seite hatte als einziger Raum keinen Rundgang (Rundgang-Pflicht E-063). Die Schritte stehen hier, weil
// rundgaenge.ts im Umbau nicht angefasst wird — die Hauptsitzung kann sie dorthin umziehen.
const RUNDGANG_WAS_NEU: RundgangSchritt[] = [
  {
    titel: "Was ist neu: der Kundenbereich „Mein FIAON“.",
    text: "Diese Seite erklärt den Kundenbereich auf dem Handy des Kunden: was er dort sieht, was bei dir im Team daraus wird und wie es gebaut ist. "
      + "Hier kannst du nichts verändern – es ist eine reine Erklär-Seite.",
    tipp: "Lies einmal „Für den Kunden“ und „Für dich im Team“. Dann kannst du fast jede Frage zum Kundenbereich beantworten.",
  },
  {
    ziel: "[data-fiaon='wn-links']",
    titel: "Selbst ausprobieren: Demo und Login.",
    text: "„Demo öffnen“ zeigt den Kundenbereich mit einem Vorführkonto – ohne echte Daten. „Login ansehen“ zeigt die Anmeldeseite, "
      + "die der Kunde sieht. Beides öffnet sich in einem neuen Tab.",
    tipp: "Öffne die Demo auf deinem Handy, wenn du sie einem Kunden am Telefon erklärst.",
  },
  {
    ziel: "[data-fiaon='wn-ebenen']",
    titel: "Vier Blickwinkel auf denselben Bereich.",
    text: "„Für den Kunden“: was er sieht und warum. „Für dich im Team“: was bei dir ankommt. „Technik“: wie es gebaut ist – für Neugierige. "
      + "„Wann was“: wann welcher Teil live ging.",
  },
  {
    ziel: "[data-fiaon='wn-inhalt']",
    titel: "Hier steht der gewählte Blickwinkel.",
    text: "Jede Karte erklärt einen Teil in ganzen Sätzen. Unter „Warum“ steht, wofür es den Teil gibt – das hilft dir, wenn ein Kunde nachfragt.",
  },
];

function Innen() {
  useNeueSeite("What's new");
  const { titel } = useOffice();
  const [ebene, setEbene] = useState<Ebene>("kunde");
  useEffect(() => () => titel(null), [titel]);

  const knopf = (k: Ebene, text: string) => (
    <button key={k} type="button" onClick={() => setEbene(k)} aria-pressed={ebene === k}>
      {text}
    </button>
  );
  const jetzt = EBENEN.find((e) => e.k === ebene);

  return (
    <>
      <Rundgang raum="kundenbereich-neu" titel="What's new" schritte={RUNDGANG_WAS_NEU} />
      <Seite className="r-sonstige r-sonstige-wn">
        <Seitenkopf
          auge="Was ist neu · Stand 06.09.2026"
          titel="Mein FIAON – der neue Kundenbereich"
          unter="Der Kunde sieht auf dem Handy, wo er steht, was als Nächstes dran ist und wer sich kümmert. Jeder Klick von ihm wird bei dir ein Auftrag mit Namen, Frist und Link. Nichts davon verspricht eine Karte — und alles hat einen Not-Aus."
          tun={(
            <div className="r-sonstige-wn-links" data-fiaon="wn-links">
              <a className="on-knopf" href="/app/demo" target="_blank" rel="noreferrer" title="Den Kundenbereich mit dem Vorführkonto öffnen (neuer Tab, keine echten Daten)">
                Demo öffnen <Extern />
              </a>
              <a className="on-leise-knopf" href="/app/login" target="_blank" rel="noreferrer" title="Die Anmeldeseite des Kunden ansehen (neuer Tab)">
                Login ansehen <Extern />
              </a>
              <small>Beides öffnet in einem neuen Tab · die Demo zeigt keine echten Daten · Adresse für den Kunden: fiaon.com/app/demo</small>
            </div>
          )}
        />

        <div className="r-sonstige-wn-wahl">
          <div className="on-segment gross r-sonstige-wn-ebenen" role="group" aria-label="Blickwinkel wählen" data-fiaon="wn-ebenen">
            {EBENEN.map((e) => knopf(e.k, e.text))}
          </div>
          {jetzt && <p className="r-sonstige-wn-satz" aria-live="polite">{jetzt.satz}</p>}
        </div>

        <div className="r-sonstige-wn-inhalt" data-fiaon="wn-inhalt" key={ebene}>
          {ebene === "kunde" && (
            <>
              <Fluss />
              <div className="on-raster zwei r-sonstige-wn-raster">
                {KUNDE.map((k, i) => (
                  <article key={k.reiter} className="on-karte r-sonstige-wn-karte" style={{ ["--i" as any]: i + 1 }}>
                    <span className="r-sonstige-wn-nr" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <h2>{k.reiter}</h2>
                    <p>{k.was}</p>
                    <p className="r-sonstige-wn-warum"><span>Warum</span>{k.warum}</p>
                  </article>
                ))}
              </div>
            </>
          )}

          {ebene === "team" && (
            <>
              <div className="on-raster zwei r-sonstige-wn-raster">
                {TEAM.map((t, i) => (
                  <article key={t.titel} className="on-karte r-sonstige-wn-karte" style={{ ["--i" as any]: i }}>
                    <h2>{t.titel}</h2>
                    <p>{t.text}</p>
                    <span className="on-marke-chip r-sonstige-wn-wo"><i className="on-punkt-farbe blau" aria-hidden="true" />Wo: {t.wo}</span>
                  </article>
                ))}
              </div>
              <section className="r-sonstige-wn-regeln" aria-labelledby="r-sonstige-wn-regeln-h">
                <div className="r-sonstige-wn-regeln-kopf"><i className="on-punkt-farbe warn" aria-hidden="true" /><h2 id="r-sonstige-wn-regeln-h">Drei Sätze, die immer gelten</h2></div>
                <ol>
                  <li>Der Kunde sieht sofort, was du einträgst — schreib es so, wie du es ihm am Telefon sagen würdest.</li>
                  <li>Sag, was wir tun und bis wann du dich meldest. Nie, was ein Brief „bedeutet“, nie, was ein Amt entscheiden wird.</li>
                  <li>Fristen entstehen nur durch dich beim Versand. Der Fristenwächter erfindet keine.</li>
                </ol>
              </section>
            </>
          )}

          {ebene === "technik" && (
            <>
              <Architektur />
              <div className="on-raster zwei r-sonstige-wn-raster">
                {TECHNIK.map((t, i) => (
                  <article key={t.bereich} className="on-karte r-sonstige-wn-karte" style={{ ["--i" as any]: i + 1 }}>
                    <h2>{t.bereich}</h2>
                    <ul className="r-sonstige-wn-liste">
                      {t.details.map((d, j) => <li key={j}>{d}</li>)}
                    </ul>
                  </article>
                ))}
              </div>
            </>
          )}

          {ebene === "zeit" && (
            <section className="on-karte r-sonstige-wn-zeitkarte" aria-label="Wann welcher Teil live ging">
              <ol className="r-sonstige-wn-zeit">
                {ZEIT.map((z, i) => (
                  <li key={i} style={{ ["--i" as any]: i }}>
                    <time>{z.wann}</time>
                    <i aria-hidden="true" />
                    <p>{z.was}</p>
                  </li>
                ))}
              </ol>
              <p className="r-sonstige-wn-herkunft">
                Alle Teile wurden von der Berater-Sitzung gebaut, von TFO geprüft und live gestellt. Entscheidungen stehen im Register ab E-150.
              </p>
            </section>
          )}
        </div>
      </Seite>
    </>
  );
}

function Extern() {
  return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d="M14 4.5h5.5V10M19.5 4.5l-8 8M17 13.5v5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5" /></svg>;
}

/** Der Weg eines Klicks — vom Kunden bis zurück zum Kunden. */
function Fluss() {
  const schritte = ["Kunde tippt", "Bereich", "Auftrag bei dir", "Du handelst", "Kunde sieht es"];
  return (
    <section className="on-karte r-sonstige-wn-fluss" aria-labelledby="r-sonstige-wn-fluss-h" style={{ ["--i" as any]: 0 }}>
      <div className="on-karte-kopf"><div><h2 id="r-sonstige-wn-fluss-h">Der Weg eines Klicks</h2><p>Vom Kunden bis zurück zum Kunden – in fünf Schritten.</p></div></div>
      <ol className="r-sonstige-fluss">
        {schritte.map((s, i) => (
          <li key={s} className={i === 2 ? "an" : undefined} style={{ ["--i" as any]: i }}>
            <span aria-hidden="true">{i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <p className="r-sonstige-wn-fuss">Brief, Antrag, Anliegen, Bescheid: immer derselbe Weg. Der Kunde sieht unter Vorgänge, wo seine Sache liegt und bis wann.</p>
    </section>
  );
}

/** Die Schichten — was mit wem spricht. Rechner: Schaubild mit Pfeilen; Handy: dieselben Schichten untereinander. */
function Architektur() {
  const TINTE = "#1d1d1f"; const LEISE = "#6e6e73"; const LINIE = "#d2d2d7"; const PFEIL = "#8e8e93";
  // Unterzeilen zweizeilig, wo sie sonst über den Kasten liefen; die Linien laufen zwischen den Kästen (E-567).
  const box = (x: number, y: number, w: number, t: string, sub: string[], dunkel = false) => (
    <g key={t}>
      <rect x={x} y={y} width={w} height={66} rx={14} fill={dunkel ? TINTE : "#fff"} stroke={dunkel ? TINTE : LINIE} />
      <text x={x + w / 2} y={y + (sub.length > 1 ? 23 : 28)} textAnchor="middle" fontSize={13} fontWeight={500} fill={dunkel ? "#fff" : TINTE}>{t}</text>
      {sub.map((zeile, i) => (
        <text key={zeile} x={x + w / 2} y={y + (sub.length > 1 ? 41 : 46) + i * 14} textAnchor="middle" fontSize={11} fill={dunkel ? "rgba(255,255,255,.78)" : LEISE}>{zeile}</text>
      ))}
    </g>
  );
  const pfeil = (x1: number, y1: number, x2: number, y2: number) => <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={PFEIL} strokeWidth={1.5} markerEnd="url(#r-sonstige-pfeil)" />;
  const kasten = (t: string, sub: string, dunkel = false) => (
    <div className={`r-sonstige-kasten${dunkel ? " dunkel" : ""}`}><b>{t}</b><small>{sub}</small></div>
  );
  const runter = <span className="r-sonstige-schicht-pfeil" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v15M6 13l6 6 6-6" /></svg></span>;
  return (
    <section className="on-karte r-sonstige-wn-architektur" aria-labelledby="r-sonstige-wn-arch-h" style={{ ["--i" as any]: 0 }}>
      <div className="on-karte-kopf"><div><h2 id="r-sonstige-wn-arch-h">Die Schichten</h2><p>Was mit wem spricht.</p></div></div>
      <svg className="r-sonstige-arch-gross" viewBox="0 0 900 240" width="100%" role="img" aria-label="Architektur des Kundenbereichs">
        <defs><marker id="r-sonstige-pfeil" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill={PFEIL} /></marker></defs>
        {box(20, 28, 190, "Handy des Kunden", ["/app · React", "Service Worker"])}
        {box(20, 150, 190, "Öffentlich", ["/app/login · /app/demo", "Unterschrift-Link"])}
        {box(300, 28, 210, "Server /api/fiaon", ["Express · requireKunde", "Wortwand"], true)}
        {box(300, 150, 210, "Läufe", ["Fristenwächter · Monatsbericht", "Push"])}
        {box(590, 14, 150, "Postgres", ["11 neue Tabellen"])}
        {box(590, 164, 150, "Mailwerk", ["mailSenden · Brevo"])}
        {box(770, 89, 112, "Team", ["Aufträge", "Vorgang-Seite"])}
        {pfeil(210, 61, 298, 61)}
        {pfeil(210, 183, 298, 78)}
        {pfeil(510, 61, 588, 61)}
        {pfeil(405, 94, 405, 148)}
        {pfeil(510, 183, 588, 183)}
        {pfeil(506, 94, 768, 114)}
        {pfeil(506, 150, 768, 130)}
      </svg>
      <div className="r-sonstige-schichten" role="img" aria-label="Architektur des Kundenbereichs, von oben nach unten">
        <div className="r-sonstige-schicht">{kasten("Handy des Kunden", "/app · React · Service Worker")}{kasten("Öffentlich", "/app/login · /app/demo · Unterschrift-Link")}</div>
        {runter}
        <div className="r-sonstige-schicht eins">{kasten("Server /api/fiaon", "Express · requireKunde · Wortwand", true)}</div>
        {runter}
        <div className="r-sonstige-schicht">{kasten("Postgres", "11 neue Tabellen")}{kasten("Läufe", "Fristenwächter · Monatsbericht · Push")}</div>
        {runter}
        <div className="r-sonstige-schicht">{kasten("Mailwerk", "mailSenden · Brevo")}{kasten("Team", "Aufträge · Vorgang-Seite")}</div>
      </div>
      <p className="r-sonstige-wn-fuss">Der Server ist die einzige Wahrheit. Der Browser rechnet nichts selbst — außer dem Weg (shared/fiaon-rahmenweg.ts), und den rechnet er mit derselben Funktion, die später auch die Akte nutzt.</p>
    </section>
  );
}

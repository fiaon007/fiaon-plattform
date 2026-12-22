// ═══════════════════════════════════════════════════════════════════════════
// WHATSAPP IM NEUEN OFFICE (E-567) — die Kontaktinfo rechts (der „Fall“)
//
// Dieselben Angaben und Handlungen wie components/whatsapp/FallSpalte.tsx (die bleibt für Chefbüro und alte Ansicht):
// Bild, Name, Nummer, Marken, Anrufen · Akte · Zahlungsseite, die Fakten, Mara an/aus, Ergebnis buchen, Notiz.
// Neu im neuen Office — jede Rückmeldung steht DORT, wo geklickt wurde (zusätzlich zur Meldung im Bild):
// · Mara: der Schalter zeigt, dass er arbeitet (und nimmt keinen zweiten Klick an); ein Fehler steht darunter.
// · Ergebnis buchen: die Wahl rollt ins Bild (vorher klappte sie unter dem Rand auf); „Gebucht“ steht direkt darunter.
// · Notiz: „Notiz sichern“ zeigt „Sichert …“, danach „Gesichert“ am Knopf; ein Fehler steht am Feld (rot umrandet, Fokus).
// · Die Fakten stehen in drei Gruppen: Termin & Kontakt · Geld · Herkunft.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef } from "react";
import { Avatar } from "@/components/whatsapp/Avatar";
import { datumKurz, nummerLesbar, stufeText, terminText, uhr, vorname, ZAHLTEXT, type ChatDaten } from "@/components/whatsapp/wr-format";
import { ZAkte, ZFunke, ZLink, ZSchliessen, ZTelefon } from "@/components/whatsapp/Symbole";
import { ohneBewegung, zeigeFehler } from "./office-neu/bausteine";
import { fokusZurueck } from "./whatsapp-neu-teile";

export type KleineMeldung = { art: "gut" | "fehler"; text: string } | null;

function Haken() {
  return <svg className="r-whatsapp-haken" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>;
}

export function WhatsAppKontakt({
  chat, name, nummer, schublade, geht, onZu, onAnrufen, anrufenMoeglich, sendet, akteLink,
  ergebnisOffen, setErgebnisOffen, onErgebnis, ergebnisMeldung,
  notizEntwurf, setNotizEntwurf, onNotiz, notizLaeuft, notizMeldung,
  maraAn, maraAusGrund, onMara, maraLaeuft, maraFehler,
  schrittSchalter, alleSchritte, onAlleSchritte,
}: {
  chat: ChatDaten; name: string; nummer: string; schublade: boolean; /** Gleitet die Schublade gerade hinaus? (nur Bild) */ geht: boolean; onZu: () => void;
  onAnrufen: () => void; anrufenMoeglich: boolean; sendet: boolean; akteLink: string | null;
  ergebnisOffen: boolean; setErgebnisOffen: (v: boolean) => void; onErgebnis: (wert: string) => void; ergebnisMeldung: KleineMeldung;
  notizEntwurf: string; setNotizEntwurf: (t: string) => void; onNotiz: () => void; notizLaeuft: boolean; notizMeldung: KleineMeldung;
  maraAn: boolean; maraAusGrund: string | null | undefined; onMara: () => void; maraLaeuft: boolean; maraFehler: string | null;
  schrittSchalter: boolean; alleSchritte: boolean; onAlleSchritte: () => void;
}) {
  const l = chat.lage;
  const anzeigeName = l.name || name || "Unbekannt";
  const wahlRef = useRef<HTMLDivElement>(null);
  const ergebnisRef = useRef<HTMLElement>(null);
  const notizRef = useRef<HTMLElement>(null);
  const zuRef = useRef<HTMLButtonElement>(null);

  // Als Schublade (über dem Chat): der Fokus springt EINMAL hinein — Escape schließt (der Rahmen gibt ihn an das (i) zurück).
  // onZu über einen Ref: der Rahmen baut die Funktion bei jedem Takt neu, der Fokus soll dabei nicht springen.
  const zuFn = useRef(onZu);
  zuFn.current = onZu;
  useEffect(() => { if (schublade) zuRef.current?.focus({ preventScroll: true }); }, [schublade]);
  useEffect(() => {
    if (!schublade) return;
    const taste = (e: KeyboardEvent) => {
      // Liegt etwas darüber (Fenster, Vorlagen-Blatt, Menü „Ansicht“, Rundgang), schließt Escape zuerst nur das.
      if (e.key !== "Escape" || document.querySelector(".on-dialog, .wr-blatt, .r-whatsapp-menue, .ru")) return;
      e.preventDefault(); zuFn.current();
    };
    window.addEventListener("keydown", taste);
    return () => window.removeEventListener("keydown", taste);
  }, [schublade]);
  // „Ergebnis buchen“ klappt nach unten auf — die Wahl rollt ins Bild (Scrollfehler aus der Inventur).
  useEffect(() => {
    if (ergebnisOffen) wahlRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [ergebnisOffen]);
  // Die Rückmeldung zum Ergebnis steht unter dem Abschnitt — ins Bild holen.
  useEffect(() => {
    if (ergebnisMeldung) ergebnisRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [ergebnisMeldung]);
  // Mara-Schalter: der Schalter steht oft am unteren Rand — der Fehler darunter rollt ins Bild.
  const maraFehlerRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (maraFehler) maraFehlerRef.current?.scrollIntoView({ block: "nearest", behavior: ohneBewegung() ? "auto" : "smooth" });
  }, [maraFehler]);
  // Notiz: ein Fehler steht am Feld — hinrollen und das Feld in den Fokus nehmen.
  useEffect(() => {
    if (notizMeldung?.art === "fehler") zeigeFehler(notizRef.current);
  }, [notizMeldung]);

  // Wer mit der Tastatur arbeitet, verliert nach einem Klick nie seinen Platz: Ein Knopf, der während der Arbeit gesperrt
  // ist (oder danach verschwindet), gibt den Fokus an die nächste sinnvolle Stelle zurück — nur, wenn er sonst im Nichts läge.
  const maraRef = useRef<HTMLButtonElement>(null);
  const ergebnisKnopfRef = useRef<HTMLButtonElement>(null);
  const notizFeldRef = useRef<HTMLTextAreaElement>(null);
  const maraVorher = useRef(maraLaeuft);
  useEffect(() => {
    if (maraVorher.current && !maraLaeuft) fokusZurueck(maraRef.current);
    maraVorher.current = maraLaeuft;
  }, [maraLaeuft]);
  useEffect(() => { if (ergebnisMeldung) fokusZurueck(ergebnisKnopfRef.current); }, [ergebnisMeldung]);
  useEffect(() => { if (notizMeldung?.art === "gut") fokusZurueck(notizFeldRef.current); }, [notizMeldung]);

  const pausiert = !maraAn && maraAusGrund !== "schalter";
  const maraWort = maraAn ? "Mara antwortet hier" : maraAusGrund === "schalter" ? "Mara ist hier aus" : "Mara pausiert";
  const maraSatz = maraAn
    ? "Sie antwortet selbst. Schreibst du hier, pausiert sie von allein."
    : maraAusGrund === "schalter"
      ? "Sie bleibt aus, bis jemand sie wieder einschaltet."
      : "Ein Mensch schreibt gerade. Bleibt der Kunde 15 Minuten ohne Antwort, übernimmt sie wieder (nachts sofort).";
  const notizGeaendert = notizEntwurf !== (chat.notiz ?? "");

  const termin = l.termin ? `${terminText(l.termin)}${l.termin_mitarbeiter ? ` · ${vorname(l.termin_mitarbeiter)}` : ""}` : null;
  const gruppen: { titel: string; zeilen: [string, string | null][] }[] = [
    {
      titel: "Termin & Kontakt",
      zeilen: [
        ["Termin", termin],
        ["Zuletzt gesprochen", l.letzter_kontakt ? `${datumKurz(l.letzter_kontakt)} ${uhr(l.letzter_kontakt)}` : null],
        ["Wiedervorlage", l.follow_up_date ? datumKurz(l.follow_up_date) : null],
        ["Betreuer", l.betreuer || null],
        ["E-Mail", l.email || null],
      ],
    },
    {
      titel: "Geld",
      zeilen: [
        ["Paket", l.paket ? String(l.paket).split("\n")[0] : null],
        ["Zahlung", l.zahlstatus ? (ZAHLTEXT[l.zahlstatus] ?? l.zahlstatus) : null],
        ["Offene Rate", l.rate_nr != null
          ? `Rate ${l.rate_nr} · ${(Number(l.betrag_cents || 0) / 100).toLocaleString("de-DE", { minimumFractionDigits: 2 })} €${l.faellig_am ? ` · fällig ${datumKurz(l.faellig_am)}` : ""}`
          : null],
        ["Zusage", l.promised_payment_date ? datumKurz(l.promised_payment_date) : null],
      ],
    },
    {
      titel: "Herkunft",
      zeilen: [
        ["Antrag", l.ref || null],
        ["Kam über", l.anzeige || null],
      ],
    },
  ].map((g) => ({ ...g, zeilen: g.zeilen.filter(([, w]) => !!w) as [string, string][] })).filter((g) => g.zeilen.length > 0);

  return (
    <aside className={`r-whatsapp-kontakt${schublade ? ` schublade${geht ? " geht" : ""}` : " spalte"}`} aria-label="Kontaktinfo">
      <div className="r-whatsapp-kontakt-leiste">
        <b>Kontaktinfo</b>
        <button ref={zuRef} type="button" className="on-rund r-whatsapp-kontakt-zu" onClick={onZu} aria-label="Kontaktinfo schließen" title="Kontaktinfo schließen">
          <ZSchliessen g={16} />
        </button>
      </div>
      <div className="r-whatsapp-kontakt-inhalt">
        <section className="r-whatsapp-kontakt-kopf">
          <Avatar name={anzeigeName === "Unbekannt" ? null : anzeigeName} schluessel={nummer} groesse="xl" />
          <h2>{anzeigeName}</h2>
          <p className="r-whatsapp-kontakt-nummer">{nummerLesbar(l.phone || nummer)}</p>
          <div className="r-whatsapp-marken">
            {l.stufe && <span className="on-marke-chip"><i className={`on-punkt-farbe ${l.stufe === "Kunde" ? "gruen" : l.stufe === "A" ? "blau" : l.stufe === "B" ? "warn" : "still"}`} aria-hidden="true" />{stufeText(l.stufe)}</span>}
            {l.istLead && <span className="on-marke-chip"><i className="on-punkt-farbe still" aria-hidden="true" />Interessent</span>}
            {l.gekuendigt_am && <span className="on-marke-chip"><i className="on-punkt-farbe rot" aria-hidden="true" />Gekündigt</span>}
            {l.mandat_seit && <span className="on-marke-chip"><i className="on-punkt-farbe blau" aria-hidden="true" />Mandat</span>}
            {Number(l.nicht_erreicht) > 0 && <span className="on-marke-chip"><i className="on-punkt-farbe warn" aria-hidden="true" />{l.nicht_erreicht}× nicht erreicht</span>}
          </div>
        </section>

        {(anrufenMoeglich || akteLink || chat.links?.zahlung) && (
          <div className="r-whatsapp-kontakt-tun">
            {anrufenMoeglich && <button type="button" className="on-knopf" onClick={onAnrufen}><ZTelefon g={16} />Anrufen</button>}
            {akteLink && <a className="on-leise-knopf" href={akteLink} target="_blank" rel="noopener" title="Akte öffnen (neuer Tab)"><ZAkte g={16} />Akte</a>}
            {chat.links?.zahlung && (
              <a className="on-leise-knopf" href={chat.links.zahlung} target="_blank" rel="noopener noreferrer" title="Seine Zahlungsseite (neuer Tab)"><ZLink g={16} />Zahlungsseite</a>
            )}
          </div>
        )}

        {gruppen.length > 0 && (
          <section className="r-whatsapp-kontakt-block r-whatsapp-fakten" aria-label="Auf einen Blick">
            {gruppen.map((g) => (
              <div key={g.titel} className="r-whatsapp-fakten-gruppe">
                <h3>{g.titel}</h3>
                <dl>
                  {g.zeilen.map(([k, w]) => (
                    <div key={k}><dt>{k}</dt><dd className={k === "Termin" ? "r-whatsapp-termin" : undefined}>{w}</dd></div>
                  ))}
                </dl>
              </div>
            ))}
          </section>
        )}

        <section className="r-whatsapp-kontakt-block" aria-label="Mara in diesem Gespräch">
          <h3>Mara (unsere KI)</h3>
          <button ref={maraRef} type="button" className={`r-whatsapp-mara-zeile${maraAn ? " an" : pausiert ? " pause" : ""}${maraLaeuft ? " laeuft" : ""}`}
            onClick={onMara} aria-pressed={maraAn} disabled={maraLaeuft} aria-busy={maraLaeuft}
            title={maraAn ? "Klicken schaltet Mara in diesem Gespräch ab" : "Klicken schaltet Mara in diesem Gespräch an"}>
            <ZFunke g={18} />
            <span className="r-whatsapp-mara-wort">{maraLaeuft ? "Schaltet …" : maraWort}</span>
            <span className="r-whatsapp-schalter" aria-hidden="true"><i /></span>
          </button>
          <p className="r-whatsapp-klein">{maraSatz}</p>
          {maraFehler && <p ref={maraFehlerRef} className="on-fehlertext" role="alert">{maraFehler}</p>}
          {schrittSchalter && (
            <label className="on-haken r-whatsapp-schritte-haken">
              <input type="checkbox" checked={alleSchritte} onChange={onAlleSchritte} />
              Maras interne Schritte alle aufgeklappt zeigen
            </label>
          )}
        </section>

        {!l.istLead && (
          <section className="r-whatsapp-kontakt-block r-whatsapp-ergebnis" ref={ergebnisRef} aria-label="Ergebnis buchen">
            <h3>Ergebnis buchen</h3>
            <p className="r-whatsapp-klein">Wie lief der Kontakt? Das Ergebnis geht denselben Weg wie in der Akte – Wiedervorlage und Pipeline ziehen mit.</p>
            <button ref={ergebnisKnopfRef} type="button" className="on-leise-knopf" aria-expanded={ergebnisOffen} onClick={() => setErgebnisOffen(!ergebnisOffen)}>
              {ergebnisOffen ? "Auswahl zuklappen" : "Ergebnis buchen"}
            </button>
            {ergebnisOffen && (
              <div className="r-whatsapp-ergebnis-wahl" ref={wahlRef}>
                <p className="r-whatsapp-klein">Ein Klick bucht sofort:</p>
                <div className="on-wahl" role="group" aria-label="Ergebnis wählen – ein Klick bucht sofort">
                  {chat.ergebnisse.map((e) => (
                    <button key={e.wert} type="button" disabled={sendet} onClick={() => onErgebnis(e.wert)}>{e.text}</button>
                  ))}
                </div>
                {sendet && <p className="r-whatsapp-klein" role="status">Wird gebucht …</p>}
              </div>
            )}
            {ergebnisMeldung?.art === "gut" && <p className="on-gut" role="status"><Haken />{ergebnisMeldung.text}</p>}
            {ergebnisMeldung?.art === "fehler" && <p className="on-fehlertext" role="alert">{ergebnisMeldung.text}</p>}
          </section>
        )}

        <section className="r-whatsapp-kontakt-block r-whatsapp-notiz" ref={notizRef} aria-label="Notiz zum Gespräch">
          <label className="on-feld" htmlFor="r-whatsapp-notiz-feld">
            <span>Notiz zum Gespräch (nur intern)</span>
          </label>
          <textarea ref={notizFeldRef} id="r-whatsapp-notiz-feld" className="on-eingabe" rows={3} value={notizEntwurf} maxLength={500}
            aria-invalid={notizMeldung?.art === "fehler" ? true : undefined}
            aria-describedby={notizMeldung?.art === "fehler" ? "r-whatsapp-notiz-fehler" : "r-whatsapp-notiz-hilfe"}
            onChange={(e) => setNotizEntwurf(e.target.value)} placeholder="Was man beim nächsten Mal wissen muss." />
          <div className="r-whatsapp-notiz-fuss">
            <small id="r-whatsapp-notiz-hilfe">{notizGeaendert ? "Noch nicht gesichert." : "Nur das Team sieht sie."} {notizEntwurf.length}/500</small>
            {notizGeaendert && (
              <button type="button" className="on-knopf klein" onClick={onNotiz} disabled={notizLaeuft} aria-busy={notizLaeuft}>
                {notizLaeuft ? "Sichert …" : "Notiz sichern"}
              </button>
            )}
            {!notizGeaendert && notizMeldung?.art === "gut" && <span className="r-whatsapp-gesichert" role="status"><Haken />{notizMeldung.text}</span>}
          </div>
          {notizMeldung?.art === "fehler" && <p className="on-fehlertext" id="r-whatsapp-notiz-fehler" role="alert">{notizMeldung.text}</p>}
        </section>

        <p className="r-whatsapp-kontakt-hinweis"><i className="on-punkt-farbe warn" aria-hidden="true" />
          Mahnungen und offene Raten nie per WhatsApp – nur Mail, Telefon oder Brief. Sonst sperrt Meta unsere Nummer.
        </p>
      </div>
    </aside>
  );
}

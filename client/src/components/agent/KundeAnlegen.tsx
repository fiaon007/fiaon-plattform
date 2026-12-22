// ═══════════════════════════════════════════════════════════════════════════
// KUNDEN ANLEGEN UND ABSCHLIESSEN — IN EINEM ZUG
//
// ── DER AUFTRAG ────────────────────────────────────────────────────────────
// „JEDER Agent kann einen Kunden komplett anlegen und pflegen — bis zu dem
// Punkt, an dem der Kunde zahlen kann.“ Und der Fluss endet mit dem Termin.
//
// ── WARUM EIN FLUSS UND KEIN FORMULAR ──────────────────────────────────────
// Der Agent hat den Menschen am TELEFON. Er kann nicht sagen „einen Moment, ich
// wechsle die Seite“ — viermal. Deshalb: ein Feld nach dem anderen, und nach
// dem Anlegen bleibt derselbe Dialog offen und zeigt die drei nächsten
// Schritte:
//
//   1. Zahlungsdaten senden   (Mail mit Verwendungszweck und Rechnung)
//   2. Zahlungsdaten kopieren (für WhatsApp — der Agent liest sie oft vor)
//   3. Termin anbieten        (Link senden oder kopieren)
//
// GEMESSEN am 24.08.2026: Alle 120 gebuchten Termine stammen aus einem
// verschickten Link. Der Hebel funktioniert — er wurde am Telefon nur nie
// angeboten.
//
// ── DER DUBLETTEN-CHECK LÄUFT WÄHREND DES TIPPENS ──────────────────────────
// Nicht erst beim Speichern: Wer den Namen schon eingetippt hat und dann hört
// „gibt es bereits“, hat umsonst gearbeitet. Der Hinweis erscheint, sobald
// E-Mail oder Nummer vollständig sind.
//
// ── PREISE ─────────────────────────────────────────────────────────────────
// Kommen aus /agent/katalog, also aus shared/fiaon-pakete.ts. Diese Datei
// hat KEINE eigene Preisliste — eine zweite Liste war der Grund, warum
// Ultra-Kunden für 79,99 kauften und 99,99 in Rechnung bekamen.
//
// ═══ UMBAU 24.08.2026 (Justin) ═════════════════════════════════════════════
// „Wenn man auf /agent/pipeline ‚neuen Kunden anlegen‘ klickt: 1. muss das neu
// und besser dargestellt werden und 2. wenn man es öffnet und einen neuen
// Kunden anlegt, muss alles synchronisiert verlaufen, alles richtig
// dargestellt, gespeichert und so weiter … es muss perfekt zu unserer CI
// passen, HIGH END Design!“
//
// AUSSEHEN — VORHER: alles in hellem Tailwind (bg-white, border-slate-200,
// text-slate-500), an der Aufrufstelle in den Rahmen .pi-hell gesteckt: ein
// weißer Kasten mitten im dunklen Office. NACHHER: dieselbe Formensprache wie
// Fokus-Karte und Akte (.pi-anl in office-pipeline.css) — Glas, Radien 12–26px,
// Schriftgewichte 300/400/500, Versalien-Labels in #93c5fd, EINE farbige
// Hauptaktion. Kein natives select mehr: Der Browser malt es in seinem eigenen
// Stil (weiße Liste im dunklen Glas), deshalb die Paketkarten .pi-pakete.
//
// FACHLICH — behoben in diesem Zug:
//   1. VORHER führte „Zur Akte“ (und „Akte öffnen“ am Dubletten-Treffer) auf
//      /agent/kunden?ref=… — die Seite liest aber NUR ?person=. Der Weg endete
//      also auf einer Seite ohne geöffnete Akte: der geschlossene Kasten, den
//      Justin meint. NACHHER geht der Weg über die personId; im selben Raum
//      öffnet er die Glas-Lade direkt (aufAkte), ohne Seitenwechsel.
//   2. VORHER prüfte die Oberfläche „E-Mail ODER Telefon“ nur auf „nicht
//      leer“, der Server dagegen auf ein echtes Adressmuster bzw. mindestens
//      sechs Ziffern. „max@“ oder „0176“ ließen den Knopf frei und liefen in
//      einen 400er. NACHHER prüft die Oberfläche DASSELBE und sagt am Feld,
//      was fehlt.
//   3. VORHER stand erst NACH dem Anlegen da, dass ohne Paket keine Bestellung
//      entsteht. NACHHER steht es VOR dem Klick — mit dem Ausweg dazu.
//
// ═══ E-567 (09.12.2026): RÜCKMELDUNGEN IM BILD ══════════════════════════════
// Justin: „jeder Knopf, jedes Eingabefeld … 100 % funktionieren … achte auch auf Scrollfehler“.
// VORHER: Der Knopf „Kunde anlegen“ stand unten; nach dem Anlegen wurde der ganze Kasten zur Erfolgsansicht mit
//   dem Kopf OBEN — kein Scrollen, keine Meldung. Die Meldungen der Schritte (z. B. „Terminlink senden“ in
//   Schritt 2) standen über Schritt 1. „Kopiert“ erschien auch, wenn das Kopieren scheiterte.
// NACHHER: Nach dem Anlegen rollt die Erfolgsansicht an ihren Anfang und eine Meldung steht im Bild (useMeldung).
//   Jede Rückmeldung steht DIREKT unter dem Knopf ihres Schritts. Kopieren meldet ehrlich, ob es geklappt hat.
//   Ein Fehler beim Anlegen steht über dem Knopf, die Stelle rollt ins Bild. Felder mit Lücke tragen aria-invalid.
//   Neu: `hell` (die Pipeline im neuen Office) färbt die Zeile unter dem Geburtsdatum für hellen Grund.
//   Klassen, Texte, Aufrufe (Pfad, Körper) und Prüfungen sind unverändert — /agent/kunden-alt sieht aus wie bisher.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useMeldung } from "@/pages/agent/OfficeNeuRahmen";
import { LABEL_VERTRIEB } from "@shared/fiaon-zustaendigkeit-text";
import { AUSKUNFT_PREISE_CENTS, istAuskunftSchluessel } from "@shared/fiaon-auskunft";
import { GeburtsdatumFeld, useGeburtsdatum } from "@/components/GeburtsdatumFeld";
// Das Bauteil bringt seine Formensprache selbst mit: Es steht in pipeline.tsx
// (lädt die Datei ohnehin) UND in kunden-neu.tsx (/agent/kunden-alt, lädt sie
// nicht). Ohne diesen Import wäre es dort unformatiert. Die Datei enthält
// ausschließlich .pi-Klassen, sie kann keine fremde Seite umfärben.
import "@/styles/office-pipeline.css";

interface Paket {
  key: string; label: string; preisEuro: number;
  // 17.09.2026 (E-188): „global" = FIAON Global (Einmalpreis, Firmenkunde). Der
  // Katalog liefert nur noch, was verkauft wird — die Business-Abos fehlen.
  art: "privat" | "business" | "global"; abo: boolean;
  /** 24.09.2026 (E-240): „auskunft" = Zusatzprodukt, kein Konto-Paket. */
  zusatz?: "auskunft";
}

interface Treffer {
  personId: number; name: string; ref: string | null;
  email: string | null; phone: string | null; treffer: string;
  bezahlt: boolean; agentName: string | null;
}

const euro = (n: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(n);

/** Dasselbe Muster wie normMail auf dem Server (fiaon-agent-anlage.ts). */
const MAIL_MUSTER = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Dieselbe Grenze wie normNummer auf dem Server: unter sechs Ziffern → null. */
const NUMMER_MINDEST = 6;

/**
 * Der Weg zur Akte.
 *
 * VORHER: /agent/kunden?ref=FIAON-… — die Seite (pipeline.tsx) wertet aber nur
 * ?person= aus, der Parameter lief ins Leere und die Lade blieb zu.
 * NACHHER: über die personId. Nur wenn die fehlt (dann fehlt auch die Person),
 * bleibt die Referenz als letzte Spur.
 */
function akteWeg(personId: number | null | undefined, ref: string | null | undefined): string {
  if (personId != null && Number(personId) > 0) return `/agent/kunden?person=${Number(personId)}`;
  return `/agent/kunden${ref ? `?ref=${encodeURIComponent(String(ref))}` : ""}`;
}

/** In die Zwischenablage — mit Rückfall für ältere Browser. true = es hat geklappt (E-567: ehrlich melden). */
async function inZwischenablage(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* Rückfall */ }
  try {
    const feld = document.createElement("textarea");
    feld.value = text; feld.style.position = "fixed"; feld.style.opacity = "0";
    document.body.appendChild(feld); feld.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(feld);
    return ok;
  } catch { return false; }
}
const ohneBewegung = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

async function ruf(pfad: string, koerper?: unknown): Promise<any> {
  const r = await fetch(`/api/fiaon${pfad}`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(koerper ?? {}),
  }).catch(() => null);
  return (await r?.json().catch(() => null)) ?? { ok: false, error: "Nicht erreichbar." };
}

export function KundeAnlegen({ offen, aufKlappen, fertig, aufAkte, hell = false }: {
  offen: boolean;
  aufKlappen: (v: boolean) => void;
  /** Wird nach erfolgreicher Anlage gerufen, damit die Liste neu lädt. */
  fertig?: (ref: string, personId?: number | null) => void;
  /**
   * Öffnet die Akte IM SELBEN RAUM (die Glas-Lade der Pipeline), statt die
   * Seite zu wechseln. Fehlt die Funktion, bleibt der Link als Weg — deshalb
   * ist „Zur Akte“ weiterhin ein echtes a-Element mit href.
   */
  aufAkte?: (personId: number) => void;
  /** E-567: steht auf hellem Grund (Pipeline im neuen Office) — nur die Farben der Geburtsdatum-Zeile ändern sich. */
  hell?: boolean;
}) {
  const melden = useMeldung();
  const tafel = useRef<HTMLDivElement>(null);
  const fehlerRef = useRef<HTMLParagraphElement>(null);
  const [pakete, setPakete] = useState<Paket[]>([]);
  const [f, setF] = useState({
    firstName: "", lastName: "", email: "", phone: "",
    street: "", zip: "", city: "", packKey: "",
  });
  // E-IT-G (08.10.2026): das gemeinsame Geburtsdatum-Bauteil statt type=date
  // („63“ → 1963, kein Kalender zum Zurückblättern). Kontext „akte“: unter 18
  // oder ab 95 erst nach „Stimmt so“.
  const geb = useGeburtsdatum(null, "akte");
  const [treffer, setTreffer] = useState<Treffer[]>([]);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  /** Nach dem Anlegen: der Abschluss-Bereich. */
  const [erfolg, setErfolg] = useState<any>(null);
  const [kopiert, setKopiert] = useState<string | null>(null);
  const [terminLink, setTerminLink] = useState<string | null>(null);
  // E-567: die Rückmeldung gehört zu ihrem Schritt (1 = Zahlungsdaten, 2 = Termin) — sie steht unter dessen Knöpfen.
  const [meldung, setMeldungRoh] = useState<{ schritt: 1 | 2; text: string; art: "gut" | "fehler" } | null>(null);
  const setMeldung = (m: { schritt: 1 | 2; text: string; art: "gut" | "fehler" } | null) => {
    setMeldungRoh(m);
    if (m) melden(m.text, m.art);
  };

  // ── DER KATALOG ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!offen || pakete.length > 0) return;
    void fetch("/api/fiaon/agent/katalog", { credentials: "include" })
      .then((r) => r.json())
      .then((j) => { if (j?.ok) setPakete(j.pakete ?? []); })
      .catch(() => {});
  }, [offen, pakete.length]);

  // ── DER DUBLETTEN-CHECK WÄHREND DES TIPPENS ─────────────────────────────
  // Mit Verzögerung: Ohne sie schickt jeder Tastendruck eine Abfrage, und bei
  // „max@muster.de“ wären das 13.
  useEffect(() => {
    const mailFertig = MAIL_MUSTER.test(f.email.trim());
    const nummerFertig = f.phone.replace(/[^\d]/g, "").length >= 9;
    if (!mailFertig && !nummerFertig) { setTreffer([]); return; }
    const t = setTimeout(() => {
      void ruf("/agent/kunden/pruefen", { email: f.email, phone: f.phone })
        .then((j) => setTreffer(j?.ok ? (j.treffer ?? []) : []));
    }, 450);
    return () => clearTimeout(t);
  }, [f.email, f.phone]);

  const anlegen = async () => {
    setLaeuft(true);
    setFehler(null);
    const j = await ruf("/agent/kunden/neu", {
      ...f,
      ...(geb.iso ? { birthdate: geb.iso, ...(geb.bestaetigtMitsenden ? { geburtBestaetigt: true } : {}) } : {}),
    });
    setLaeuft(false);
    if (!j?.ok) {
      setFehler(String(j?.error ?? "Unbekannter Fehler"));
      // Bei 409 kommen Kandidaten mit — sie gehören in die Anzeige.
      if (j?.vorschlag) setTreffer([j.vorschlag]);
      if (Array.isArray(j?.kandidaten)) setTreffer(j.kandidaten);
      // E-567: Der Fehler steht über dem Knopf — die Stelle rollt ins Bild, dazu die Meldung im Bild.
      melden(`Nicht angelegt: ${String(j?.error ?? "Unbekannter Fehler")}`, "fehler");
      window.setTimeout(() => { fehlerRef.current?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" }); fehlerRef.current?.focus({ preventScroll: true }); }, 30);
      return;
    }
    setErfolg(j);
    fertig?.(String(j.ref), j.personId != null ? Number(j.personId) : null);
  };
  // E-567: Nach dem Anlegen rollt die Tafel an ihren Anfang (dort steht „ist angelegt“ und Schritt 1) — und die Meldung steht im Bild.
  useEffect(() => {
    if (!erfolg) return;
    melden(`${erfolg.name ?? "Der Kunde"} ist angelegt. Jetzt die drei Schritte.`);
    // Der Knopf „Kunde anlegen“ ist mit dem Formular weg — der Fokus geht auf die Tafel (sonst stünde er im Nichts).
    window.requestAnimationFrame(() => { tafel.current?.scrollIntoView({ block: "start", behavior: ohneBewegung() ? "auto" : "smooth" }); tafel.current?.focus({ preventScroll: true }); });
  }, [erfolg]); // eslint-disable-line react-hooks/exhaustive-deps

  const kopieren = async (text: string, was: string): Promise<boolean> => {
    const ok = await inZwischenablage(text);
    if (!ok) {
      // E-567: VORHER stand „Kopiert“ auch, wenn es scheiterte.
      setMeldung({ schritt: was === "termin" ? 2 : 1, art: "fehler", text: "Kopieren ging nicht – dein Browser hat es nicht erlaubt. Markier den Text bitte von Hand." });
      return false;
    }
    setKopiert(was);
    setTimeout(() => setKopiert((k) => (k === was ? null : k)), 1600);
    return true;
  };

  const zuruecksetzen = () => {
    setF({ firstName: "", lastName: "", email: "", phone: "",
           street: "", zip: "", city: "", packKey: "" });
    geb.zuruecksetzen(null);
    setTreffer([]); setFehler(null); setErfolg(null);
    setTerminLink(null); setMeldung(null);
  };

  if (!offen) {
    return (
      <button type="button" onClick={() => aufKlappen(true)} className="pi-knopf gross">
        + Kunde anlegen
      </button>
    );
  }

  // ── WAS DER SERVER VERLANGT, VERLANGT AUCH DIE OBERFLÄCHE ───────────────
  // VORHER prüfte sie nur auf „nicht leer“ — „max@“ und „0176“ ließen den
  // Knopf frei, und der Server antwortete mit 400. NACHHER dieselbe Regel an
  // beiden Enden, und der Grund steht am Feld.
  const mailRoh = f.email.trim();
  const nummerZiffern = f.phone.replace(/[^\d]/g, "").length;
  const mailOk = MAIL_MUSTER.test(mailRoh);
  const nummerOk = nummerZiffern >= NUMMER_MINDEST;
  const mailKlemmt = mailRoh.length > 0 && !mailOk;
  const nummerKlemmt = f.phone.trim().length > 0 && !nummerOk;
  const erreichbar = mailOk || nummerOk;

  const fehlt: string[] = [];
  if (!f.firstName.trim()) fehlt.push("Vorname");
  if (!f.lastName.trim()) fehlt.push("Nachname");
  if (!erreichbar) fehlt.push("E-Mail oder Telefon");
  // Ein angefangenes, aber nicht stimmiges Geburtsdatum wird nicht still weggelassen.
  if (geb.sperrGrund) fehlt.push(`Geburtsdatum (${geb.erg.stand === "pruefen" ? "„Stimmt so“ bestätigen oder korrigieren" : "vollständig und gültig"})`);

  const kannAnlegen = fehlt.length === 0 && !laeuft;
  const gewaehlt = pakete.find((p) => p.key === f.packKey);
  // ── DIE AUSKUNFT IST KEIN KONTO-PAKET (24.09.2026, E-240) ───────────────
  // Der Katalog kennt die Auskunft seit E-240 unter vier Schlüsseln (privat/
  // Firma, einzeln/mit Paket). Keiner davon darf als Konto-Paket erscheinen; die
  // Auskunft bleibt EIN Eintrag („Bonitätsauskunft", Schlüssel schufa). Welcher
  // Preis gilt, wählt der Server beim Anlegen (auskunftBestellen): für einen
  // neuen Menschen ohne laufendes Paket der Einzelpreis.
  const konten = pakete.filter((p) => !p.zusatz && !istAuskunftSchluessel(p.key));
  const auskunft = pakete.filter((p) => p.key === "schufa");
  const istAuskunftGewaehlt = !!gewaehlt && istAuskunftSchluessel(gewaehlt.key);
  const auskunftEinzeln = AUSKUNFT_PREISE_CENTS.privat.einzeln / 100;
  const auskunftMitPaket = AUSKUNFT_PREISE_CENTS.privat.mitAbo / 100;
  const akteZiel = akteWeg(erfolg?.personId, erfolg?.ref);

  /** „Zur Akte“ öffnet die Lade im selben Raum, wenn der Raum es anbietet. */
  const akteKlick = (e: MouseEvent) => {
    const id = erfolg?.personId != null ? Number(erfolg.personId) : 0;
    if (aufAkte && id > 0) { e.preventDefault(); aufAkte(id); }
  };

  return (
    /* data-fiaon="kunde-anlegen": Der Browsertest muss IN diesem Bauteil
       suchen können. Ohne Kennzeichen traf locator("select").first() die
       Sortier-Auswahl der Seite und getByPlaceholder("E-Mail") zusätzlich das
       Suchfeld — zwei Fehlalarme, die wie Fehler aussahen. (Dieselbe Lehre wie
       am 20.08.2026: Wer eine Tafel prüft, misst IN der Tafel.) */
    <div data-fiaon="kunde-anlegen" className="pi-anl" ref={tafel} tabIndex={-1}>
      <div className="pi-anl-kopf">
        <div>
          <span className="pi-pille">{erfolg ? "Angelegt" : "Neuer Kunde"}</span>
          <h2>{erfolg ? "Kunde angelegt — und jetzt?" : "Kunde anlegen"}</h2>
          <p>
            {erfolg
              ? "Der Kunde steht auf „Zahlung offen“. Diese drei Schritte schließen das Gespräch ab."
              : "Vor- und Nachname, dazu E-Mail oder Telefon. Das Paket kannst du auch später wählen."}
          </p>
        </div>
        <button type="button" onClick={() => { zuruecksetzen(); aufKlappen(false); }}
                className="pi-anl-zu">
          Schließen
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════════
          NACH DEM ANLEGEN: DIE DREI SCHRITTE
          ══════════════════════════════════════════════════════════════════ */}
      {erfolg ? (
        <>
          <div className="pi-anl-gut">
            <b>{erfolg.name} ist angelegt</b>
            {erfolg.paket ? (
              <>
                <span>{erfolg.paket.label} · {euro(erfolg.paket.preisEuro)}</span>
                <span className="zweck">Verwendungszweck {erfolg.zahlungsreferenz}</span>
              </>
            ) : (
              <span>Der Kunde gehört dir — er steht ab sofort in deiner Arbeitsliste.</span>
            )}
          </div>

          {/* Der seltene, aber teure Fall: Der Kontakt ist gespeichert, die
              Person nicht. Dann gehört der Kunde niemandem, steht in keiner
              Arbeitsliste und hat keinen Terminlink — das darf nicht still
              bleiben (der Server sagt es in „warnung“). */}
          {erfolg.warnung && <p className="pi-fehler">{erfolg.warnung}</p>}

          {/* Ohne Paket gibt es keine Bestellung: kein Betrag, keine Rechnung,
              kein Verwendungszweck. Das ehrlich sagen — mit dem Ausweg. */}
          {!erfolg.paket && (
            <div className="pi-sackgasse">
              <span>
                <b>Noch kein Paket gewählt</b>
                Ohne Produkt gibt es keine Rechnung und keinen Verwendungszweck — der
                Kunde kann noch nicht zahlen. In der Akte legst du es in einem Klick nach.
              </span>
              <a href={akteZiel} onClick={akteKlick} className="pi-knopf still">
                Produkt in der Akte hinzufügen
              </a>
            </div>
          )}


          {/* ── 1. ZAHLUNGSDATEN ──────────────────────────────────────────── */}
          {erfolg.zahlungsreferenz && (
            <div className="pi-anl-schritt">
              <b><i>1</i> Zahlungsdaten</b>
              {/* E-240 (24.09.2026): Die Auskunft legt der Server über
                  auskunftBestellen an — der schickt Rechnung und Zahlungsmail
                  schon selbst (erkennbar an „zahlungsseite"). Ein Klick auf
                  „senden" wäre sonst die zweite Mail derselben Minute. */}
              {erfolg.zahlungsseite && (
                <p className="pi-anl-hinweis">
                  Rechnung und Zahlungsdaten sind schon per E-Mail unterwegs. Für WhatsApp
                  oder das Telefon: {erfolg.zahlungsseite}
                </p>
              )}
              <div className="pi-reihe">
                <button type="button" disabled={laeuft}
                        onClick={async () => {
                          setLaeuft(true);
                          const j = await ruf(`/agent/customers/${encodeURIComponent(erfolg.ref)}/send-payment-email`);
                          setLaeuft(false);
                          setMeldung(j?.ok
                            ? { schritt: 1, art: "gut", text: "Zahlungsdaten sind unterwegs." }
                            : { schritt: 1, art: "fehler", text: `Die Mail ging nicht raus: ${j?.error ?? "unbekannt"}` });
                        }}
                        className={erfolg.zahlungsseite ? "pi-knopf still gross" : "pi-knopf gross"}>
                  {erfolg.zahlungsseite ? "Zahlungsdaten erneut senden" : "Zahlungsdaten senden"}
                </button>
                {/* ── DER WHATSAPP-WEG ────────────────────────────────────
                    Viele Kunden bekommen die Daten über WhatsApp, weil sie am
                    Telefon mitschreiben wollen. Ohne diesen Knopf tippt der
                    Agent den Verwendungszweck ab — und vertippt sich. */}
                <button type="button"
                        onClick={() => void kopieren(
                          // Vom Server, mit IBAN — der frühere Text hier hatte keine,
                          // und ein Kunde konnte damit nicht überweisen.
                          (erfolg.zahlungsKlartext
                            ?? `FIAON — Zahlungsdaten\nVerwendungszweck: ${erfolg.zahlungsreferenz}\n`
                              + (erfolg.paket ? `Betrag: ${euro(erfolg.paket.preisEuro)}\n` : ""))
                          + `\nRechnung: ${window.location.origin}${erfolg.weiter?.rechnung ?? ""}`,
                          "zahlung").then((ok) => { if (ok) setMeldung({ schritt: 1, art: "gut", text: "Zahlungsdaten kopiert – mit IBAN und Verwendungszweck, bereit für WhatsApp." }); })}
                        className="pi-knopf still gross">
                  {kopiert === "zahlung" ? "Kopiert" : "Zahlungsdaten kopieren"}
                </button>
                {erfolg.weiter?.rechnung && (
                  <a href={erfolg.weiter.rechnung} target="_blank" rel="noreferrer"
                     className="pi-knopf still gross">
                    Rechnung (PDF)
                  </a>
                )}
              </div>
              {meldung?.schritt === 1 && (
                <p className={`pi-meldung pi-anl-rueck${meldung.art === "gut" ? " gut" : " schlecht"}`} role={meldung.art === "gut" ? "status" : "alert"}>{meldung.text}</p>
              )}
            </div>
          )}

          {/* ── 2. TERMIN ─────────────────────────────────────────────────── */}
          <div className="pi-anl-schritt">
            <b><i>2</i> Termin anbieten</b>
            <p>
              Alle 120 gebuchten Termine kamen aus einem verschickten Link. Wer
              jetzt einen bekommt, bucht — später erreicht ihn niemand mehr.
            </p>
            <div className="pi-reihe">
              <button type="button" disabled={laeuft}
                      onClick={async () => {
                        setLaeuft(true);
                        const j = await ruf(`/agent/customers/${encodeURIComponent(erfolg.ref)}/termin-anbieten`,
                          { senden: true });
                        setLaeuft(false);
                        if (j?.link) setTerminLink(String(j.link));
                        setMeldung(j?.ok
                          ? { schritt: 2, art: "gut", text: `Terminlink ist unterwegs${j.an ? ` an ${j.an}` : ""}.` }
                          : { schritt: 2, art: "fehler", text: `${j?.error ?? "Der Versand ging nicht."}` });
                      }}
                      className="pi-knopf gross">
                Terminlink senden
              </button>
              <button type="button" disabled={laeuft}
                      onClick={async () => {
                        const j = await ruf(`/agent/customers/${encodeURIComponent(erfolg.ref)}/termin-anbieten`,
                          { senden: false });
                        if (j?.link) {
                          setTerminLink(String(j.link));
                          if (await kopieren(String(j.link), "termin")) setMeldung({ schritt: 2, art: "gut", text: "Terminlink kopiert – du kannst ihn jetzt einfügen." });
                        } else {
                          setMeldung({ schritt: 2, art: "fehler", text: String(j?.error ?? "Kein Link verfügbar.") });
                        }
                      }}
                      className="pi-knopf still gross">
                {kopiert === "termin" ? "Kopiert" : "Terminlink kopieren"}
              </button>
            </div>
            {terminLink && <p className="pi-anl-link">{terminLink}</p>}
            {meldung?.schritt === 2 && (
              <p className={`pi-meldung pi-anl-rueck${meldung.art === "gut" ? " gut" : " schlecht"}`} role={meldung.art === "gut" ? "status" : "alert"}>{meldung.text}</p>
            )}
          </div>

          {/* ── 3. WEITER ─────────────────────────────────────────────────── */}
          <div className="pi-anl-schritt">
            <b><i>3</i> Weiter</b>
            <div className="pi-reihe">
              <a href={akteZiel} onClick={akteKlick} className="pi-knopf still gross">
                Zur Akte
              </a>
              <button type="button" onClick={zuruecksetzen} className="pi-link">
                Nächsten Kunden anlegen
              </button>
            </div>
          </div>
        </>
      ) : (
        /* ══════════════════════════════════════════════════════════════════
           DAS FORMULAR
           ══════════════════════════════════════════════════════════════════ */
        <>
          <div className="pi-anl-teil">
            <span className="pi-anl-titel">Wer ist es?</span>
            {/* Am Handy eine Spalte. Ab 700 px zwei — Vor- und Nachname gehören
                nebeneinander, weil sie zusammen gelesen werden. */}
            <div className="pi-anl-raster">
              <label className="pi-anl-feld">
                <span>Vorname</span>
                <input value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })}
                       placeholder="Vorname" className="pi-eingabe" autoFocus />
              </label>
              <label className="pi-anl-feld">
                <span>Nachname</span>
                <input value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })}
                       placeholder="Nachname" className="pi-eingabe" />
              </label>
              <label className={`pi-anl-feld${mailKlemmt ? " klemmt" : ""}`}>
                <span>E-Mail</span>
                <input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })}
                       placeholder="E-Mail" type="email" inputMode="email" className="pi-eingabe" aria-invalid={mailKlemmt || undefined} />
                {mailKlemmt && (
                  <em>Noch keine vollständige Adresse — es fehlt das @ oder die Endung.</em>
                )}
              </label>
              <label className={`pi-anl-feld${nummerKlemmt ? " klemmt" : ""}`}>
                <span>Telefon</span>
                <input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })}
                       placeholder="Telefon" type="tel" inputMode="tel" className="pi-eingabe" aria-invalid={nummerKlemmt || undefined} />
                {nummerKlemmt && (
                  <em>
                    Zu kurz: {nummerZiffern} von mindestens {NUMMER_MINDEST} Ziffern. Mit 0
                    beginnen oder +49 davorsetzen — beides wird erkannt.
                  </em>
                )}
              </label>
            </div>
            <p className="pi-anl-hinweis">
              E-Mail <b>oder</b> Telefon genügt — aber eines von beiden muss da sein.
              Ohne Erreichbarkeit entsteht ein Datensatz, den niemand erreichen kann.
            </p>
          </div>

          {/* ── DER DUBLETTEN-HINWEIS ──────────────────────────────────────
              Er erscheint WÄHREND des Tippens, nicht erst beim Speichern. Wer
              alles eingetippt hat und dann hört „gibt es bereits“, hat umsonst
              gearbeitet. */}
          {treffer.length > 0 && (
            <div className="pi-anl-dublette">
              <b>
                {treffer.length === 1
                  ? "Diesen Menschen gibt es schon"
                  : `${treffer.length} Menschen tragen diese Daten`}
              </b>
              <ul>
                {treffer.map((t) => (
                  <li key={t.personId}>
                    <b>{t.name}</b>
                    <span>Treffer über {t.treffer}</span>
                    {/* Beschriftet statt „betreut von“ (30.08.2026) — siehe
                        shared/fiaon-zustaendigkeit-text.ts. */}
                    {t.agentName ? <span>· {LABEL_VERTRIEB}: {t.agentName}</span> : null}
                    {t.bezahlt ? <span className="pi-marke gut">zahlender Kunde</span> : null}
                    {/* VORHER ?ref= — die Seite liest nur ?person=, der Link
                        landete auf einer Seite ohne geöffnete Akte. */}
                    {t.personId > 0 && (
                      <a href={akteWeg(t.personId, t.ref)}
                         onClick={(e) => { if (aufAkte) { e.preventDefault(); aufAkte(Number(t.personId)); } }}>
                        Akte öffnen →
                      </a>
                    )}
                  </li>
                ))}
              </ul>
              <p>
                Ein zweiter Datensatz für denselben Menschen lässt sich nur mit
                Aufwand zusammenführen. Wenn es derselbe ist: Akte öffnen und
                dort ein Produkt hinzufügen.
              </p>
            </div>
          )}

          {/* ── DAS PAKET AUS DEM KATALOG ────────────────────────────────
              VORHER ein natives select: Der Browser malt es in seinem eigenen
              Stil — auf dem Mac eine weiße Liste mitten im dunklen Glas.
              NACHHER Karten in der Office-Formensprache; die gewählte
              leuchtet, der Preis steht an der Karte. */}
          <div className="pi-anl-teil">
            <span className="pi-anl-titel">Paket (optional)</span>
            <div className="pi-pakete">
              <button type="button" onClick={() => setF({ ...f, packKey: "" })}
                      className={`pi-paket${f.packKey === "" ? " an" : ""}`}>
                <b>Noch kein Paket</b>
                <span>—</span>
                <em>später in der Akte</em>
              </button>
              {konten.map((p) => (
                <button key={p.key} type="button" onClick={() => setF({ ...f, packKey: p.key })}
                        className={`pi-paket${f.packKey === p.key ? " an" : ""}`}>
                  <b>{p.label}</b>
                  <span>{euro(p.preisEuro)}</span>
                  <em>{p.abo ? "monatlich" : "einmalig"}</em>
                </button>
              ))}
              {/* Die Auskunft steht am Ende: Sie ist ein Einmalkauf, kein Konto. */}
              {auskunft.map((p) => (
                <button key={p.key} type="button" onClick={() => setF({ ...f, packKey: p.key })}
                        className={`pi-paket${f.packKey === p.key ? " an" : ""}`}>
                  <b>{p.label}</b>
                  <span>{euro(auskunftEinzeln)}</span>
                  <em>einmalig · mit Paket {euro(auskunftMitPaket)}</em>
                </button>
              ))}
            </div>
            {pakete.length === 0 && <p className="pi-anl-hinweis">Der Katalog lädt …</p>}
            {istAuskunftGewaehlt ? (
              <p className="pi-anl-hinweis">
                Den Preis wählt der Server: {euro(auskunftEinzeln)} einmalig, mit laufendem Paket
                {" "}{euro(auskunftMitPaket)}. Die Auskunft wird als eigene Bestellung angelegt, der
                Kunde bekommt Rechnung und Zahlungsdaten per E-Mail.
              </p>
            ) : gewaehlt ? (
              <p className="pi-anl-hinweis">
                {euro(gewaehlt.preisEuro)}{gewaehlt.abo ? " monatlich" : " einmalig"} — der Preis
                kommt aus dem Katalog und ist nicht änderbar. Der Kunde steht danach sofort
                auf „Zahlung offen“ und bekommt einen Verwendungszweck.
                {/* E-556 (08.12.2026): Vorher „Firmenkunde mit Einmalpreis … der Auftragslink“ → nachher der heutige Weg
                    (ein Produkt seit E-509). Nur der Text ist neu — Auswahl und Anlage bleiben unverändert. */}
                {gewaehlt.art === "global" && (
                  <> Die alten Global-Pakete werden nicht mehr verkauft. Neue Global-Aufträge entstehen
                  im Honorarrechner (fiaon.com/business/start) oder als persönliches Angebot von
                  Justin — lege hier bitte keinen Global-Kunden an.</>
                )}
              </p>
            ) : (
              <p className="pi-anl-hinweis warn">
                Ohne Paket entsteht nur der Kontakt, keine Bestellung: keine Rechnung,
                kein Verwendungszweck, keine Zahlung. Das ist in Ordnung, wenn das Paket
                noch offen ist — nachlegen kannst du es später in der Akte unter
                „Produkt hinzufügen“.
              </p>
            )}
          </div>

          {/* Adresse: eingeklappt, weil sie am Telefon selten sofort kommt. */}
          <details className="pi-anl-mehr">
            <summary>Adresse und Geburtsdatum (optional)</summary>
            <div>
              <div className="pi-anl-raster">
                <label className="pi-anl-feld">
                  <span>Straße</span>
                  <input value={f.street} onChange={(e) => setF({ ...f, street: e.target.value })}
                         placeholder="Straße und Hausnummer" className="pi-eingabe" />
                </label>
                <label className="pi-anl-feld">
                  <span>PLZ</span>
                  <input value={f.zip} onChange={(e) => setF({ ...f, zip: e.target.value })}
                         placeholder="PLZ" inputMode="numeric" className="pi-eingabe" />
                </label>
                <label className="pi-anl-feld">
                  <span>Ort</span>
                  <input value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}
                         placeholder="Ort" className="pi-eingabe" />
                </label>
                <div className="pi-anl-feld">
                  <span>Geburtsdatum</span>
                  <GeburtsdatumFeld teile={geb.teile} onTeile={geb.setTeile} kontext="akte" ergebnis={geb.erg}
                                    bestaetigt={geb.bestaetigt} onBestaetigen={geb.bestaetigen} variante="office"
                                    zeilenFarben={hell ? { gut: "#6e6e73", warn: "#c03a3f" } : undefined} />
                </div>
              </div>
            </div>
          </details>

          {fehler && <p className="pi-fehler" role="alert" ref={fehlerRef} tabIndex={-1}>{fehler}</p>}

          <div className="pi-anl-fuss">
            <button type="button" onClick={() => void anlegen()} disabled={!kannAnlegen}
                    className="pi-knopf riesig">
              {laeuft ? "Legt an …" : "Kunde anlegen"}
            </button>
            {/* Eine gesperrte Schaltfläche ohne Grund ist eine Sackgasse. */}
            {!laeuft && fehlt.length > 0 && (
              <span className="pi-anl-fehlt">Es fehlt noch: <b>{fehlt.join(" · ")}</b></span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

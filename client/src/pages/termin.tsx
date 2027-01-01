import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { anrufHinweis, anrufHinweisKurz, anrufHinweisSie, ABSAGE_HINWEIS } from "@shared/fiaon-termin-text";
import { useRoute } from "wouter";
import { Dunkel, Licht } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import { istBusinessBereich } from "@/lib/bereich";
import { feinstrich } from "@/lib/feinstrich";
import "@/styles/login.css";
import "@/styles/privat-recht.css";
import "@/styles/termin-haus.css";

// ═══════════════════════════════════════════════════════════════════════════
// /termin/:token — der Kunde sucht sich selbst eine Uhrzeit
//
// KEIN LOGIN. Der Link trägt ein signiertes Token (Muster der Rechnungs-Links),
// mehr braucht es nicht: Ein Kunde, der erst ein Konto anlegen muss, um einen
// Rückruf zu vereinbaren, vereinbart keinen Rückruf.
//
// WORTWAHL
// „Gespräch mit deinem persönlichen Ansprechpartner" — nirgends „Beratung",
// „Berater" oder „Finanzberatung". Das ist keine Kosmetik: Diese Begriffe sind
// erlaubnispflichtig belegt, und eine Terminseite ist der letzte Ort, an dem
// man sie versehentlich verwenden sollte.
//
// MOBIL ZUERST
// Der Link kommt per Mail oder WhatsApp, also wird er auf dem Telefon
// geöffnet. Die Zeitknöpfe sind deshalb mindestens 44 px hoch und liegen in
// einem Raster, das bei 380 px Breite noch drei Spalten trägt.
// ═══════════════════════════════════════════════════════════════════════════

interface Slot {
  beginn: string;
  datum: string;
  uhrzeit: string;
  agentId: number;
  agentVorname: string;
}

interface Auskunft {
  vorname: string | null;
  /**
   * Der geprüfte Weg, über den dieser Link kam (24.08.2026) — der Server hat
   * ihn schon auf die erlaubten Werte gebracht. Die Seite zeigt ihn nicht an,
   * sie gibt ihn beim Buchen zurück.
   */
  herkunft?: string;
  /**
   * E-265 (29.09.2026, Justin „zum letzten Mal!!"): `nom`/`dat` = wie der Kunde ihn liest —
   * „Herr Stripling" / „mit Herrn Stripling"; ohne gepflegte Anrede der volle Name. `vorname` ist Altbestand.
   */
  betreuer: { id: number; vorname: string; nom?: string; dat?: string; anrede?: "Herr" | "Frau" | null } | null;
  /**
   * Vertretung (01.10.2026): Der feste Ansprechpartner ist bis `bis` nicht im
   * Haus — die Zeiten davor sind die des Vertreters (`anrufer`). Die Seite sagt
   * es in einem Satz über der Auswahl; null = keine Abwesenheit. E-265: beide
   * Namen kommen fertig in der Nennform („Herr Stripling", „Nikita Boychenko").
   */
  vertretung?: { anrufer: string; betreuer: string | null; bis: string } | null;
  slots: Slot[];
  slotMinuten: number;
  horizontTage: number;
  termin: {
    beginn: string; datumText: string; uhrzeit: string;
    agentVorname: string; stornoToken: string;
    /** E-265: „mit Herrn Stripling" (Dativ). */
    agentDat?: string;
  } | null;
}

// ═══════════════════════════════════════════════════════════════════════════
// DU ODER SIE — DIE ANREDE KOMMT AUS DER ADRESSE (24.09.2026, E-236)
//
// ── DER ANLASS ─────────────────────────────────────────────────────────────
// Mara schreibt auf WhatsApp in der Sie-Form und schickt persönliche
// Terminlinks (`?von=mara_whatsapp_link&anrede=sie`). Die Seite duzte — der
// Kunde las nach „Wann passt es Ihnen?" auf WhatsApp ein „Wann passt es dir?"
// auf der Seite. Das wirkt wie zwei verschiedene Absender.
//
// ── DIE REGEL ──────────────────────────────────────────────────────────────
// `?anrede=sie` schaltet JEDEN sichtbaren Satz der Seite in die Sie-Form —
// Überschriften, Hinweise, Fehlermeldungen und die Bestätigung. Ohne den
// Parameter bleibt alles wortgleich wie vorher (Du): Die Mail-Wege der
// Privatkunden ändern sich nicht.
//
// Zweites Netz: Ein Link mit `?von=mara_…` spricht ebenfalls Sie, auch wenn
// `anrede` unterwegs verloren ging (abgeschnittener Link, weitergeleitet).
// Mara siezt immer; ihre Links sollen es auch tun.
//
// Die Anrede geht beim Laden, Buchen und Absagen an den Server mit, damit
// auch SEINE Sätze (Fehler, „Dieser Termin wurde gerade vergeben …") in der
// passenden Form zurückkommen. Sie steuert dort nichts außer der Wortwahl —
// Zeiten, Buchungsweg und `?von=` bleiben unberührt.
// ═══════════════════════════════════════════════════════════════════════════
function anredeAusAdresse(): "du" | "sie" {
  if (typeof window === "undefined") return "du";
  const q = new URLSearchParams(window.location.search);
  if (String(q.get("anrede") || "").toLowerCase() === "sie") return "sie";
  if (String(q.get("von") || "").startsWith("mara_")) return "sie";
  return "du";
}

/**
 * Der Absage-Zusatz für die SEITE in Sie-Form.
 *
 * shared/fiaon-termin-text.ts hat nur die Mail-Fassung (ABSAGE_HINWEIS_SIE:
 * „Über den Link in DIESER E-Mail …") — auf einer Webseite wäre „dieser
 * E-Mail" falsch. Gehört langfristig als eigene Konstante dorthin.
 */
const ABSAGE_HINWEIS_SIE_SEITE =
  "Passt es doch nicht? Über den Link in der Bestätigungs-E-Mail können Sie "
  + "jederzeit absagen oder eine andere Zeit wählen.";

/** Kurzfassung des Anruf-Satzes in Sie-Form (Gegenstück zu anrufHinweisKurz). */
function anrufHinweisKurzSie(vorname?: string | null): string {
  const wer = String(vorname || "").trim() || "Ihr Ansprechpartner";
  return `${wer} ruft Sie an`;
}

/**
 * Alle festen Sätze der Buchungsseite in beiden Formen. Die Du-Fassung ist
 * WORTGLEICH mit dem Stand vor dem 24.09. — sie wurde nur hierher gezogen.
 */
const TEXTE = {
  du: {
    buchenFehler: "Der Termin konnte nicht gebucht werden. Bitte versuch es erneut.",
    andereZeit: "Wähl unten einfach eine andere Zeit — die Liste ist gerade neu geladen.",
    bestaetigung: "Du bekommst gleich eine Bestätigung per E-Mail.",
    anruf: anrufHinweis,
    anrufKurz: anrufHinweisKurz,
    absageHinweis: ABSAGE_HINWEIS,
    bestehendTitel: "Dein Termin",
    bestehendNeu: "Passt die Zeit nicht mehr? Sag ab und wähl direkt eine neue.",
    keineZeiten: "Dein Ansprechpartner meldet sich in den nächsten Tagen bei dir.",
  },
  sie: {
    buchenFehler: "Der Termin konnte nicht gebucht werden. Bitte versuchen Sie es erneut.",
    andereZeit: "Wählen Sie unten einfach eine andere Zeit — die Liste ist gerade neu geladen.",
    bestaetigung: "Sie bekommen gleich eine Bestätigung per E-Mail.",
    anruf: anrufHinweisSie,
    anrufKurz: anrufHinweisKurzSie,
    absageHinweis: ABSAGE_HINWEIS_SIE_SEITE,
    bestehendTitel: "Ihr Termin",
    bestehendNeu: "Passt die Zeit nicht mehr? Sagen Sie ab und wählen Sie direkt eine neue.",
    keineZeiten: "Ihr Ansprechpartner meldet sich in den nächsten Tagen bei Ihnen.",
  },
} as const;

/** „Nikita" aus „Nikita" oder „Nikita Petrov" — für die kurze Überschrift. */
function rufname(name: string): string {
  return String(name || "").trim().split(/\s+/)[0] || "";
}

/**
 * E-699 (01.01.2027): Jeder Zustand der Seite steht auf derselben Bühne — links der Satz, rechts der Kalender im Licht.
 * Ein Termin aus dem Bereich FIAON Global (?bereich=business) bekommt das helle Blatt der Global-Seiten.
 */
function Buehne({ titel, business = false, kopf, children }: { titel: string; business?: boolean; kopf: ReactNode; children?: ReactNode }) {
  return (
    <Dunkel seite={business ? "business" : "kontakt"} titel={titel} beschreibung="Termin wählen oder absagen.">
      {business ? (
        <div className="rt"><div className="rt-rahmen"><div className="rt-kopf tm-frei">{kopf}</div></div></div>
      ) : (
        <section className="dk-hero lg-hero">
          <LichtBild motiv="kalender" />
          <div className="dk-rahmen"><div className="tm-kopf">{kopf}</div></div>
        </section>
      )}
      {children}
    </Dunkel>
  );
}

const WOCHENTAG = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

/** „Montag, 12. August" — ausgeschrieben, weil die Seite Ruhe ausstrahlen soll. */
function tagUeberschrift(datumISO: string): string {
  const [y, m, d] = datumISO.split("-").map(Number);
  const heute = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
  const morgen = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" })
    .format(new Date(Date.now() + 86_400_000));
  if (datumISO === heute) return "Heute";
  if (datumISO === morgen) return "Morgen";
  const datum = new Date(Date.UTC(y, m - 1, d));
  return `${WOCHENTAG[datum.getUTCDay()]}, ${d}. ${datum.toLocaleDateString("de-DE", { month: "long", timeZone: "UTC" })}`;
}

export default function TerminPage() {
  const [, params] = useRoute("/termin/:token");
  const token = params?.token || "";

  const [daten, setDaten] = useState<Auskunft | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(true);
  const [gewaehlt, setGewaehlt] = useState<Slot | null>(null);
  const [bucht, setBucht] = useState(false);
  const [fertig, setFertig] = useState<{ datumText: string; uhrzeit: string; agentVorname: string } | null>(null);
  /**
   * Wie viele Tage auf einmal. Vierzehn Tage à 27 Zeiten sind fast 400 Knöpfe —
   * auf dem Telefon scrollt daran niemand vorbei. Die ersten drei Tage
   * beantworten die Frage „geht es diese Woche?" fast immer.
   */
  const [tageOffen, setTageOffen] = useState(3);

  // ══════════════════════════════════════════════════════════════════════════
  // DIE TERMINART AUS DER ADRESSE — SIE WURDE IGNORIERT (19.08.2026)
  //
  // ── DER BEFUND ────────────────────────────────────────────────────────────
  // Der Startgespräch-Banner verlinkt auf `/termin/<token>?art=start`. Diese
  // Seite hat den Anhang NIE gelesen: Sie lud die Zeiten ohne ihn und buchte
  // ohne ihn. Der Server fällt dann auf „nichterreicht_mail" zurück.
  //
  // GEMESSEN im Browser: Ein Kunde, der auf den Startgespräch-Link klickt,
  // bekommt „Wähl eine Zeit für ein 20-minütiges Gespräch mit Nikita" — einen
  // Vertriebsrückruf statt seines 15-minütigen Startgesprächs, und Zeiten von
  // Menschen, die keine Startgespräche führen.
  //
  // Der Link verspricht das eine und liefert das andere. Ein Kunde, der ein
  // Startgespräch erwartet und einen Verkäufer zugewiesen bekommt, hat keinen
  // Grund, das zu verstehen — er ruft an.
  // ══════════════════════════════════════════════════════════════════════════
  const art = new URLSearchParams(window.location.search).get("art") === "start"
    ? "start" : null;
  // ── DIE HERKUNFT REIST MIT (24.08.2026) ───────────────────────────────────
  // VORHER trug der Link keinen Hinweis darauf, welcher WEG den Kunden
  // hergebracht hat — „vor der Zahlung aus dem Antrag" und „nach vergeblichen
  // Anrufen" waren im Bestand nicht zu unterscheiden. NACHHER hängt
  // `terminLink` ein `?von=` an; diese Seite reicht es beim Laden UND beim
  // Buchen zurück, der Server prüft es und legt es in `fiaon_termine.herkunft`
  // ab. Es ändert nichts an den angebotenen Zeiten — reine Buchführung.
  const von = new URLSearchParams(window.location.search).get("von");
  // Die Anrede (24.09.2026, E-236) — siehe den Block über `anredeAusAdresse`.
  // Sie reist zum Server mit, damit dessen Sätze in derselben Form kommen.
  const anrede = anredeAusAdresse();
  const sie = anrede === "sie";
  const T = TEXTE[anrede];
  const anhang = [
    art ? "art=start" : "", von ? `von=${encodeURIComponent(von)}` : "", sie ? "anrede=sie" : "",
  ].filter(Boolean).join("&");
  const frage = anhang ? `?${anhang}` : "";

  const laden = useCallback(async () => {
    setLaedt(true);
    const res = await fetch(`/api/fiaon/termin/${encodeURIComponent(token)}${frage}`)
      .catch(() => null);
    const json = await res?.json().catch(() => null);
    if (!res?.ok || !json?.ok) {
      setFehler(json?.hinweis || json?.error || "Dieser Link ist leider nicht mehr gültig.");
      setLaedt(false);
      return;
    }
    setDaten(json);
    setLaedt(false);
  }, [token, frage]);

  useEffect(() => { void laden(); }, [laden]);
  // E-699: Bestätigung und Grund stehen oben auf der Seite, der Knopf unten. Ohne diesen Sprung sah der Kunde am Telefon nach dem Klick nur den Fuß.
  useEffect(() => { if (fertig || fehler) window.scrollTo(0, 0); }, [fertig, fehler]);

  /** Slots nach Tag gruppieren — eine flache Liste mit 300 Knöpfen ist unlesbar. */
  const tage = useMemo(() => {
    if (!daten) return [];
    const map = new Map<string, Slot[]>();
    for (const s of daten.slots) {
      const liste = map.get(s.datum) || [];
      liste.push(s);
      map.set(s.datum, liste);
    }
    return Array.from(map.entries()).map(([datum, slots]) => ({ datum, slots }));
  }, [daten]);

  // ══════════════════════════════════════════════════════════════════════════
  // DIE LÜCKEN BENENNEN — NIE EINE FLÄCHE OHNE ERKLÄRUNG (19.08.2026)
  //
  // Tage ohne Zeiten wurden bisher einfach nicht gezeichnet. Das ist keine
  // leere Fläche, aber auch keine Auskunft: Wer heute und morgen sieht und dann
  // den Freitag, fragt sich, was mit Mittwoch und Donnerstag ist — und ob die
  // Seite kaputt ist.
  //
  // Ein Satz beantwortet das: „Am Mittwoch und Donnerstag ist nichts mehr frei."
  const luecken = useMemo(() => {
    if (!daten || tage.length === 0) return null;
    const vorhanden = new Set(tage.map((t) => t.datum));
    const fehlend: string[] = [];
    const heute = new Date();
    const letzter = tage[tage.length - 1].datum;
    for (let i = 0; i < 14; i++) {
      const d = new Date(heute.getTime() + i * 86_400_000);
      const tag = d.toISOString().slice(0, 10);
      if (tag > letzter) break;
      if (!vorhanden.has(tag)) fehlend.push(tag);
    }
    if (fehlend.length === 0) return null;
    const name = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("de-DE",
      { weekday: "long", day: "numeric", month: "long" }).replace(/\. /g, ".\u00a0"); // „1. Januar“ bricht nicht um
    return {
      anzahl: fehlend.length,
      text: fehlend.length <= 3
        ? fehlend.map(name).join(", ")
        : `${fehlend.length} Tage dazwischen`,
      naechster: tage[0] ? name(tage[0].datum) : null,
    };
  }, [daten, tage]);

  const buchen = async () => {
    if (!gewaehlt) return;
    setBucht(true);
    const res = await fetch(`/api/fiaon/termin/${encodeURIComponent(token)}/buchen`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // ── OHNE `quelle` (24.08.2026) ────────────────────────────────────────
      // VORHER schickte die Seite bei `?art=start` ein `quelle:
      // "onboarding_call"` mit. Das war schon folgenlos — der Server leitet die
      // Gesprächsart seit dem 21.08. aus dem Kundenzustand ab — und seit heute
      // verwirft die öffentliche Route jeden mitgeschickten Wert (er liess sich
      // von aussen zu „agent_manuell" fälschen). NACHHER geht nur noch die
      // HERKUNFT mit: Sie beschreibt den Weg und steuert nichts.
      body: JSON.stringify({
        beginn: gewaehlt.beginn, agentId: gewaehlt.agentId,
        ...(daten?.herkunft ? { herkunft: daten.herkunft } : von ? { herkunft: von } : {}),
        // Nur die Wortwahl der Antwort — die Buchung selbst liest es nicht.
        ...(sie ? { anrede: "sie" } : {}),
      }),
    }).catch(() => null);
    const json = await res?.json().catch(() => null);
    setBucht(false);
    if (!json?.ok) {
      setFehler(json?.error || T.buchenFehler);
      setGewaehlt(null);
      void laden();
      return;
    }
    setFertig(json.termin);
  };

  const absagen = async (stornoToken: string) => {
    const res = await fetch(`/api/fiaon/termin/absagen/${encodeURIComponent(stornoToken)}${sie ? "?anrede=sie" : ""}`,
      { method: "POST" })
      .catch(() => null);
    const json = await res?.json().catch(() => null);
    if (json?.ok) { setFertig(null); setGewaehlt(null); void laden(); }
    else setFehler(json?.error || "Die Absage hat nicht geklappt.");
  };

  // ══════════════════════════════════════════════════════════════════
  // DER GRUND ÜBERLEBT DAS NACHLADEN (19.08.2026)
  //
  // ── DER BEFUND (Browsertest aus Kundensicht) ────────────────────
  // Nach einem abgelehnten Termin rief die Seite `laden()`. Das setzt
  // `laedt = true`, und der Ladehinweis ersetzte die GANZE Seite —
  // samt der eben gesetzten Fehlermeldung. Der Kunde sah für einen
  // Wimpernschlag „Dieser Termin wurde gerade vergeben", dann „Freie
  // Zeiten werden geladen …", dann eine frische Liste. Ohne jede
  // Erklärung, warum sein Klick nichts bewirkt hat.
  //
  // Wer zweimal klickt und zweimal nichts erfährt, ruft an. Genau das
  // hat Herr Hertel getan.
  //
  // Der Fehler steht deshalb ÜBER dem Ladehinweis und bleibt stehen,
  // bis eine neue Zeit gewählt wird.
  //
  // DER GROSSE FEHLERBLOCK — NUR NOCH, WENN ES KEINE LISTE GIBT
  //
  // Er stand vorher IMMER da, wenn ein Fehler gesetzt war. Zusammen mit
  // dem Streifen oben stand der Grund damit ZWEIMAL auf einer Seite.
  // Zweimal derselbe Satz liest sich wie zwei Fehler.
  //
  // Jetzt: Gibt es Zeiten zur Auswahl, genügt der Streifen — der Kunde
  // soll weiterklicken, nicht erschrecken. Gibt es KEINE (abgelaufener
  // Link, kein Angebot), ist der große Block richtig: Dann ist der
  // Fehler die ganze Nachricht. (E-699: Auch dort steht er jetzt nur noch
  // einmal — der Streifen erscheint nur, wenn es darunter Zeiten gibt.)
  // ══════════════════════════════════════════════════════════════════
  const zeitenDa = !!daten?.slots?.length;
  const streifen = fehler && !fertig && (laedt || daten?.termin || zeitenDa) ? (
    <div className="lg-problem tm-streifen" role="alert">
      <b>{feinstrich(fehler)}</b>
      <p>{feinstrich(T.andereZeit)}</p>
    </div>
  ) : null;

  let kopf: ReactNode;
  if (laedt) {
    kopf = <>{streifen}<p className="lg-fehlt" role="status" aria-live="polite">Freie Zeiten werden geladen …</p></>;
  } else if (fertig) {
    // ── Nach der Buchung ───────────────────────────────────────────────
    // DER ANRUF-SATZ, HERVORGEHOBEN: Er stand vorher mitten im Absatz („… ruft dich an. Du bekommst gleich …") — dort liest
    // ihn niemand, der die Seite überfliegt. Wer einen Link erwartet, sucht nach einem Link und übersieht Fließtext.
    kopf = (
      <div role="status" aria-live="polite">
        <h1 className="dk-h1">Termin steht</h1>
        <p className="lg-fehlt"><b>{fertig.datumText} um {fertig.uhrzeit} Uhr</b>. {T.bestaetigung}</p>
        <div className="tm-ruf">
          <b>{feinstrich(T.anruf(fertig.agentVorname))}</b>
          <p>{T.absageHinweis}</p>
        </div>
      </div>
    );
  } else if (daten?.termin) {
    // ── Es gibt schon einen Termin ─────────────────────────────────────
    kopf = (
      <>
        {streifen}
        <h1 className="dk-h1">{T.bestehendTitel}</h1>
        <p className="lg-fehlt"><b>{daten.termin.datumText} um {daten.termin.uhrzeit} Uhr</b> mit {daten.termin.agentDat || daten.termin.agentVorname}.</p>
        <p className="lg-fehlt leise">{T.bestehendNeu}</p>
        <div className="dk-knoepfe">
          <button type="button" className="dk-knopf still" onClick={() => void absagen(daten.termin!.stornoToken)}>Termin absagen und neu wählen</button>
        </div>
      </>
    );
  } else if (fehler && !zeitenDa) {
    kopf = <><h1 className="dk-h1">Das hat nicht geklappt</h1><p className="lg-fehlt" role="alert">{feinstrich(fehler)}</p></>;
  } else if (daten) {
    // ── Die Auswahl ────────────────────────────────────────────────────
    // SIE-FASSUNG: DER NAME DES BETREUERS FÜHRT (24.09.2026). „Anna, wann passt es Ihnen?" mischt Vornamen und Sie — das liest
    // sich wie ein Serienbrief. In der Sie-Fassung steht deshalb der Mensch vorn, der anrufen wird: „Ihr Rückruf mit Nikita".
    // Gibt es keinen festen Betreuer (Zeiten aus dem Team), bleibt die Frage ohne Namen.
    kopf = (
      <>
        {streifen}
        <h1 className="dk-h1">
          {sie
            ? (daten.betreuer && (daten.betreuer.dat || rufname(daten.betreuer.vorname))
                ? `Ihr Rückruf mit ${daten.betreuer.dat || rufname(daten.betreuer.vorname)}`
                : "Wann passt es Ihnen?")
            : (daten.vorname ? `${daten.vorname}, wann passt es dir?` : "Wann passt es dir?")}
        </h1>
        {sie ? (
          <p className="lg-fehlt">
            Wählen Sie eine Zeit für ein <span className="whitespace-nowrap">{daten.slotMinuten}-minütiges</span> Gespräch mit
            {" "}{daten.betreuer
              ? <b>{daten.betreuer.dat || daten.betreuer.vorname}, {daten.betreuer.anrede === "Frau" ? "Ihrer persönlichen Ansprechpartnerin" : "Ihrem persönlichen Ansprechpartner"}</b>
              : <b>Ihrem persönlichen Ansprechpartner</b>}.
          </p>
        ) : (
          <p className="lg-fehlt">
            Wähl eine Zeit für ein <span className="whitespace-nowrap">{daten.slotMinuten}-minütiges</span> Gespräch mit
            {" "}{daten.betreuer
              ? <b>{daten.betreuer.dat || daten.betreuer.vorname}, {daten.betreuer.anrede === "Frau" ? "deiner persönlichen Ansprechpartnerin" : "deinem persönlichen Ansprechpartner"}</b>
              : <b>deinem persönlichen Ansprechpartner</b>}.
          </p>
        )}
        {/* ── DER ANRUF-SATZ, VOR DER WAHL ─────────────────────────────
            Wer einen Link erwartet, liest den Absatz nicht bis zum Punkt, sondern sucht nach einer Adresse. Der Satz steht
            deshalb allein, zwischen zwei Linien — und er nennt ausdrücklich „halte dein Telefon bereit", weil das die
            Handlung ist, die zählt.
            ── VERTRETUNG (01.10.2026) ──────────────────────────────────
            Ist der feste Ansprechpartner nicht im Haus, gehören die Zeiten davor dem Vertreter. Der Satz nennt beide, damit
            niemand beim Anruf von einem fremden Namen überrascht wird. Ohne festen Ansprechpartner steht nichts da — jede
            Zeit nennt ihren Namen. E-265: Die Namen kommen in der Nennform („Herr Stripling ist bis … nicht im Haus — bis
            dahin ruft Sie Nikita Boychenko an") — nie durch rufname(), das wäre wieder der Vorname allein. */}
        <div className="tm-ruf">
          <b>{feinstrich(T.anruf(daten.betreuer?.nom || daten.betreuer?.vorname))}</b>
          {daten.vertretung?.betreuer && (
            <p>
              {sie
                ? `${daten.vertretung.betreuer} ist bis ${daten.vertretung.bis} nicht im Haus – bis dahin ruft Sie ${daten.vertretung.anrufer} an.`
                : `${daten.vertretung.betreuer} ist bis ${daten.vertretung.bis} nicht im Haus – bis dahin ruft dich ${daten.vertretung.anrufer} an.`}
            </p>
          )}
        </div>
      </>
    );
  }

  return (
    <Buehne titel={sie ? "Ihr Termin" : "Dein Termin"} kopf={kopf}>
      {!laedt && daten && !daten.termin && !fertig && !(fehler && !zeitenDa) && (
        <Licht>
          <section className="dk-block tm">
            <div className="dk-rahmen schmal">
              {tage.length === 0 && (
                <div className="tm-leer">
                  <p><b>Gerade sind keine Zeiten frei.</b></p>
                  <p>{T.keineZeiten}</p>
                </div>
              )}

              {/* ── DIE LÜCKEN, IM KLARTEXT ────────────────────────────────
                  „Nie eine leere Fläche ohne Erklärung." Tage ohne Zeiten werden
                  nicht gezeichnet — dieser Satz sagt, dass das Absicht ist. */}
              {luecken && (
                <p className="tm-hinweis">
                  An diesen Tagen ist nichts mehr frei: {luecken.text}.
                  {luecken.naechster && <> Der nächste freie Tag ist <b>{luecken.naechster}</b>.</>}
                </p>
              )}

              <div className="tm-tagliste">
                {tage.slice(0, tageOffen).map(({ datum, slots }) => (
                  <div key={datum}>
                    <h2>{tagUeberschrift(datum)}</h2>
                    <div className="tm-zeiten">
                      {slots.map((s) => {
                        const an = gewaehlt?.beginn === s.beginn && gewaehlt?.agentId === s.agentId;
                        return (
                          <button key={`${s.agentId}-${s.beginn}`} type="button" className="tm-zeit"
                                  onClick={() => { setFehler(null); setGewaehlt(an ? null : s); }}
                                  aria-pressed={an}
                                  aria-label={`${tagUeberschrift(datum)}, ${s.uhrzeit} Uhr`}>
                            {s.uhrzeit}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {tage.length > tageOffen && (
                <button type="button" className="tm-knopf still tm-mehr" onClick={() => setTageOffen((n) => n + 4)}>
                  Weitere Tage anzeigen ({tage.length - tageOffen} noch)
                </button>
              )}

              {gewaehlt && (
                <div className="tm-leiste">
                  <p><b>{tagUeberschrift(gewaehlt.datum)}, {gewaehlt.uhrzeit} Uhr</b> – {T.anrufKurz(gewaehlt.agentVorname)}</p>
                  <button type="button" className="tm-knopf" onClick={() => void buchen()} disabled={bucht}>
                    {bucht ? "Wird gebucht …" : "Termin verbindlich wählen"}
                  </button>
                </div>
              )}
            </div>
          </section>
        </Licht>
      )}
    </Buehne>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// /termin/absagen/:stornoToken — der Link aus der Bestätigungsmail
//
// 17.09.2026 (E-188): Die Seite duzt — sie wurde für Privatkunden gebaut. Die
// Bestätigung des Erstgesprächs zu FIAON Global hängt deshalb ?anrede=sie an
// den Storno-Link: Ein Unternehmen liest hier die Sie-Fassung. Wohin „neu
// wählen" führt, sagt weiter der Server (bei FIAON Global: /business#gespraech).
// ═══════════════════════════════════════════════════════════════════════════
export function TerminAbsagenPage() {
  const [, params] = useRoute("/termin/absagen/:stornoToken");
  const token = params?.stornoToken || "";
  const sie = anredeAusAdresse() === "sie";
  const [stand, setStand] = useState<"frage" | "laeuft" | "weg" | "fehler">("frage");
  const [neuBuchen, setNeuBuchen] = useState<string | null>(null);
  const [fehler, setFehler] = useState("");

  const absagen = async () => {
    setStand("laeuft");
    // 24.09.2026 (E-236): Die Anrede geht mit — der Server hängt sie dann an
    // den Link „Neuen Termin wählen", und wer gesiezt absagt, wählt gesiezt neu.
    const res = await fetch(`/api/fiaon/termin/absagen/${encodeURIComponent(token)}${sie ? "?anrede=sie" : ""}`,
      { method: "POST" })
      .catch(() => null);
    const json = await res?.json().catch(() => null);
    if (json?.ok) { setNeuBuchen(json.neuBuchen || null); setStand("weg"); }
    else { setFehler(json?.error || "Die Absage hat nicht geklappt."); setStand("fehler"); }
  };

  const business = istBusinessBereich(window.location.pathname, window.location.search);
  // Dieselben Sätze auf beiden Bühnen: dunkel mit Kalender (Privatkunden), helles Blatt (FIAON Global).
  const h1 = business ? undefined : "dk-h1";
  const text = business ? "rt-zusatz" : "lg-fehlt";

  return (
    <Buehne titel={sie ? "Ihr Termin" : "Dein Termin"} business={business} kopf={
      stand === "weg" ? (
        <div role="status" aria-live="polite">
          <h1 className={h1}>Termin abgesagt</h1>
          <p className={text}>
            {sie ? "Die Zeit ist wieder frei. Wenn Sie möchten, wählen Sie gleich eine neue."
                 : "Die Zeit ist wieder frei. Wenn du möchtest, wähl gleich eine neue."}
          </p>
          {neuBuchen && <div className="tm-tun"><a href={neuBuchen} className={business ? "tm-knopf" : "dk-knopf"}>Neuen Termin wählen</a></div>}
          {/* E-263 (Gegenprüfung 29.09.2026): Wer den Termin aus Bestätigung oder Erinnerung in seinen Kalender
              übernommen hat, nimmt ihn hier heraus — dieselbe Datei liefert für einen abgesagten Termin METHOD:CANCEL. */}
          {/^[0-9a-f]{16,96}$/.test(token) && (
            <p className="tm-nach" data-kalender-entfernen>
              {sie ? "Stand der Termin in Ihrem Kalender? " : "Stand der Termin in deinem Kalender? "}
              <a href={`/kalender/k/${token}.ics`}>
                {sie ? "Aus Ihrem Kalender entfernen (Apple / Outlook)" : "Aus deinem Kalender entfernen (Apple / Outlook)"}
              </a>
              {" · Bei Google bitte von Hand löschen."}
            </p>
          )}
        </div>
      ) : stand === "fehler" ? (
        <>
          <h1 className={h1}>Das hat nicht geklappt</h1>
          <p className={text} role="alert">{feinstrich(fehler)}</p>
        </>
      ) : (
        <>
          <h1 className={h1}>Termin absagen?</h1>
          <p className={text}>
            {sie ? "Das Gespräch findet dann nicht statt. Sie können danach jederzeit eine neue Zeit wählen."
                 : "Dein Ansprechpartner ruft dich dann nicht an. Du kannst danach jederzeit eine neue Zeit wählen."}
          </p>
          <div className="tm-tun">
            <button type="button" onClick={() => void absagen()} disabled={stand === "laeuft"} className={business ? "tm-knopf still" : "dk-knopf still"}>
              {stand === "laeuft" ? "Wird abgesagt …" : "Ja, Termin absagen"}
            </button>
          </div>
        </>
      )
    } />
  );
}

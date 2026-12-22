// ═══════════════════════════════════════════════════════════════════════════
// /agent/app-vorgaenge/:id — ein Vorgang aus dem neuen Kundenbereich, gesehen
// vom Mitarbeiter (05.09.2026, Scheibe 5). Drei Handgriffe, sonst nichts:
//   1. Antrag versendet → Versand bestätigen (Empfänger, „Wir fragen nach am“)
//   2. Ergebnis eintragen (bewilligt/abgelehnt, Betrag, ein Satz für den Kunden)
//   3. Zwei Sätze für den Kunden (Brief: „Das haben wir daraus gemacht“)
// Der Kunde sieht jede Eintragung sofort unter Vorgänge — in Sie-Form, deshalb
// stehen die Kundensätze hier in Sie-Form; der Mitarbeiter wird geduzt wie im Rest
// des Office. Erreichbar aus dem Auftrag beim Betreuer und aus der Akte.
//
// ── E-567 (09.12.2026): im neuen Office-Stil ───────────────────────────────
// Justin: „Mischung aus B und C … nichts Blaues … jeder Knopf, jedes Eingabefeld … achte auf Scrollfehler“.
// VORHER: dunkle Bühne; Erfolg und Fehler standen OBEN unter dem Kopf, die Knöpfe weiter unten — wer unten klickte
//   (am Handy fast immer), sah weder „Versand quittiert“ noch die Absage des Servers (Wortwand, Vollmacht fehlt).
//   Ohne Netz hingen alle Knöpfe auf „…“. Nach dem Speichern blieb der Satz stehen — ein zweiter Klick schickte ihn
//   noch einmal zum Kunden. Graue Knöpfe sagten nicht, warum. „597.42“ wurde still zu 59.742,00 €. Der Kundenname
//   lud die ganze App neu (ein laufendes Telefonat brach ab). Ladefehler ohne „Nochmal“. Datum in UTC statt Berlin.
// NACHHER: Kopf + Kacheln (C: Stand als die eine dunkle Stelle, dazu Versand, Nachfrage, Betrag, Grundlage …),
//   darunter links „Was jetzt?“ mit genau dem Handgriff, den der Stand verlangt, rechts Dokumente und Verlauf
//   (am Handy: Stand → Was jetzt? → Daten → Dokumente → Schreiben → Verlauf).
//   Jede Rückmeldung steht direkt über den Knöpfen der Karte UND als Meldung im Bild (useMeldung); Fehler zusätzlich
//   per zeigeFehler. Nach dem Speichern ist das Feld leer. Unter jedem grauen Knopf steht, was fehlt. Unter dem Betrag
//   steht, was verstanden wurde. „Akte öffnen“ geht ohne Neuladen (wouter, /akte/<Kennung>).
//   Logik unverändert: dieselben Aufrufe (GET /agent/app/vorgaenge/:id, POST …/versandt | …/ergebnis | …/notiz mit
//   denselben Körpern), dieselben Prüfungen an den Knöpfen, derselbe Betrag-Umrechner.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useRef, useState } from "react";
import { Link, useRoute } from "wouter";
import { AgentShell, api, fmtCents } from "./shared";
import { Rundgang } from "@/components/agent/Rundgang";
import { RUNDGAENGE } from "./rundgaenge";
import { akteAdresse } from "@shared/fiaon-akte-aufloesung";
import { ZeichenTelefon } from "@/lib/fiaon-zeichen";
import { useNeueSeite, useMeldung, Seite, Seitenkopf, zeigeFehler, ohneBewegung } from "./office-neu/bausteine";
import "@/styles/office-raum-sonstige.css";

interface Dok { id: number; art: string; dateiname: string; am: string | null; bytes: number }
interface Ereignis { art: string; am: string | null; text: string | null; textFuerKunden: string | null; agentName: string | null }
interface Vorgang {
  id: number; art: string; artTitel: string; titel: string; stand: string; standText: string | null; aktenzeichen: string | null;
  empfaengerName: string | null; empfaengerAdresse: string | null; versandtAm: string | null; fristAm: string | null; erinnertAm: string | null; eskaliertAm: string | null;
  createdAt: string | null; notizKunde: string | null; betragCents: number | null; monatlich: boolean | null;
  kunde: { ref: string; name: string; personId: number; telefon: string | null; email: string | null };
  regel: { titel: string; stelle: string; rechtsgrundlage: string } | null;
  dokumente: Dok[]; zeitleiste: Ereignis[]; schreibenHtml: string | null;
}

const STAND: Record<string, string> = { eingegangen: "Eingegangen – noch nicht gelesen", gelesen: "Gelesen", entwurf: "Entwurf", unterschrift_offen: "Wartet auf Unterschrift des Kunden", versandbereit: "Unterschrieben – bitte versenden und quittieren", versandt: "Versandt – wartet auf Antwort", nachfrage: "Überfällig – nachgefragt", bewilligt: "Bewilligt", abgelehnt: "Abgelehnt", zurueckgezogen: "Zurückgezogen", erledigt: "Erledigt" };
/** E-567: Was gerade zu tun ist, wenn der Stand keinen Handgriff verlangt — vorher stand dann einfach nichts da. */
const NICHTS_ZU_TUN: Record<string, string> = {
  entwurf: "Der Antrag ist noch ein Entwurf. Der Kunde bereitet ihn in seinem Bereich vor – du musst gerade nichts tun.",
  unterschrift_offen: "Der Kunde muss noch unterschreiben. Sobald er unterschrieben hat, steht hier „Versand bestätigen“.",
  zurueckgezogen: "Der Kunde hat diesen Antrag zurückgezogen. Hier ist nichts mehr zu tun.",
  erledigt: "Dieser Vorgang ist erledigt. Hier ist nichts mehr zu tun.",
};
/** Dokument-Arten mit einem Namen, den man versteht (unbekannte bleiben, wie sie sind). */
const DOK_NAME: Record<string, string> = { antrag_pdf: "Antrag, unterschrieben", vollmacht_pdf: "Vollmacht", bescheid: "Bescheid · Antwort der Stelle", brief_eingang: "Brief des Kunden" };
const NETZ_FEHLER = "Keine Verbindung zum Server – bitte noch einmal.";
/** Ziele des Rundgangs (rundgaenge.ts → RUNDGANG_APP_VORGANG): diese Klassen müssen auf den Elementen bleiben. */
const RG = { stand: "av-stand", form: "av-form", liste: "av-liste", zeit: "av-zeit" } as const;

/** JJJJ-MM-TT: heute in Berlin plus n Tage. E-567: vorher toISOString (UTC) — zwischen 0 und 2 Uhr einen Tag daneben
 *  (Hausregel: Berliner Datum nur über formatToParts). */
const heutePlus = (tage: number) => {
  const t: Record<string, string> = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date()).forEach((p) => { t[p.type] = p.value; });
  return new Date(Date.UTC(Number(t.year), Number(t.month) - 1, Number(t.day) + tage, 12)).toISOString().slice(0, 10);
};
/** „Mittwoch, 30.12.2026“ aus JJJJ-MM-TT — ohne die Zeitzone des Geräts. */
const tagLang = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
};
const tageBis = (iso: string) => Math.round((Date.parse(`${iso}T12:00:00Z`) - Date.parse(`${heutePlus(0)}T12:00:00Z`)) / 86_400_000);
const dateiGroesse = (b: number) => (b >= 1_048_576 ? `${(b / 1_048_576).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB` : b >= 1024 ? `${Math.round(b / 1024)} KB` : "");
const kuerzel = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "K";
/** „05.09.2026, 14:32“ → „05.09. · 14:32“ (das Jahr steht im Tooltip). */
const zeitKurz = (z: string | null) => { const m = /^(\d{2}\.\d{2}\.)\d{4},?\s*(\d{1,2}:\d{2})?/.exec(z ?? ""); return m ? `${m[1]}${m[2] ? ` · ${m[2]}` : ""}` : (z ?? ""); };

/** Selbst gezeichnete Zeichen (AGENTS.md: keine Icon-Bibliothek) — 1,5-px-Strich, currentColor. */
function Zeichen({ d, groesse = 16, strich = 1.5 }: { d: string; groesse?: number; strich?: number }) {
  return <svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strich} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>;
}
const PFEIL_RECHTS = "M9 6l6 6-6 6";
const HAKEN = "M5 12.5l4.2 4.2L19 7";
const KREUZ = "M7 7l10 10M17 7L7 17";
const DOKUMENT = "M7 3.5h6.5L18 8v12.5H7zM13.5 3.5V8H18M9.5 12.5h6M9.5 16h4";
const EXTERN = "M14 4.5h5.5V10M19.5 4.5l-8 8M17 13.5v5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1h5";

export default function AgentAppVorgangPage() { return <AgentShell><Innen /></AgentShell>; }

function Innen() {
  useNeueSeite("Vorgang");
  const melden = useMeldung();
  const [, params] = useRoute("/agent/app-vorgaenge/:id");
  const id = Number(params?.id || 0);
  const [v, setV] = useState<Vorgang | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [empfaenger, setEmpfaenger] = useState("");
  const [nachfrageAm, setNachfrageAm] = useState(heutePlus(21));
  const [ergebnis, setErgebnis] = useState<"bewilligt" | "abgelehnt">("bewilligt");
  const [betrag, setBetrag] = useState("");
  const [monatlich, setMonatlich] = useState(true);
  const [textKunde, setTextKunde] = useState("");
  const [notiz, setNotiz] = useState("");
  // E-567: Wo zuletzt geklickt wurde (versandt | ergebnis | notiz) — genau dort steht die Rückmeldung, über den Knöpfen.
  const [wo, setWo] = useState<string | null>(null);
  const nachSpeichern = useRef(false);
  // Welcher von zwei Knöpfen in derselben Karte gedrückt wurde (nur für „Wird gespeichert …“ am richtigen Knopf).
  const [woKnopf, setWoKnopf] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehlerNr, setFehlerNr] = useState(0);

  const laden = () => {
    if (!id) { setFehler("Kein Vorgang angegeben."); return; }
    return api(`/agent/app/vorgaenge/${id}`).then((r) => {
      if (r.ok && r.json?.ok) { setV(r.json.vorgang); setEmpfaenger(r.json.vorgang.empfaengerName || ""); }
      else setFehler(r.json?.error || "Dieser Vorgang lässt sich gerade nicht öffnen.");
    }).catch(() => setFehler("Dieser Vorgang lässt sich gerade nicht öffnen."));
  };
  useEffect(() => { void laden(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  /** E-567: „Nochmal laden“ auf der Fehlerseite — derselbe Aufruf, vorher stand nur der rote Satz da. */
  const nochmal = async () => {
    if (laedt) return;
    setLaedt(true);
    // Die Fehlerseite bleibt bis zur Antwort stehen („Lädt …“ am Knopf) — klappt es wieder nicht, sagt es eine Meldung.
    const r: any = await api(`/agent/app/vorgaenge/${id}`).catch(() => null);
    setLaedt(false);
    if (r?.ok && r.json?.ok) { setFehler(null); setV(r.json.vorgang); setEmpfaenger(r.json.vorgang.empfaengerName || ""); return; }
    setFehler(r?.json?.error || "Dieser Vorgang lässt sich gerade nicht öffnen.");
    melden("Klappt noch nicht – bitte gleich noch einmal.", "fehler");
  };

  const post = async (pfad: string, body: any, okText: string, knopf: string = pfad) => {
    // Die alte Rückmeldung bleibt bis zur neuen Antwort (blass) stehen — sonst rutscht der Knopf unter der Maus weg.
    setBusy(true); setWo(pfad); setWoKnopf(knopf);
    if (wo !== pfad) { setMeldung(null); setFehler(null); }
    // E-567: vorher ohne try/catch — fiel das Netz weg, hingen alle Knöpfe auf „…“ und es kam kein Wort.
    let r: any;
    try { r = await api(`/agent/app/vorgaenge/${id}/${pfad}`, { method: "POST", body: JSON.stringify(body) }); }
    catch { r = { ok: false, json: { error: NETZ_FEHLER } }; }
    setBusy(false);
    if (r.ok && r.json?.ok) {
      setFehler(null); setMeldung(okText); melden(okText);
      // Nach dem Speichern ist das Feld leer — ein zweiter Klick schickt denselben Satz nicht noch einmal zum Kunden.
      if (pfad === "ergebnis") { setTextKunde(""); setBetrag(""); }
      if (pfad === "notiz") setNotiz("");
      nachSpeichern.current = true;
      laden();
    } else {
      const text = r.json?.error || "Das hat gerade nicht geklappt. Bitte noch einmal.";
      setMeldung(null); setFehler(text); setFehlerNr((n) => n + 1);
      // Absagen des Servers stehen direkt über dem Knopf — nur ein Netzfehler kommt zusätzlich als Meldung ins Bild.
      if (text === NETZ_FEHLER) melden(text, "fehler");
    }
  };

  // Ein Fehler steht an der Karte, in der geklickt wurde: genau dorthin rollen (Fehlerzeile in die Bildmitte — die Karte
  // selbst ist am Handy höher als das Bild), danach das betroffene Feld in den Fokus.
  useEffect(() => {
    if (!fehler || !v) return;
    const karte = (wo && document.getElementById(`r-sonstige-schritt-${wo}`)) || document.querySelector<HTMLElement>(".r-sonstige-vg-haupt .r-sonstige-schritt");
    zeigeFehler(karte?.querySelector<HTMLElement>(".r-sonstige-fehler") ?? karte ?? null);
    const feld = karte?.querySelector<HTMLElement>("[aria-invalid='true']");
    if (!feld) return;
    const t = window.setTimeout(() => feld.focus({ preventScroll: true }), 320);
    return () => window.clearTimeout(t);
  }, [fehler, fehlerNr]); // eslint-disable-line react-hooks/exhaustive-deps

  // Nach dem Speichern lädt der Vorgang neu (der Stand kann wechseln, die Karte tauscht) — die Bestätigung kommt ins Bild.
  useEffect(() => {
    if (!v || !nachSpeichern.current) return;
    nachSpeichern.current = false;
    window.requestAnimationFrame(() => {
      const gut = document.querySelector<HTMLElement>(".r-sonstige-vg [data-rueck='gut']");
      gut?.scrollIntoView({ block: "center", behavior: ohneBewegung() ? "auto" : "smooth" });
      gut?.focus({ preventScroll: true });
    });
  }, [v]);

  if (fehler && !v) return <LadeFehler text={fehler} nochmal={() => void nochmal()} laedt={laedt} />;
  if (!v) return <LadeBild />;

  const istBrief = v.art === "brief";
  const datenkopie = v.art === "selbstauskunft";
  const cents = betrag.trim() ? Math.round(Number(betrag.replace(/\./g, "").replace(",", ".")) * 100) : null;
  const betragOk = !(ergebnis === "bewilligt" && betrag.trim() !== "" && !(cents !== null && Number.isFinite(cents) && cents >= 0));
  const zeigtVersand = v.stand === "versandbereit";
  const zeigtErgebnis = (v.stand === "versandt" || v.stand === "nachfrage") && !istBrief;
  const zeigtNotiz = istBrief || v.stand === "versandt" || v.stand === "nachfrage" || v.stand === "bewilligt" || v.stand === "abgelehnt";
  const erste = zeigtVersand ? "versandt" : zeigtErgebnis ? "ergebnis" : zeigtNotiz ? "notiz" : "ruhe";
  const karteDa: Record<string, boolean> = { versandt: zeigtVersand, ergebnis: zeigtErgebnis, notiz: zeigtNotiz };
  // Die Rückmeldung steht in der Karte, in der geklickt wurde. Gibt es die nach dem Neuladen nicht mehr (der Stand hat
  // gewechselt), steht sie oben in der ersten Karte — der neuen „Was jetzt?“-Karte.
  const obenRueck = !(wo && karteDa[wo]);
  const satzFehler = (k: string) => wo === k && !!fehler && /Satz für den Kunden/.test(fehler);
  const rueck = (hier: boolean) => (hier && (meldung || fehler)) ? (
    <div className={`r-sonstige-rueck${busy ? " alt" : ""}`}>
      {meldung && (
        <p className="on-gut r-sonstige-gut" data-rueck="gut" role="status" tabIndex={-1}>
          <span className="r-sonstige-gut-haken"><Zeichen d={HAKEN} groesse={16} strich={2.4} /></span>
          <span>{meldung}</span>
          <button type="button" className="r-sonstige-gut-zu" onClick={() => setMeldung(null)} aria-label="Hinweis schließen" title="Hinweis schließen"><Zeichen d={KREUZ} groesse={14} /></button>
        </p>
      )}
      {fehler && <p className="on-fehlertext r-sonstige-fehler" role="alert" tabIndex={-1}><i className="on-punkt-farbe rot" aria-hidden="true" /><span>{fehler}</span></p>}
    </div>
  ) : null;
  const auge = (k: string) => <span className="on-auge">{erste === k ? "Was jetzt?" : "Auch möglich"}</span>;

  // Warum ein Knopf noch grau ist — dieselben Bedingungen wie an den Knöpfen, nur in Worten.
  const nochZeichen = (t: string, satz: string) => { const n = t.trim().length; return n >= 10 ? null : n === 0 ? `Schreib zuerst ${satz} (mindestens 10 Zeichen).` : `Noch ${10 - n} Zeichen – dann geht es weiter.`; };
  const warumVersand = busy ? null : empfaenger.trim().length < 3 ? "Trag zuerst den Empfänger ein (mindestens 3 Zeichen)." : !nachfrageAm ? "Wähl das Datum für die Nachfrage." : null;
  const warumErgebnis = busy ? null : !betragOk ? "Der Betrag ist keine Zahl – bitte korrigieren oder das Feld leer lassen." : nochZeichen(textKunde, "einen Satz für den Kunden");
  const warumNotiz = busy ? null : nochZeichen(notiz, "zwei Sätze für den Kunden");
  const punktWarnung = !!betrag.trim() && /\.\d{1,2}$/.test(betrag.trim()) && !betrag.includes(",");
  const nachfrageTage = nachfrageAm ? tageBis(nachfrageAm) : 0;
  const folge = datenkopie
    ? `Der Kunde bekommt dazu automatisch eine Mail${ergebnis === "abgelehnt" ? " – mit deinem Satz als Grund. Dazu legt das System dir den Auftrag „Ablehnung besprechen“ an." : ": Seine Datenkopie ist da."}`
    : ergebnis === "abgelehnt" ? "Bei „Abgelehnt“ legt das System dir den Auftrag „Ablehnung besprechen“ an." : "Der Kunde sieht das Ergebnis sofort unter Vorgänge – und im Monatsbericht.";
  const akte = akteAdresse(v.kunde.ref || v.kunde.personId);

  // ── Die Kacheln (C): nur, was es gibt. Der Stand ist die eine dunkle Stelle der Seite. ──
  const daten: { titel: string; wert: string; unter?: string | null; text?: boolean; breit?: boolean }[] = [];
  if (v.versandtAm) daten.push({ titel: "Versandt am", wert: v.versandtAm, unter: v.empfaengerName ? `an ${v.empfaengerName}` : null });
  if (v.fristAm) daten.push({ titel: "Wir fragen nach am", wert: v.fristAm, unter: "unser eigener Termin, keine gesetzliche Frist" });
  if (v.erinnertAm) daten.push({ titel: "Nachgefragt", wert: v.erinnertAm });
  if (v.eskaliertAm) daten.push({ titel: "An die Leitung gegeben", wert: v.eskaliertAm });
  if (v.betragCents != null) daten.push({ titel: "Betrag", wert: fmtCents(v.betragCents), unter: v.monatlich ? "im Monat" : null });
  if (v.regel) daten.push({ titel: "Grundlage", wert: v.regel.rechtsgrundlage, unter: v.regel.stelle || null, text: true });
  if (v.notizKunde) daten.push({ titel: "Notiz des Kunden", wert: `„${v.notizKunde}“`, text: true, breit: true });

  return (
    <Seite className="r-sonstige r-sonstige-vg">
      <Seitenkopf
        auge="Vorgang aus dem Kundenbereich"
        titel={istBrief ? "Brief des Kunden" : v.artTitel}
        unter={<>{v.titel && v.titel !== v.artTitel ? v.titel : "Der Kunde sieht jeden deiner Schritte sofort in seinem Bereich unter „Vorgänge“."}{v.createdAt && <span className="r-sonstige-angelegt"> · angelegt am {v.createdAt}</span>}</>}
      />

      <div className="r-sonstige-vg-meta">
        <Link href={akte} className="r-sonstige-kunde" title="Akte des Kunden öffnen – ein laufendes Telefonat bleibt verbunden">
          <span className="r-sonstige-kuerzel" aria-hidden="true">{kuerzel(v.kunde.name)}</span>
          <span className="r-sonstige-kunde-text"><b>{v.kunde.name || "Kunde"}</b><small>Akte öffnen</small></span>
          <Zeichen d={PFEIL_RECHTS} groesse={16} />
        </Link>
        {v.kunde.telefon && (
          <a className="r-sonstige-meta-knopf" href={`tel:${v.kunde.telefon}`} title="Mit dem Telefon deines Geräts anrufen">
            <ZeichenTelefon size={16} />{v.kunde.telefon}
          </a>
        )}
        {v.aktenzeichen && <span className="r-sonstige-meta-chip"><span>Aktenzeichen</span><b>{v.aktenzeichen}</b></span>}
        {v.kunde.ref && <span className="r-sonstige-meta-chip"><span>Kunde</span><b>{v.kunde.ref}</b></span>}
        {v.empfaengerName && <span className="r-sonstige-meta-chip"><span>an</span><b>{v.empfaengerName}</b></span>}
      </div>

      <div className="r-sonstige-vg-raster">
        <div className="r-sonstige-vg-kacheln">
          <div className={`${RG.stand} r-sonstige-stand`} style={{ ["--i" as any]: 0 }}>
            <span>Stand</span>
            <b>{STAND[v.stand] ?? v.stand}</b>
            {v.standText && <small>{v.standText}</small>}
          </div>
          {daten.length > 0 && (
            <div className="r-sonstige-vg-daten">
              {daten.map((k, i) => (
                <div key={k.titel} className={`on-kennzahl r-sonstige-kachel${k.text ? " text" : ""}${k.breit ? " breit" : ""}`} style={{ ["--i" as any]: i + 1 }}>
                  <span>{k.titel}</span>
                  <b>{k.wert}</b>
                  {k.unter && <small>{k.unter}</small>}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="r-sonstige-vg-haupt">
          {zeigtVersand && (
            <section id="r-sonstige-schritt-versandt" className="on-karte r-sonstige-schritt" aria-labelledby="r-sonstige-h-versandt" style={{ ["--i" as any]: 2 }}>
              <header className="r-sonstige-schritt-kopf">
                {auge("versandt")}
                <h2 id="r-sonstige-h-versandt"><span className="r-sonstige-nr" aria-hidden="true">1</span>Versand bestätigen</h2>
                <p>Du versendest das unterschriebene Schreiben an die Stelle und quittierst es hier.</p>
              </header>
              {rueck(obenRueck && erste === "versandt")}
              <div className={`${RG.form} r-sonstige-form`}>
                <ul className="r-sonstige-punkte">
                  <li>Das unterschriebene PDF findest du unter „Dokumente“.</li>
                  <li>Der Kunde sieht danach: „Versandt am … an …, wir fragen nach am …“.</li>
                  <li>„Wir fragen nach am“ ist unser eigener Termin – keine gesetzliche Frist.</li>
                </ul>
                <label className="on-feld">
                  <span>Empfänger</span>
                  <input className="on-eingabe" value={empfaenger} onChange={(e) => setEmpfaenger(e.target.value)} placeholder="z. B. Sparkasse Musterstadt, Kontoservice" autoComplete="off" />
                  <small>An wen geht das Schreiben? Genau so steht es später beim Kunden.</small>
                  {v.empfaengerAdresse && <small className="r-sonstige-adresse">Adresse laut Antrag: {v.empfaengerAdresse}</small>}
                </label>
                <label className="on-feld">
                  <span>Wir fragen nach am</span>
                  <input className="on-eingabe" type="date" value={nachfrageAm} onChange={(e) => setNachfrageAm(e.target.value)} min={heutePlus(1)} aria-invalid={nachfrageAm && nachfrageTage < 1 ? true : undefined} />
                  <small className={nachfrageAm && nachfrageTage < 1 ? "r-sonstige-warn" : undefined}>
                    {!nachfrageAm ? "Bitte ein Datum wählen." : nachfrageTage < 1 ? "Bitte ein Datum ab morgen – sonst setzt das System selbst heute + 21 Tage." : `${tagLang(nachfrageAm)} · in ${nachfrageTage} ${nachfrageTage === 1 ? "Tag" : "Tagen"}`}
                  </small>
                </label>
                {rueck(wo === "versandt")}
                <div className="r-sonstige-knoepfe">
                  <button type="button" className="on-knopf" disabled={busy || empfaenger.trim().length < 3 || !nachfrageAm} onClick={() => void post("versandt", { empfaenger: empfaenger.trim(), fristAm: nachfrageAm }, "Versand quittiert. Der Kunde sieht es jetzt unter Vorgänge.")}>{busy && wo === "versandt" ? "Wird quittiert …" : "Versand bestätigen"}</button>
                </div>
                {warumVersand && <p className="r-sonstige-warum" aria-live="polite">{warumVersand}</p>}
              </div>
            </section>
          )}

          {zeigtErgebnis && (
            <section id="r-sonstige-schritt-ergebnis" className="on-karte r-sonstige-schritt" aria-labelledby="r-sonstige-h-ergebnis" style={{ ["--i" as any]: 2 }}>
              <header className="r-sonstige-schritt-kopf">
                {auge("ergebnis")}
                <h2 id="r-sonstige-h-ergebnis"><span className="r-sonstige-nr" aria-hidden="true">2</span>Ergebnis eintragen</h2>
                <p>Antwort da? Trag das Ergebnis ein – der Kunde liest deinen Satz wörtlich.</p>
                {v.stand === "nachfrage"
                  ? <p className="r-sonstige-lage"><i className="on-punkt-farbe warn" aria-hidden="true" /><span>Die Antwort ist überfällig. Frag bei der Stelle nach – den fertigen Text dafür findest du im Auftrag in Tasks. Kommt die Antwort, trag sie hier ein.</span></p>
                  : <p className="r-sonstige-lage"><i className="on-punkt-farbe still" aria-hidden="true" /><span>Wir warten auf die Antwort der Stelle{v.fristAm ? ` (bis ${v.fristAm})` : ""}. Kommt sie, trag sie hier ein.</span></p>}
              </header>
              {rueck(obenRueck && erste === "ergebnis")}
              <div className={`${RG.form} r-sonstige-form`}>
                <div className="on-feld">
                  <span id="r-sonstige-l-ergebnis">{datenkopie ? "Was hat die Auskunftei geantwortet?" : "Was hat die Stelle entschieden?"}</span>
                  <div className="on-wahl r-sonstige-wahl" role="group" aria-labelledby="r-sonstige-l-ergebnis">
                    <button type="button" aria-pressed={ergebnis === "bewilligt"} onClick={() => setErgebnis("bewilligt")}>{datenkopie ? "Datenkopie ist da" : "Bewilligt"}</button>
                    <button type="button" aria-pressed={ergebnis === "abgelehnt"} onClick={() => setErgebnis("abgelehnt")}>{datenkopie ? "Rückfrage der Auskunftei" : "Abgelehnt"}</button>
                  </div>
                  <small>{folge}</small>
                </div>
                {ergebnis === "bewilligt" && (
                  <div className="r-sonstige-betrag">
                    <label className="on-feld">
                      <span>Betrag laut Bescheid <em className="r-sonstige-frei">freiwillig</em></span>
                      <input className="on-eingabe" inputMode="decimal" value={betrag} onChange={(e) => setBetrag(e.target.value)} placeholder="z. B. 597,42" aria-invalid={!betragOk || undefined} autoComplete="off" />
                      <small className={!betragOk || punktWarnung ? "r-sonstige-warn" : betrag.trim() ? "r-sonstige-verstanden" : undefined} aria-live="polite">
                        {!betrag.trim() ? "Leer lassen, wenn im Bescheid kein Betrag steht." : !betragOk ? "Das ist keine Zahl. Bitte so eingeben: 597,42" : `Verstanden: ${fmtCents(cents)} ${monatlich ? "im Monat" : "einmalig"}`}
                      </small>
                      {punktWarnung && betragOk && <small className="r-sonstige-warn">Achtung: Der Punkt trennt hier Tausender. Für Cent bitte ein Komma nehmen – z. B. 597,42.</small>}
                    </label>
                    <label className="on-haken r-sonstige-haken">
                      <input type="checkbox" checked={monatlich} onChange={(e) => setMonatlich(e.target.checked)} />
                      <span>Betrag gilt monatlich</span>
                    </label>
                  </div>
                )}
                <label className="on-feld">
                  <span>Satz für den Kunden</span>
                  <textarea className="on-eingabe" value={textKunde} onChange={(e) => setTextKunde(e.target.value)} aria-invalid={satzFehler("ergebnis") || undefined}
                    placeholder={ergebnis === "bewilligt" ? "z. B. Ihre Bank hat den höheren Freibetrag ab dem 1. Oktober bestätigt. Der Bescheid liegt in Ihrer Akte." : "z. B. Die Stelle hat abgelehnt, weil die Bescheinigung fehlte. Wir gehen den nächsten Schritt mit Ihnen durch."} />
                  <small>Sie-Form · sag, was die Stelle entschieden hat und was als Nächstes passiert · nichts versprechen, kein Rechtsrat</small>
                </label>
                {textKunde.trim() && <Kundensicht text={textKunde.trim()} />}
                {rueck(wo === "ergebnis")}
                <div className="r-sonstige-knoepfe">
                  <button type="button" className="on-knopf" disabled={busy || textKunde.trim().length < 10 || (ergebnis === "bewilligt" && betrag.trim() !== "" && !(cents !== null && Number.isFinite(cents) && cents >= 0))} onClick={() => void post("ergebnis", { stand: ergebnis, betragCents: ergebnis === "bewilligt" ? cents : null, monatlich, textFuerKunden: textKunde.trim() }, "Ergebnis eingetragen. Der Kunde sieht es jetzt unter Vorgänge – und im Monatsbericht.")}>{busy && wo === "ergebnis" ? "Wird eingetragen …" : "Ergebnis eintragen"}</button>
                </div>
                {warumErgebnis && <p className="r-sonstige-warum" aria-live="polite">{warumErgebnis}</p>}
              </div>
            </section>
          )}

          {zeigtNotiz && (
            <section id="r-sonstige-schritt-notiz" className="on-karte r-sonstige-schritt" aria-labelledby="r-sonstige-h-notiz" style={{ ["--i" as any]: 3 }}>
              <header className="r-sonstige-schritt-kopf">
                {auge("notiz")}
                <h2 id="r-sonstige-h-notiz">{!istBrief && <span className="r-sonstige-nr" aria-hidden="true">3</span>}{istBrief ? "Das haben wir daraus gemacht" : zeigtErgebnis ? "Zwischenstand für den Kunden" : "Zwei Sätze für den Kunden"}</h2>
                <p>{istBrief ? "Sag dem Kunden in zwei Sätzen, was wir aus seinem Brief machen." : "Ein Zwischenstand für den Kunden – er erscheint wörtlich in seinem Bereich."}</p>
              </header>
              {rueck(obenRueck && erste === "notiz")}
              <div className={`${RG.form} r-sonstige-form`}>
                <label className="on-feld">
                  <span>Zwei Sätze für den Kunden</span>
                  <textarea className="on-eingabe" value={notiz} onChange={(e) => setNotiz(e.target.value)} aria-invalid={satzFehler("notiz") || undefined}
                    placeholder="z. B. Es ist eine Zahlungsaufforderung eines Inkassobüros. Wir prüfen die Forderung gegen Ihre Auskunft und melden uns bis Donnerstag hier." />
                  <small>Sie-Form · sag, was wir tun und bis wann du dich meldest · nicht, was der Brief „bedeutet“ · keine Zusage über das Ergebnis</small>
                </label>
                {notiz.trim() && <Kundensicht text={notiz.trim()} />}
                {rueck(wo === "notiz")}
                <div className="r-sonstige-knoepfe">
                  <button type="button" className="on-knopf" disabled={busy || notiz.trim().length < 10} onClick={() => void post("notiz", { textFuerKunden: notiz.trim(), stand: istBrief && v.stand === "eingegangen" ? "gelesen" : undefined }, "Gespeichert. Der Kunde sieht den Satz jetzt unter Vorgänge.")}>{busy && woKnopf === "notiz" ? "Wird gespeichert …" : "Für den Kunden speichern"}</button>
                  {/* „Brief erledigt“: derselbe Aufruf wie bisher (stand 'erledigt' an …/notiz). Der Server liest „stand“ dort nicht —
                      darum sagt die Rückmeldung jetzt, was wirklich passiert (vorher: „Brief als erledigt markiert.“). Offen für Justin. */}
                  {istBrief && v.stand !== "erledigt" && <button type="button" className="on-leise-knopf" disabled={busy} onClick={() => void post("notiz", { textFuerKunden: notiz.trim() || null, stand: "erledigt" }, "Gespeichert. Der Kunde sieht deinen Satz jetzt unter Vorgänge. Der Stand des Briefs bleibt, wie er ist.", "notiz-erledigt")}>{busy && woKnopf === "notiz-erledigt" ? "Wird gespeichert …" : "Brief erledigt"}</button>}
                </div>
                {warumNotiz && <p className="r-sonstige-warum" aria-live="polite">{warumNotiz}</p>}
                {istBrief && v.stand !== "erledigt" && <p className="r-sonstige-tipp"><i className="on-punkt-farbe still" aria-hidden="true" /><span>„Brief erledigt“ speichert deinen Satz für den Kunden. Den Stand des Briefs ändert das System dabei noch nicht.</span></p>}
              </div>
            </section>
          )}

          {erste === "ruhe" && (
            <section className="on-karte r-sonstige-schritt r-sonstige-ruhe" aria-labelledby="r-sonstige-h-ruhe" style={{ ["--i" as any]: 2 }}>
              <header className="r-sonstige-schritt-kopf">
                {auge("ruhe")}
                <h2 id="r-sonstige-h-ruhe">Gerade ist hier nichts zu tun.</h2>
              </header>
              {rueck(true)}
              <div className={`${RG.form} r-sonstige-ruhe-text`}>
                <p>{NICHTS_ZU_TUN[v.stand] ?? "Für diesen Stand gibt es hier keinen Handgriff. Den Zusammenhang findest du in der Akte des Kunden."}</p>
                <Link href={akte} className="on-leise-knopf">Akte des Kunden öffnen</Link>
              </div>
            </section>
          )}

          {v.schreibenHtml && (
            <section className="on-karte r-sonstige-papier-karte" aria-labelledby="r-sonstige-h-papier" style={{ ["--i" as any]: 4 }}>
              <div className="on-karte-kopf">
                <div><h2 id="r-sonstige-h-papier">Das Schreiben des Kunden</h2><p>So geht es an die Stelle. Als PDF liegt es unter „Dokumente“.</p></div>
              </div>
              <div className="r-sonstige-papier" tabIndex={0} aria-label="Das Schreiben des Kunden (zum Lesen rollen)" dangerouslySetInnerHTML={{ __html: v.schreibenHtml }} />
            </section>
          )}
        </div>

        <aside className="r-sonstige-vg-akte" aria-label="Dokumente und Verlauf">
          <section className="on-karte r-sonstige-doks-karte" aria-labelledby="r-sonstige-h-doks" style={{ ["--i" as any]: 3 }}>
            <div className="on-karte-kopf">
              <div><h2 id="r-sonstige-h-doks">Dokumente</h2><p>Öffnet als PDF in einem neuen Tab.</p></div>
              <span className="on-karte-zahl">{v.dokumente.length}</span>
            </div>
            <ul className={`${RG.liste} r-sonstige-doks`}>
              {v.dokumente.length ? v.dokumente.map((d) => (
                <li key={d.id}>
                  <a className="r-sonstige-dok" href={`/api/fiaon/agent/app/dokument/${d.id}`} target="_blank" rel="noopener noreferrer" title={`${d.dateiname} in einem neuen Tab öffnen`}>
                    <span className="r-sonstige-dok-zeichen"><Zeichen d={DOKUMENT} groesse={18} /></span>
                    <span className="r-sonstige-dok-text"><b>{DOK_NAME[d.art] ?? d.art}</b><small>{d.dateiname}</small></span>
                    <span className="r-sonstige-dok-meta">{[d.am, dateiGroesse(d.bytes)].filter(Boolean).join(" · ")}<span className="r-sonstige-dok-auf">Öffnen <Zeichen d={EXTERN} groesse={13} /></span></span>
                  </a>
                </li>
              )) : <li className="r-sonstige-doks-leer">Noch keine Dokumente. Sobald der Kunde unterschreibt oder etwas hochlädt, liegt es hier.</li>}
            </ul>
          </section>

          <section className="on-karte r-sonstige-zeit-karte" aria-labelledby="r-sonstige-h-zeit" style={{ ["--i" as any]: 4 }}>
            <div className="on-karte-kopf">
              <div><h2 id="r-sonstige-h-zeit">Verlauf</h2><p>Dieselbe Zeitleiste, die der Kunde sieht.</p></div>
            </div>
            <ol className={`${RG.zeit} r-sonstige-zeit`}>
              {v.zeitleiste.length ? v.zeitleiste.map((e, i) => (
                <li key={i} style={{ ["--i" as any]: Math.min(i, 12) }}>
                  <i className="r-sonstige-zeit-punkt" aria-hidden="true" />
                  <div className="r-sonstige-zeit-text">
                    <b>{e.text || e.art}</b>
                    {e.textFuerKunden && <small className="r-sonstige-zeit-kunde">Für den Kunden: „{e.textFuerKunden}“</small>}
                    {e.agentName && <small>{e.agentName}</small>}
                  </div>
                  <time title={e.am ?? undefined}>{zeitKurz(e.am)}</time>
                </li>
              )) : <li className="r-sonstige-zeit-leer">Noch kein Eintrag.</li>}
            </ol>
          </section>
        </aside>
      </div>

      <Rundgang raum="appvorgang" titel={RUNDGAENGE.appVorgang.titel} schritte={RUNDGAENGE.appVorgang.schritte} />
    </Seite>
  );
}

/** „So liest es der Kunde“ — der Satz genau so, wie er unter „Vorgänge“ erscheint. */
function Kundensicht({ text }: { text: string }) {
  return (
    <div className="r-sonstige-kundensicht">
      <span>So liest es der Kunde unter „Vorgänge“</span>
      <p>{text}</p>
    </div>
  );
}

function LadeBild() {
  return (
    <Seite className="r-sonstige r-sonstige-vg">
      <div className="r-sonstige-vg-lade" aria-busy="true" aria-label="Der Vorgang wird geladen">
        <div className="on-skelett r-sonstige-lade-kopf" />
        <div className="r-sonstige-lade-reihe">{[0, 1, 2, 3].map((i) => <div key={i} className="on-skelett" />)}</div>
        <div className="r-sonstige-lade-reihe zwei"><div className="on-skelett gross" /><div className="on-skelett gross" /></div>
      </div>
    </Seite>
  );
}

/** Der Vorgang lässt sich nicht öffnen: was los ist, was man tun kann — und „Nochmal laden“ (derselbe Aufruf). */
function LadeFehler({ text, nochmal, laedt }: { text: string; nochmal: () => void; laedt?: boolean }) {
  const erklaerung = /jemand anderem betreut/.test(text)
    ? "Nur wer den Kunden betreut (und die Leitung), darf diesen Vorgang bearbeiten. Frag im Team nach, wenn du ihn übernehmen sollst."
    : /In der Ansicht/.test(text)
      ? "Du siehst das Office gerade mit den Augen einer anderen Person. In dieser Ansicht lässt sich ein Vorgang nicht öffnen – beende die Ansicht und öffne ihn noch einmal."
      : /gibt es nicht|Kein Vorgang/.test(text)
        ? "Vielleicht ist der Link alt oder unvollständig. Öffne den Vorgang über den Auftrag in Tasks oder über die Akte des Kunden."
        : "Meist ist nur die Verbindung kurz weg. Lade den Vorgang noch einmal.";
  return (
    <Seite className="r-sonstige r-sonstige-vg">
      <Seitenkopf auge="Vorgang aus dem Kundenbereich" titel="Dieser Vorgang lässt sich nicht öffnen." unter={text} />
      <div className="r-sonstige-ladefehler" role="alert">
        <div>
          <b>Was jetzt?</b>
          <p>{erklaerung}</p>
        </div>
        <div className="r-sonstige-ladefehler-tun">
          <button type="button" className="on-knopf" onClick={nochmal} aria-disabled={laedt || undefined} aria-busy={laedt || undefined}>{laedt ? "Lädt …" : "Nochmal laden"}</button>
          <Link href="/agent/aufgaben" className="on-leise-knopf">Zu den Aufgaben</Link>
        </div>
      </div>
    </Seite>
  );
}

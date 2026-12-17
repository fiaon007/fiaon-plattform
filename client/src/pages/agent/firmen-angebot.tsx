// ═══════════════════════════════════════════════════════════════════════════
// RAUM FIRMEN — „PERSÖNLICHES ANGEBOT ERSTELLEN“ (Register E-578, 17.12.2026)
//
// Justin (Meeting 16.12.2026): Daniel erzeugt per Klick einen direkten Angebotslink nach seinen Angaben — statt des
// Honorarrechner-Links ein persönliches Kapital-Angebot (Fassung C) — seit E-584 (17.12.2026) mit Prüfung VOR dem Auftrag (Knopf
// „Prüfung starten“, Unterschrift erst nach Justins Freigabe; vorher: Prüfvorbehalt mit sofortiger Unterschrift). Die Klappe an der Anruf-Karte:
// Rahmen von/bis/vorgewählt (Raster wie der Honorarrechner, Euro nur zur Info), Bundesstaat, Kontakt aus der Karte (änderbar).
// Danach: Link, „Link kopieren“, „Seite öffnen“ und die fertigen Sätze für WhatsApp und Mail (gesiezt). Das System schickt
// dem Kunden NICHTS — Daniel schickt den Link selbst. Server: POST /api/fiaon/agent/firmen/:id/angebot (fiaon-firmen.ts).
// Office-Stil E-567: kein Blau — Weiß, Grau, Graphit; Farbe nur als kleiner Punkt. Mobil: eine Spalte, Knöpfe ≥ 44 px.
// ═══════════════════════════════════════════════════════════════════════════
import { useState } from "react";
import {
  officeAngebotEuro, officeAngebotLandAusKarte, officeAngebotNameTeilen, OFFICE_ANGEBOT_LAENDER, OFFICE_ANGEBOT_STAAT_VORGABE,
  type OfficeAngebotFeld, type OfficeAngebotKopie,
} from "@shared/fiaon-global-angebot-office";
import { verkaufUsd } from "@shared/fiaon-global-verkauf";

/** Was GET /agent/firmen/angebot/einstellung liefert (darf:false = Knopf ausblenden). */
export interface AngebotEinstellung {
  darf: boolean;
  ansicht?: boolean;
  gesperrt?: string | null;
  maxUsd?: number;
  stopps?: number[];
  vorschlag?: { vonUsd: number; bisUsd: number; gewaehltUsd: number };
  kursUsdJeEur?: number;
  kursDatum?: string;
  staaten?: string[];
  gueltigTage?: number;
}
interface Ergebnis { neu: boolean; ref: string; link: string; gueltigBis: string; hinweis: string; kopie: OfficeAngebotKopie }

const tagDe = (iso: string | undefined) => (iso && /^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

export function FirmenAngebot({ firma, land, einst, sag, nachher }: {
  firma: { id: number; ansprechpartner?: string | null; email?: string | null; telefon?: string | null };
  /** Das Land der Karte (Anfrage → Vorwahl → Mail-Endung, wie die Info-Mail) — nur ein Vorschlag. */
  land: string | null;
  einst: AngebotEinstellung;
  sag: (t: string) => void;
  /** Nach dem Anlegen: Karte und Verlauf neu laden. */
  nachher: () => void;
}) {
  const stopps = einst.stopps ?? [];
  const v = einst.vorschlag ?? { vonUsd: stopps[0] ?? 0, bisUsd: stopps[stopps.length - 1] ?? 0, gewaehltUsd: stopps[0] ?? 0 };
  const kurs = einst.kursUsdJeEur ?? 1;
  const name = officeAngebotNameTeilen(firma.ansprechpartner);
  const [von, setVon] = useState(v.vonUsd);
  const [bis, setBis] = useState(v.bisUsd);
  const [gewaehlt, setGewaehlt] = useState(v.gewaehltUsd);
  const [staat, setStaat] = useState(OFFICE_ANGEBOT_STAAT_VORGABE);
  const [anrede, setAnrede] = useState<"Herr" | "Frau" | "">("");
  const [vorname, setVorname] = useState(name.vorname);
  const [nachname, setNachname] = useState(name.nachname);
  const [email, setEmail] = useState(String(firma.email ?? "").trim());
  const [telefon, setTelefon] = useState(String(firma.telefon ?? "").trim());
  const [wohnsitz, setWohnsitz] = useState<string>(officeAngebotLandAusKarte(land));
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<{ feld: OfficeAngebotFeld | null; text: string } | null>(null);
  const [erg, setErg] = useState<Ergebnis | null>(null);

  // „von“ und „bis“ halten „vorgewählt“ immer dazwischen — die Liste bleibt das Raster des Honorarrechners.
  const vonWaehlen = (u: number) => { setVon(u); if (bis <= u) setBis(stopps.find((x) => x > u) ?? u); if (gewaehlt < u) setGewaehlt(u); };
  const bisWaehlen = (u: number) => { setBis(u); if (von >= u) setVon([...stopps].reverse().find((x) => x < u) ?? u); if (gewaehlt > u) setGewaehlt(u); };
  const zwischen = stopps.filter((u) => u >= von && u <= bis);
  const eVon = officeAngebotEuro(von, kurs); const eBis = officeAngebotEuro(bis, kurs); const eG = officeAngebotEuro(gewaehlt, kurs);
  const gesperrt = einst.ansicht ? "In der Ansicht lässt sich nichts anlegen." : einst.gesperrt || null;

  const anlegen = async () => {
    setFehler(null); setLaeuft(true);
    try {
      const res = await fetch(`/api/fiaon/agent/firmen/${firma.id}/angebot`, {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vonUsd: von, bisUsd: bis, gewaehltUsd: gewaehlt, bundesstaat: staat, anrede, vorname, nachname, email, telefon, land: wohnsitz }),
      });
      const j = await res.json().catch(() => null);
      if (!res.ok || !j?.ok) {
        const feld = (j?.feld ?? null) as OfficeAngebotFeld | null;
        setFehler({ feld, text: j?.error || "Das Angebot ist NICHT angelegt. Bitte noch einmal versuchen." });
        if (feld) document.getElementById(`fk-pa-${feld}`)?.focus();
        return;
      }
      setErg(j as Ergebnis);
      nachher();
    } catch {
      setFehler({ feld: null, text: "Keine Verbindung — das Angebot ist NICHT angelegt. Bitte noch einmal versuchen." });
    } finally { setLaeuft(false); }
  };

  const kopieren = async (text: string, was: string) => {
    try { await navigator.clipboard.writeText(text); sag(`${was} kopiert.`); }
    catch { sag(`Kopieren nicht möglich — bitte von Hand markieren: ${text.slice(0, 200)}`); }
  };
  const feldFalsch = (f: OfficeAngebotFeld) => (fehler?.feld === f ? { "aria-invalid": true as const } : {});

  if (erg) {
    const mail = `Betreff: ${erg.kopie.mailBetreff}\n\n${erg.kopie.mailText}`;
    return (
      <div className="fk-pa" aria-label="Persönliches Angebot" data-fiaon="firmen-angebot">
        <header>
          <b>{erg.neu ? "Angebot ist angelegt" : "Angebot war schon da"}</b>
          <small>{erg.ref} · gültig bis {tagDe(erg.gueltigBis)}</small>
        </header>
        <p className={`fk-pa-stand${erg.neu ? " gut" : ""}`} role="status">{erg.hinweis}</p>
        <code className="fk-pa-link">{erg.link}</code>
        <div className="fk-pa-knoepfe">
          <button type="button" className="fk-pa-los" onClick={() => void kopieren(erg.link, "Link")}>Link kopieren</button>
          <a className="fk-pa-zweit" href={erg.link} target="_blank" rel="noopener noreferrer">Seite öffnen</a>
          <button type="button" className="fk-pa-zweit" onClick={() => void kopieren(erg.kopie.whatsapp, "WhatsApp-Text")}>WhatsApp-Text kopieren</button>
          <button type="button" className="fk-pa-zweit" onClick={() => void kopieren(mail, "Mail-Text mit Betreff")}>Mail-Text kopieren</button>
        </div>
        <pre className="fk-pa-text" aria-label="WhatsApp-Text">{erg.kopie.whatsapp}</pre>
        <p className="fk-pa-leise">Der Kunde klickt auf seiner Seite „Prüfung starten“ — das kostet ihn nichts und bindet ihn nicht. Justin prüft und gibt frei; danach unterschreibt der Kunde auf derselben Seite, und der Vertrag steht.</p>
      </div>
    );
  }

  return (
    <div className="fk-pa" aria-label="Persönliches Angebot" data-fiaon="firmen-angebot">
      <header>
        <b>Persönliches Angebot</b>
        <small>Kapital-Angebot mit „Prüfung starten“, gültig {einst.gueltigTage ?? 7} Tage. Es geht keine Mail raus — du schickst den Link.</small>
      </header>
      {gesperrt && <p className="fk-pa-fehler" role="alert">{gesperrt}</p>}

      <div className="fk-pa-rahmen" role="group" aria-label="Kapitalrahmen in US-Dollar">
        <label>Rahmen von
          <select id="fk-pa-rahmen" value={von} onChange={(e) => vonWaehlen(Number(e.target.value))} {...feldFalsch("rahmen")}>
            {stopps.slice(0, -1).map((u) => <option key={u} value={u}>{verkaufUsd(u)}</option>)}
          </select>
        </label>
        <label>bis
          <select value={bis} onChange={(e) => bisWaehlen(Number(e.target.value))}>
            {stopps.filter((u) => u > von).map((u) => <option key={u} value={u}>{verkaufUsd(u)}</option>)}
          </select>
        </label>
        <label>vorgewählt
          <select value={gewaehlt} onChange={(e) => setGewaehlt(Number(e.target.value))}>
            {zwischen.map((u) => <option key={u} value={u}>{verkaufUsd(u)}</option>)}
          </select>
        </label>
      </div>
      <p className="fk-pa-leise">
        Zur Info: ≈ {eVon.rahmenEur} bis {eBis.rahmenEur} · vorgewählt ≈ {eG.rahmenEur}, Erfolgshonorar dort {eG.erfolgEur}
        {einst.kursDatum ? ` (Kurs ${String(kurs).replace(".", ",")} vom ${tagDe(einst.kursDatum)})` : ""}. Der Kunde stellt den Rahmen auf seiner Seite selbst ein.
      </p>

      <div className="fk-pa-wahl" role="group" aria-label="Bundesstaat">
        {(einst.staaten ?? [OFFICE_ANGEBOT_STAAT_VORGABE]).map((s) => (
          <button key={s} type="button" id={s === staat ? "fk-pa-bundesstaat" : undefined} aria-pressed={staat === s} onClick={() => setStaat(s)}>
            {s}{s === OFFICE_ANGEBOT_STAAT_VORGABE ? " · Standard" : ""}
          </button>
        ))}
      </div>

      <div className="fk-pa-wahl" role="group" aria-label="Anrede">
        {(["Herr", "Frau", ""] as const).map((a) => (
          <button key={a || "ohne"} type="button" aria-pressed={anrede === a} onClick={() => setAnrede(a)}>{a || "ohne Anrede"}</button>
        ))}
      </div>
      <div className="fk-pa-felder">
        <label>Vorname<input id="fk-pa-vorname" value={vorname} onChange={(e) => setVorname(e.target.value)} autoComplete="off" {...feldFalsch("vorname")} /></label>
        <label>Nachname<input id="fk-pa-nachname" value={nachname} onChange={(e) => setNachname(e.target.value)} autoComplete="off" {...feldFalsch("nachname")} /></label>
        <label>E-Mail<input id="fk-pa-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" {...feldFalsch("email")} /></label>
        <label>Telefon<input id="fk-pa-telefon" type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} autoComplete="off" {...feldFalsch("telefon")} /></label>
      </div>
      <div className="fk-pa-wahl" role="group" aria-label="Wohnsitz">
        {OFFICE_ANGEBOT_LAENDER.map((l, i) => (
          <button key={l.kz} type="button" id={i === 0 ? "fk-pa-land" : undefined} aria-pressed={wohnsitz === l.kz} onClick={() => setWohnsitz(l.kz)} {...feldFalsch("land")}>{l.name}</button>
        ))}
      </div>
      <p className="fk-pa-leise">{wohnsitz ? "Geburtsdatum und Anschrift trägt der Kunde auf seiner Seite selbst ein." : "Wohnsitz noch unklar — erst fragen. Ein anderes Land: Justin legt das Angebot persönlich an."}</p>

      {fehler && <p className="fk-pa-fehler" role="alert">{fehler.text}</p>}
      <button type="button" className="fk-pa-los" disabled={laeuft || !!gesperrt || !wohnsitz} onClick={() => void anlegen()}>
        {laeuft ? "Lege an …" : `Angebot erstellen · ${verkaufUsd(von)} bis ${verkaufUsd(bis)}`}
      </button>
    </div>
  );
}

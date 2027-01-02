// ═══════════════════════════════════════════════════════════════════════════
// /unterlagen/:token — UNTERLAGEN HOCHLADEN OHNE ANMELDUNG (E-IT-D, 08.10.2026, 4c)
//
// Der Link kommt per Mail (oder im offenen WhatsApp-Fenster) aus der Akte: signiert, 14 Tage gültig, mehrfach nutzbar, NUR für die
// angeforderten Unterlagen. Die Seite zeigt nie Inhalte vorhandener Dokumente, nur was vorliegt und was fehlt. Kamera oder Dateiauswahl,
// mehrere Dateien je Unterlage. Hinzufügen statt Ersetzen: Was hochgeladen wird, legt der Server zu den vorhandenen Unterlagen
// (server/lib/fiaon-unterlagen-link.ts).
// E-699 (02.01.2027): im gemeinsamen Rahmen „Eingang“. Dazu drei Hilfen, die vorher fehlten: ein kleines Vorschaubild je Foto (sind alle
// vier Ecken drauf?), der Fortschritt beim Senden und ein Hinweis zu großen Dateien, bevor sie verschickt werden.
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState } from "react";
import { useRoute } from "wouter";
import Eingang from "@/components/zugang/Eingang";
import { feinstrich } from "@/lib/feinstrich";
import "@/styles/unterlagen-link.css";

interface Art { art: string; titel: string; anleitung: string; stand: "liegt_vor" | "fehlt" | "wird_geprueft" | "bitte_neu"; satz: string }
interface Lage { ok: boolean; vorname: string | null; gueltigBis: string; maxMb: number; maxDateien: number; maxGesamtMb?: number; arten: Art[]; error?: string; code?: string }

const STAND: Record<Art["stand"], string> = { liegt_vor: "Liegt vor", fehlt: "Fehlt noch", wird_geprueft: "Wird geprüft", bitte_neu: "Bitte ergänzen" };
const RECHT = [["/datenschutz#unterlagen", "Datenschutz"], ["/impressum", "Impressum"]] as const;
const groesse = (b: number) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toLocaleString("de-DE", { maximumFractionDigits: 1 })} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

/** Haken, Punkt, Plus oder leerer Ring: der Stand auf einen Blick, das Wort steht daneben. */
function Zeichen({ stand }: { stand: Art["stand"] }) {
  return (
    <svg className="unt-zeichen" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" strokeDasharray={stand === "fehlt" ? "3 3.6" : undefined} />
      {stand === "liegt_vor" && <path d="m7.5 12.4 3 3 6-6.6" />}
      {stand === "wird_geprueft" && <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />}
      {stand === "bitte_neu" && <path d="M12 7.8v8.4M7.8 12h8.4" />}
    </svg>
  );
}

// Eins nach dem anderen und gleich verkleinert: Zwanzig Handyfotos auf einmal wären für ein älteres Telefon zu viel Speicher.
let reihe: Promise<unknown> = Promise.resolve();
function verkleinern(datei: File): Promise<string | null> {
  const naechstes = reihe.then(() => new Promise<string | null>((fertig) => {
    const url = URL.createObjectURL(datei); const bild = new Image();
    const ende = (x: string | null) => { URL.revokeObjectURL(url); fertig(x); };
    bild.onerror = () => ende(null);
    bild.onload = () => {
      try {
        const k = document.createElement("canvas"); const mass = Math.max(112 / bild.naturalWidth, 112 / bild.naturalHeight);
        k.width = 112; k.height = 112;
        k.getContext("2d")!.drawImage(bild, (112 - bild.naturalWidth * mass) / 2, (112 - bild.naturalHeight * mass) / 2, bild.naturalWidth * mass, bild.naturalHeight * mass);
        ende(k.toDataURL("image/jpeg", 0.8));
      } catch { ende(null); }
    };
    bild.src = url;
  }));
  reihe = naechstes.catch(() => null);
  return naechstes;
}
function Vorschau({ datei }: { datei: File }) {
  const [bild, setBild] = useState<string | null>(null);
  useEffect(() => {
    if (!/^image\/(jpeg|png)$/.test(datei.type)) return;
    let an = true;
    void verkleinern(datei).then((x) => { if (an) setBild(x); });
    return () => { an = false; };
  }, [datei]);
  return <span className="unt-vorschau" aria-hidden="true">{bild ? <img src={bild} alt="" width={56} height={56} /> : (datei.name.split(".").pop() || "Datei").slice(0, 4).toUpperCase()}</span>;
}

/** Wie fetch, aber mit Fortschritt: Fotos vom Handy sind oft eine halbe Minute unterwegs. */
function hochschicken(adresse: string, daten: FormData, fortschritt: (anteil: number) => void): Promise<any> {
  return new Promise((fertig) => {
    const x = new XMLHttpRequest(); x.open("POST", adresse);
    x.upload.onprogress = (e) => { if (e.lengthComputable) fortschritt(e.loaded / e.total); };
    x.onload = () => { try { fertig(JSON.parse(x.responseText)); } catch { fertig(null); } };
    x.onerror = x.onabort = x.ontimeout = () => fertig(null);
    x.send(daten);
  });
}

/** Der Satz zum Stand, ohne die Worte zu wiederholen, die schon neben dem Namen stehen („Fehlt noch“, „Liegt vor“). */
const standSatz = (art: Art) => art.satz.trim().replace(/^Fehlt noch\.?$/, "").replace(/^Liegt vor \(seit ([^)]+)\)\.\s*/, "Seit $1. ").replace(/^Liegt vor\.\s*/, "");
/** Lange Dateinamen brechen an ihren Trennzeichen um, nie mitten in der Endung. */
const umbruch = (name: string) => name.replace(/([_\-])(?=.)/g, "$1\u200b").replace(/\.(?=[^.]{1,5}$)/, "\u2060.\u2060");

function Feld({ art, maxDateien, maxMb, dateien, setDateien, gesperrt }: { art: Art; maxDateien: number; maxMb: number; dateien: File[]; setDateien: (f: File[]) => void; gesperrt: boolean }) {
  const eingabe = useRef<HTMLInputElement>(null);
  const [drueber, setDrueber] = useState(false);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const voll = dateien.length >= maxDateien;
  // Liegt die Unterlage schon vor, ist der Weg zum Ergänzen nur ein leiser Verweis: Der Blick geht dorthin, wo noch etwas fehlt.
  const ruhig = (art.stand === "liegt_vor" || art.stand === "wird_geprueft") && !dateien.length;
  const knopf = dateien.length ? "Weitere Datei wählen" : ruhig ? "Etwas ergänzen" : "Datei oder Foto wählen";
  const dazu = (neu: File[]) => {
    const gross = neu.filter((f) => f.size > maxMb * 1024 * 1024); const passt = neu.filter((f) => f.size <= maxMb * 1024 * 1024);
    setHinweis(gross.length ? `„${gross[0].name}“ ist größer als ${maxMb} MB. Bitte fotografieren Sie die Seite noch einmal oder wählen Sie eine kleinere PDF-Datei.`
      : dateien.length + passt.length > maxDateien ? `Höchstens ${maxDateien} Dateien je Unterlage. Die übrigen sind nicht dabei.` : null);
    setDateien([...dateien, ...passt].slice(0, maxDateien));
  };
  return (
    <section className="unt-art" data-stand={art.stand} data-drueber={drueber || undefined}
      onDragOver={(e) => { if (gesperrt || voll) return; e.preventDefault(); setDrueber(true); }} onDragLeave={() => setDrueber(false)}
      onDrop={(e) => { e.preventDefault(); setDrueber(false); if (!gesperrt && !voll) dazu(Array.from(e.dataTransfer.files)); }}>
      <Zeichen stand={art.stand} />
      <div className="unt-text">
        <h2>{art.titel} <span>{STAND[art.stand] ?? STAND.fehlt}</span></h2>
        {standSatz(art) && <p>{feinstrich(standSatz(art))}</p>}
        <p>{feinstrich(art.anleitung)}</p>
      </div>
      <div className={ruhig ? "unt-tun ruhig" : "unt-tun"}>
        <input ref={eingabe} type="file" multiple hidden accept="application/pdf,image/jpeg,image/png"
          onChange={(e) => { const neu = Array.from(e.target.files ?? []); e.target.value = ""; dazu(neu); }} />
        <button type="button" className={ruhig ? "ein-text" : "ein-knopf zweit"} disabled={gesperrt || voll} onClick={() => eingabe.current?.click()} aria-label={`${art.titel}: ${knopf}`}>{knopf}</button>
        {!ruhig && <small>oder hierher ziehen</small>}
      </div>
      {hinweis && <p className="ein-meldung fehler unt-breit" role="alert">{hinweis}</p>}
      {dateien.length > 0 && (
        <ul className="unt-dateien unt-breit">
          {dateien.map((f, i) => (
            <li key={`${f.name}-${f.size}-${f.lastModified}-${i}`}>
              <Vorschau datei={f} />
              <span><b>{umbruch(f.name)}</b><small>{groesse(f.size)}</small></span>
              <button type="button" className="ein-text" disabled={gesperrt} onClick={() => { setHinweis(null); setDateien(dateien.filter((_, j) => j !== i)); }} aria-label={`${f.name} entfernen`}>Entfernen</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function UnterlagenLinkPage() {
  const [, params] = useRoute("/unterlagen/:token");
  const token = params?.token ?? "";
  const [lage, setLage] = useState<Lage | null>(null);
  const [fehler, setFehler] = useState<{ text: string; code?: string } | null>(null);
  const [dateien, setDateien] = useState<Record<string, File[]>>({});
  const [laeuft, setLaeuft] = useState(false);
  const [anteil, setAnteil] = useState(0);
  const [meldung, setMeldung] = useState<{ text: string; gut: boolean } | null>(null);
  const [neuGesendet, setNeuGesendet] = useState<string | null>(null);

  const laden = useCallback(async () => {
    const r = await fetch(`/api/fiaon/unterlagen/${encodeURIComponent(token)}`).catch(() => null);
    const j = await r?.json().catch(() => null);
    if (j?.ok) { setLage(j); setFehler(null); } else setFehler({ text: j?.error || "Die Seite lässt sich gerade nicht laden.", code: j?.code });
  }, [token]);
  useEffect(() => {
    const robots = document.createElement("meta"); robots.name = "robots"; robots.content = "noindex"; document.head.appendChild(robots);
    void laden();
    return () => { robots.remove(); };
  }, [laden]);

  const gewaehlt = Object.values(dateien).reduce((n, l) => n + l.length, 0);
  const hochladen = async () => {
    if (!gewaehlt || !lage) return;
    // Obergrenze je Sendung (Server: 413) — vorher sagen, statt 100 MB umsonst zu schicken.
    const bytes = Object.values(dateien).reduce((n, l) => n + l.reduce((m, f) => m + f.size, 0), 0);
    if (lage.maxGesamtMb && bytes > lage.maxGesamtMb * 1024 * 1024) {
      setMeldung({ text: `Das sind zusammen mehr als ${lage.maxGesamtMb} MB. Bitte laden Sie die Dateien in mehreren Schritten hoch oder nur die Seiten, die noch fehlen.`, gut: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setLaeuft(true); setAnteil(0); setMeldung(null);
    const fd = new FormData();
    for (const a of lage.arten) for (const f of dateien[a.art] ?? []) fd.append(a.art, f, f.name);
    const j = await hochschicken(`/api/fiaon/unterlagen/${encodeURIComponent(token)}/hochladen`, fd, setAnteil);
    setLaeuft(false);
    if (j?.arten) setLage({ ...lage, arten: j.arten });
    // Angenommene Arten aus der Auswahl nehmen — auch beim Teilfehler, sonst hinge der zweite
    // Versuch den schon angenommenen Ausweis noch einmal an (Gegenprüfung 08.10.).
    if (Array.isArray(j?.ergebnisse)) {
      setDateien((d) => { const n = { ...d }; for (const e of j.ergebnisse) if (e?.ok) delete n[e.art]; return n; });
    }
    if (j?.ok) { setDateien({}); setMeldung({ text: j.meldung || "Vielen Dank, Ihre Unterlagen sind angekommen.", gut: true }); }
    else if (Array.isArray(j?.ergebnisse) && j.ergebnisse.some((e: any) => e?.ok)) {
      setMeldung({ text: `${j.ergebnisse.filter((e: any) => e?.ok).map((e: any) => e.meldung).join(" ")} ${j.error || ""}`.trim(), gut: false });
    }
    else setMeldung({ text: j?.error || "Das Hochladen hat nicht geklappt. Bitte versuchen Sie es noch einmal.", gut: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const neuAnfordern = async () => {
    const r = await fetch(`/api/fiaon/unterlagen/${encodeURIComponent(token)}/neu`, { method: "POST" }).catch(() => null);
    const j = await r?.json().catch(() => null);
    setNeuGesendet(j?.meldung || j?.error || "Bitte versuchen Sie es später noch einmal.");
  };

  const fehlt = lage?.arten.some((a) => a.stand === "fehlt" || a.stand === "bitte_neu");
  return (
    <Eingang breit={!fehler} titel="Unterlagen hochladen · FIAON" bild="mappe" recht={RECHT} sicher="Verschlüsselt übertragen, nur für Ihre Akte bei FIAON" klasse="unt">
      {!lage && !fehler && <h1 role="status">Einen Moment</h1>}

      {fehler && (
        <div className="ein-schritt">
          <h1>{fehler.code === "abgelaufen" ? "Dieser Link ist abgelaufen" : fehler.code === "widerrufen" || fehler.code === "zurueckgezogen" ? "Dieser Link gilt nicht mehr" : fehler.code ? "Dieser Link funktioniert nicht" : "Das hat gerade nicht geklappt"}</h1>
          <p className="ein-lead">{feinstrich(fehler.text)}</p>
          <div className="ein-form">
            {fehler.code === "abgelaufen" && !neuGesendet && <button type="button" className="ein-knopf" onClick={() => void neuAnfordern()}>Neuen Link anfordern</button>}
            {!fehler.code && <button type="button" className="ein-knopf" onClick={() => void laden()}>Noch einmal versuchen</button>}
            {neuGesendet && <p className="ein-meldung gut" role="status">{feinstrich(neuGesendet)}</p>}
          </div>
        </div>
      )}

      {lage && (
        <>
          <h1>{fehlt ? <>Guten Tag{lage.vorname ? ` ${lage.vorname}` : ""},<br />bitte laden Sie hier Ihre Unterlagen hoch</> : <>Vielen Dank{lage.vorname ? `, ${lage.vorname}` : ""}<br />Im Moment fehlt nichts</>}</h1>
          <p className="ein-lead">Ohne Anmeldung, als PDF oder Foto. Gut lesbar, alle vier Ecken im Bild. Was Sie hochladen, legen wir zu Ihren bisherigen Unterlagen.</p>

          {meldung && <div role="status" className={`ein-meldung unt-meldung ${meldung.gut ? "gut" : "fehler"}`}><p>{feinstrich(meldung.text)}</p></div>}

          <div className="unt-liste">
            {lage.arten.map((a) => (
              <Feld key={a.art} art={a} maxDateien={lage.maxDateien} maxMb={lage.maxMb} dateien={dateien[a.art] ?? []} gesperrt={laeuft}
                setDateien={(l) => setDateien((d) => ({ ...d, [a.art]: l }))} />
            ))}
          </div>

          <div className="unt-senden" data-da={gewaehlt > 0 || undefined}>
            <button type="button" className="ein-knopf" disabled={!gewaehlt || laeuft} onClick={() => void hochladen()}>
              {laeuft ? (anteil < 1 ? `Wird hochgeladen, ${Math.round(anteil * 100)} %` : "Wird geprüft …") : gewaehlt ? `${gewaehlt} Datei${gewaehlt === 1 ? "" : "en"} hochladen` : "Bitte zuerst Dateien wählen"}
            </button>
            {laeuft && <i className="unt-balken" role="progressbar" aria-label="Hochladen" aria-valuenow={Math.round(anteil * 100)} aria-valuemin={0} aria-valuemax={100}><b style={{ transform: `scaleX(${anteil})` }} /></i>}
          </div>

          <div className="unt-klein">
            <p>Dieser Link gilt bis {new Date(lage.gueltigBis).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" })} und lässt sich mehrfach nutzen. Höchstens {lage.maxDateien} Dateien je Unterlage, je Datei höchstens {lage.maxMb} MB.</p>
            <p>
              Ihre Unterlagen werden verschlüsselt übertragen und nur für Ihre Akte bei FIAON verwendet. Kontoauszüge und Bonitätsauskünfte liest ein
              KI-Dienstleister in unserem Auftrag (Anthropic oder OpenAI, USA), damit wir Ihre Buchungen auswerten können; Ausweisfotos gehen an keine KI.
            </p>
            <p>Fragen? Antworten Sie einfach auf die E-Mail, mit der Sie diesen Link bekommen haben.</p>
          </div>
        </>
      )}
    </Eingang>
  );
}

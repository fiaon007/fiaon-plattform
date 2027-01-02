// ═══════════════════════════════════════════════════════════════════════════
// DER ÜBERWEISUNGSZETTEL (E-699, 02.01.2027) — ein Zettel für beide Zahlungsseiten
//
// Helles Papier: oben der GiroCode, darunter fünf Zeilen zum Kopieren, unten hervorgehoben der Verwendungszweck. Was schon kopiert ist,
// behält seinen Haken: Wer zwischen Banking-App und Seite wechselt, sieht sofort, welche Zeile noch fehlt.
// Dazu die Bausteine, die beide Seiten teilen: die Schritte (am Telefon „speichern und hochladen“, am Rechner „mit dem Handy scannen“),
// der Knopf „Ich habe die Überweisung getätigt“ und die zwei ruhigen Absätze. Stil: styles/zahlung.css (#zahlung).
// Worte nur aus i18n/zahlung.ts, Bankdaten nur aus dem Auftrag (shared/fiaon-bank.ts).
// ═══════════════════════════════════════════════════════════════════════════
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { buildEpcQrPayload } from "@/lib/epc-qr";
import { BANK } from "@shared/fiaon-bank";
import type { ZahlungWorte } from "@/i18n/zahlung";
import type { PaymentOrder } from "./typen";

/** Ein gezeichneter Haken. Er zieht sich auf, wenn er erscheint. */
export function Haken({ klasse = "" }: { klasse?: string }) {
  return <svg className={`ubw-haken ${klasse}`.trim()} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path pathLength={1} d="m5 12.6 4.6 4.6L19 7.4" /></svg>;
}

async function inDieZwischenablage(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* älterer Browser oder keine Erlaubnis */ }
  try {
    const feld = document.createElement("textarea");
    feld.value = text; feld.style.position = "fixed"; feld.style.opacity = "0";
    document.body.appendChild(feld); feld.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(feld);
    return ok;
  } catch { return false; }
}

function Zeile({ name, wert, kopie, art, hinweis, w }: { name: string; wert: string; kopie: string; art?: "iban" | "zweck"; hinweis?: string; w: ZahlungWorte }) {
  const [lage, setLage] = useState<"offen" | "frisch" | "da">("offen");
  const text = useRef<HTMLSpanElement>(null);
  const uhr = useRef(0);
  useEffect(() => () => window.clearTimeout(uhr.current), []);
  const kopieren = async () => {
    if (!(await inDieZwischenablage(kopie))) {
      // Verbietet der Browser das Kopieren, ist der Wert wenigstens markiert.
      if (text.current) window.getSelection()?.selectAllChildren(text.current);
      return;
    }
    setLage("frisch");
    window.clearTimeout(uhr.current);
    uhr.current = window.setTimeout(() => setLage("da"), 2000);
  };
  return (
    <div className="ubw-zeile" data-art={art} data-lage={lage}>
      <dt>{name}{lage !== "offen" && <Haken />}</dt>
      <dd>
        <span ref={text}>{wert}</span>
        <button type="button" onClick={kopieren} aria-label={w.kopierenLabel(name)}>{lage === "frisch" ? w.kopiert : w.kopieren}</button>
        <span className="ubw-vorlesen" role="status">{lage === "frisch" ? `${name}: ${w.kopiert}` : ""}</span>
      </dd>
      {hinweis && <dd className="ubw-dazu">{hinweis}</dd>}
    </div>
  );
}

export function Zettel({ order, betragText, w }: { order: PaymentOrder; betragText: string; w: ZahlungWorte }) {
  const betrag = Number(order.amountDue);
  const code = buildEpcQrPayload({ recipient: order.bank.recipient, iban: order.bank.iban, bic: order.bank.bic, amount: betrag, remittance: order.paymentReference });
  const [gesichert, setGesichert] = useState<null | "geteilt" | "geladen">(null);
  const bild = useRef<HTMLDivElement>(null);

  // „QR-Code speichern“: gibt NUR das Bild des Codes als PNG heraus (hochauflösendes, verstecktes Canvas mit Ruhezone), kein Bildschirmfoto.
  const sichern = useCallback(async () => {
    const canvas = bild.current?.querySelector("canvas");
    if (!canvas) return;
    const blob: Blob | null = await new Promise((fertig) => canvas.toBlob(fertig, "image/png"));
    if (!blob) return;
    const name = `FIAON-Ueberweisung-${order.paymentReference}.png`;
    // Am Handy: das Teilen-Blatt mit dem Bild (→ „In Fotos sichern“).
    try {
      const datei = new File([blob], name, { type: "image/png" });
      if (typeof navigator.share === "function" && navigator.canShare?.({ files: [datei] })) {
        await navigator.share({ files: [datei] });
        setGesichert("geteilt");
        return;
      }
    } catch (e) {
      // Abgebrochen: keine Bestätigung, kein Fehler.
      if ((e as Error)?.name === "AbortError") return;
    }
    // Sonst: als Datei laden.
    try {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setGesichert("geladen");
    } catch { /* Der Code steht weiter auf der Seite. */ }
  }, [order.paymentReference]);

  return (
    <div className="ubw-zettel" id="zahlungsdaten">
      <div className="ubw-code">
        {/* Der Grund hinter dem Code bleibt immer weiß: So liest ihn jede Kamera. */}
        <div className="ubw-qr"><QRCodeSVG value={code} size={208} level="M" marginSize={2} bgColor="#ffffff" fgColor="#0f172a" /></div>
        <div className="ubw-code-text">
          <p>{w.qrText}</p>
          <button type="button" className="ubw-knopf sichern" data-fertig={gesichert ? "" : undefined} onClick={sichern}>
            {gesichert && <Haken />}{gesichert ? w.qrGespeichert : w.qrSpeichern}
          </button>
        </div>
        {gesichert && <p className="ubw-danach" role="status">{gesichert === "geteilt" ? w.qrGeteilt : w.qrGeladen}</p>}
        <div ref={bild} className="ubw-vorlage" aria-hidden="true"><QRCodeCanvas value={code} size={640} level="M" marginSize={4} bgColor="#ffffff" fgColor="#000000" /></div>
      </div>
      <dl className="ubw-daten" id="bankdaten">
        <Zeile w={w} name={w.empfaenger} wert={order.bank.recipient} kopie={order.bank.recipient} />
        {/* E-687: Am Handy bricht die IBAN zwischen den Vierergruppen in zwei gleich lange Zeilen, nie mit zwei einzelnen Ziffern. */}
        <Zeile w={w} name="IBAN" art="iban" wert={order.bank.ibanDisplay} kopie={order.bank.iban} />
        <Zeile w={w} name="BIC" wert={order.bank.bic} kopie={order.bank.bic} />
        <Zeile w={w} name={w.betrag} wert={`${betragText}\u00a0EUR`} kopie={betrag.toFixed(2)} />
        <Zeile w={w} name={w.zweck} art="zweck" wert={order.paymentReference} kopie={order.paymentReference} hinweis={w.zweckHinweis} />
      </dl>
    </div>
  );
}

/** Ein Satz aus dem Wörterbuch: Jedes zweite Stück steht hervorgehoben. */
const Satz = ({ teile }: { teile: readonly string[] }) => <span>{teile.map((t, i) => (i % 2 ? <b key={i}>{t}</b> : t))}</span>;

/** Die drei Schritte. Am Rechner liegt der Zettel daneben, und niemand speichert dort ein Bild: Man scannt mit dem Handy. */
export function Anleitung({ titel, schnell, zweck, w }: { titel: ReactNode; schnell: ReactNode; zweck: string; w: ZahlungWorte }) {
  const weg = (klasse: string, schritte: readonly (readonly string[])[]) => (
    <ol className={`ubw-schritte ${klasse}`}>{schritte.map((s, i) => <li key={i}><i aria-hidden="true">{i + 1}</i><Satz teile={s} /></li>)}</ol>
  );
  return (
    <section className="ubw-anleitung">
      <h2>{titel}</h2>
      <p className="ubw-leise">{schnell}</p>
      {weg("schmal", [w.schritt1, [w.schritt2], w.schritt3])}
      {weg("breit", [w.scan1, w.scan2, w.scan3])}
      <p className="ubw-marke">{w.alternativ}</p>
      <p>{w.alternativText[0]}<b>{zweck}</b>{w.alternativText[1]}</p>
    </section>
  );
}

/** „Ich habe die Überweisung getätigt“: meldet nur. Freigeschaltet wird nie von hier, sondern mit dem gebuchten Eingang. */
export function Meldeknopf({ order, ziel, w }: { order: PaymentOrder; ziel: string; w: ZahlungWorte }) {
  const [laeuft, setLaeuft] = useState(false);
  const melden = async () => {
    if (laeuft) return;
    setLaeuft(true);
    try { await fetch(`/api/fiaon/payment-order/${encodeURIComponent(order.paymentReference)}/claim-paid`, { method: "POST" }); } catch { /* Die Zahlung selbst hängt nicht an der Meldung. */ }
    window.location.href = ziel;
  };
  // Kommt jemand mit „Zurück“ wieder her, steht der Knopf wieder bereit (Safari zeigt die Seite so, wie sie war).
  useEffect(() => {
    const da = (e: PageTransitionEvent) => { if (e.persisted) setLaeuft(false); };
    window.addEventListener("pageshow", da);
    return () => window.removeEventListener("pageshow", da);
  }, []);
  return (
    <div className="ubw-melden">
      <button type="button" className="ubw-knopf gross" onClick={melden} disabled={laeuft}>{laeuft ? w.moment : w.claim}</button>
      <p>{w.claimHinweis}</p>
    </div>
  );
}

/** Wohin das Geld geht und warum es eine Überweisung ist. */
export function Hinweise({ w, siegel }: { w: ZahlungWorte; siegel: readonly string[] }) {
  return (
    <div className="ubw-hinweise">
      <p>{w.ibanHinweis(BANK.bank, BANK.iban.slice(0, 2))}</p>
      <p><b>{w.warumTitel}</b>{w.warumText}</p>
      <Siegelzeile texte={siegel} />
    </div>
  );
}

/** „SSL-verschlüsselt · SEPA-Überweisung · EU-Konto“: eine ruhige Zeile mit einem Schloss, keine Abzeichen. */
export function Siegelzeile({ texte }: { texte: readonly string[] }) {
  return (
    <p className="ubw-siegel">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></svg>
      <span>{texte.map((t) => t.replace(/ /g, "\u00a0")).join(" · ")}</span>
    </p>
  );
}

/** Eine Nachricht über dem Weg: „Danke, wir prüfen …“ oder „Die Zahlungsfrist ist abgelaufen …“. */
export function Meldung({ art = "gut", children }: { art?: "gut" | "spaet"; children: ReactNode }) {
  return <p className={`ubw-meldung ${art}`} role="status">{art === "gut" && <Haken />}<span>{children}</span></p>;
}

/** Springt zum Zettel und lässt ihn einmal aufleuchten. */
export function zumZettel(): void {
  const ziel = document.getElementById("zahlungsdaten");
  if (!ziel) return;
  const ruhig = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  ziel.scrollIntoView({ behavior: ruhig ? "auto" : "smooth", block: "start" });
  ziel.classList.remove("leuchtet");
  requestAnimationFrame(() => ziel.classList.add("leuchtet"));
  setTimeout(() => ziel.classList.remove("leuchtet"), 1600);
}

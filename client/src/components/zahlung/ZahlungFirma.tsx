// ═══════════════════════════════════════════════════════════════════════════
// DIE ZAHLUNGSSEITE EINES FIRMENAUFTRAGS (FIAON Global) — hell, im gemeinsamen Maß der Global-Seiten (E-699, 02.01.2027)
//
// Links steht, worum es geht: der Auftrag mit Urkunde, Vertrag und Rechnung, darunter die drei Schritte. Rechts liegt der
// Überweisungszettel (Zettel.tsx, derselbe wie privat), direkt darunter „Ich habe die Überweisung getätigt“. Unten in voller Breite:
// wie es weitergeht und wer dafür da ist. Am Telefon führt ein Knopf oben sofort zu den Zahlungsdaten.
// Preise stehen leise im Satz, nie als große Zahl. Stil: styles/zahlung.css (#zahlung.firma).
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useLayoutEffect } from "react";
import GlassNav from "@/components/GlassNav";
import PremiumFooter from "@/components/PremiumFooter";
import { useSeitenKopf } from "@/components/site/Grundbau";
import "@/styles/global.css";
import "@/styles/global-seiten.css";
import "@/styles/global-apple.css";
import "@/styles/unterseiten-haus.css";
import { AuftragKopf, AuftragWeiter, Urkunde } from "./AuftragBlock";
import { Anleitung, Haken, Hinweise, Meldeknopf, Meldung, Zettel, zumZettel } from "./Zettel";
import { Geruest, MitAdresse, Sackgasse } from "./Stand";
import type { KoerperEigenschaften, PaymentOrder } from "./typen";
import "@/styles/zahlung.css";

/** Die Firma und das Paket in einer leisen Zeile. Der Verwendungszweck steht auf dem Zettel, nicht noch einmal hier. */
const wofuer = (o: PaymentOrder) => [o.firmenName, o.packName?.replace(/\s*\n\s*/g, " ")].filter(Boolean).join(" · ");

export default function ZahlungFirma({ order, laedt, fehler, w, englisch, betragText, faellig }: KoerperEigenschaften) {
  useSeitenKopf(w.reiterFirma, w.titelFirma, englisch ? "en" : undefined);
  // Die Seite rollt im Dokument wie jede Seite von FIAON Global; die Leiste des Telefons ist hell.
  useLayoutEffect(() => { document.documentElement.classList.add("fg-dokument"); return () => document.documentElement.classList.remove("fg-dokument"); }, []);
  useEffect(() => {
    const m = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!m) return;
    const alt = m.content;
    m.content = "#f4f8ff";
    return () => { m.content = alt; };
  }, []);
  return (
    <div className="dk dk-business dk-global" lang={englisch ? "en" : undefined}>
      <GlassNav bereich="business" />
      <main className="relative z-[1]" id="inhalt" tabIndex={-1}>
        <div id="blatt" className="fg fd">
          <div id="zahlung" className="firma">
            <div className="fg-rahmen">
              {laedt ? <Geruest w={w} /> : fehler || !order ? <Sackgasse art={fehler ?? "fehlt"} w={w} />
                : order.status === "paid" ? <Bezahlt order={order} w={w} />
                  : <Offen order={order} w={w} englisch={englisch} betragText={betragText} faellig={faellig} />}
            </div>
          </div>
        </div>
      </main>
      <PremiumFooter bereich="business" />
    </div>
  );
}

function Offen({ order: o, w, englisch, betragText, faellig }: { order: PaymentOrder } & Omit<KoerperEigenschaften, "order" | "laedt" | "fehler">) {
  const satz = o.teilzahlung ? w.statusRest : w.statusFirma;
  const geld = (text: string) => (englisch ? `€${text}` : `${text}\u00a0€`);
  const zahl = (v: string) => geld(Number(v).toLocaleString(w.zahlen, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  return (
    <div className="ubw-seite">
      <div className="ubw-links">
        <header className="ubw-kopf">
          <h1>{w.titelFirma}</h1>
          <p className="ubw-vor">{satz[0]}{geld(betragText)}{satz[1]}{faellig}{satz[2]}</p>
          {o.teilzahlung && <p className="ubw-wofuer" data-fiaon="zahlung-teilzahlung">{w.teilZeile(zahl(o.teilzahlung.rechnungsbetrag), zahl(o.teilzahlung.bezahlt), zahl(o.teilzahlung.offen))}</p>}
          {wofuer(o) && <p className="ubw-wofuer">{wofuer(o)}</p>}
          <button type="button" className="ubw-knopf gross ubw-hin" onClick={zumZettel}>{w.zuDenDaten}</button>
        </header>
        {/* E-469: Nach einer Teilzahlung meldet der Kunde den Rest, nicht „Ihr Auftrag beginnt“ über den vollen Betrag. */}
        {o.status === "claimed_paid" && <Meldung>{o.teilzahlung ? w.gemeldetRest : w.gemeldetFirma}</Meldung>}
        {o.status === "expired" && <Meldung art="spaet"><MitAdresse text={w.abgelaufenFirma} /></Meldung>}
        {o.auftrag && <AuftragKopf a={o.auftrag} />}
        <Anleitung titel={w.boxTitelFirma} schnell={w.schnellFirma} zweck={o.paymentReference} w={w} />
      </div>
      <div className="ubw-rechts">
        <Zettel order={o} betragText={betragText} w={w} />
        {o.status !== "claimed_paid" && <Meldeknopf order={o} ziel={`/zahlung/${o.paymentReference}/danke?art=firma&bereich=business${o.sprache === "en" ? "&sprache=en" : ""}`} w={w} />}
      </div>
      <Hinweise w={w} siegel={w.badges} />
      {o.auftrag && <AuftragWeiter a={o.auftrag} />}
    </div>
  );
}

/**
 * E-384 (16.10.2026): Bezahlt. Mit Auftrag steht hier sein Stand (Prüfliste, Unterlagen, Schritte, Ansprechpartner), sonst ein Satz.
 * Am Rechner liegt rechts, wo vorher der Überweisungszettel lag, jetzt die Urkunde der Gesellschaft.
 */
function Bezahlt({ order, w }: { order: PaymentOrder; w: KoerperEigenschaften["w"] }) {
  const a = order.auftrag;
  const kopf = (
    <header className="ubw-kopf">
      <i className="ubw-ring" aria-hidden="true"><Haken /></i>
      <h1>{w.bezahltTitel}</h1>
      {a ? <p className="ubw-wofuer">{wofuer(order) && `${wofuer(order)} · `}<span className="ubw-ganz">{order.paymentReference}</span></p>
        : <p className="ubw-vor">{w.bezahltFirma(order.firmenName || "", (order.packName || "").replace(/\s*\n\s*/g, " "))}</p>}
    </header>
  );
  if (!a) return <div className="ubw-seite schmal">{kopf}</div>;
  return (
    <div className={a.gesellschaft ? "ubw-seite bezahlt" : "ubw-seite schmal"}>
      {kopf}
      {a.gesellschaft && <div className="ubw-rechts"><Urkunde a={a} /></div>}
      <AuftragKopf a={a} ohneUrkunde />
      <AuftragWeiter a={a} />
    </div>
  );
}

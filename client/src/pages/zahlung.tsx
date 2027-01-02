// ═══════════════════════════════════════════════════════════════════════════
// /zahlung/<Verwendungszweck> und /zahlung/<Verwendungszweck>/danke — die Zahlungsseite (SEPA-Überweisung)
//
// Hier steht nur der Ablauf: Auftrag holen, Sprache und Kleid wählen, melden, danken. Zeichnen tun die Körper in components/zahlung/:
//   ZahlungFirma / DankeFirma     Firmenauftrag von FIAON Global, hell
//   ZahlungPrivat / DankePrivat   Paket, Monatsrate oder Bonitätsauskunft, Nachtblau
// Beide zeigen denselben Überweisungszettel (Zettel.tsx): GiroCode, „QR-Code speichern“, fünf Zeilen zum Kopieren. Mit Absicht gibt es
// keinen Knopf „Alles kopieren“. „Ich habe die Überweisung getätigt“ setzt nur claimed_paid und schaltet nie etwas frei.
// E-699 (02.01.2027): vorher eine Datei mit 884 Zeilen und zwei Zetteln, dreizehn Schriftgrößen und Serifen auf der Firmenseite.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState } from "react";
import { useRoute } from "wouter";
import { appViewport } from "@/lib/app-viewport";
import { feinstrichIn } from "@/lib/feinstrich";
import { ZAHLUNG_WOERTER, type ZahlungWorte } from "@/i18n/zahlung";
import { DankeFirma, DankePrivat, ZahlungFirma, ZahlungPrivat, imGlobalRahmen } from "@/components/zahlung/koerper";
import { auskunftSicht, type Fehlerart, type PaymentOrder } from "@/components/zahlung/typen";

// App.tsx holt damit den richtigen Körper zusammen mit dieser Seite.
export { dankeVorladen, koerperVorladen } from "@/components/zahlung/koerper";

// E-188: Deutsch ist der Bestand, Englisch gilt nur dem Firmenauftrag, der auf /en/business/start unterschrieben wurde.
const WORTE = feinstrichIn(ZAHLUNG_WOERTER);

async function holen(ref: string): Promise<{ order: PaymentOrder & { weiterZu?: string } } | { fehler: Fehlerart }> {
  try {
    const res = await fetch(`/api/fiaon/payment-order/${encodeURIComponent(ref)}`);
    const json = await res.json().catch(() => null);
    if (res.ok && json?.ok) return { order: json };
    return { fehler: res.status === 404 ? "fehlt" : "netz" };
  } catch { return { fehler: "netz" }; }
}

export default function ZahlungPage() {
  const [, params] = useRoute("/zahlung/:paymentRef");
  const ref = params?.paymentRef || "";
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [fehler, setFehler] = useState<Fehlerart | null>(null);
  const [laedt, setLaedt] = useState(true);
  useEffect(() => appViewport(), []);
  useEffect(() => {
    if (!ref) return;
    let ab = false;
    void holen(ref).then((a) => {
      if (ab) return;
      if ("fehler" in a) setFehler(a.fehler);
      // E-322: ersetzte Rechnung → auf die offene Nachfolgerin (gleicher Bereich), bevor irgendetwas zum Bezahlen erscheint.
      else if (a.order.weiterZu) { window.location.replace(`/zahlung/${encodeURIComponent(a.order.weiterZu)}${window.location.search}`); return; }
      else setOrder(a.order);
      setLaedt(false);
    });
    return () => { ab = true; };
  }, [ref]);

  const englisch = !!order?.firmenauftrag && order.sprache === "en";
  const w: ZahlungWorte = englisch ? WORTE.en : WORTE.de;
  const faellig = order ? new Date(order.dueDate).toLocaleDateString(w.zahlen, englisch ? { day: "numeric", month: "long", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" }) : "";
  const betragText = Number(order?.amountDue ?? 0).toLocaleString(w.zahlen, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // ?bereich=business (Links aus Auftrag und Mails) wählt das Kleid sofort, noch bevor der Auftrag geladen ist. Fehlt es, entscheidet die Antwort.
  const Koerper = imGlobalRahmen() || order?.firmenauftrag ? ZahlungFirma : ZahlungPrivat;
  return <Koerper order={order} laedt={laedt} fehler={fehler} w={w} englisch={englisch} betragText={betragText} faellig={faellig} />;
}

export function ZahlungDankePage() {
  const [, params] = useRoute("/zahlung/:paymentRef/danke");
  const ref = params?.paymentRef || "";
  const [suche] = useState(() => new URLSearchParams(window.location.search));
  const marke = suche.get("art");
  const [order, setOrder] = useState<PaymentOrder | null>(null);
  const [geladen, setGeladen] = useState(false);
  // Die Adresse trägt ?art=firma bzw. ?art=auskunft (&typ=firma): So steht sofort der richtige Satz da. Alte Links ohne Marke erkennt die
  // Antwort des Servers; bei der Auskunft nennt sie außerdem die Auskunfteien des Landes und ob ein Paket läuft (E-243).
  useEffect(() => {
    if (marke === "firma" || !ref) { setGeladen(true); return; }
    let ab = false;
    void holen(ref).then((a) => { if (ab) return; if ("order" in a) setOrder(a.order); setGeladen(true); });
    return () => { ab = true; };
  }, [marke, ref]);

  if (marke === "firma" || order?.firmenauftrag) {
    const englisch = suche.get("sprache") === "en" || order?.sprache === "en";
    return <DankeFirma w={englisch ? WORTE.en : WORTE.de} englisch={englisch} zurueck={ref ? `/zahlung/${encodeURIComponent(ref)}?bereich=business` : null} />;
  }
  const auskunft = auskunftSicht(order) ?? (marke === "auskunft" ? { art: suche.get("typ") === "firma" ? "firma" as const : "privat" as const, auskunfteien: null, beginnAb: null } : null);
  return <DankePrivat w={WORTE.de} auskunft={auskunft} geladen={geladen} paketSchritt={order?.produkt === "auskunft" && order.mitAbo === false ? (order.paketSchritt ?? null) : null} />;
}

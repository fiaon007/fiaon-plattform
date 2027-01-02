// ═══════════════════════════════════════════════════════════════════════════
// DIE ZAHLUNGSSEITE DER PRIVATKUNDEN: Paket, Monatsrate oder Bonitätsauskunft — Nachtblau in der Hülle der Privat-Seiten (E-699)
//
// Ihr Gegenstand ist der Überweisungszettel auf hellem Papier (Zettel.tsx, derselbe wie beim Firmenauftrag). Links steht, was zu tun ist.
// Stil: styles/zahlung.css (#zahlung.privat). Sätze zur Auskunft: i18n/zahlung-auskunft.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { useEffect, useState, type ReactNode } from "react";
import { Dunkel } from "@/components/site/DunkleBuehne";
import { feinstrichIn } from "@/lib/feinstrich";
import { ZAHLUNG_AUSKUNFT as QUELLE, type AuskunftSicht } from "@/i18n/zahlung-auskunft";
import { Anleitung, Haken, Hinweise, Meldeknopf, Meldung, Zettel, zumZettel } from "./Zettel";
import { Geruest, MitAdresse, Sackgasse } from "./Stand";
import { auskunftSicht, type KoerperEigenschaften, type PaymentOrder } from "./typen";
import "@/styles/zahlung.css";

const ta = feinstrichIn(QUELLE);

/**
 * Die zwei Wege: überweisen, oder vorher sprechen.
 *
 * Der Terminweg ist der zweite richtige Ausgang, kein Kleingedrucktes: Wer nicht sofort zahlen wollte, schloss früher den Tab und wurde
 * danach viermal vergeblich angerufen. Das Buchungs-Token kommt vom Server (die Seite kennt nur den Verwendungszweck, nicht die Person).
 * Kommt keins, steht der Terminweg nicht da: Ein Angebot, das ins Leere führt, ist schlimmer als keines.
 * Ein gefüllter Knopf, eine Farbfamilie (Justin, 02.09.2026). Bezahlt wird nur per Überweisung (E-194). Am Rechner liegt der Zettel gleich
 * daneben, dort braucht es den Sprung nicht.
 */
function Wege({ order }: { order: PaymentOrder }) {
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    let ab = false;
    void (async () => {
      const res = await fetch(`/api/fiaon/termin/onboarding/${encodeURIComponent(order.paymentReference)}`).catch(() => null);
      const json = await res?.json().catch(() => null);
      if (!ab && json?.ok && json.token) setToken(String(json.token));
    })();
    return () => { ab = true; };
  }, [order.paymentReference]);
  const rate = order.art === "rate";
  return (
    <div className="ubw-wege">
      <div className="ubw-weg">
        <small>Per Überweisung</small>
        <b>{rate ? "Rate jetzt überweisen – in einer Minute erledigt" : "Jetzt überweisen – Konto sofort aktiv"}</b>
        <span>{rate ? "Sobald die Überweisung eingeht, wird Ihre Rate automatisch verbucht." : "Nach Zahlungseingang wird Ihr Konto freigeschaltet."}</span>
        <button type="button" onClick={zumZettel} className="ubw-knopf gross ubw-hin">Zu den Zahlungsdaten</button>
      </div>
      {token && (
        <div className="ubw-weg">
          <small>Lieber erst sprechen</small>
          <b>Wunschtermin buchen</b>
          <span>Wählen Sie eine Zeit – Ihr persönlicher Ansprechpartner ruft an.</span>
          <a href={`/termin/${token}`} className="dk-knopf still">Termin wählen</a>
        </div>
      )}
    </div>
  );
}

/** E-243: Die Auskunft ist ein Einmalkauf. Statt „Konto sofort aktiv“ steht hier, was nach der Überweisung passiert. */
function AuskunftKurz({ sicht }: { sicht: AuskunftSicht }) {
  return (
    <div className="ubw-weg auskunft">
      <small>{ta.kurzfassungTitel}</small>
      <b>{ta.kurzfassung(sicht)}</b>
      <ol className="ubw-schritte">{ta.schritte(sicht).map((x, i) => <li key={x.titel}><i aria-hidden="true">{i + 1}</i><span><b>{x.titel}</b> – {x.text}</span></li>)}</ol>
      <button type="button" onClick={zumZettel} className="ubw-knopf gross ubw-hin">{ta.zuDenZahlungsdaten}</button>
    </div>
  );
}

export default function ZahlungPrivat({ order, laedt, fehler, w, betragText, faellig }: KoerperEigenschaften) {
  return (
    <Dunkel seite="privatkunden" titel="Ihre Zahlung — FIAON" beschreibung="Ihre Zahlungsdaten bei FIAON.">
      <div id="zahlung" className="privat">
        <div className="dk-rahmen ubw-achse">
          {laedt ? <Geruest w={w} /> : fehler || !order ? <Sackgasse art={fehler ?? "fehlt"} w={w} />
            : <Inhalt order={order} w={w} betragText={betragText} faellig={faellig} />}
        </div>
      </div>
    </Dunkel>
  );
}

const Schluss = ({ titel, ring, children }: { titel: string; ring?: boolean; children: ReactNode }) => (
  <div className="ubw-sackgasse">{ring && <i className="ubw-ring" aria-hidden="true"><Haken /></i>}<h1>{titel}</h1>{children}</div>
);

function Inhalt({ order, w, betragText, faellig }: { order: PaymentOrder } & Pick<KoerperEigenschaften, "w" | "betragText" | "faellig">) {
  const auskunft = auskunftSicht(order);
  const rate = order.art === "rate";

  if (order.status === "paid") return (
    <Schluss titel={w.bezahltTitel} ring>
      <p className="ubw-vor">{auskunft
        ? ta.bezahlt(auskunft, order.firstName || "")
        : `${order.firstName ? `${order.firstName}, Ihre` : "Ihre"} Zahlung ist bei uns eingegangen – Ihr Konto ist aktiv und Ihre Karte ist unterwegs.`}</p>
    </Schluss>
  );

  // Gegenlese E-243: Eine stornierte, ersetzte oder abgelaufene Auskunft zeigt keine Zahlungsdaten mehr. Sonst überweist jemand auf eine
  // stornierte Bestellung oder zu einem Preis, der nicht mehr gilt. Abgelaufen führt direkt zur neuen Bestellung.
  if (auskunft && ["cancelled", "superseded", "expired"].includes(order.status)) {
    const neu = ta.neuBestellen(auskunft.art);
    return (
      <Schluss titel={ta.nichtOffenTitel}>
        <p className="ubw-vor"><MitAdresse text={order.status === "cancelled" ? ta.storniert : order.status === "expired" ? ta.abgelaufen : ta.ersetzt} /></p>
        {order.status === "expired" && <a href={neu.ziel} className="ubw-knopf gross">{neu.text}</a>}
        <p className="ubw-wofuer">{order.paymentReference}</p>
      </Schluss>
    );
  }

  const wofuer = (auskunft ? [order.firmenName || order.firstName, order.packName, order.kundenpreis ? ta.kundenpreis : ""]
    : order.firstName ? [order.firstName, order.packName?.replace(/\s*\n\s*/g, " ")] : []).filter(Boolean).join(" · ");
  const marke = order.produkt === "auskunft" ? `?art=auskunft${order.auskunftArt === "firma" ? "&typ=firma" : ""}` : "";
  return (
    <div className="ubw-seite">
      <header className="ubw-kopf">
        <h1>{rate ? `Ihre Monatsrate ${order.rateNr ?? ""} von ${order.ratenVon ?? 12}` : auskunft ? ta.titel(auskunft.art) : "Letzter Schritt: Konto aktivieren"}</h1>
        <p className="ubw-vor">
          {rate ? <>Fällig am <b>{faellig}</b> – Ihr Verwendungszweck: <b>{order.paymentReference}</b></>
            : auskunft ? <>{ta.statusVor}<b>{betragText}&nbsp;€</b>{ta.statusNach}{order.dueDate ? <>{ta.statusFaellig}<b>{faellig}</b>.</> : null}</>
              : <>Ihr Platz {order.status === "expired" ? "war" : "ist"} bis zum <b>{faellig}</b> reserviert.</>}
        </p>
        {wofuer && <p className="ubw-wofuer">{wofuer} · <span className="ubw-ganz">{order.paymentReference}</span></p>}
      </header>
      <div className="ubw-links">
        {order.status === "claimed_paid" && <Meldung>{auskunft ? ta.gemeldet(auskunft.art) : "Danke! Wir prüfen Ihren Zahlungseingang – meist innerhalb von 24 Stunden. Sie bekommen eine E-Mail, sobald Ihr Konto frei ist."}</Meldung>}
        {order.status === "expired" && <Meldung art="spaet"><MitAdresse text={w.abgelaufen} /></Meldung>}
        {auskunft ? <AuskunftKurz sicht={auskunft} /> : <Wege order={order} />}
        <Anleitung titel={rate ? "Rate überweisen\u00a0– ganz einfach" : auskunft ? ta.boxTitel : <>Konto aktivieren &amp; Karte versenden&nbsp;– ganz einfach</>}
          schnell={auskunft ? ta.schnell : <>Empfohlen (schnell &amp; fehlerfrei)</>} zweck={order.paymentReference} w={w} />
      </div>
      <div className="ubw-rechts">
        <Zettel order={order} betragText={betragText} w={w} />
        {rate
          ? <p className="ubw-melden">Sobald Ihre Überweisung mit diesem Verwendungszweck eingeht, wird die Rate automatisch verbucht. Mehr müssen Sie nicht tun.</p>
          : order.status !== "claimed_paid" && <Meldeknopf order={order} ziel={`/zahlung/${order.paymentReference}/danke${marke}`} w={w} />}
      </div>
      <Hinweise w={w} siegel={auskunft ? ta.badges : w.badges} />
    </div>
  );
}

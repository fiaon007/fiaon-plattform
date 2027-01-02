// Was beide Zahlungsseiten zeigen, wenn es (noch) keine Zahlungsdaten gibt: das Gerüst beim Laden und der Weg aus einer Sackgasse.
import { feinstrich } from "@/lib/feinstrich";
import type { ZahlungWorte } from "@/i18n/zahlung";
import type { Fehlerart } from "./typen";

/** Beim Laden steht schon das Blatt in seiner Größe da. So springt nichts, wenn die Zahlungsdaten ankommen. */
export function Geruest({ w }: { w: ZahlungWorte }) {
  return (
    <div className="ubw-geruest">
      <p className="ubw-vorlesen" role="status">{w.laden}</p>
      <div aria-hidden="true"><i className="titel" /><i className="satz" /><i className="satz kurz" /></div>
      <div className="ubw-zettel" aria-hidden="true"><i className="code" />{[0, 1, 2, 3, 4].map((n) => <i key={n} className="zeile" />)}</div>
    </div>
  );
}

/** „support@fiaon.com“ im Satz wird zum Link. */
export function MitAdresse({ text }: { text: string }) {
  const teile = text.split(/(support@fiaon\.com)/);
  return <>{teile.map((t, i) => (i % 2 ? <a key={i} href={`mailto:${t}`}>{t}</a> : t))}</>;
}

export function Sackgasse({ art, w }: { art: Fehlerart; w: ZahlungWorte }) {
  const netz = art === "netz";
  return (
    <div className="ubw-sackgasse" role="alert">
      <h1>{netz ? w.netzTitel : w.fehltTitel}</h1>
      <p className="ubw-vor"><MitAdresse text={feinstrich(netz ? w.netzText : w.fehltText)} /></p>
      {netz && <button type="button" className="ubw-knopf gross" onClick={() => window.location.reload()}>{w.neuLaden}</button>}
    </div>
  );
}

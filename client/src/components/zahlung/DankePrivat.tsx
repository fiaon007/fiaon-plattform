// Danke nach „Ich habe die Überweisung getätigt“, Privatkunden: Die Tür geht auf. Für die Bonitätsauskunft steht hier, was als Nächstes kommt (E-243).
import type { ReactNode } from "react";
import { Dunkel } from "@/components/site/DunkleBuehne";
import LichtBild from "@/components/site/privat/LichtBild";
import { feinstrichIn } from "@/lib/feinstrich";
import { ZAHLUNG_AUSKUNFT as QUELLE, type AuskunftSicht } from "@/i18n/zahlung-auskunft";
import type { ZahlungWorte } from "@/i18n/zahlung";
import { Siegelzeile } from "./Zettel";
import "@/styles/zahlung.css";

const ta = feinstrichIn(QUELLE);

function Rahmen({ children }: { children: ReactNode }) {
  return (
    <Dunkel seite="privatkunden" titel="Ihre Zahlung — FIAON" beschreibung="Ihre Zahlungsdaten bei FIAON.">
      <div id="zahlung" className="privat danke">
        <LichtBild motiv="tuer" />
        <div className="dk-rahmen ubw-achse"><div className="ubw-danke">{children}</div></div>
      </div>
    </Dunkel>
  );
}

/**
 * `paketSchritt` (Server, dieselbe Regel wie „Ihre Auskunft ist da“): Nur wer sicher kein laufendes Paket hat, liest den ruhigen Hinweis
 * „Ihr nächster Schritt zur Karte“. Im Zweifel (noch nicht geladen, Fehler) bleibt er weg.
 */
export default function DankePrivat({ w, auskunft, geladen, paketSchritt }: { w: ZahlungWorte; auskunft: AuskunftSicht | null; geladen: boolean; paketSchritt: "neu" | "antrag" | null }) {
  if (!auskunft) return (
    <Rahmen>
      <h1>{w.dankeTitel}</h1>
      <p className="ubw-vor">Wir prüfen Ihren Zahlungseingang. Sobald er da ist – meist innerhalb von 24 Stunden – schalten wir Ihr Konto frei und Sie bekommen eine E-Mail. Sie müssen nichts weiter tun.</p>
      <Siegelzeile texte={w.badges} />
    </Rahmen>
  );
  const t = ta.danke;
  const weiter = paketSchritt ? t.weiter(auskunft.art, paketSchritt) : null;
  return (
    <Rahmen>
      <h1>{t.titel}</h1>
      <p className="ubw-vor">{t.lead(auskunft.art)}</p>
      {geladen && (
        <div className="ubw-teil">
          <p className="ubw-marke">{t.wasKommt}</p>
          <ol className="ubw-schritte">{t.schritte(auskunft).map((x, i) => <li key={x.titel}><i aria-hidden="true">{i + 1}</i><span><b>{x.titel}</b> – {x.text}</span></li>)}</ol>
        </div>
      )}
      {geladen && weiter && (
        <div className="ubw-teil">
          <h2>{weiter.titel}</h2>
          <p>{weiter.text}</p>
          {weiter.ziel && weiter.knopf && <a href={weiter.ziel} className="dk-knopf still">{weiter.knopf}</a>}
        </div>
      )}
      <Siegelzeile texte={ta.badges} />
    </Rahmen>
  );
}

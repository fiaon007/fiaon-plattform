// ═══════════════════════════════════════════════════════════════════════════
// DER AUFTRAG AUF DER ZAHLUNGSSEITE (09.10.2026, E-318; neues Kleid 02.01.2027, E-699)
//
// Justin: „dass dort sein Vertrag angezeigt wird … seriöser“ und „vielleicht seine Gründungsurkunde animiert mit seinem
// LLC-Namen“. Oben liegt die Urkunde aus Glas, dieselbe Art wie auf der Startseite: Der Name schreibt sich ein, das Siegel prägt sich
// ein, darunter der ehrliche Satz „Anmeldung nach Ihrer Zahlung“ (eingetragen ist die Gesellschaft erst danach). Dann Vertrag und
// Rechnung als PDF. AuftragWeiter: „So geht es weiter“ und die Ansprechpartner. Alle Sätze kommen vom Server (ZahlungAuftragKontext).
// Die Buchstaben stehen von Anfang an an ihrem Platz und werden nur sichtbar: Nichts verrutscht. Bei „weniger Bewegung“ steht alles da.
// Stil: styles/zahlung-auftrag.css.
// ═══════════════════════════════════════════════════════════════════════════
import { useState, type CSSProperties } from "react";
import { Siegel } from "@/components/site/global/ueberfahrt/Siegel";
import { feinstrich } from "@/lib/feinstrich";
import { siegelText } from "@shared/fiaon-global-ueberfahrt";
import { KI_PORTRAIT_HINWEIS, portraitAlt, portraitFuerKreis, portraitMitKi } from "@shared/fiaon-portraits";
import type { ZahlungAuftragKontext } from "@shared/fiaon-zahlung-auftrag";
import { Haken } from "./Zettel";
import "@/styles/zahlung-auftrag.css";

const WORTE = { urkunde: "Articles of Organization", anmeldung: "Anmeldung nach Ihrer Zahlung", pdf: "PDF öffnen" };

export function Urkunde({ a }: { a: ZahlungAuftragKontext }) {
  return a.gesellschaft ? <UrkundeBlatt name={a.gesellschaft} zeile={a.gesellschaftZeile} stand={feinstrich(a.urkundeStand ?? WORTE.anmeldung)} /> : null;
}

function UrkundeBlatt({ name, zeile, stand }: { name: string; zeile: string; stand: string }) {
  // „Limited Liability Company · State of Florida“: die Art unter den Namen, der Staat in den Kopf.
  const [art, ...staat] = zeile.split(" · ");
  let n = 0;
  return (
    <div className="zla-urkunde" role="img" aria-label={`${name}, ${zeile}. ${stand}.`}>
      <div className="zla-blatt" aria-hidden="true">
        <p className="zla-kopf"><span>{WORTE.urkunde}</span><span>{staat.join(" · ")}</span></p>
        <p className="zla-name">
          {name.split(" ").map((wort, i) => (
            <span key={i}>{i > 0 && " "}<span className="wort">{Array.from(wort).map((b, j) => <span key={j} style={{ "--n": n++ } as CSSProperties}>{b}</span>)}</span></span>
          ))}
        </p>
        <p className="zla-art">{art}</p>
        <p className="zla-lage"><i />{stand}</p>
        <Siegel className="zla-siegel" text={siegelText("de")} />
      </div>
    </div>
  );
}

/** Ein kleiner Pfeil aus dem Blatt heraus: Das Dokument öffnet sich in einem neuen Fenster. */
const Hinaus = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 16 17 7M9.5 7H17v7.5" /></svg>;

/** Der Auftrag in einer Spalte. Nach der Zahlung liegt die Urkunde rechts, wo vorher der Zettel lag (`ohneUrkunde`). */
export function AuftragKopf({ a, ohneUrkunde = false }: { a: ZahlungAuftragKontext; ohneUrkunde?: boolean }) {
  return (
    <section className="zla" aria-label={feinstrich(a.auge)}>
      {!ohneUrkunde && <Urkunde a={a} />}
      <p className="zla-satz">{feinstrich(a.satz)}</p>
      {!!a.pruefungen?.length && (
        <div className="zla-stand">
          {a.pruefTitel && <h2>{feinstrich(a.pruefTitel)}</h2>}
          <ul>
            {a.pruefungen.map((p) => (
              <li key={p.titel} data-stand={p.stand}>
                <i aria-hidden="true">{p.stand === "ok" && <Haken />}</i>
                <span><b>{feinstrich(p.titel)}</b><span>{feinstrich(p.text)}</span></span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {(a.dokumente.length > 0 || a.hinweis) && (
        <div className="zla-unterlagen">
          {a.dokumente.length > 0 && <>
            <h2>{feinstrich(a.dokumenteTitel)}</h2>
            <ul>
              {a.dokumente.map((d) => (
                <li key={d.titel}>
                  <a href={d.href} target="_blank" rel="noreferrer">
                    <span><b>{feinstrich(d.titel)}</b><span>{feinstrich(d.unter)}</span></span>
                    <em>{WORTE.pdf}<Hinaus /></em>
                  </a>
                </li>
              ))}
            </ul>
          </>}
          {a.hinweis && <p className={a.hinweisBetont ? "zla-hinweis betont" : "zla-hinweis"}>{feinstrich(a.hinweis)}</p>}
        </div>
      )}
    </section>
  );
}

export function AuftragWeiter({ a }: { a: ZahlungAuftragKontext }) {
  const [ohneBild, setOhneBild] = useState<Record<string, boolean>>({});
  if (!a.schritte.length && !a.ansprechpartner.length) return null;
  return (
    <div className="zla-weiter">
      {a.schritte.length > 0 && (
        <section>
          <h2>{feinstrich(a.schritteTitel)}</h2>
          <ol className="zla-schritte" data-zahl={a.schritte.length}>
            {a.schritte.map((s, i) => <li key={s.titel}><i aria-hidden="true">{i + 1}</i><b>{feinstrich(s.titel)}</b><span>{feinstrich(s.text)}</span></li>)}
          </ol>
        </section>
      )}
      {a.ansprechpartner.length > 0 && (
        <section>
          <h2>{feinstrich(a.ansprechTitel)}</h2>
          <ul className="zla-personen">
            {a.ansprechpartner.map((p) => (
              <li key={p.kuerzel}>
                {ohneBild[p.kuerzel]
                  ? <i aria-hidden="true">{p.name.split(/\s+/).map((t) => t[0]).join("").slice(0, 2)}</i>
                  : <img src={portraitFuerKreis(p.portrait)} alt={portraitAlt(p.kuerzel, p.name)} width={72} height={72} loading="lazy" decoding="async" onError={() => setOhneBild((o) => ({ ...o, [p.kuerzel]: true }))} />}
                <div>
                  <b>{p.name}</b>
                  <span>{feinstrich(p.rolle)}</span>
                  <a href={`mailto:${p.email}`}>{p.email}</a>
                  <a href={`tel:${p.telefon.replace(/\s/g, "")}`}>{p.telefon}</a>
                  {portraitMitKi(p.kuerzel) && !ohneBild[p.kuerzel] && <small>{KI_PORTRAIT_HINWEIS.de}</small>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

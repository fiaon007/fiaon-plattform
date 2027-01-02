// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — WIDERRUFSBELEHRUNG UND „IHR VERTRAG IM ÜBERBLICK“ (19.09.2026; Überblick seit 12.11.2026)
//
// Zwei Seiten, die ein vorsichtiger Käufer VOR dem Auftrag lesen will — im
// Rahmen der Business-Welt (Dunkel seite="business"), nicht auf den Rechtsseiten
// der Privatkunden-Linie:
//   /business/widerrufsbelehrung — der gesetzliche Wortlaut aus derselben
//     Quelle wie die Anlage zum Vertrag (shared/fiaon-global-widerruf.ts),
//   /business/mustervertrag — „Ihr Vertrag im Überblick“: der Aufbau des Vertrags
//     in Stichpunkten (VERKAUF_TEXTE.vertrag). Der Wortlaut steht im persönlichen
//     Angebot, vor der Unterschrift — nicht hier (siehe unten).
// Beide auch englisch unter /en/business/… (19.09.2026, E-192).
// Bis E-509 zeigte /business/mustervertrag die vier Paketverträge im Wortlaut
// (mit Paket-, Auftraggeber- und Jahresbetreuungs-Wahl, E-196).
// E-510 (13.11.2026): Kanzlei-Ton — das Blatt ist Papier, Hinweise stehen an einer Linie, die Handlungen heißen wie überall
// (handlung() aus den festen Sätzen), und am Ende steht das Vertrauens-Band. Kein Inline-Stil.
// ═══════════════════════════════════════════════════════════════════════════
import { useRef } from "react";
import { GlobalHuelle as Dunkel, Auf } from "@/components/site/Grundbau";
import { useEinmalSichtbar } from "@/components/site/global/bewegung";
// E-533 (25.11.2026): Kino-Glas, hier bewusst leise — Kopf mit Einstieg, das Blatt als helles Glas; der Rechtstext bleibt ruhig lesbar.
import { KinoBuehne, KinoWorte, kinoWortZahl, useKinoEinstieg } from "@/components/site/global/KinoGlas";
import GlobalVertrauen from "@/components/site/global/GlobalVertrauen";
import { handlung } from "@shared/fiaon-global-saetze";
import { useSprache } from "@/i18n/sprache";
import { globalWiderrufsbelehrung, globalWiderrufAnbieter } from "@shared/fiaon-global-widerruf";
import { VERKAUF_TEXTE, verkaufPfad } from "@shared/fiaon-global-verkauf";
import { FIAON_FIRMA } from "@shared/fiaon-firma";
import "@/styles/global-tokens.css";
import "@/styles/global.css";
import "@/styles/global-seiten.css";
import "@/styles/global-apple.css";
import "@/styles/global-kino.css";

function Kopf({ auge, h1, h1b, lead }: { auge: string; h1: string; h1b?: string; lead: string }) {
  const ref = useRef<HTMLElement>(null);
  useKinoEinstieg(ref);
  return (
    <section ref={ref} className="fd-kopf">
      <KinoBuehne ring={false} scheiben={false} />
      <div className="fg-rahmen">
        <Auf>
          <span className="fg-auge">{auge}</span>
          <h1 className="fg-h1 fd-h1"><span className="kn-zeile"><KinoWorte text={h1} /></span>{h1b && <><br /><em className="kn-zeile"><KinoWorte text={h1b} start={kinoWortZahl(h1)} /></em></>}</h1>
          <p className="fd-lead">{lead}</p>
        </Auf>
      </div>
    </section>
  );
}

// ── /business/widerrufsbelehrung ────────────────────────────────────────────
export function GlobalWiderrufsbelehrungSeite() {
  const en = useSprache() === "en";
  // E-594: die aktuelle Belehrung mit der Hotline.
  const b = globalWiderrufsbelehrung(en ? "en" : "de", "hotline");
  return (
    <Dunkel seite="business" sprache={en ? "en" : "de"} titel={en ? "Withdrawal instructions — FIAON Global" : "Widerrufsbelehrung — FIAON Global"} beschreibung={en ? "The withdrawal instructions for consumers who instruct FIAON Global — with the model withdrawal form." : "Die Widerrufsbelehrung für Verbraucher, die FIAON Global ein Mandat erteilen — mit Muster-Widerrufsformular."}>
      <div className="fg fd gr kino">
        {en
          ? <Kopf auge="FIAON Global · Legal" h1="Withdrawal instructions" h1b="for private individuals."
              lead="They apply where you instruct FIAON Global as a consumer. If you instruct us as a company, there is no statutory right of withdrawal. The same wording is annexed to your agreement." />
          : <Kopf auge="FIAON Global · Rechtliches" h1="Widerrufsbelehrung" h1b="für Privatpersonen."
              lead="Sie gilt, wenn Sie FIAON Global als Verbraucher ein Mandat erteilen. Erteilen Sie es als Unternehmen, besteht kein gesetzliches Widerrufsrecht. Derselbe Wortlaut steht als Anlage in Ihrem Vertrag." />}
        <section className="fg-sek eng">
          <div className="fg-rahmen schmal">
            <div className="fd-hinweis gr-beginn">
              <p className="gr-klein">{en ? "When we start" : "Wann wir beginnen"}</p>
              {en
                ? <p>Without your express request, we begin only after the withdrawal period has expired. If you ask us to begin before then and later withdraw, you pay a proportionate amount for the services provided by that time. You withdraw by email to <a href={`mailto:${FIAON_FIRMA.email}`}>{FIAON_FIRMA.email}</a>, quoting your reference number.</p>
                : <p>Ohne Ihren ausdrücklichen Wunsch beginnen wir erst nach Ablauf der Widerrufsfrist. Verlangen Sie, dass wir vor Ablauf der Frist beginnen, zahlen Sie bei einem Widerruf die bis dahin erbrachten Leistungen anteilig. Sie widerrufen per E-Mail an <a href={`mailto:${FIAON_FIRMA.email}`}>{FIAON_FIRMA.email}</a> unter Angabe Ihrer Auftragsnummer.</p>}
            </div>
            <article className="gr-text">
              {b.abschnitte.map((a) => (
                <section key={a.h}>
                  <h2>{a.h}</h2>
                  {a.absaetze.map((t) => <p key={t.slice(0, 40)}>{t}</p>)}
                </section>
              ))}
              <section className="gr-formular">
                <h2>{b.formular.titel}</h2>
                <p className="gr-leise">{b.formular.hinweis}</p>
                <ul>
                  <li><span>{b.formular.an}</span></li>
                  {b.formular.zeilen.map((z) => <li key={z}><span>{z}</span><i aria-hidden="true" /></li>)}
                </ul>
                <p className="gr-leise">{b.formular.fuss}</p>
                <button type="button" className="fg-knopf hell gr-drucken" onClick={() => window.print()}>{en ? "Print the form" : "Formular drucken"}</button>
              </section>
            </article>
          </div>
        </section>
        <GlobalVertrauen sprache={en ? "en" : "de"} />
      </div>
    </Dunkel>
  );
}

// ── /business/mustervertrag ─────────────────────────────────────────────────
// ═══════════════════════════════════════════════════════════════════════════
// IHR VERTRAG IM ÜBERBLICK (E-509, Leitplanke 12.11.2026) — der AUFBAU des Vertrags, nicht sein Wortlaut
// Bis E-509: die vier Paketverträge im Wortlaut (POST /global/vertrag/vorschau). Mit dem einen Produkt ist der Vertrag das
// Kapital-Angebot der Fassung C — und dessen Wortlaut steht NUR im persönlichen Angebot hinter dem privaten Link (Regel seit
// 30.10.2026: die Bürgschaft wird öffentlich nicht ausgebreitet). Deshalb zeigt diese Seite keinen Vertragstext mehr, auch
// keinen gekürzten: Sie sagt in Stichpunkten, was der Vertrag regelt (VERKAUF_TEXTE.vertrag — die Wortwand liest jeden Satz,
// scripts/pruef-verkaufsmotor.ts vergleicht Ziffern und Titel mit dem Vertrag), und sie sagt klar, wo der vollständige Vertrag
// steht: im Angebot, vor der Unterschrift. Die Adresse bleibt (/business/mustervertrag), damit jeder alte Link ankommt.
// ═══════════════════════════════════════════════════════════════════════════
export function GlobalMustervertragSeite() {
  const s = useSprache() === "en" ? "en" : "de";
  const en = s === "en";
  const T = VERKAUF_TEXTE[s].vertrag;
  const liste = useRef<HTMLOListElement>(null);
  useEinmalSichtbar(liste, 0, "0px 0px -12% 0px");

  return (
    <Dunkel seite="business" titel={T.seo.titel} beschreibung={T.seo.beschreibung} sprache={s}>
      <div className="fg fd gr kino">
        <Kopf auge={T.auge} h1={T.h1a} h1b={T.h1b} lead={T.lead} />
        <section className="fg-sek eng">
          <div className="fg-rahmen">
            <div className="gr-papier gr-aufbau">
              <h2 className="gr-aufbau-titel">{T.aufbauTitel}</h2>
              <ol className="gr-aufbau-liste" ref={liste}>
                {T.punkte.map((p, i) => {
                  const anlage = p.nr === "A";
                  return (
                    <li key={p.nr} style={{ ["--i" as string]: String(i) }}>
                      <span className="gr-aufbau-nr"><small>{anlage ? T.anlageWort : T.zifferWort}</small>{!anlage && <b>{p.nr}</b>}</span>
                      <div><h3>{p.titel}</h3><p>{p.text}</p></div>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div className="fd-hinweis gr-voll">
              <p className="gr-klein">{T.vollTitel}</p>
              <p>{T.vollText}</p>
            </div>
            <div className="gr-weiter">
              <p>{T.weiter}</p>
              <div className="fg-knoepfe">
                <a className="fg-knopf" href={verkaufPfad(s)}>{handlung("angebot", s)}</a>
                <a className="fg-knopf hell" href={en ? "/en#gespraech" : "/#gespraech"}>{handlung("gespraech", s)}</a>
              </div>
            </div>
            <p className="gr-leise gr-quelle">{T.widerruf} <a href={en ? "/en/business/widerrufsbelehrung" : "/business/widerrufsbelehrung"}>{T.widerrufLink}</a></p>
          </div>
        </section>
        <GlobalVertrauen sprache={s} />
      </div>
    </Dunkel>
  );
}

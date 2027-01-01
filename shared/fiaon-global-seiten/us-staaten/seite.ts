// ═══════════════════════════════════════════════════════════════════════════
// FIAON GLOBAL — EINE SEITE JE US-STAAT (23.12.2026, E-629)
// Eine Funktion für Deutsch und Englisch: So haben beide Fassungen immer gleich viele Abschnitte, Punkte und Quellen.
// Der Text kommt aus daten/<code>.json (geprüft, je Feld mit Quelle); Vergleiche, Summen und Ränge rechnet diese Datei
// aus denselben Zahlen (liste-daten.ts) — nie von Hand getippt.
// ═══════════════════════════════════════════════════════════════════════════
import { satz, sechsSchritte, vierSchritte } from "../../fiaon-global-saetze";
import type { GlobalBlock, GlobalSeite } from "../typen";
import { STAAT_NACHBARN, STAAT_WEITERE } from "./karte";
import {
  STAATEN_GEPRUEFT, STAATEN_NACH_CODE, STAATEN_UEBERSICHT, fuenfJahre, jahresSchnitt, kostenRang, laufendText, staatAuge, staatBeschreibung,
  staatH1, staatIn, staatKurzname, staatName, staatPfad, staatTitel, usd,
} from "./liste";
import type { StaatDaten, StaatKurz, StaatSprache } from "./typen";

const ZAHLWORT = {
  de: ["null", "einen", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht"],
  en: ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"],
} as const;
const punkt = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
const klein = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const K = (code: string): StaatKurz => {
  const s = STAATEN_NACH_CODE.get(code);
  if (!s) throw new Error(`Staat ${code} fehlt in liste-daten.ts`);
  return s;
};
const steuerText = (x: { de: string; en: string } | null, sp: StaatSprache) => (x ? x[sp] : sp === "en" ? "none" : "keine");

/** Ein Satz zum Unterhalt: Betrag, Name der Meldung, Frist, Verzug. */
function laufendSatz(d: StaatDaten, k: StaatKurz, sp: StaatSprache): string {
  const en = sp === "en"; const l = d.laufend;
  // Alabama: kein Jahresbericht, aber eine Erklärung ab einer Schwelle — dann sagt der Datensatz den ganzen Satz selbst.
  if (l.turnus === "keine" && /^Kein /.test(l.frist_de)) return en ? l.frist_en : l.frist_de;
  if (l.turnus === "keine") return en ? `${k.en} does not ask LLCs for a recurring report or an annual fee.` : `Eine wiederkehrende Meldung oder Jahresgebühr verlangt ${k.de} von einer LLC nicht.`;
  const frist = en ? l.frist_en : l.frist_de;
  if (l.usd === 0) return en ? `The ${l.name} is due (${frist}); the state charges nothing for it.` : `Die Meldung „${l.name}“ ist Pflicht (${frist}). Der Staat verlangt dafür keine Gebühr.`;
  return en ? `Running cost to the state: ${laufendText(k, sp)} (${l.name}; due: ${frist}).` : `An den Staat gehen laufend ${laufendText(k, sp)} (${l.name}; fällig: ${frist}).`;
}

/** Erster Punkt, der nicht noch einmal die Gebühr nennt; gezählt an der deutschen Liste, damit DE und EN denselben Punkt zeigen. */
const ohneGebuehr = (punkte: readonly string[]): number => Math.max(0, punkte.findIndex((t) => !/Gebühr|Gründung|Jahresbericht|Annual (Report|Certificate)|Biennial|im Jahr|alle zwei Jahre/.test(t)));

/** Einordnung der laufenden Kosten unter allen 51 — aus den Zahlen gerechnet. */
function rangSatz(k: StaatKurz, sp: StaatSprache): string {
  const { rang, gleich, von } = kostenRang(k); const en = sp === "en"; const j = jahresSchnitt(k);
  if (j === 0) return en ? `${gleich} US states charge no recurring fee for an LLC; ${staatName(k, sp)} is one of them.` : `${gleich} Bundesstaaten verlangen keine wiederkehrende Gebühr für eine LLC; ${staatName(k, sp)} gehört dazu.`;
  const teurer = von - rang - gleich + 1;
  return en
    ? `On average, ${usd(j, sp)} a year goes to the state. Among the fifty states and Washington, D.C., ${rang - 1} charge less and ${teurer} charge more.`
    : `An den Staat gehen im Schnitt ${usd(j, sp)} im Jahr. Im Vergleich der fünfzig Staaten und Washington, D.C. verlangen ${rang - 1} weniger und ${teurer} mehr.`;
}

/** Zwei Wege: LLC direkt im Staat — oder Delaware-LLC, die sich dort zusätzlich registriert. */
function zweiWege(d: StaatDaten, k: StaatKurz, sp: StaatSprache): GlobalBlock {
  const en = sp === "en"; const de = K("DE"); const wo = staatIn(k, sp); const kurz = staatKurzname(k, sp);
  // Alaska, Maine und Mississippi verlangen von der registrierten Gesellschaft eine andere laufende Gebühr als von der eigenen LLC.
  const dort: StaatKurz = { ...k, laufend: d.ausland.laufend ?? k.laufend };
  const beide = de.gruendung + 5 * jahresSchnitt(de) + k.ausland + 5 * jahresSchnitt(dort);
  return {
    typ: "tabelle", id: "wege", h2: en ? `Two routes: an LLC ${wo} or a Delaware LLC` : `Zwei Wege: LLC ${wo} oder Delaware-LLC`,
    lead: en
      ? `A company with an office, warehouse or staff ${wo} generally has to be registered there. That works in two ways — with different costs to the states.`
      : `Wer ${wo} ein Büro, ein Lager oder Mitarbeiter hat, muss dort in der Regel registriert sein. Das geht auf zwei Wegen — mit unterschiedlichen Kosten bei den Staaten.`,
    kopf: ["", en ? `LLC formed ${wo}` : `LLC direkt ${wo}`, en ? `Delaware LLC, registered in ${kurz}` : `Delaware-LLC, zusätzlich in ${kurz} registriert`],
    zeilen: [
      [en ? "Formation" : "Gründung", usd(k.gruendung, sp), en ? `${usd(de.gruendung, sp)} in Delaware` : `${usd(de.gruendung, sp)} in Delaware`],
      [en ? "Additional registration" : "Zusätzliche Registrierung", en ? "not needed" : "entfällt", `${usd(k.ausland, sp)} (${d.ausland.name})`],
      [en ? "Each year" : "Laufend", laufendText(k, sp), dort.laufend === 0
        ? (en ? `${laufendText(de, sp)} to Delaware; no recurring fee ${wo}` : `${laufendText(de, sp)} an Delaware; ${wo} keine wiederkehrende Gebühr`)
        : (en ? `${laufendText(de, sp)} to Delaware, plus ${klein(laufendText(dort, sp))} ${wo}` : `${laufendText(de, sp)} an Delaware, dazu ${laufendText(dort, sp)} ${wo}`)],
      [en ? "Formation plus five years" : "Gründung und fünf Jahre", usd(fuenfJahre(k), sp), usd(beide, sp)],
      [en ? "A fit for" : "Passt, wenn", en ? `the business takes place mainly ${wo}` : `das Geschäft vor allem ${wo} stattfindet`, en ? "investors, several states or a familiar company law matter" : "Investoren, mehrere Staaten oder ein vertrautes Gesellschaftsrecht zählen"],
    ],
    hervor: 1,
    fuss: [
      en ? `State fees only, as at ${STAATEN_GEPRUEFT.en}; registered agent, tax returns and local taxes are not included.` : `Nur Gebühren der Staaten, Stand ${STAATEN_GEPRUEFT.de}; Registered Agent, Steuererklärungen und Steuern vor Ort sind nicht enthalten.`,
      en ? "The second route uses the recurring fee the state charges a registered company from another state. In most states it is the same as for an LLC of its own." : "Beim zweiten Weg steht die laufende Gebühr, die der Staat von einer registrierten Gesellschaft aus einem anderen Staat verlangt. In den meisten Staaten ist sie so hoch wie bei einer eigenen LLC.",
    ],
  };
}

/** Der Staat neben den drei Staaten, in denen FIAON gründet. */
function vergleich(k: StaatKurz, sp: StaatSprache): GlobalBlock {
  const en = sp === "en"; const reihe = [k, K("DE"), K("FL"), K("WY")];
  return {
    typ: "tabelle", id: "vergleich", h2: en ? `${staatKurzname(k, sp)} compared with Delaware, Florida and Wyoming` : `${staatKurzname(k, sp)} neben Delaware, Florida und Wyoming`,
    kopf: ["", ...reihe.map((x) => staatKurzname(x, sp))],
    zeilen: [
      [en ? "Formation" : "Gründung", ...reihe.map((x) => usd(x.gruendung, sp))],
      [en ? "To the state each year" : "Laufend an den Staat", ...reihe.map((x) => laufendText(x, sp))],
      [en ? "Formation plus five years" : "Gründung und fünf Jahre", ...reihe.map((x) => usd(fuenfJahre(x), sp))],
      [en ? "Corporate income tax" : "Körperschaftsteuer des Staats", ...reihe.map((x) => steuerText(x.kst, sp))],
      [en ? "Personal income tax" : "Einkommensteuer des Staats", ...reihe.map((x) => steuerText(x.est, sp))],
      ["Sales Tax", ...reihe.map((x) => steuerText(x.ust, sp))],
      [en ? "Owners in the public register" : "Inhaber im öffentlichen Register", ...reihe.map((x) => (x.inhaber === "ja" ? (en ? "yes" : "ja") : x.inhaber === "nein" ? (en ? "no" : "nein") : en ? "in part" : "teilweise"))],
    ],
    hervor: 1,
    fuss: [en ? `State fees and tax rates as at ${STAATEN_GEPRUEFT.en}; sources at the end of the page.` : `Gebühren und Steuersätze der Staaten, Stand ${STAATEN_GEPRUEFT.de}; Quellen am Ende der Seite.`],
  };
}

export function staatSeite(d: StaatDaten, sp: StaatSprache): GlobalSeite {
  const en = sp === "en";
  const k = K(d.code);
  const name = staatName(k, sp); const kurzname = staatKurzname(k, sp); const wo = staatIn(k, sp);
  const p = (de: string, enPfad: string) => (en ? enPfad : de);
  const zw = ZAHLWORT[sp];
  const nV = d.vorteile[sp].length, nN = d.nachteile[sp].length;
  const st = d.steuer;
  // E-700: nach den Nachbarn mit Landgrenze die Staaten, die die Seite zusätzlich nennt (STAAT_WEITERE) — die Überschrift sagt es.
  const weitere = STAAT_WEITERE[d.code];
  const nachbarn = [...(STAAT_NACHBARN[d.code] ?? []), ...(weitere?.codes ?? [])].map(K);
  const { h1, h1b } = staatH1(k, sp);
  const frist = en ? d.laufend.frist_en : d.laufend.frist_de;
  const verzug = en ? d.laufend.verzug_en : d.laufend.verzug_de;

  const zahlen: string[][] = [
    [en ? "Forming an LLC" : "Gründung einer LLC", `${usd(k.gruendung, sp)} — ${en ? d.gruendung.detail_en : d.gruendung.detail_de}`],
    [en ? "Recurring" : "Laufend", d.laufend.turnus === "keine" ? (en ? "no annual report, no fixed annual fee" : "kein Jahresbericht, keine feste Jahresgebühr") : `${laufendText(k, sp)} — ${d.laufend.name}`],
    ...(d.laufend.turnus === "keine" ? [] : [[en ? "Due" : "Frist", frist]]),
    ...(verzug.trim() ? [[en ? "If late" : "Bei Verzug", verzug]] : []),
    ...((en ? d.express.en : d.express.de).trim() ? [[en ? "Expedited service" : "Express", en ? d.express.en : d.express.de]] : []),
    [en ? "Newspaper notice" : "Veröffentlichung in der Zeitung", d.veroeffentlichung.pflicht ? (en ? d.veroeffentlichung.en : d.veroeffentlichung.de) : en ? "not required" : "nicht vorgeschrieben"],
    [en ? "Public register" : "Öffentliches Register", en ? d.register.en : d.register.de],
    [en ? "Registering an LLC from another state" : "Registrierung einer LLC aus einem anderen Staat", `${usd(k.ausland, sp)} — ${d.ausland.name}`],
  ];

  return {
    pfad: staatPfad(k, sp),
    ...(en ? { sprache: "en" as const, schwester: staatPfad(k, "de") } : {}),
    art: "staat",
    seo: { titel: staatTitel(k, sp), beschreibung: staatBeschreibung(k, sp) },
    stand: STAATEN_GEPRUEFT.iso, erschienen: "2026-12-23",
    kennung: `FG · US-${d.code}`,
    auge: staatAuge(k, sp),
    h1, h1b,
    lead: en
      ? `What an LLC ${wo} costs, which report falls due and when, and who the state suits: official figures, ${zw[nV]} advantages and ${zw[nN]} disadvantages side by side. ${punkt(d.wirtschaft[0].en)}`
      : `Was eine LLC ${wo} kostet, welche Meldung wann fällig wird und für wen der Staat passt: amtliche Zahlen, ${zw[nV]} Vorteile und ${zw[nN]} Nachteile nebeneinander. ${punkt(d.wirtschaft[0].de)}`,
    ziffern: [
      { wert: usd(k.gruendung, sp), label: en ? `State fee for forming an LLC ${wo}` : `Gebühr des Staats für die Gründung einer LLC` },
      { wert: k.laufend === 0 ? usd(0, sp) : usd(jahresSchnitt(k), sp), label: en ? "to the state per year, on average" : "im Jahresschnitt an den Staat" },
      { wert: steuerText(k.kst, sp), label: en ? "Corporate income tax of the state" : "Körperschaftsteuer des Staats" },
    ],
    blick: [
      [en ? "Formation" : "Gründung", `${usd(k.gruendung, sp)} (${(en ? d.gruendung.detail_en : d.gruendung.detail_de).replace(/\.$/, "")})`],
      [en ? "Recurring" : "Laufend", d.laufend.turnus === "keine" ? (en ? "no annual report, no fixed annual fee" : "kein Jahresbericht, keine feste Jahresgebühr") : `${laufendText(k, sp)}, ${en ? "due" : "Frist"}: ${frist}`],
      [en ? "Personal income tax" : "Einkommensteuer", steuerText(k.est, sp)],
      ["Sales Tax", k.ust ? `${k.ust[sp]}${(en ? st.umsatz.schnitt_en : st.umsatz.schnitt_de).trim() ? `, ${en ? st.umsatz.schnitt_en : st.umsatz.schnitt_de}` : ""}` : (en ? "none" : "keine")],
      [en ? "Owners in the register" : "Inhaber im Register", en ? d.register.en : d.register.de],
      [en ? "As at" : "Stand", STAATEN_GEPRUEFT[sp]],
    ],
    kurz: en
      ? `Forming an LLC ${wo} costs ${usd(k.gruendung, sp)} in state fees. ${laufendSatz(d, k, sp)} In favour of ${kurzname}: ${punkt(d.vorteile.en[ohneGebuehr(d.vorteile.de)])} Against: ${punkt(d.nachteile.en[ohneGebuehr(d.nachteile.de)])}`
      : `Die Gründung einer LLC ${wo} kostet beim Staat ${usd(k.gruendung, sp)}. ${laufendSatz(d, k, sp)} Für ${kurzname} spricht: ${punkt(d.vorteile.de[ohneGebuehr(d.vorteile.de)])} Dagegen spricht: ${punkt(d.nachteile.de[ohneGebuehr(d.nachteile.de)])}`,
    bloecke: [
      {
        typ: "fuerwider", id: "vor-nachteile", h2: en ? `LLC ${wo}: pros and cons` : `LLC ${wo}: Vorteile und Nachteile`,
        plus: { titel: en ? `Advantages of ${kurzname}` : `Vorteile von ${kurzname}`, punkte: d.vorteile[sp] },
        minus: { titel: en ? `Disadvantages of ${kurzname}` : `Nachteile von ${kurzname}`, punkte: d.nachteile[sp] },
      },
      {
        typ: "tabelle", id: "zahlen", h2: en ? `Costs and deadlines ${wo}` : `Kosten und Fristen ${wo}`,
        lead: rangSatz(k, sp),
        kopf: ["", kurzname], zeilen: zahlen,
        fuss: [en ? `As at ${STAATEN_GEPRUEFT.en}; sources at the end of the page.` : `Stand ${STAATEN_GEPRUEFT.de}; Quellen am Ende der Seite.`],
      },
      zweiWege(d, k, sp),
      {
        typ: "text", id: "steuern", h2: en ? `State taxes ${wo}` : `Steuern des Staats ${wo}`,
        absaetze: [
          `${en ? "Corporate income tax" : "Körperschaftsteuer"}: ${punkt(en ? st.koerperschaft.en : st.koerperschaft.de)}`,
          ...((en ? st.eigene.en : st.eigene.de).trim() ? [`${en ? "Other business taxes" : "Weitere Steuern für Unternehmen"}: ${punkt(en ? st.eigene.en : st.eigene.de)}`] : []),
          k.ust
            ? `Sales Tax: ${k.ust[sp]}${(en ? st.umsatz.schnitt_en : st.umsatz.schnitt_de).trim() ? `, ${en ? st.umsatz.schnitt_en : st.umsatz.schnitt_de}` : ""}. ${en ? "It is charged on sales to end customers and is separate from income tax." : "Sie fällt beim Verkauf an Endkunden an und ist von der Einkommensteuer getrennt."}`
            : en ? `Sales Tax: ${name} levies no state sales tax${st.umsatz.schnitt_en.trim() ? `; the average is ${st.umsatz.schnitt_en}` : ""}.` : `Sales Tax: Der Staat ${name} erhebt keine eigene Sales Tax${st.umsatz.schnitt_de.trim() ? `; im Schnitt sind es ${st.umsatz.schnitt_de}` : ""}.`,
        ],
        nach: en
          ? `These are taxes of the state. Federal filings such as Form 5472 apply in every state. ${satz("S10", sp)}`
          : `Das sind Steuern des Bundesstaats. Die Meldungen an den Bund, zum Beispiel Form 5472, gelten in jedem Staat. ${satz("S10", sp)}`,
      },
      {
        typ: "fuerwider", id: "passt", h2: en ? `When ${kurzname} fits — and when it does not` : `Wann ${kurzname} passt — und wann nicht`,
        plus: { titel: en ? "A good fit" : "Passt gut", punkte: d.passt[sp] },
        minus: { titel: en ? "Less of a fit" : "Passt weniger", punkte: d.passt_weniger[sp] },
      },
      { typ: "text", id: "besonderheit", h2: en ? d.besonderheit.titel_en : d.besonderheit.titel_de, absaetze: [en ? d.besonderheit.en : d.besonderheit.de] },
      ...(d.wirtschaft.length > 1 ? [{
        typ: "text" as const, id: "wirtschaft", h2: en ? `Business ${wo}` : `Wirtschaft ${wo}`,
        absaetze: d.wirtschaft.slice(1).map((w) => punkt(w[sp])),
      }] : []),
      vergleich(k, sp),
      {
        typ: "paket", id: "mandat", h2: en ? "One engagement" : "Ein Mandat",
        lead: `${vierSchritte(sp).schritte[0].text} ${sechsSchritte(sp).schritte[1].ihrTeil} ${en
          ? `Our standard states are Delaware, Florida and Wyoming; if your business takes place ${wo}, we agree the right route with you in a call.`
          : `Unsere Standard-Staaten sind Delaware, Florida und Wyoming; findet Ihr Geschäft ${wo} statt, stimmen wir den passenden Weg im Gespräch mit Ihnen ab.`}`,
        paket: "global_struktur",
      },
      {
        typ: "verzeichnis", id: "nachbarn", h2: ["AK", "HI"].includes(d.code) ? (en ? "Other states in the west" : "Weitere Staaten im Westen")
          : weitere?.region === "westen" ? (en ? `States next to ${kurzname} and others in the west` : `Nachbarstaaten von ${kurzname} und weitere Staaten im Westen`)
          : weitere?.region === "neuengland" ? (en ? `States next to ${kurzname} and others in New England` : `Nachbarstaaten von ${kurzname} und weitere Staaten in Neuengland`)
          : (en ? `States next to ${kurzname}` : `Nachbarstaaten von ${kurzname}`),
        eintraege: nachbarn.map((n) => ({ pfad: staatPfad(n, sp), tag: `${usd(n.gruendung, sp)} · ${laufendText(n, sp)}` })),
      },
    ],
    fragen: d.fragen.map((f) => (en ? { f: f.f_en, a: f.a_en } : { f: f.f_de, a: f.a_de })),
    paket: "global_struktur",
    weiter: [STAATEN_UEBERSICHT[sp], p("/business/us-firmengruendung", "/en/business/us-company-formation"), p("/business/wissen/bundesstaat-waehlen", "/en/business/knowledge/choosing-a-state"), p("/business/kosten", "/en/business/costs"), p("/business/wissen/handelsregister-usa", "/en/business/knowledge/us-company-registers")],
    quellen: d.quellen.map((q) => ({ titel: en ? q.titel_en : q.titel, url: q.url })),
    prio: 0.6,
  };
}

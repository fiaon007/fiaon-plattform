// ═══════════════════════════════════════════════════════════════════════════
// DEMO-ZUGANG DES PARTNERBEREICHS (/partner/demo?bereich=…, E-388, 16.10.2026)
//
// Justin: „auf der Seite einen Demo-Zugang, damit die Dienstleister sehen wie es aussehen könnte — auf max gehen, dass
// man viele Kunden, viel Zahlen sieht, richtig anspruchsvoll“. Derselbe Partnerbereich wie für echte Partner
// (client/src/pages/koop-partner.tsx), nur mit erfundenen Beispieldaten — klar gekennzeichnet, ohne Server, ohne Speichern.
// Namen, Nummern und Adressen sind ausgedacht (Telefon 0000-Bereich, E-Mail @beispiel.de).
// ═══════════════════════════════════════════════════════════════════════════
import { NETZ_PREISE, type NetzBereich } from "@shared/fiaon-partnernetz";
import { GESPRAECH_THEMEN } from "@shared/fiaon-partner-gespraech";
import { koopBeginnzeiten, koopTagPlus, koopTerminTagMoeglich, type KoopZeiten } from "@shared/fiaon-koop-lieferung";
import type { Gespraech, VorsorgeSicht } from "@/pages/partner-raum";

const VOR = ["Sarah", "Thomas", "Lena", "Jonas", "Miriam", "Daniel", "Aylin", "Marco", "Julia", "Kevin", "Nadine", "Patrick", "Svenja", "Mehmet", "Katrin", "Florian", "Ivana", "Tobias", "Melanie", "Sebastian", "Anja", "Lukas", "Elif", "Stefan", "Carina", "Dominik", "Jessica", "René", "Sandra", "Marcel"];
const NACH = ["Krüger", "Meier", "Becker", "Wolf", "Schulz", "Hoffmann", "Yilmaz", "Neumann", "Lange", "Schmitt", "Braun", "Zimmermann", "Hartmann", "Koch", "Richter", "Klein", "Petrović", "Schröder", "Weber", "Fuchs", "Keller", "Lorenz", "Demir", "Vogel", "Frank", "Berger", "Kaiser", "Engel", "Busch", "Seidel"];

const THEMEN: Record<NetzBereich, string[]> = {
  vorsorge: ["Altersvorsorge und Sparen (zum Beispiel Lebens- oder Rentenversicherung)", "Krankenzusatzversicherung", "Absicherung der Kinder", "Vermögensaufbau", "Absicherung von Einkommen und Familie"],
  recht: ["Inkasso und Forderungen", "Verbraucherrecht", "Mietrecht", "Arbeitsrecht", "Insolvenz und Schuldenbereinigung"],
  steuern: ["Steuererklärung 2025", "Steuererklärungen 2023–2025 nachholen", "Einspruch gegen Bescheid", "Belege ordnen und Erstattung prüfen"],
  energie: ["Stromwechsel · 2.400 kWh", "Stromwechsel · 3.100 kWh", "Gaswechsel · 12.000 kWh", "Stromwechsel · 1.800 kWh", "Gaswechsel · 9.500 kWh"],
  telekom: ["Mobilfunk · 20 GB mit Rufnummernmitnahme", "Internet 250 Mbit/s", "Mobilfunk · 10 GB", "Internet 100 Mbit/s + Festnetz", "Mobilfunk · 40 GB"],
};
const NOTIZEN: Record<NetzBereich, string[]> = {
  vorsorge: ["zwei Kinder, möchte für beide etwas ansparen", "selbstständig seit 2024, bisher keine Absicherung", "möchte Zähne und Brille absichern", "Termin lieber abends", "hat schon eine Riester-Rente, will prüfen lassen"],
  recht: ["Schreiben eines Inkassobüros vom 02.10., Frist 16.10.", "Kündigung erhalten, Klagefrist läuft", "Nebenkostenabrechnung mit Nachforderung", "Forderung aus 2019, Verjährung fraglich", ""],
  steuern: ["Belege liegen digital vor", "Kinderbetreuungskosten und Fahrtkosten", "zwei Arbeitgeber in 2025", "Bescheid vom 22.09. mit Nachzahlung", ""],
  energie: ["Abschlag bisher 142 € im Monat", "Grundversorgung seit 2023", "Umzug zum 01.12.", "Zählernummer liegt vor", ""],
  telekom: ["Rufnummer mitnehmen", "braucht Internet für Homeoffice", "kein Gerät gewünscht", "Prepaid bisher", ""],
};
const ARTEN = ["Telefon", "Video", "Telefon", "vor Ort", "Telefon"];
const GRUENDE = [
  { key: "daten_falsch", text: "Kontaktdaten falsch oder nicht erreichbar" },
  { key: "nicht_erschienen", text: "Nicht erschienen, binnen sieben Tagen kein Ersatztermin erreichbar" },
  { key: "keine_einwilligung", text: "Interessent bestreitet Einwilligung oder Gesprächswunsch" },
  { key: "dublette", text: "Schon einmal zum selben Thema übermittelt" },
  { key: "minderjaehrig_ausland", text: "Minderjährig oder wohnt nicht in Deutschland" },
];
const DEMO_SPARTEN: Record<NetzBereich, [string, string]> = { vorsorge: ["", ""], recht: ["", ""], steuern: ["", ""], energie: ["Strom", "Gas"], telekom: ["Mobilfunk", "Internet und Festnetz"] };
const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
const eur = (c: number) => `${(c / 100).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
const tag = (d: Date) => d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
const zeit = (d: Date) => `${d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" })} um ${d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr`;

/** Bereichsabhängige Wörter im Partnerbereich (Demo und — für Vorsorge — echter Bereich identisch). */
export const DEMO_WORTE: Record<NetzBereich, { kontakteTitel: string; einheit: string; partner: string; gruss: string; modell: string }> = {
  vorsorge: { kontakteTitel: "Ihre Termine", einheit: "Kontakte", partner: "Finanz- und Vermögensberatung Muster", gruss: "Herr Muster", modell: "89 € netto je Kontakt" },
  recht: { kontakteTitel: "Ihre Erstberatungen", einheit: "Erstberatungen", partner: "Kanzlei Muster & Partner", gruss: "Frau Muster", modell: "Partnerplatz 690 € netto im Monat" },
  steuern: { kontakteTitel: "Ihre Erstgespräche", einheit: "Erstgespräche", partner: "Steuerkanzlei Muster", gruss: "Herr Muster", modell: "Partnerplatz 490 € netto im Monat" },
  energie: { kontakteTitel: "Ihre Wechselaufträge", einheit: "Wechsel", partner: "Stadtwerke Muster", gruss: "Frau Muster", modell: "129 € je Strom-, 159 € je Gaswechsel, netto" },
  telekom: { kontakteTitel: "Ihre Vertragsaufträge", einheit: "Verträge", partner: "Muster Mobilfunk", gruss: "Herr Muster", modell: "99 € je Mobilfunkvertrag, 149 € je Anschluss, netto" },
};

/** Ein deterministischer Zufall — dieselbe Demo bei jedem Aufruf. */
function zufall(seed: number) { let s = seed; return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }

export function demoSicht(bereich: NetzBereich, jetzt = new Date()): any {
  const r = zufall(bereich.length * 7919 + 17);
  const preis = NETZ_PREISE[bereich];
  const platz = preis.modell === "platz";
  const je = (i: number) => (preis.zweitCents && i % 3 === 2 ? preis.zweitCents : preis.cents);
  const w = DEMO_WORTE[bereich];
  // Termine dieses Monats: 74 (Vorsorge), etwas weniger in anderen Bereichen.
  const anzahl = { vorsorge: 74, recht: 41, steuern: 36, energie: 63, telekom: 58 }[bereich];
  const monatStart = new Date(jetzt.getFullYear(), jetzt.getMonth(), 1, 0);
  const kontakte = Array.from({ length: anzahl }, (_, i) => {
    const vor = VOR[Math.floor(r() * VOR.length)]; const nach = NACH[Math.floor(r() * NACH.length)];
    const termin = new Date(monatStart.getTime() + Math.floor((i / anzahl) * 26 + 2) * 864e5 + (9 + Math.floor(r() * 8)) * 3600e3);
    if (termin.getDay() === 0) termin.setDate(termin.getDate() + 1);
    if (termin.getDay() === 6) termin.setDate(termin.getDate() + 2);
    const vorbei = termin < jetzt;
    const reklamiert = !platz && vorbei && i % 23 === 7;
    const abgelehnt = !platz && vorbei && i % 31 === 12;
    const t = THEMEN[bereich][Math.floor(r() * THEMEN[bereich].length)];
    const notiz = NOTIZEN[bereich][Math.floor(r() * NOTIZEN[bereich].length)] || null;
    const bis = new Date(termin.getTime() + 8 * 864e5);
    return {
      id: 1000 + i, name: `${vor} ${nach}`, telefon: `+49 30 0000 ${String(1000 + i).slice(-4)}`, email: `${vor.toLowerCase()}.${nach.toLowerCase().replace(/[^a-z]/g, "")}@beispiel.de`,
      thema: t, termin: termin.toISOString(), terminText: bereich === "energie" ? `Lieferbeginn ${tag(new Date(termin.getTime() + 30 * 864e5))}` : bereich === "telekom" ? `Aktivierung ${tag(termin)}` : zeit(termin),
      art: bereich === "energie" || bereich === "telekom" ? "Auftrag" : ARTEN[i % ARTEN.length], dauerMin: bereich === "energie" || bereich === "telekom" ? 0 : 60,
      notiz, uebermitteltAm: new Date(termin.getTime() - 3 * 864e5).toISOString(), ersatz: i % 37 === 20,
      status: reklamiert ? "reklamiert" : "uebermittelt",
      reklamation: reklamiert ? { grund: GRUENDE[i % 2].text, wahl: "ersatz", ergebnis: "berechtigt", begruendung: "Berechtigt — die Vergütung entfällt, und Sie bekommen einen Ersatzkontakt (außerhalb Ihrer Wunschmenge)." }
        : abgelehnt ? { grund: GRUENDE[3].text, wahl: "gutschrift", ergebnis: "abgelehnt", begruendung: "Abgelehnt — derselbe Interessent wurde in den letzten 6 Monaten zu diesem Thema nicht übermittelt." } : null,
      reklamierbarBis: !reklamiert && !abgelehnt && jetzt < bis && !platz ? bis.toISOString() : null,
      keinKontakt: vorbei && i % 29 === 3,
      // E-390: Energie und Telefon — Abschlüsse meldet der Partner; ein Teil gemeldet, ein Teil offen, wenige ohne Vertrag.
      abschluss: preis.modell === "abschluss" ? (vorbei && i % 5 !== 4
        ? { am: new Date(termin.getTime() + 2 * 864e5).toISOString(), art: (i % 3 === 2 ? DEMO_SPARTEN[bereich][1] : DEMO_SPARTEN[bereich][0]), kein: false, betrag: eur(je(i)), meldbar: false }
        : vorbei ? { am: null, art: null, kein: true, betrag: null, meldbar: false }
        : { am: null, art: null, kein: false, betrag: null, meldbar: true }) : null,
    };
  }).sort((a, b) => (a.termin < b.termin ? 1 : -1));
  // Verlauf der letzten sechs Monate (der laufende zuletzt).
  const reihe = { vorsorge: [38, 46, 52, 47, 61, 69], recht: [22, 27, 31, 29, 36, 41], steuern: [31, 18, 14, 22, 29, 36], energie: [29, 37, 44, 41, 55, 63], telekom: [26, 33, 38, 45, 51, 58] }[bereich];
  const verlauf = reihe.map((n, k) => {
    const d = new Date(jetzt.getFullYear(), jetzt.getMonth() - (5 - k), 1);
    const rekl = platz ? 0 : Math.max(1, Math.round(n * 0.04));
    const betrag = platz ? preis.cents : Array.from({ length: n - rekl }, (_, i) => je(i)).reduce((s, c) => s + c, 0);
    return { monat: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, monatText: `${MONATE[d.getMonth()]} ${d.getFullYear()}`, kontakte: k === 5 ? anzahl : n, reklamiert: rekl, betragCents: betrag, laufend: k === 5 };
  });
  const rechnungen = verlauf.slice(0, 5).reverse().map((v, i) => ({
    monat: v.monat, monatText: v.monatText, anzahl: v.kontakte, betrag: eur(v.betragCents), gutschrift: !platz && i % 2 === 0 ? eur(preis.cents) : null,
    nummer: `FIAON-INV-${v.monat.slice(0, 4)}-0${String(410 - i * 67).padStart(4, "0")}`, status: "bezahlt", faellig: null, zahlung: null, pdf: null,
  }));
  const woche = Math.min(18, anzahl);
  return {
    ok: true, demo: true, demoBereich: bereich, demoWorte: { ...w, platz, ohneZeiten: false },
    modell: preis.modell === "abschluss" ? "abschluss" : platz ? "platz" : "kontakt",
    sparten: preis.modell === "abschluss" ? [{ name: DEMO_SPARTEN[bereich][0], betrag: eur(preis.cents) }, { name: DEMO_SPARTEN[bereich][1], betrag: eur(preis.zweitCents ?? preis.cents) }] : [],
    ref: "FIAON-IA-KDEMO01", partner: w.partner, anrede: `Guten Tag ${w.gruss}`, gruss: w.gruss, email: "partner@beispiel.de",
    preis: w.modell, reklamationTage: 7,
    stand: {
      angebotId: 0, ref: "FIAON-IA-KDEMO01", partnerName: w.partner, aktiv: true, sperre: null, ruht: null, startRahmen: null,
      woche: { geliefert: woche, wunsch: 20, montag: "" }, monat: { monat: verlauf[5].monat, geliefert: anzahl }, ersatzOffen: platz ? 0 : 1,
      zeiten: { tage: [1, 2, 3, 4, 5], von: "09:00", bis: "18:00", dauerMin: 60, arten: ["telefon", "video", "vor_ort"] },
      themen: THEMEN[bereich], preisCents: preis.cents,
      zeitenText: "Mo, Di, Mi, Do, Fr · 09:00–18:00 Uhr · 60 Min. · Telefon, Video, vor Ort",
    },
    gruende: GRUENDE,
    kontakte, rechnungen, verlauf,
    ...(bereich === "vorsorge" ? { vorsorge: demoTerminbuch(jetzt), berechnungAusgesetzt: true, rechnungen: [], stand: demoStand(jetzt) } : {}),
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// E-617: „Ihr Terminbuch“ mit erfundenen Beispieldaten — Demo-Zugang und Vorschau.
// ═══════════════════════════════════════════════════════════════════════════
const DEMO_ZEITEN: KoopZeiten = {
  tage: [1, 2, 3, 4, 5, 6], von: "09:00", bis: "20:00", dauerMin: 60, pufferMin: 0, arten: ["telefon", "video", "vor_ort"],
  woche: { 1: [{ von: "09:00", bis: "12:00" }, { von: "13:00", bis: "19:00" }], 2: [{ von: "10:00", bis: "20:00" }], 3: [{ von: "09:00", bis: "12:00" }, { von: "13:00", bis: "19:00" }], 4: [{ von: "10:00", bis: "20:00" }], 5: [{ von: "09:00", bis: "15:00" }], 6: [{ von: "10:00", bis: "13:00" }] },
};
const DEMO_LEUTE: [string, string[], string, string | null][] = [
  ["Sarah Krüger", ["familie", "sparen"], "telefon", "Wir bekommen im Frühjahr unser zweites Kind."], ["Thomas Meier", ["altersvorsorge"], "video", null], ["Aylin Demir", ["finanzierung", "absicherung"], "telefon", "Ich plane ein Auto und möchte vorher alles sauber durchsprechen."],
  ["Jonas Becker", ["ueberblick"], "vor_ort", "Bringe meinen Ordner mit."], ["Miriam Wolf", ["zusatz"], "telefon", null], ["Marco Petrović", ["immobilie", "absicherung"], "video", "Wir schauen uns gerade Wohnungen an."],
  ["Lena Hoffmann", ["sparen", "altersvorsorge"], "telefon", null], ["Mehmet Yilmaz", ["absicherung"], "telefon", "Am liebsten nach der Arbeit."], ["Nadine Schulz", ["familie"], "vor_ort", null], ["Florian Richter", ["finanzierung"], "telefon", null], ["Katrin Vogel", ["altersvorsorge", "ueberblick"], "video", null], ["Tobias Lange", ["sparen"], "telefon", null],
];
/** Berliner Wandzeit → ISO (Winter/Sommer über formatToParts). */
function berlinIso(tag: string, min: number): string {
  const roh = new Date(`${tag}T${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}:00Z`);
  const h = Number(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false }).formatToParts(roh).find((p) => p.type === "hour")?.value);
  return new Date(roh.getTime() - ((h - Math.floor(min / 60) + 24) % 24) * 3600e3).toISOString();
}
const demoStand = (jetzt: Date) => ({
  angebotId: 0, ref: "FIAON-IA-KDEMO01", partnerName: "Muster", aktiv: true, sperre: null, ruht: null, startRahmen: null, woche: { geliefert: 7, wunsch: 25, montag: "" }, monat: { monat: jetzt.toISOString().slice(0, 7), geliefert: 12 },
  ersatzOffen: 0, zeiten: DEMO_ZEITEN, themen: [], preisCents: 0, zeitenText: "",
});
export function demoTerminbuch(jetzt = new Date(), profil?: Partial<VorsorgeSicht["profil"]>): VorsorgeSicht {
  const heute = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(jetzt);
  const titel = (k: string) => GESPRAECH_THEMEN.find((t) => t.key === k)?.titel ?? k;
  const g: Gespraech[] = []; const belegt = new Set<string>();
  const setzen = (i: number, iso: string, rest: Partial<Gespraech> = {}) => {
    const [name, themen, art, nachricht] = DEMO_LEUTE[i % DEMO_LEUTE.length]; belegt.add(iso);
    g.push({
      id: 900 + g.length, name, telefon: `0157 0000 ${String(2100 + i * 37).slice(-4)}`, email: `${name.toLowerCase().replace(/[^a-z ]/g, "").replace(" ", ".")}@beispiel.de`, themen: themen.map(titel), nachricht,
      termin: iso, dauerMin: 60, art, artText: art === "video" ? "Video" : art === "vor_ort" ? "In Ihrem Büro" : "Telefon", abgesagt: false, abgesagtVon: null, ergebnis: null, neu: false,
      gebuchtAm: new Date(jetzt.getTime() - (i + 1) * 5 * 3600e3).toISOString(), verschobenVon: null, keinKontakt: false, ics: "#",
      einwilligung: { am: jetzt.toISOString(), selbst: true, wortlaut: "Ich möchte ein kostenloses Gespräch … (Beispiel)" }, ...rest,
    });
  };
  // Heute: einer in einer guten halben Stunde (auf die nächste halbe Stunde gerundet), dann die nächsten Tage in den freien Zeiten.
  const gleich = new Date(Math.ceil((jetzt.getTime() + 25 * 60e3) / 1800e3) * 1800e3);
  const st = Number(new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", hour12: false }).formatToParts(gleich).find((p) => p.type === "hour")?.value);
  // Abends und nachts wirkt ein Termin „in 30 Minuten“ falsch: Dann beginnt das Buch morgen.
  const spaet = st < 8 || st >= 20;
  if (!spaet) setzen(0, gleich.toISOString(), { neu: true });
  let i = spaet ? 0 : 1;
  for (let n = 1; n <= 14 && i < 10; n++) {
    const tag = koopTagPlus(heute, n); const m = koopBeginnzeiten(DEMO_ZEITEN, tag);
    for (const k of [[1, 4], [2], [0, 3, 6], [5]][n % 4]) if (m[k] != null && i < 10) { setzen(i, berlinIso(tag, m[k]), i === 2 || i === 4 ? { neu: true } : i === 5 ? { verschobenVon: "kunde" } : {}); i++; }
  }
  let zurueck = 1;
  for (const [j, r] of ([[10, null], [11, "gefuehrt"], [6, "folgetermin"], [8, "gefuehrt"], [3, "nicht_erreicht"]] as [number, string | null][])) {
    let tag = koopTagPlus(heute, -zurueck); while (!koopBeginnzeiten(DEMO_ZEITEN, tag).length) tag = koopTagPlus(heute, -(++zurueck));
    const m = koopBeginnzeiten(DEMO_ZEITEN, tag); setzen(j, berlinIso(tag, m[(j * 2) % m.length]), { ergebnis: r }); zurueck++;
  }
  const frei: VorsorgeSicht["frei"] = [];
  for (let n = 1; n <= 21; n++) { const tag = koopTagPlus(heute, n); if (koopTerminTagMoeglich(tag, heute)) for (const m of koopBeginnzeiten(DEMO_ZEITEN, tag)) { const iso = berlinIso(tag, m); if (!belegt.has(iso)) frei.push({ iso, tag, zeit: `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}` }); } }
  const p = { name: "Max Muster", herrFrau: "Herr Muster", rolle: "selbstständiger Vermögensberater, Partner von FIAON", foto: null, vorstellung: null, telefon: "0157 00000000", email: "max.muster@beispiel.de", buero: { strasse: "Musterstraße 1", plzOrt: "40000 Musterstadt", karte: "#" }, angaben: null, ...profil };
  return {
    neu: true, profil: p,
    profilEingabe: { rolle: p.rolle.split(",")[0], vorstellung: p.vorstellung ?? "", telefon: p.telefon ?? "", email: p.email ?? "", meldungAn: "", video: "", angaben: p.angaben ?? "", finanzierungOk: true, themenAus: [] },
    themenAlle: GESPRAECH_THEMEN.map((t) => ({ key: t.key, titel: t.titel, frage: t.frage, erlaubnis: !!t.erlaubnis })),
    seiteVorschau: "#", kalenderAbo: { webcal: "#", adresse: "https://www.fiaon.com/kalender", google: "#" }, frei, gespraeche: g,
  };
}

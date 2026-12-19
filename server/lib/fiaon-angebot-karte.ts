// ═══════════════════════════════════════════════════════════════════════════
// DIE MAIL „ANGEBOT GEÖFFNET“ ALS LIVE-KARTE (E-603, 19.12.2026)
//
// Justin (19.12.2026, Bildschirmfoto der bisherigen Meldung): „Das Layout auch anders machen, viel besser, schöner,
// detailierter, mach mir 3 Vorschläge“ — gewählt: „1. Live Karte“. Entwurf und Befund:
// ~/Desktop/FIAON/10_Nacharbeit/2026-12-19_Angebot-Meldung_neu/ (mail-v1.html).
//
// ── WAS HIER STEHT ─────────────────────────────────────────────────────────
//   · REIN: keine Datenbank, kein Netz, keine Uhr (jetzt kommt als Parameter). Daten baut fiaon-global-angebot-aufrufe.ts
//     (angebotKarteDaten), Prüfstand und Vorschau rendern dieselbe Mail.
//   · Aufbau (von oben): Kopfzeile mit „NEU · HH:MM“ · was gerade passiert ist · die Navy-Karte (Name, Angebot, Telefon
//     als tel:, WhatsApp als wa.me, Mail als mailto) · Urteil mit Gründen + „Für dich“ · vier Kacheln (Besuche, Lesezeit,
//     Geräte, Stand) · „Was gelesen wurde“ (Balken je Abschnitt, Seitenreihenfolge) · Besuche (gebündelt, neueste zuerst,
//     Orts-Hinweis) · Das Angebot · Knöpfe · Fuß.
//   · Ehrliche Zählung: viele Abrufe derselben Art kurz hintereinander sind EIN Eintrag („Vertrag-PDF · 10 Abrufe“) —
//     der Browser lädt PDFs oft in Stücken. Die Zahlen im Kopf (Seite n×, Besuche) bleiben die aus aufrufZusammenfassung.
//   · Sicherheit: alles vom Kunden wird maskiert; Links entstehen nur aus Adressen, die WIR bauen (tel:/wa.me aus den
//     Ziffern, mailto: nur bei gültiger Adresse, Chefbüro). Keine IP in der Mail (Gegenprüfung F1 vom 01.10.2026).
//   · Intern: Justin wird geduzt. Kein Bank-Satz, keine Zinszahl, keine Zusage (E-468). Der Einstiegssatz verrät nie,
//     dass wir mitlesen.
// Repo öffentlich: keine Kundendaten im Code — Beispiele nur im Prüfstand mit erfundenen Menschen.
// ═══════════════════════════════════════════════════════════════════════════

export type KarteUrteil = "angenommen" | "heiss" | "warm" | "erster_blick";

export interface KarteAbschnitt { t: string; s: number; o: number; k?: string }
export interface KarteBesuch {
  /** Zeitpunkt (Beginn) und optional Ende des Eintrags. */
  am: Date; bis?: Date | null;
  art: "seite" | "pdf" | "pruefbericht" | "auswahl" | "erstellt";
  titel: string; zeile: string; neu?: boolean;
  /** Die Geräte dieses Eintrags (zum Zählen, z. B. Vertrag-PDF auf 2 Geräten). */
  geraete?: string[];
}

export interface AngebotKarteDaten {
  ref: string;
  /** „Kapital-Angebot“, „Individualangebot“ … */
  artText: string;
  kunde: { name: string; firma?: string | null; telefon?: string | null; email?: string | null };
  /** Ein Satz, was gerade passiert ist („wieder im Angebot“), und wann. */
  ereignis: { am: Date; titel: string; geraet: string | null; ort: string | null; besuchNr: number; ortszeit?: string | null };
  zahlen: { geoeffnet: number; besuche: number; vertragPdf: number; pruefberichtPdf: number; geraete: number; erster: Date | null };
  lesen: { sekunden: number; abschnitte: KarteAbschnitt[]; tiefste: number | null; anzahl: number | null };
  besuche: KarteBesuch[];
  ortHinweis: string | null;
  angebot: { zeilen: [string, string][]; gueltigBis: string | null; restTage: number | null; status: string; angenommenAm: Date | null };
  links: { angebot: string; aufrufe: string };
}

// ── kleine Helfer (rein) ─────────────────────────────────────────────────────
const esc = (s: unknown) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const ZEIT = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short", day: "2-digit", month: "2-digit" });
const berlinTag = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(d);
export const uhr = (d: Date) => ZEIT.format(d);
/** „08:17“ heute, „Fr 14:00“ in den letzten 6 Tagen, sonst „Fr, 11.12. 14:00“. */
export function wann(d: Date, jetzt: Date): string {
  if (berlinTag(d) === berlinTag(jetzt)) return uhr(d);
  const tage = (jetzt.getTime() - d.getTime()) / 86_400_000;
  const kurz = TAG.format(d).replace(/,?\s.*$/, "").replace(/\.$/, "");
  return tage < 6 ? `${kurz} ${uhr(d)}` : `${TAG.format(d).replace(",", "")} ${uhr(d)}`;
}
export const mmss = (sek: number) => `${Math.floor(Math.max(0, sek) / 60)}:${String(Math.round(Math.max(0, sek)) % 60).padStart(2, "0")}`;
const ziffern = (t: string | null | undefined) => String(t ?? "").replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "");
const gueltigeMail = (m: string | null | undefined) => /^[^\s@<>"']{1,64}@[^\s@<>"']{1,190}\.[a-z]{2,24}$/i.test(String(m ?? "").trim());
/** „+4915758257336“ → „+49 157 58257336“ (nur zum Lesen). */
export function telefonLesbar(t: string | null | undefined): string {
  const z = ziffern(t);
  const m = /^\+(49|43|41)(\d{3})(\d+)$/.exec(z);
  return m ? `+${m[1]} ${m[2]} ${m[3]}` : z;
}

/** Sekunden im Abschnitt „Prüfung starten“/„Annahme“ (Schlüssel annahme) — 0, wenn keiner. */
function annahmeAbschnitt(a: KarteAbschnitt[]): KarteAbschnitt | null {
  return a.find((x) => x.k === "annahme") ?? a.find((x) => /prüfung starten|annehmen|annahme/i.test(x.t)) ?? null;
}

/** Urteil + Gründe. Rein — die Regeln stehen hier und nirgends sonst. */
export function karteUrteil(d: Pick<AngebotKarteDaten, "zahlen" | "lesen" | "angebot" | "besuche">): { stufe: KarteUrteil; satz: string; gruende: string[] } {
  if (d.angebot.angenommenAm || d.angebot.status === "angenommen") {
    return { stufe: "angenommen", satz: "Angenommen — jetzt zählt der Start.", gruende: [] };
  }
  const z = d.zahlen; const l = d.lesen;
  const bisEnde = l.anzahl != null && l.anzahl > 0 && l.tiefste != null && l.tiefste >= l.anzahl - 1;
  const ann = annahmeAbschnitt(l.abschnitte);
  const annSek = ann?.s ?? 0;
  const pdfGeraete = new Set(d.besuche.filter((b) => b.art === "pdf").flatMap((b) => b.geraete ?? [])).size;
  const gruende: string[] = [];
  if (bisEnde) gruende.push(`bis zum Ende gelesen (${l.anzahl} von ${l.anzahl})`);
  if (annSek >= 30 && ann) gruende.push(`${mmss(annSek)} Min. bei „${ann.t}“`);
  if (z.vertragPdf > 0) gruende.push(pdfGeraete > 1 ? `Vertrag-PDF auf ${pdfGeraete} Geräten` : "Vertrag-PDF geöffnet");
  if (z.besuche >= 2) {
    const neueste = d.besuche.find((b) => b.art !== "erstellt")?.am ?? null;
    const std = neueste && z.erster ? (neueste.getTime() - z.erster.getTime()) / 3_600_000 : null;
    gruende.push(`${z.besuche}. Besuch${std == null ? "" : std < 1 ? " in unter 1 Std." : std < 48 ? ` in ${Math.round(std)} Std.` : ` in ${Math.round(std / 24)} Tagen`}`);
  }
  if (l.sekunden >= 300) gruende.push(`${Math.round(l.sekunden / 60)} Min. gelesen`);
  const heiss = (bisEnde && (annSek >= 60 || z.vertragPdf > 0)) || (z.besuche >= 3 && z.vertragPdf > 0) || annSek >= 120;
  if (heiss) {
    const satz = ann && annSek >= 60
      ? `Stand ${annSek >= 150 ? "fast " + Math.round(annSek / 60) + " Minuten" : mmss(annSek) + " Min."} vor „${ann.t}“ — und hat nicht geklickt.`
      : "Hat bis zum Ende gelesen und den Vertrag geöffnet — noch nicht zugesagt.";
    return { stufe: "heiss", satz, gruende };
  }
  if (l.sekunden >= 120 || z.besuche >= 2 || z.vertragPdf > 0) {
    return { stufe: "warm", satz: z.besuche >= 2 ? "Kommt wieder und liest sich ein." : "Liest sich ein.", gruende };
  }
  return { stufe: "erster_blick", satz: "Erster Blick ins Angebot.", gruende };
}

/** Der Betreff — EINER je Angebot (der Faden hält ihn fest; ein neuer entsteht nur ohne Faden). Rein. */
export function karteBetreff(d: Pick<AngebotKarteDaten, "kunde" | "artText" | "angebot" | "ref">, rahmen?: string | null): string {
  const wer = [d.kunde.name, d.kunde.firma].filter(Boolean).join(" · ") || "Kunde";
  const was = rahmen ? `${d.artText.replace(/-Angebot$/, "")} ${rahmen}` : d.artText;
  const t = `Angebot · ${wer} · ${was}`;
  return t.length > 140 ? `${t.slice(0, 139)}…` : t;
}

/** Die Vorschauzeile im Posteingang. Rein. */
export function karteVorschau(d: AngebotKarteDaten, u: ReturnType<typeof karteUrteil>): string {
  const e = d.ereignis;
  const teile = [`NEU ${uhr(e.am)}`, `${e.titel}${e.besuchNr > 1 ? ` (${e.besuchNr}. Besuch)` : ""}`, [e.geraet?.split(" · ")[0], e.ort].filter(Boolean).join(", ")];
  const stufe = u.stufe === "heiss" ? `heiß: ${u.satz.replace(/ — und hat nicht geklickt\.$/, ", nicht geklickt")}` : u.stufe === "angenommen" ? "angenommen" : "";
  return [...teile, stufe].filter(Boolean).join(" · ").slice(0, 200);
}

// ═══════════════════════════════════════════════════════════════════════════
// DAS HTML (rein)
// ═══════════════════════════════════════════════════════════════════════════
const F = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const NAVY = "#12284a", INK = "#101828", T2 = "#475467", T3 = "#667085", LINIE = "#e4e7ec", GRUND = "#eef1f6";
const HEISS = "#f04a23", GRUEN = "#12a150", GELB = "#c98a00", GRAU = "#98a2b3";
const STUFE_FARBE: Record<KarteUrteil, string> = { angenommen: GRUEN, heiss: HEISS, warm: "#e0a100", erster_blick: "#4a90d9" };
const STUFE_WORT: Record<KarteUrteil, string> = { angenommen: "Angenommen.", heiss: "Heiß.", warm: "Warm.", erster_blick: "Neu." };

const punkt = (c: string, g = 8) => `<span style="display:inline-block;width:${g}px;height:${g}px;border-radius:${g}px;background:${c};vertical-align:middle;font-size:1px;line-height:1px;">&nbsp;</span>`;
const tab = (inner: string, extra = "") => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${extra}>${inner}</table>`;
function knopf(text: string, url: string, art: "voll" | "rand", dunkel = false): string {
  const st = art === "voll"
    ? (dunkel ? `background:#ffffff;color:${NAVY};border:1px solid #ffffff;` : `background:${NAVY};color:#ffffff;border:1px solid ${NAVY};`)
    : (dunkel ? "background:transparent;color:#ffffff;border:1px solid #3c5a86;" : `background:#ffffff;color:${NAVY};border:1px solid #c9d2e0;`);
  return `<a class="knopf" href="${esc(url)}" style="${st}display:inline-block;margin:0 6px 8px 0;padding:11px 18px;border-radius:999px;font-family:${F};font-size:14px;font-weight:600;line-height:1;text-decoration:none;white-space:nowrap;">${esc(text)}</a>`;
}
function karte(inhalt: string, pad = "20px 22px"): string {
  return `<tr><td style="padding:0 0 12px;">${tab(`<tr><td class="px k-karte" style="background:#ffffff;border:1px solid ${LINIE};border-radius:18px;padding:${pad};font-family:${F};">${inhalt}</td></tr>`)}</td></tr>`;
}
function titel(t: string, rechts = ""): string {
  const r = rechts ? `<span class="k-t3" style="float:right;font-size:12px;color:${T3};font-weight:400;">${esc(rechts)}</span>` : "";
  return `<div class="k-t1" style="font-size:13px;font-weight:700;color:${INK};margin:0 0 12px;">${r}${esc(t)}</div>`;
}
function balken(liste: KarteAbschnitt[], hervor: KarteAbschnitt | null, notiz: string | null): string {
  if (!liste.length) return `<div class="k-t3" style="font-size:13px;color:${T3};">Noch kein Abschnitt lange genug auf dem Bildschirm.</div>`;
  const max = Math.max(1, ...liste.map((a) => a.s));
  const top3 = [...liste].sort((a, b) => b.s - a.s).slice(0, 3).map((a) => a.s);
  return tab(liste.map((a) => {
    const istHervor = !!hervor && a === hervor;
    const c = istHervor ? HEISS : top3.includes(a.s) ? NAVY : "#b9c4d6";
    const w = Math.max(2, Math.round((a.s / max) * 100));
    const n = istHervor && notiz ? ` <span style="color:${HEISS};font-size:11px;font-weight:600;">${esc(notiz)}</span>` : "";
    return `<tr><td class="lab k-t2" width="40%" style="padding:5px 10px 5px 0;font-size:13px;color:${T2};line-height:1.3;font-family:${F};">${esc(a.t)}${n}</td>`
      + `<td style="padding:5px 0;"><div style="background:${GRUND};border-radius:9px;height:9px;font-size:1px;line-height:1px;">`
      + `<div style="width:${w}%;background:${c};border-radius:9px;height:9px;font-size:1px;line-height:1px;">&nbsp;</div></div></td>`
      + `<td width="46" align="right" class="k-t1" style="padding:5px 0 5px 8px;font-size:13px;color:${INK};font-weight:600;font-family:${F};">${mmss(a.s)}</td></tr>`;
  }).join(""), ' style="border-collapse:collapse;"');
}

const DUNKEL_CSS = "@media (prefers-color-scheme: dark){.k-body{background:#0b1220!important}.k-karte{background:#141d2e!important;border-color:#243147!important}"
  + ".k-t1{color:#e6ebf3!important}.k-t2{color:#c3ccda!important}.k-t3{color:#97a3b6!important}.k-soft{background:#1b2638!important;color:#dbe4f3!important}"
  + ".k-chip{background:#3a1d14!important;color:#ffd6c9!important}}";

export interface AngebotKarteMail { betreff: string; vorschau: string; html: string; text: string; urteil: ReturnType<typeof karteUrteil> }

/** Die Mail. `betreff` kommt aus dem Faden (immer derselbe je Angebot); ohne Faden der neue. Rein. */
export function angebotKarteMail(d: AngebotKarteDaten, opt: { jetzt: Date; betreff: string }): AngebotKarteMail {
  const u = karteUrteil(d);
  const vorschau = karteVorschau(d, u);
  const e = d.ereignis;
  const tel = ziffern(d.kunde.telefon);
  const telOk = /^\+\d{8,15}$/.test(tel);
  const mailOk = gueltigeMail(d.kunde.email);
  const h: string[] = [];
  h.push(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(opt.betreff)}</title>`
    + "<style>body{margin:0!important;padding:0!important;}a{text-decoration:none;}"
    + "@media (max-width:540px){.aussen{padding:10px 8px 28px!important}.px{padding-left:18px!important;padding-right:18px!important}"
    + ".spalte{display:block!important;width:100%!important}.kachel{width:49.5%!important;margin-right:1%!important}.kz{margin-right:0!important}"
    + ".gross{font-size:27px!important}.lab{width:42%!important}}" + DUNKEL_CSS + "</style></head>");
  h.push(`<body class="k-body" style="margin:0;padding:0;background:${GRUND};font-family:${F};">`);
  h.push(`<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${esc(vorschau)}${"&#847;&zwnj;&nbsp;".repeat(40)}</div>`);
  h.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="k-body" style="background:${GRUND};"><tr><td align="center" class="aussen" style="padding:22px 14px 36px;">`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px;">`);
  // Kopf + NEU
  h.push(`<tr><td class="k-t3" style="padding:0 4px 12px;font-size:12px;color:${T3};font-family:${F};">`
    + `<span style="float:right;background:#e7f6ee;color:#0b6b37;border-radius:999px;padding:4px 10px;font-weight:600;">${punkt(GRUEN, 7)}&nbsp; NEU · ${uhr(e.am)}</span>`
    + `<b style="color:${NAVY};letter-spacing:.3px;">FIAON</b> &nbsp;Angebote · ${esc(d.ref)}</td></tr>`);
  h.push(`<tr><td class="k-t1" style="padding:0 4px 12px;font-size:14px;color:${INK};line-height:1.45;font-family:${F};">`
    + `<b>NEU · ${uhr(e.am)}</b> — ${esc(e.titel)}${e.besuchNr > 1 ? `, ${e.besuchNr}. Besuch` : ""}${e.geraet ? ` · ${esc(e.geraet.split(" · ")[0])}` : ""}${e.ort ? ` · ${esc(e.ort)}` : ""}. `
    + `<span class="k-t3" style="color:${T3};">Der Lesebericht kommt in diesen Faden, sobald fertig gelesen ist.</span></td></tr>`);
  // Navy-Karte
  const navyKnoepfe = [
    telOk ? knopf(`Anrufen ${telefonLesbar(tel)}`, `tel:${tel}`, "voll", true) : "",
    telOk ? knopf("WhatsApp", `https://wa.me/${tel.replace(/^\+/, "")}`, "rand", true) : "",
    mailOk ? knopf("Mail", `mailto:${String(d.kunde.email).trim()}`, "rand", true) : "",
  ].join("");
  const live = u.stufe === "angenommen" ? `${punkt("#34d27b", 8)}&nbsp; Angenommen` : `${punkt("#34d27b", 8)}&nbsp; Gerade im Angebot${e.ortszeit ? ` · Ortszeit dort ${esc(e.ortszeit)}` : ""}`;
  h.push(`<tr><td style="padding:0 0 12px;">${tab(`<tr><td class="px" style="background:${NAVY};border-radius:22px;padding:26px 28px 20px;font-family:${F};">`
    + `<div style="font-size:12px;color:#9db0cc;margin-bottom:10px;">${live}</div>`
    + `<div class="gross" style="font-size:32px;line-height:1.1;color:#ffffff;font-weight:300;letter-spacing:-.3px;">${esc(d.kunde.name)}</div>`
    + `<div style="font-size:14px;color:#c9d2e0;margin:8px 0 16px;">${esc([d.kunde.firma, d.artText, ...d.angebot.zeilen.filter(([k]) => k === "Rahmen").map(([, v]) => `Rahmen ${v.split(" (")[0]}`), d.angebot.gueltigBis ? `gültig bis ${d.angebot.gueltigBis}` : ""].filter(Boolean).join(" · "))}</div>`
    + (telOk ? `<div style="font-size:19px;color:#ffffff;font-weight:600;margin-bottom:2px;"><a href="tel:${esc(tel)}" style="color:#ffffff;">${esc(telefonLesbar(tel))}</a></div>` : "")
    + (mailOk ? `<div style="font-size:14px;margin-bottom:16px;"><a href="mailto:${esc(String(d.kunde.email).trim())}" style="color:#c9d2e0;">${esc(String(d.kunde.email).trim())}</a></div>` : `<div style="height:12px;"></div>`)
    + navyKnoepfe + `</td></tr>`, ' class="k-navy"')}</td></tr>`);
  // Urteil
  const chips = u.gruende.map((g) => `<span class="k-chip" style="display:inline-block;margin:0 6px 6px 0;padding:5px 10px;border-radius:999px;background:#fff3ef;color:#9a2a10;font-size:12px;">${esc(g)}</span>`).join("");
  const fuerDich = u.stufe === "heiss"
    ? `<b>Für dich:</b> jetzt anrufen — gerade online. Einstieg, ohne das Mitlesen zu erwähnen:<br><span class="k-t2" style="color:${T2};">„Guten Tag, hier ist Justin von FIAON. Ich wollte kurz hören, ob zum Ablauf noch eine Frage offen ist — dann gehen wir den nächsten Schritt gleich gemeinsam.“</span>`
    : u.stufe === "warm"
      ? `<b>Für dich:</b> heute anrufen oder eine kurze WhatsApp schicken, solange das Angebot frisch ist${d.angebot.restTage != null ? ` (noch ${d.angebot.restTage} ${d.angebot.restTage === 1 ? "Tag" : "Tage"} gültig)` : ""}.`
      : u.stufe === "angenommen" ? "<b>Für dich:</b> nichts zu tun — der Start läuft über den gewohnten Weg." : "<b>Für dich:</b> noch nichts — die nächste Meldung kommt mit dem Lesebericht.";
  h.push(karte(`<div class="k-t1" style="font-size:16px;line-height:1.4;color:${INK};margin-bottom:${chips ? 10 : 4}px;">${punkt(STUFE_FARBE[u.stufe], 10)}&nbsp; <b>${STUFE_WORT[u.stufe]}</b> ${esc(u.satz)}</div>${chips}`
    + `<div class="k-soft k-t1" style="margin-top:12px;padding:14px 16px;background:#f3f6fb;border-radius:12px;font-size:14px;line-height:1.5;color:${INK};">${fuerDich}</div>`));
  // Kacheln
  const stand = u.stufe === "angenommen" ? "angenommen" : "offen";
  const kacheln: [string, string, string][] = [
    ["Besuche", String(d.zahlen.besuche), NAVY], ["Lesezeit", mmss(d.lesen.sekunden), NAVY],
    ["Geräte", String(d.zahlen.geraete), NAVY], [/^Kapital/.test(d.artText) ? "Prüfung" : "Zusage", stand, stand === "offen" ? GELB : GRUEN],
  ];
  h.push(`<tr><td style="padding:0 0 4px;font-size:0;">${kacheln.map(([t, w, c], i) =>
    `<div class="kachel k-karte${i % 2 ? " kz" : ""}" style="display:inline-block;vertical-align:top;width:24.25%;margin:0 ${i === 3 ? 0 : 1}% 8px 0;box-sizing:border-box;background:#ffffff;border:1px solid ${LINIE};border-radius:14px;padding:12px 0 10px;text-align:center;font-family:${F};">`
    + `<div style="font-size:22px;font-weight:300;color:${c};line-height:1.1;">${esc(w)}</div><div class="k-t3" style="font-size:12px;color:${T3};margin-top:3px;">${esc(t)}</div></div>`).join("")}</td></tr>`);
  // Was gelesen wurde
  const ann = annahmeAbschnitt(d.lesen.abschnitte);
  const annHervor = u.stufe !== "angenommen" && ann && ann.s >= 30 ? ann : null;
  h.push(karte(titel("Was gelesen wurde", `aktiv ${mmss(d.lesen.sekunden)} Min.`)
    + balken(d.lesen.abschnitte, annHervor, annHervor ? "nicht geklickt" : null)
    + `<div class="k-t3" style="font-size:12px;color:${T3};margin-top:10px;">Alle Besuche zusammen, in Seitenreihenfolge. Nur Zeit mit Bewegung zählt — Leerlauf und Hintergrund-Tabs nicht.</div>`));
  // Besuche
  const zeilen = d.besuche.slice(0, 8).map((b) => {
    const farbe = b.neu ? GRUEN : b.art === "erstellt" ? GRAU : b.art === "seite" && /Sek\./.test(b.titel) ? GRAU : NAVY;
    return `<tr><td width="72" valign="top" class="k-t3" style="padding:7px 8px 7px 0;font-size:13px;color:${T3};white-space:nowrap;font-family:${F};">${esc(wann(b.am, opt.jetzt))}</td>`
      + `<td width="14" valign="top" style="padding:12px 8px 0 0;">${punkt(farbe, 8)}</td>`
      + `<td valign="top" class="k-t1" style="padding:7px 0;font-size:14px;color:${INK};line-height:1.4;font-family:${F};"><b>${esc(b.titel)}</b>`
      + `<div class="k-t3" style="font-size:12px;color:${T3};">${esc(b.zeile)}</div></td></tr>`;
  }).join("");
  h.push(karte(titel("Besuche", "Zeit Berlin") + tab(zeilen)
    + (d.ortHinweis ? `<div class="k-t3" style="font-size:12px;color:${T3};margin-top:8px;">${esc(d.ortHinweis)}</div>` : "")));
  // Das Angebot
  const paare = d.angebot.zeilen;
  const reihen: string[] = [];
  for (let i = 0; i < paare.length; i += 2) {
    reihen.push(`<tr>${paare.slice(i, i + 2).map(([a, b]) => `<td class="spalte" width="50%" valign="top" style="padding:0 12px 12px 0;font-family:${F};">`
      + `<div class="k-t3" style="font-size:12px;color:${T3};margin-bottom:2px;">${esc(a)}</div><div class="k-t1" style="font-size:14px;color:${INK};font-weight:600;line-height:1.35;">${esc(b)}</div></td>`).join("")}</tr>`);
  }
  h.push(karte(titel("Das Angebot", d.ref) + tab(reihen.join(""))));
  h.push(`<tr><td style="padding:4px 0 8px;">${knopf("Angebot im Chefbüro", d.links.angebot, "voll")}${knopf("Alle Aufrufe", d.links.aufrufe, "rand")}</td></tr>`);
  h.push(`<tr><td class="k-t3" style="padding:8px 4px 0;font-size:12px;line-height:1.5;color:${T3};font-family:${F};">`
    + "Eine Mail je Angebot: neue Besuche, der Lesebericht und die Annahme kommen in diesen Faden. Gemeldet wird beim ersten Öffnen und danach bei jedem neuen Besuch nach mindestens 30 Minuten Pause. "
    + "Deine eigenen Aufrufe (Chefbüro, Team, dein Anschluss) und automatische Abrufe zählen nicht. Der Ort kommt vom Netzbetreiber, nicht vom Gerät.</td></tr>");
  h.push("</table></td></tr></table></body></html>");

  // Textteil (für Mailprogramme ohne HTML)
  const text = [
    `NEU ${uhr(e.am)} — ${e.titel}${e.besuchNr > 1 ? `, ${e.besuchNr}. Besuch` : ""}${e.geraet ? ` · ${e.geraet}` : ""}${e.ort ? ` · ${e.ort}` : ""}`,
    "",
    [d.kunde.name, d.kunde.firma].filter(Boolean).join(" · "),
    `${d.artText} · ${d.ref}`,
    ...(telOk ? [`Telefon: ${telefonLesbar(tel)}`] : []),
    ...(mailOk ? [`Mail: ${String(d.kunde.email).trim()}`] : []),
    "",
    `${STUFE_WORT[u.stufe]} ${u.satz}`,
    ...(u.gruende.length ? [u.gruende.join(" · ")] : []),
    "",
    `Besuche ${d.zahlen.besuche} · Lesezeit ${mmss(d.lesen.sekunden)} · Geräte ${d.zahlen.geraete} · Seite ${d.zahlen.geoeffnet}× · Vertrag-PDF ${d.zahlen.vertragPdf}×`,
    "",
    "Was gelesen wurde:",
    ...(d.lesen.abschnitte.length ? d.lesen.abschnitte.map((a) => `${mmss(a.s).padStart(5, " ")}  ${a.t}`) : ["· noch nichts"]),
    "",
    "Besuche (Zeit Berlin):",
    ...d.besuche.slice(0, 8).map((b) => `· ${wann(b.am, opt.jetzt)} — ${b.titel} — ${b.zeile}`),
    ...(d.ortHinweis ? ["", d.ortHinweis] : []),
    "",
    "Das Angebot:",
    ...paare.map(([a, b]) => `${a}: ${b}`),
  ].join("\n");
  return { betreff: opt.betreff, vorschau, html: h.join(""), text, urteil: u };
}

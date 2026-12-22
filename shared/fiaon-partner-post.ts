// ═════════════════════════════════════════════════════════════════════
// PARTNER-POST — REINE REGELN (E-627, 22.12.2026)
//
// Chefbüro › Geschäftspartner › Akte › Reiter „E-Mails“. Bis heute standen dort nur von Hand geschriebene Zeilen: Wer
// wissen wollte, was genau vereinbart ist, musste das Postfach durchsuchen. Jetzt hängt der ganze Mailwechsel mit
// Anhängen an der Akte. Hier stehen nur Regeln ohne Datenbank und ohne Netz (Prüfstand: scripts/pruef-partner-post.ts):
//   · welche Mail zu welchem Partner gehört        zieleAus, firmenFuerMail
//   · was NICHT in die Akte kommt                  aussortieren (Einmal-Codes, Anmeldehinweise, Geldeingangs-Meldungen)
//   · wie aus einer Gmail-Nachricht lesbarer Text wird   mailAusGmail, htmlZuText
//   · wie Mails zu Gesprächen werden               gespraecheBilden
//   · was Zitat ist und eingeklappt wird           zitatTrennen
// ═════════════════════════════════════════════════════════════════════
import { RADAR_FREEMAIL } from "./fiaon-radar";
import { domainAus, suchNormal } from "./fiaon-partner-crm";

/** Unsere eigenen Domänen: nie ein Partner — sonst gehörte jede Mail zu jedem. */
export const EIGENE_DOMAENEN = ["fiaon.com", "schwarzott-global.com"];
/** Einzelpostfächer, die auf der Freemail-Liste des Radars fehlen. */
const FREEMAIL_DAZU = new Set(["ymail.com", "rocketmail.com", "yahoo.co.uk", "hotmail.co.uk", "live.co.uk", "gmx.com", "proton.com"]);
/** Vermittler schreiben im Namen vieler Partner — dort entscheidet der Name im Betreff, nicht der Absender. */
export const VERMITTLER = ["partnerstackmail.com", "partnerstack.com", "impact.com"];
/** Meldungen über Zahlungen unserer Kunden. Sie stehen in der Buchhaltung und sind kein Schriftwechsel mit dem Partner. */
export const GELDMELDUNG = ["info.airwallex.com"];

export const istFreemail = (domaene: string) => RADAR_FREEMAIL.has(domaene) || FREEMAIL_DAZU.has(domaene);
const gehoertZu = (domaene: string, ziel: string) => domaene === ziel || domaene.endsWith(`.${ziel}`);
const domaeneVon = (adresse: string) => adresse.split("@")[1] ?? "";
export const istEigene = (adresse: string) => EIGENE_DOMAENEN.some((d) => gehoertZu(domaeneVon(adresse), d));

/** Alle E-Mail-Adressen aus einer Kopfzeile, klein geschrieben und ohne Doppelte. */
export function adressenAus(...kopf: (string | null | undefined)[]): string[] {
  const aus: string[] = [];
  for (const k of kopf) for (const a of String(k ?? "").toLowerCase().match(/[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}/g) ?? []) if (!aus.includes(a)) aus.push(a);
  return aus;
}

// ── Zuordnung ──────────────────────────────────────────────────────────────
export interface PostFirma { id: number; name: string; email?: string | null; website?: string | null; kontakte: { name: string; email?: string | null }[] }
export interface PostZiele { id: number; adressen: string[]; domaenen: string[]; namen: string[] }

/** „Beispiel (Partnerprogramm)“, „Beispiel GmbH“ → „Beispiel“: der Name, unter dem ein Vermittler den Partner nennt. */
export function rufname(name: string): string {
  const kurz = String(name ?? "").split(/[(–—/,|]/)[0].replace(/\b(GmbH|AG|UG|LLC|Ltd|Limited|Inc|Corp|SE|KG|plc)\b.*$/i, "").trim();
  return kurz.length >= 4 && kurz.split(/\s+/).length <= 3 ? kurz : "";
}

/**
 * Wonach für einen Partner gesucht wird. Firmen-Domäne: jeder, der von dort schreibt. Freemail (Gmail, iCloud …): nur die
 * genaue Adresse. Sammelakten (viele Kontakte bei vielen verschiedenen Firmen, z. B. „Presse“): ebenfalls nur genaue Adressen —
 * sonst gehörte jede Mail eines Verlags zur Akte.
 */
export function zieleAus(f: PostFirma): PostZiele {
  const roh = adressenAus(f.email, ...f.kontakte.map((k) => k.email)).filter((a) => !istEigene(a));
  const firmenDomaenen = Array.from(new Set(roh.map(domaeneVon).filter((d) => d && !istFreemail(d))));
  const sammelakte = firmenDomaenen.length >= 4;
  const domaenen: string[] = [];
  if (!sammelakte) {
    const web = domainAus(f.website);
    for (const d of [...firmenDomaenen, web]) {
      if (d && d.includes(".") && !istFreemail(d) && !EIGENE_DOMAENEN.includes(d) && !VERMITTLER.includes(d) && !domaenen.includes(d)) domaenen.push(d);
    }
  }
  const adressen = roh.filter((a) => !domaenen.some((d) => gehoertZu(domaeneVon(a), d)));
  const namen = sammelakte ? [] : [rufname(f.name), ...f.kontakte.map((k) => k.name.trim()).filter((n) => /\S+\s+\S+/.test(n) && n.length <= 60)].filter(Boolean);
  return { id: f.id, adressen: adressen.sort(), domaenen: domaenen.sort(), namen: Array.from(new Set(namen)) };
}
/** Kennung der Suchziele: Ändert sie sich (neuer Kontakt, neue Website), wird der Partner einmal ganz neu abgesucht. */
export const zieleKennung = (z: PostZiele) => [...z.adressen, "|", ...z.domaenen, "|", ...z.namen].join(" ").toLowerCase();

const alsWort = (text: string, wort: string) => new RegExp(`(^|[^\\p{L}\\p{N}])${wort.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}\\p{N}])`, "u").test(text);

/** Zu welchen Partnern gehört diese Mail? Leer = zu keinem. */
export function firmenFuerMail(m: { von: string; an: string; cc?: string; betreff: string; text: string }, ziele: PostZiele[]): number[] {
  const alle = adressenAus(m.von, m.an, m.cc).filter((a) => !istEigene(a));
  const absender = adressenAus(m.von)[0] ?? "";
  if (VERMITTLER.some((v) => gehoertZu(domaeneVon(absender), v))) {
    const imBetreff = ziele.filter((z) => z.namen.some((n) => alsWort(m.betreff, n)));
    if (imBetreff.length) return imBetreff.map((z) => z.id);
    // Sammelmails („diese 20 Programme …“) nennen viele Namen: Nur ein eindeutiger Treffer im Text zählt.
    const imText = ziele.filter((z) => z.namen.some((n) => alsWort(m.text, n)));
    return imText.length === 1 ? [imText[0].id] : [];
  }
  return ziele.filter((z) => alle.some((a) => z.adressen.includes(a) || z.domaenen.some((d) => gehoertZu(domaeneVon(a), d)))).map((z) => z.id);
}

/** Gmail-Suchen für eine Menge von Zielen — in Stücken, damit keine Anfrage zu lang wird. */
export function suchenAus(ziele: PostZiele[], je = 12): string[] {
  const alle = Array.from(new Set(ziele.flatMap((z) => [...z.adressen, ...z.domaenen])));
  const aus: string[] = [];
  for (let i = 0; i < alle.length; i += je) aus.push(`{${alle.slice(i, i + je).map((a) => `from:${a} to:${a} cc:${a}`).join(" ")}}`);
  const namen = Array.from(new Set(ziele.flatMap((z) => z.namen)));
  for (let i = 0; i < namen.length; i += je) aus.push(`from:{${VERMITTLER.join(" ")}} {${namen.slice(i, i + je).map((n) => `"${n.replace(/"/g, "")}"`).join(" ")}}`);
  return aus;
}

// ── Was nicht in die Akte kommt ────────────────────────────────────────────
const CODE_BETREFF = /(verification|security|login|sign-?in|confirmation|access) code|one-?time (pass|code|pin)|passcode|verify your (e-?mail|account|identity|device)|(bestätigungs|sicherheits|anmelde|zugangs|einmal)-?code|reset (your )?password|password (reset|changed|updated)|passwor[dt].{0,20}(zurück|geändert|vergessen)|set (up )?your password|passwort (fest|setzen|anlegen|erstellen)|new (login|sign-?in|device)|neues gerät|security (alert|notification)|sicherheitshinweis|identität in weniger|verifiziere deine|magic link|anmeldelink|login link/i;
/** Grund, warum eine Mail NICHT übernommen wird — sonst null. Antworten von Menschen (Re:/AW:/WG:) bleiben immer. */
export function aussortieren(m: { von: string; betreff: string; richtung: "ein" | "aus" }): string | null {
  if (m.richtung === "aus") return null;
  const d = domaeneVon(adressenAus(m.von)[0] ?? "");
  if (GELDMELDUNG.some((x) => gehoertZu(d, x))) return "Geldeingangs-Meldung";
  if (/^\s*(re|aw|fwd?|wg|antw)\s*:/i.test(m.betreff)) return null;
  return CODE_BETREFF.test(m.betreff) ? "Anmeldung oder Einmal-Code" : null;
}

// ── Gmail-Nachricht → lesbare Mail ─────────────────────────────────────────
export interface PostAnhang { name: string; typ: string; groesse: number; attachmentId: string }
export interface PostMail {
  gmailId: string; fadenId: string; labels: string[]; nachrichtId: string | null; bezug: string[];
  von: string; vonAdresse: string; an: string; cc: string; betreff: string; am: Date; text: string; automatisch: boolean; richtung: "ein" | "aus"; anhaenge: PostAnhang[];
}
const kopfWert = (h: any[], name: string) => String((h ?? []).find((x) => String(x?.name).toLowerCase() === name.toLowerCase())?.value ?? "");
const entschluesselt = (daten: unknown) => {
  const s = String(daten ?? "").replace(/-/g, "+").replace(/_/g, "/");
  try { return new TextDecoder("utf-8").decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0))); } catch { return ""; }
};
const ZEICHEN: Record<string, string> = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", euro: "€", ndash: "–", mdash: "—", hellip: "…", bull: "•", middot: "·", copy: "©", reg: "®", trade: "™",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", lsquo: "‘", rsquo: "’", sbquo: "‚", ldquo: "“", rdquo: "”", bdquo: "„", zwnj: "", shy: "", eacute: "é", egrave: "è", pound: "£" };
const zeichenAus = (s: string) => s
  .replace(/&#(x[0-9a-f]+|\d+);/gi, (g, n: string) => { const z = n[0].toLowerCase() === "x" ? parseInt(n.slice(1), 16) : Number(n); try { return z > 0 ? String.fromCodePoint(z) : ""; } catch { return g; } })
  .replace(/&([a-z]+);/gi, (g, n: string) => ZEICHEN[n] ?? ZEICHEN[n.toLowerCase()] ?? g);
const aufgeraeumt = (s: string) => s.replace(/\r\n?/g, "\n").replace(/[\u200b\u200c\u200d\u034f\ufeff\u00ad]/g, "").replace(/\u00a0/g, " ").replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();

/** HTML-Mail als Text mit Absätzen. Links behalten ihre Adresse, wenn der sichtbare Text eine andere Aussage hat. */
export function htmlZuText(html: string): string {
  const s = String(html ?? "")
    .replace(/<!--[\s\S]*?-->/g, "").replace(/<(style|script|head|title)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/\s*\n\s*/g, " ")
    .replace(/<a\b[^>]*href="(https?:[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_g, ziel: string, innen: string) => {
      const t = innen.replace(/<[^>]+>/g, "").trim();
      return !t ? "" : /^https?:|^www\./i.test(t) || ziel.length > 200 ? t : `${t} (${ziel})`;
    })
    .replace(/<li\b[^>]*>/gi, "\n• ").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|h[1-6]|table|ul|ol|blockquote)>/gi, "\n").replace(/<\/td>/gi, " ")
    .replace(/<blockquote\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, "");
  return aufgeraeumt(zeichenAus(s).replace(/[ \t]{2,}/g, " ").replace(/^[ \t]+/gm, ""));
}

function teileLesen(p: any, aus: { text: string[]; html: string[]; anhaenge: (PostAnhang & { cid: string; fest: boolean })[] }) {
  if (!p) return;
  const typ = String(p.mimeType ?? "").toLowerCase();
  const name = String(p.filename ?? "").trim();
  if (p.body?.attachmentId && (name || !/^(text|multipart)\//.test(typ))) {
    const cid = kopfWert(p.headers, "Content-ID").replace(/[<>\s]/g, "");
    aus.anhaenge.push({ name: name || (typ === "message/rfc822" ? "Weitergeleitete Nachricht.eml" : "Anhang"), typ, groesse: Number(p.body.size ?? 0), attachmentId: String(p.body.attachmentId), cid, fest: /^attachment/i.test(kopfWert(p.headers, "Content-Disposition")) });
    if (typ === "message/rfc822") return; // die weitergeleitete Mail ist selbst der Anhang
  } else if (typ === "text/plain" && p.body?.data && !name) aus.text.push(entschluesselt(p.body.data));
  else if (typ === "text/html" && p.body?.data && !name) aus.html.push(entschluesselt(p.body.data));
  for (const t of p.parts ?? []) teileLesen(t, aus);
}
/** Bilder aus Signaturen (Logo, Unterschrift, Trennlinie) sind keine Anhänge — ein Bildschirmfoto im Text schon. */
export function istSignaturbild(a: { name: string; typ: string; groesse: number; cid?: string; fest?: boolean }, html: string): boolean {
  if (!/^image\//.test(a.typ)) return false;
  if (a.typ === "image/gif" || a.groesse < 8_000 || /^(linie|justin|mara|logo)\b|signatur/i.test(a.name)) return true;
  const imText = (!!a.cid && html.includes(`cid:${a.cid}`)) || /^image\d{3}\./i.test(a.name);
  return imText && !a.fest && a.groesse < 60_000;
}

const AUTO_ABSENDER = /^(no-?reply|do-?not-?reply|notifications?|mailer|mailer-daemon|postmaster|billing|newsletter|marketing|email)\b|(^|[._-])no-?reply/i;
/** Aus der rohen Gmail-Antwort (format=full) die Mail, wie die Akte sie zeigt. */
export function mailAusGmail(j: any): PostMail {
  const h = j?.payload?.headers ?? [];
  const von = kopfWert(h, "From"); const vonAdresse = adressenAus(von)[0] ?? "";
  const teile = { text: [] as string[], html: [] as string[], anhaenge: [] as (PostAnhang & { cid: string; fest: boolean })[] };
  teileLesen(j?.payload, teile);
  const html = teile.html.join("\n");
  const klar = aufgeraeumt(teile.text.join("\n\n"));
  const automatisch = /auto-(submitted|generated|replied)/i.test(kopfWert(h, "Auto-Submitted")) || /^(bulk|list|junk)$/i.test(kopfWert(h, "Precedence"))
    || !!kopfWert(h, "List-Unsubscribe") || AUTO_ABSENDER.test(vonAdresse.split("@")[0] ?? "") || VERMITTLER.some((v) => gehoertZu(domaeneVon(vonAdresse), v));
  return {
    gmailId: String(j?.id ?? ""), fadenId: String(j?.threadId ?? ""), labels: j?.labelIds ?? [], nachrichtId: kopfWert(h, "Message-ID").trim() || null,
    bezug: Array.from(new Set((`${kopfWert(h, "References")} ${kopfWert(h, "In-Reply-To")}`.match(/<[^<>\s]+>/g) ?? []))).slice(0, 60),
    von, vonAdresse, an: kopfWert(h, "To"), cc: kopfWert(h, "Cc"), betreff: kopfWert(h, "Subject").trim() || "(ohne Betreff)",
    am: new Date(Number(j?.internalDate ?? 0)), text: (klar.length >= 20 ? klar : htmlZuText(html) || klar || aufgeraeumt(zeichenAus(String(j?.snippet ?? "")))).slice(0, 60_000),
    automatisch, richtung: istEigene(vonAdresse) ? "aus" : "ein",
    anhaenge: teile.anhaenge.filter((a) => !istSignaturbild(a, html)).map(({ name, typ, groesse, attachmentId }) => ({ name, typ, groesse, attachmentId })),
  };
}

// ── Gespräche ──────────────────────────────────────────────────────────────
export interface PostZeile { id: number; faden: string; nachrichtId: string | null; bezug: string[]; am: string; richtung: "ein" | "aus"; automatisch: boolean; von: string; betreff: string }
export interface PostGespraech<T extends PostZeile = PostZeile> { id: number; betreff: string; mails: T[]; letzte: T; automatisch: boolean }
const ohneVorsatz = (b: string) => b.replace(/^(\s*(re|aw|fwd?|wg|antw|sv)\s*(\[\d+\])?:)+\s*/i, "").trim();

/**
 * Mails → Gespräche, neuestes zuerst. Verbunden wird über den Gmail-Faden UND über die Bezugs-Kennungen: Dieselbe
 * Unterhaltung liegt in zwei unserer Postfächer unter zwei Faden-Nummern. „Automatisch“ ist ein Gespräch nur, wenn jede
 * Mail darin von einem Automaten kam und niemand von uns geantwortet hat.
 */
export function gespraecheBilden<T extends PostZeile>(mails: T[]): PostGespraech<T>[] {
  const eltern = new Map<string, string>();
  const wurzel = (k: string): string => { let x = k; while ((eltern.get(x) ?? x) !== x) x = eltern.get(x)!; eltern.set(k, x); return x; };
  const verbinde = (a: string, b: string) => { const x = wurzel(a); const y = wurzel(b); if (x !== y) eltern.set(x, y); };
  for (const m of mails) {
    const ich = `m${m.id}`;
    verbinde(ich, `f${m.faden}`);
    if (m.nachrichtId) verbinde(ich, `n${m.nachrichtId}`);
    for (const b of m.bezug) verbinde(ich, `n${b}`);
  }
  const gruppen = new Map<string, T[]>();
  for (const m of mails) { const w = wurzel(`m${m.id}`); const g = gruppen.get(w); if (g) g.push(m); else gruppen.set(w, [m]); }
  return Array.from(gruppen.values()).map((g) => {
    g.sort((a, b) => (a.am < b.am ? -1 : a.am > b.am ? 1 : a.id - b.id));
    return { id: g[0].id, betreff: ohneVorsatz(g[0].betreff) || g[0].betreff, mails: g, letzte: g[g.length - 1], automatisch: g.every((m) => m.automatisch && m.richtung === "ein") };
  }).sort((a, b) => (a.letzte.am < b.letzte.am ? 1 : a.letzte.am > b.letzte.am ? -1 : b.id - a.id));
}

// ── Anzeige ────────────────────────────────────────────────────────────────
const ZITAT_START = [
  /^\s*(am|on|le|il)\b.{4,200}\b(schrieb|wrote|a écrit|ha scritto)\b.{0,120}:\s*$/i,
  /\b(schrieb|wrote) (am|on)\b.{4,60}:\s*$/i,
  /^\s*(am\b.{4,60})?.{0,120}\bhat\b.{2,120}\bgeschrieben:\s*$/i,
  /^\s*-{2,}\s*(original(e)?\s*(message|nachricht)|ursprüngliche nachricht|weitergeleitete nachricht|forwarded message).*$/i,
  /^\s*_{10,}\s*$/,
  /^\s*>/,
];
const KOPFBLOCK = /^\s*\*?(von|from)\s*:\*?\s.+/i;
/** Trennt die eigentliche Nachricht vom mitgeschickten Verlauf. Beim Weiterleiten bleibt alles stehen — dort IST der Verlauf der Inhalt. */
export function zitatTrennen(text: string): { neu: string; zitat: string } {
  const z = String(text ?? "").split("\n");
  for (let i = 0; i < z.length; i++) {
    const doppel = `${z[i]} ${z[i + 1] ?? ""}`;
    const kopf = KOPFBLOCK.test(z[i]) && z.slice(i + 1, i + 6).some((x) => /^\s*\*?(gesendet|sent|datum|date|an|to|betreff|subject)\s*:/i.test(x));
    const start = kopf || ZITAT_START.some((r) => r.test(z[i])) || (/^\s*(am|on)\b/i.test(z[i]) && ZITAT_START[0].test(doppel));
    if (!start) continue;
    const neu = z.slice(0, i).join("\n").trim();
    if (!neu) break;
    return { neu, zitat: z.slice(i).join("\n").trim() };
  }
  return { neu: String(text ?? "").trim(), zitat: "" };
}
/**
 * Lesefassung: Reine Textmails brechen nach rund 75 Zeichen hart um und schreiben Fettes mit Sternchen. Beides stört nur beim
 * Lesen — gespeichert bleibt der Wortlaut. Zusammengezogen wird eine Zeile nur, wenn sie wirklich am Rand endet und die nächste
 * kein neuer Punkt ist.
 */
export function lesefassung(text: string): string {
  const aus: string[] = []; let vorige = 0;
  for (const z of String(text ?? "").split("\n")) {
    const anfang = z.trim();
    const neuerPunkt = !anfang || /^([-–•*>]\s|\d+[.)]\s|https?:)/.test(anfang);
    if (aus.length && !neuerPunkt && vorige >= 60 && vorige <= 82) aus[aus.length - 1] += ` ${anfang}`; else aus.push(z);
    vorige = z.trimEnd().length;
  }
  return aus.join("\n").replace(/(^|[\s(„“"])\*([^*\n]{1,400}?)\*(?=$|[\s).,:;!?“”"])/gm, "$1$2");
}
/** „George Beispiel <g@…>“ → „George Beispiel“; ohne Namen die Adresse. */
export function anzeigeName(kopf: string): string {
  const s = String(kopf ?? "").trim();
  const name = s.replace(/<[^>]*>.*$/, "").replace(/^["'\s]+|["'\s]+$/g, "").trim();
  return name && !name.includes("@") ? name : adressenAus(s)[0] ?? s;
}
/** Suchtext einer Mail für die Partner-Suche: Betreff, Beteiligte und der Anfang des Textes. */
export const postSuchtext = (m: { betreff: string; von: string; an: string; cc: string; text: string }) => ` ${suchNormal([m.betreff, m.von, m.an, m.cc, m.text.slice(0, 6000)].join(" "))} `.slice(0, 9000);
/** Dateien, die ein Rechner ausführen könnte — die werden genannt, aber nicht gespeichert. */
export const istAusfuehrbar = (name: string) => /\.(exe|msi|bat|cmd|com|scr|js|jse|vbs|vbe|ps1|jar|apk|dmg|pkg|app|hta|lnk|iso|html?|svg|xhtml)$/i.test(name.trim());

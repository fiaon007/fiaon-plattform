// ═══════════════════════════════════════════════════════════════════════════
// GMAIL-ANBINDUNG — ein Dienstkonto, alle fiaon.com-Postfächer (01.09.2026)
//
// Google Workspace erlaubt einem Dienstkonto mit „domainweiter Delegierung",
// im Namen JEDES Postfachs der Domain zu handeln. Der Ablauf je Postfach:
//   1. Wir bauen ein JWT (RS256, signiert mit dem privaten Schlüssel des
//      Dienstkontos) mit `sub` = Postfachadresse.
//   2. Google tauscht es gegen ein Zugriffstoken (~1 h gültig, wird gecacht).
//   3. Damit sprechen wir die Gmail-REST-API — ohne Zusatzpakete, nur
//      crypto + fetch (dieselbe Linie wie die Wise-Anbindung).
//
// Env: GOOGLE_SA_KEY = das komplette Dienstkonto-JSON (eine Zeile).
// Scope: gmail.modify — lesen, labeln, senden, Entwürfe; KEIN Löschen.
// ═══════════════════════════════════════════════════════════════════════════

import { createSign } from "crypto";

const SCOPE = "https://www.googleapis.com/auth/gmail.modify";
const GMAIL = "https://gmail.googleapis.com/gmail/v1";

interface Dienstkonto { client_email: string; private_key: string; token_uri: string }

function dienstkonto(): Dienstkonto | null {
  const roh = process.env.GOOGLE_SA_KEY;
  if (!roh) return null;
  try { return JSON.parse(roh); } catch { return null; }
}

export function gmailBereit(): boolean { return !!dienstkonto(); }

const b64url = (s: Buffer | string) =>
  Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Token-Cache je Postfach — Google stellt Stundentoken aus; wir erneuern
// fünf Minuten vor Ablauf, damit kein Lauf mitten im Takt abbricht.
const tokenCache = new Map<string, { token: string; bis: number }>();

async function zugriffstoken(postfach: string): Promise<string> {
  const im = tokenCache.get(postfach);
  if (im && im.bis > Date.now() + 5 * 60_000) return im.token;
  const sa = dienstkonto();
  if (!sa) throw new Error("GOOGLE_SA_KEY fehlt");
  const jetzt = Math.floor(Date.now() / 1000);
  const kopf = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const rumpf = b64url(JSON.stringify({
    iss: sa.client_email, sub: postfach, scope: SCOPE,
    aud: sa.token_uri, iat: jetzt, exp: jetzt + 3600,
  }));
  const signatur = b64url(createSign("RSA-SHA256").update(`${kopf}.${rumpf}`).sign(sa.private_key));
  const res = await fetch(sa.token_uri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=${encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer")}&assertion=${kopf}.${rumpf}.${signatur}`,
  });
  const j: any = await res.json().catch(() => null);
  if (!res.ok || !j?.access_token) {
    throw new Error(`Token für ${postfach}: HTTP ${res.status} ${JSON.stringify(j)?.slice(0, 200)}`);
  }
  tokenCache.set(postfach, { token: j.access_token, bis: Date.now() + Number(j.expires_in || 3600) * 1000 });
  return j.access_token;
}

async function api(postfach: string, pfad: string, init: RequestInit = {}): Promise<any> {
  const token = await zugriffstoken(postfach);
  const res = await fetch(`${GMAIL}/users/me${pfad}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers || {}) },
  });
  if (res.status === 204) return null;
  const j: any = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Gmail ${postfach} ${pfad}: HTTP ${res.status} ${JSON.stringify(j?.error || j)?.slice(0, 300)}`);
  return j;
}

// ── Lesen ───────────────────────────────────────────────────────────────────

export async function nachrichtenSuchen(postfach: string, q: string, max = 25, pageToken?: string | null):
  Promise<{ ids: string[]; nextPageToken: string | null; estimate: number }> {
  const p = new URLSearchParams({ q, maxResults: String(Math.min(100, max)) });
  if (pageToken) p.set("pageToken", pageToken);
  const j = await api(postfach, `/messages?${p.toString()}`);
  return {
    ids: (j?.messages || []).map((m: any) => String(m.id)),
    nextPageToken: j?.nextPageToken || null,
    estimate: Number(j?.resultSizeEstimate || 0),
  };
}

/**
 * Wie nachrichtenSuchen, aber mit dem Faden je Nachricht (12.10.2026, E-337 Firmen-Radar). Die Liste von Gmail
 * nennt den Faden ohnehin — so kann der Radar NUR die Nachrichten lesen, die in seinen eigenen Fäden stehen,
 * und fasst den Rest eines Postfachs (js@: Investorenpost) nicht an.
 */
export async function nachrichtenMitFaden(postfach: string, q: string, max = 100, pageToken?: string | null):
  Promise<{ nachrichten: { id: string; threadId: string }[]; nextPageToken: string | null }> {
  const p = new URLSearchParams({ q, maxResults: String(Math.min(500, max)) });
  if (pageToken) p.set("pageToken", pageToken);
  const j = await api(postfach, `/messages?${p.toString()}`);
  return {
    nachrichten: (j?.messages || []).map((m: any) => ({ id: String(m.id), threadId: String(m.threadId) })),
    nextPageToken: j?.nextPageToken || null,
  };
}

/** Die rohe Gmail-Antwort (format=full) — für Leser mit eigener Aufbereitung (E-627 Partner-Post: Cc, HTML, eingebettete Bilder). */
export async function nachrichtRoh(postfach: string, id: string): Promise<any> {
  return api(postfach, `/messages/${id}?format=full`);
}

/** Die Kennungen aller Nachrichten eines Fadens, älteste zuerst. */
export async function fadenNachrichten(postfach: string, faden: string): Promise<string[]> {
  const j = await api(postfach, `/threads/${faden}?format=minimal`);
  return (j?.messages || []).map((m: any) => String(m.id));
}

/** Nur der Absender einer Nachricht (Kopfzeile From) — ohne Inhalt. Für den Abgleich mit Radar-Domänen. */
export async function nachrichtAbsender(postfach: string, id: string): Promise<{ adresse: string; threadId: string }> {
  const j = await api(postfach, `/messages/${id}?format=metadata&metadataHeaders=From`);
  const von = kopfWert(j?.payload?.headers || [], "From");
  return { adresse: (von.match(/<([^>]+)>/)?.[1] || von).trim().toLowerCase(), threadId: String(j?.threadId || "") };
}

export interface GmailNachricht {
  id: string; threadId: string; labelIds: string[];
  von: string; vonAdresse: string; an: string; betreff: string;
  messageIdHeader: string | null; datum: Date;
  text: string; snippet: string;
  autoHinweis: boolean; // Auto-Submitted / Precedence bulk / mailer-daemon
  /** Reply-To, falls gesetzt — Kunden über Weiterleitungsadressen erreichen wir sonst nie. */
  antwortAn: string | null;
  /** Vollständige References-Kette, damit Outlook die Antwort im Gespräch behält. */
  references: string | null;
  /** E-367: In-Reply-To — antwortet der Kunde auf eine unserer Mails (Brevo-Message-ID), erkennt Mara ihn daran. */
  antwortAufId?: string | null;
  /** Dateien an der Mail (04.09.2026): Belege, Ausweise, Verträge — ein Mensch sähe sie, Mara auch. */
  anhaenge: GmailAnhang[];
  /**
   * E-401 Nachbesserung: Gmails Absender-Prüfung beim Empfang — der Wert des OBERSTEN „Authentication-Results“, nur wenn er
   * von Gmail selbst stammt („mx.google.com; dkim=pass …; spf=pass …; dmarc=pass …“), sonst null. Tiefer stehende Köpfe
   * kann der Absender selbst hineinschreiben; der oberste setzt Gmail.
   */
  authErgebnis?: string | null;
}

export interface GmailAnhang { name: string; typ: string; groesse: number; attachmentId: string }

function anhaengeAusTeilen(payload: any, aus: GmailAnhang[] = []): GmailAnhang[] {
  if (!payload) return aus;
  if (payload.filename && payload.body?.attachmentId) {
    const typ = String(payload.mimeType || "application/octet-stream");
    const groesse = Number(payload.body.size || 0);
    // Signatur-Bildchen und Tracking-Pixel sind keine Anhänge.
    if (!(/^image\//.test(typ) && groesse < 8_000)) {
      aus.push({ name: String(payload.filename), typ, groesse, attachmentId: String(payload.body.attachmentId) });
    }
  }
  for (const teil of payload.parts || []) anhaengeAusTeilen(teil, aus);
  return aus;
}

/** Eine Datei aus einer Kundenmail holen — roh, als Buffer. */
export async function anhangLesen(postfach: string, messageId: string, attachmentId: string): Promise<Buffer> {
  const j = await api(postfach, `/messages/${messageId}/attachments/${attachmentId}`);
  return Buffer.from(String(j?.data || ""), "base64url");
}

function kopfWert(headers: any[], name: string): string {
  return String(headers?.find((h: any) => String(h.name).toLowerCase() === name.toLowerCase())?.value || "");
}

function textAusTeilen(payload: any): string {
  if (!payload) return "";
  if (payload.mimeType === "text/plain" && payload.body?.data) {
    return Buffer.from(payload.body.data, "base64").toString("utf8");
  }
  for (const teil of payload.parts || []) {
    const t = textAusTeilen(teil);
    if (t) return t;
  }
  // Notnagel: HTML grob enttaggen
  if (payload.mimeType === "text/html" && payload.body?.data) {
    return Buffer.from(payload.body.data, "base64").toString("utf8")
      .replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  return "";
}

export async function nachrichtLesen(postfach: string, id: string): Promise<GmailNachricht> {
  const j = await api(postfach, `/messages/${id}?format=full`);
  const h = j?.payload?.headers || [];
  const von = kopfWert(h, "From");
  const adresse = (von.match(/<([^>]+)>/)?.[1] || von).trim().toLowerCase();
  const auto = /auto-(submitted|generated)/i.test(kopfWert(h, "Auto-Submitted"))
    || /^(bulk|list|junk)$/i.test(kopfWert(h, "Precedence"))
    || /mailer-daemon|postmaster|no-?reply|noreply|do-?not-?reply/i.test(adresse)
    || !!kopfWert(h, "List-Unsubscribe");
  return {
    id: String(j.id), threadId: String(j.threadId), labelIds: j.labelIds || [],
    von, vonAdresse: adresse, an: kopfWert(h, "To"),
    betreff: kopfWert(h, "Subject"), messageIdHeader: kopfWert(h, "Message-ID") || null,
    antwortAn: kopfWert(h, "Reply-To") || null,
    references: kopfWert(h, "References") || null,
    antwortAufId: kopfWert(h, "In-Reply-To") || null,
    datum: new Date(Number(j.internalDate || Date.now())),
    text: textAusTeilen(j.payload).slice(0, 20_000),
    snippet: String(j.snippet || ""), autoHinweis: auto,
    anhaenge: anhaengeAusTeilen(j.payload),
    authErgebnis: authErgebnisAus(h),
  };
}

/** Der oberste „Authentication-Results“-Kopf — nur, wenn Gmail ihn gesetzt hat (authserv-id mx.google.com). Rein. */
export function authErgebnisAus(headers: any[]): string | null {
  const erster = (Array.isArray(headers) ? headers : []).find((x) => String(x?.name ?? "").toLowerCase() === "authentication-results");
  const wert = String(erster?.value ?? "").replace(/\s+/g, " ").trim();
  return /^mx\.google\.com\b/i.test(wert) ? wert.slice(0, 2000) : null;
}

// ── Labels — der Postmeister legt seine Ordnung selbst an ───────────────────

const labelCache = new Map<string, Map<string, string>>(); // postfach → name→id

/** Labelnamen so vergleichen, wie Gmail sie für „gleich" hält: ohne Groß/Klein, Bindestrich = Unterstrich = Leerzeichen. */
function labelSchluessel(name: string): string {
  return name.toLowerCase().replace(/[-_\s]+/g, " ").trim();
}
function labelUnscharf(karte: Map<string, string>, name: string): string | null {
  const ziel = labelSchluessel(name);
  let treffer: string | null = null;
  // (`forEach` statt Map-Iteration — Übersetzerziel älter als ES2015, siehe AGENTS.md.)
  karte.forEach((id, n) => { if (!treffer && labelSchluessel(n) === ziel) treffer = id; });
  return treffer;
}

export async function labelSicherstellen(postfach: string, name: string): Promise<string> {
  let karte = labelCache.get(postfach);
  if (!karte) {
    const j = await api(postfach, "/labels");
    karte = new Map((j?.labels || []).map((l: any) => [String(l.name), String(l.id)] as [string, string]));
    labelCache.set(postfach, karte);
  }
  const da = karte.get(name) ?? labelUnscharf(karte, name);
  if (da) return da;
  try {
    const neu = await api(postfach, "/labels", {
      method: "POST",
      body: JSON.stringify({ name, labelListVisibility: "labelShow", messageListVisibility: "show" }),
    });
    karte.set(name, String(neu.id));
    return String(neu.id);
  } catch (e: any) {
    // 02.09.2026: „Label name exists or conflicts" (HTTP 409). Der Merkzettel
    // in `labelCache` ist dann älter als das Postfach — jemand hat das Label
    // inzwischen von Hand angelegt, oder ein zweiter Lauf war schneller.
    // Das ist kein Fehler, sondern ein veralteter Merkzettel: einmal frisch
    // einlesen und das vorhandene Label nehmen. Vorher scheiterte daran die
    // ganze Mail, obwohl nur ein Ordner schon existierte.
    if (!String(e?.message || "").includes("409")) throw e;
    const j = await api(postfach, "/labels");
    const frisch = new Map<string, string>();
    for (const l of (j?.labels || []) as any[]) frisch.set(String(l.name), String(l.id));
    labelCache.set(postfach, frisch);
    const gefunden = frisch.get(name);
    if (gefunden) return gefunden;
    // Gmail vergleicht Labelnamen ohne Rücksicht auf Groß- und Kleinschreibung:
    // „FIAON/Kein Kunde" und „fiaon/kein kunde" sind für Gmail dasselbe Label,
    // für unsere Map aber zwei. Deshalb hier noch einmal unscharf suchen —
    // sonst bliebe der 409 stehen, obwohl das Label längst da ist.
    // (`forEach` statt einer Schleife über die Map: Das Übersetzerziel des
    //  Hauses ist älter als ES2015 — Map-Iteration bricht den Bau, siehe AGENTS.md.)
    // 04.09.2026: Im Postfach heißt das Label „FIAON/Entwurf-wartet" (Bindestrich),
    // der Code wollte „FIAON/Entwurf wartet" (Leerzeichen) — für Gmail ein
    // Konflikt, für die Map zwei Namen. Seit dem 02.09. schlug deshalb jeder
    // Lauf mit 409 fehl und die Mail blieb ohne Ordner. Der Vergleich ist jetzt
    // unscharf: Groß/Klein, Bindestrich, Unterstrich und Leerzeichen zählen nicht.
    const treffer = labelUnscharf(frisch, name);
    if (treffer) { karte.set(name, treffer); return treffer; }
    throw e;
  }
}

export async function nachrichtLabeln(postfach: string, id: string,
  hinzu: string[], weg: string[] = []): Promise<void> {
  await api(postfach, `/messages/${id}/modify`, {
    method: "POST",
    body: JSON.stringify({ addLabelIds: hinzu, removeLabelIds: weg }),
  });
}

// ── Antworten und Entwürfe — immer im Thread, immer vom Postfach ────────────

/** Ein Anhang für eine Antwort — z. B. die Rechnung als PDF. */
export interface MailAnhang { dateiname: string; inhalt: Buffer; typ?: string }

export function mimeAntwort(opts: { von: string; an: string; betreff: string; text: string; html?: string | null; inReplyTo?: string | null; references?: string | null; anhaenge?: MailAnhang[] | null; neu?: boolean; abmelden?: string | null }): string {
  // `neu` (13.10.2026): eine frische Mail mit Anhang — der Betreff bleibt, wie er ist (kein „Re:“).
  const betreff = opts.neu ? opts.betreff : opts.betreff.replace(/^((re|aw|fwd?):\s*)+/i, "");
  const kodiertBetreff = `=?UTF-8?B?${Buffer.from(opts.neu ? betreff : `Re: ${betreff}`).toString("base64")}?=`;
  // ── ANTWORTEN IM HAUS-CI (02.09.2026, Justins Auftrag) ──────────────────
  // Eine Kundenantwort sah bisher aus wie eine Notiz: reiner Text, kein Kopf,
  // keine Knöpfe, kein Absender-Bild. Jetzt geht dieselbe Nachricht als
  // multipart/alternative raus — Textfassung für Zweifelsfälle, HTML für
  // alle üblichen Postfächer. Ohne `html` bleibt alles wie vorher.
  // E-531 (Gegenprüfung Runde 5): In-Reply-To/References kommen aus der fremden Mail — nur echte Kennungen „<…>“ übernehmen
  // (höchstens 20), nie Zeilenumbrüche oder anderen Text, sonst könnte ein Kopf weitere Kopfzeilen (Bcc) einschmuggeln.
  // Schlussprüfung Runde 6 (klein): Eine nackte Kennung „abc@host“ (ohne Klammern, ohne Leer-/Steuerzeichen) wird in <…> gesetzt
  // statt verworfen; beim Kürzen bleibt die erste Kennung (Wurzel des Fadens) plus die letzten 19.
  // Letzte Prüfung Runde 7 (klein): nur druckbares ASCII wie im RFC für msg-id (keine Steuerzeichen wie NUL oder NEL).
  const kennungen = (s: unknown): string[] => {
    const roh = String(s ?? "");
    const mit = roh.match(/<[\x21-\x3b\x3d\x3f-\x7e]{1,250}>/g);
    if (mit && mit.length) return mit;
    const nackt = roh.trim();
    return /^[\x21-\x27\x2a\x2b\x2d-\x39\x3d\x3f-\x5a\x5e-\x7e]{1,250}@[\x21-\x27\x2a\x2b\x2d-\x39\x3d\x3f-\x5a\x5e-\x7e]{1,250}$/.test(nackt) ? [`<${nackt}>`] : [];
  };
  const inReplyTo = kennungen(opts.inReplyTo).pop() || null;
  const refsAlle = [...kennungen(opts.references), ...(inReplyTo ? [inReplyTo] : [])];
  const references = (refsAlle.length > 20 ? [refsAlle[0], ...refsAlle.slice(-19)] : refsAlle).join(" ") || null;
  const an = String(opts.an ?? "").replace(/[\r\n]+/g, " ").trim();
  const kopf = [
    // E-531 (Gegenprüfung Runde 4): nie ein Zeilenumbruch in From/To — sonst könnte ein Kopf weitere Kopfzeilen (Bcc) einschmuggeln.
    `From: ${String(opts.von ?? "").replace(/[\r\n]+/g, " ")}`,
    // Schlussprüfung Runde 6: ohne Empfänger (Entwurf, den ein Mensch bewusst adressiert) keine To-Zeile.
    an ? `To: ${an}` : null,
    `Subject: ${kodiertBetreff}`,
    inReplyTo ? `In-Reply-To: ${inReplyTo}` : null,
    references ? `References: ${references}` : null,
    // E-476 Nachbesserung (Gutachten Sicherheit, Mangel 13): wie mimeNeu — der „Abmelden“-Knopf des Mailprogramms statt „Spam“.
    opts.abmelden ? `List-Unsubscribe: <mailto:${opts.abmelden.replace(/[\r\n<>]/g, "")}?subject=Stopp>` : null,
    "MIME-Version: 1.0",
  ].filter((z) => z !== null) as string[];

  const anhaenge = (opts.anhaenge || []).filter((a) => a && a.inhalt && a.inhalt.length > 0);
  const grenze = `fiaon-${Buffer.from(String(opts.an) + betreff).toString("hex").slice(0, 24)}`;

  // Der Nachrichtenkörper: entweder nur Text, oder Text+HTML als multipart/alternative.
  // Ohne Anhang ist er die ganze Mail (wie bisher); mit Anhang wird er der erste
  // Teil eines multipart/mixed (04.09.2026: „Rechnung als PDF mitschicken").
  const koerperKopf: string[] = !opts.html
    ? ['Content-Type: text/plain; charset="UTF-8"', "Content-Transfer-Encoding: base64"]
    : [`Content-Type: multipart/alternative; boundary="${grenze}"`];
  const koerperRumpf: string[] = !opts.html
    ? [Buffer.from(opts.text).toString("base64")]
    : [
      `--${grenze}`,
      'Content-Type: text/plain; charset="UTF-8"',
      "Content-Transfer-Encoding: base64", "",
      Buffer.from(opts.text).toString("base64"), "",
      `--${grenze}`,
      'Content-Type: text/html; charset="UTF-8"',
      "Content-Transfer-Encoding: base64", "",
      Buffer.from(opts.html).toString("base64"), "",
      `--${grenze}--`,
    ];

  if (anhaenge.length === 0) {
    return b64url([...kopf, ...koerperKopf, "", ...koerperRumpf, ""].join("\r\n"));
  }

  const mantel = `fiaon-mixed-${grenze.slice(6, 22)}`;
  const zeilen: string[] = [
    ...kopf,
    `Content-Type: multipart/mixed; boundary="${mantel}"`, "",
    `--${mantel}`,
    ...koerperKopf, "",
    ...koerperRumpf, "",
  ];
  for (const a of anhaenge) {
    const name = String(a.dateiname || "anhang.pdf").replace(/["\r\n]/g, "");
    const kodiertName = `=?UTF-8?B?${Buffer.from(name).toString("base64")}?=`;
    zeilen.push(
      `--${mantel}`,
      `Content-Type: ${a.typ || "application/pdf"}; name="${kodiertName}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${kodiertName}"`, "",
      // 76 Zeichen je Zeile — so wollen es die Mailregeln, und Gmail ist da streng.
      a.inhalt.toString("base64").replace(/(.{76})/g, "$1\r\n"), "",
    );
  }
  zeilen.push(`--${mantel}--`, "");
  return b64url(zeilen.join("\r\n"));
}

export async function antwortSenden(postfach: string, original: GmailNachricht, text: string, html?: string | null, anhaenge?: MailAnhang[] | null, opts: { vonName?: string | null; an?: string | null; abmelden?: string | null } = {}): Promise<string> {
  // 12.10.2026 (E-337 Firmen-Radar): Absendername und Empfänger wahlweise — die Nachfass-Mail antwortet auf die EIGENE
  // erste Mail (dort steht der Empfänger im To, nicht im From) und trägt denselben Namen wie sie.
  const von = opts.vonName ? `=?UTF-8?B?${Buffer.from(opts.vonName.replace(/[\r\n"]/g, "")).toString("base64")}?= <${postfach}>` : postfach;
  const j = await api(postfach, "/messages/send", {
    method: "POST",
    body: JSON.stringify({
      raw: mimeAntwort({ von, an: opts.an || original.antwortAn || original.von, betreff: original.betreff, text, html, inReplyTo: original.messageIdHeader, references: original.references, anhaenge, abmelden: opts.abmelden ?? null }),
      threadId: original.threadId,
    }),
  });
  return String(j?.id || "");
}

export async function entwurfAnlegen(postfach: string, original: GmailNachricht, text: string, html?: string | null, anhaenge?: MailAnhang[] | null, opts: { an?: string | null; ohneEmpfaenger?: boolean } = {}): Promise<string> {
  const j = await api(postfach, "/drafts", {
    method: "POST",
    body: JSON.stringify({
      message: {
        // E-531 (Gegenprüfung Runde 5/6): wahlweise an eine geprüfte Adresse statt an Antwort-an/Von (wie antwortSenden) —
        // oder ganz ohne Empfänger, wenn die Plattform keine sichere Adresse hat (der Mensch trägt sie in Gmail bewusst ein).
        raw: mimeAntwort({ von: postfach, an: opts.ohneEmpfaenger ? "" : (opts.an || original.antwortAn || original.von), betreff: original.betreff, text, html, inReplyTo: original.messageIdHeader, references: original.references, anhaenge }),
        threadId: original.threadId,
      },
    }),
  });
  return String(j?.id || "");
}

/** Eine FRISCHE Mail (kein Reply) — z. B. die Firmen-Info nach dem Erstanruf. */
export async function mailNeuSenden(postfach: string, an: string, betreff: string, text: string): Promise<string> {
  const kodiertBetreff = `=?UTF-8?B?${Buffer.from(betreff).toString("base64")}?=`;
  const zeilen = [
    `From: ${postfach}`,
    `To: ${an}`,
    `Subject: ${kodiertBetreff}`,
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    Buffer.from(text).toString("base64"),
  ];
  const j = await api(postfach, "/messages/send", {
    method: "POST",
    body: JSON.stringify({ raw: b64url(zeilen.join("\r\n")) }),
  });
  return String(j?.id || "");
}

/** Eine FRISCHE Mail mit Anhängen (z. B. der Durchführungsbeleg als PDF) — Textfassung, ohne Faden. */
export async function mailNeuMitAnhang(postfach: string, an: string, betreff: string, text: string, anhaenge: MailAnhang[]): Promise<string> {
  const j = await api(postfach, "/messages/send", {
    method: "POST",
    body: JSON.stringify({ raw: mimeAntwort({ von: postfach, an, betreff, text, anhaenge, neu: true }) }),
  });
  return String(j?.id || "");
}

export async function entwurfLoeschen(postfach: string, draftId: string): Promise<void> {
  await api(postfach, `/drafts/${draftId}`, { method: "DELETE" });
}

/** Verbindungsprobe: Labels des Postfachs zählen — beweist Delegation + Scope. */
export async function postfachProbe(postfach: string): Promise<{ ok: boolean; labels?: number; fehler?: string }> {
  try {
    const j = await api(postfach, "/labels");
    return { ok: true, labels: (j?.labels || []).length };
  } catch (e: any) {
    return { ok: false, fehler: String(e?.message || e).slice(0, 300) };
  }
}

// ── EINE NEUE MAIL MIT HTML (19.09.2026, Firmen-Radar) ─────────────────────
// Der Radar schreibt eine erste, persönliche Mail an eine Firma — kein Reply,
// also kein „Re:" und kein Thread. Absender mit Namen („Justin Schwarzott
// <js@fiaon.com>"), Text- und HTML-Fassung als multipart/alternative, damit die
// Mail in jedem Postfach lesbar ist. Als Entwurf landet sie im gewählten
// Postfach und wartet dort auf den Menschen; senden geht nur über den Knopf
// „Senden" im Chefbüro, der vorher fragt.
export function mimeNeu(opts: {
  von: string; vonName?: string | null; an: string; betreff: string; text: string; html: string; abmelden?: string | null;
  /** E-476 Scheibe 4: Antworten an eine andere Adresse (Info-Mail im Business-Rahmen → Justin). Ohne Angabe: keine Zeile. */
  antwortAn?: { email: string; name?: string | null } | null;
  /** E-597 (18.12.2026): Blindkopie an die Gesprächsperson (Prüf-Mail aus dem Office). Ohne Angabe: keine Zeile — jede Mail bleibt, wie sie war. */
  blindKopie?: string | null;
  /** E-667: Abmelden mit einem Klick (RFC 8058) — die Adresse nimmt GET und POST an. Ohne Angabe: nur die Zeile mit der Mail-Adresse, wie bisher. */
  abmeldenUrl?: string | null;
}): string {
  const kodiert = (s: string) => `=?UTF-8?B?${Buffer.from(s).toString("base64")}?=`;
  const von = opts.vonName ? `${kodiert(opts.vonName.replace(/[\r\n"]/g, ""))} <${opts.von}>` : opts.von;
  const grenze = `fiaon-neu-${Buffer.from(opts.an + opts.betreff).toString("hex").slice(0, 24)}`;
  const antwortAn = opts.antwortAn?.email && /^[^\s@<>"]+@[^\s@<>"]+$/.test(opts.antwortAn.email)
    ? `Reply-To: ${opts.antwortAn.name ? `${kodiert(opts.antwortAn.name.replace(/[\r\n"]/g, ""))} ` : ""}<${opts.antwortAn.email}>` : null;
  const zeilen = [
    `From: ${von}`,
    `To: ${opts.an.replace(/[\r\n]/g, "")}`,
    antwortAn,
    opts.blindKopie && /^[^\s@<>",]+@[^\s@<>",]+$/.test(opts.blindKopie) ? `Bcc: ${opts.blindKopie}` : null,
    `Subject: ${kodiert(opts.betreff.replace(/[\r\n]+/g, " "))}`,
    // 21.09.2026 (Mara-Aktion): Abmelden per Antwort — Mailprogramme zeigen dafür einen eigenen Knopf.
    opts.abmelden ? `List-Unsubscribe: ${opts.abmeldenUrl ? `<${opts.abmeldenUrl.replace(/[\r\n<>]/g, "")}>, ` : ""}<mailto:${opts.abmelden.replace(/[\r\n<>]/g, "")}?subject=Stopp>` : null,
    opts.abmelden && opts.abmeldenUrl ? "List-Unsubscribe-Post: List-Unsubscribe=One-Click" : null,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${grenze}"`,
    "",
    `--${grenze}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64", "",
    Buffer.from(opts.text).toString("base64").replace(/(.{76})/g, "$1\r\n"), "",
    `--${grenze}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64", "",
    Buffer.from(opts.html).toString("base64").replace(/(.{76})/g, "$1\r\n"), "",
    `--${grenze}--`, "",
  ].filter((z) => z !== null) as string[];
  return b64url(zeilen.join("\r\n"));
}

/** Legt die neue Mail als Entwurf im Postfach ab und gibt die Entwurfs-ID zurück. */
export async function neueMailEntwurf(postfach: string, opts: { vonName?: string | null; an: string; betreff: string; text: string; html: string }): Promise<string> {
  const j = await api(postfach, "/drafts", { method: "POST", body: JSON.stringify({ message: { raw: mimeNeu({ von: postfach, ...opts }) } }) });
  return String(j?.id || "");
}

/** Legt eine Nachricht in den Papierkorb (E-441: die Gesendet-Kopie einer Code-Mail). Kein endgültiges Löschen. */
export async function nachrichtInPapierkorb(postfach: string, id: string): Promise<void> {
  await api(postfach, `/messages/${encodeURIComponent(id)}/trash`, { method: "POST" });
}

/** Sendet die neue Mail aus dem Postfach und gibt die Nachrichten-ID zurück. */
export async function neueMailSenden(postfach: string, opts: { vonName?: string | null; an: string; betreff: string; text: string; html: string }): Promise<string> {
  const j = await api(postfach, "/messages/send", { method: "POST", body: JSON.stringify({ raw: mimeNeu({ von: postfach, ...opts }) }) });
  return String(j?.id || "");
}

/**
 * Sendet eine neue Mail und nennt Nachricht UND Faden (21.09.2026, Mara-Aktion) —
 * antwortet der Kunde, landet seine Mail im selben Faden, und Mara liest ihre
 * eigene Mail im Verlauf mit.
 */
export async function neueMailSendenMitFaden(postfach: string, opts: { vonName?: string | null; an: string; betreff: string; text: string; html: string; abmelden?: string | null; antwortAn?: { email: string; name?: string | null } | null; blindKopie?: string | null; abmeldenUrl?: string | null }): Promise<{ id: string; threadId: string }> {
  const j = await api(postfach, "/messages/send", { method: "POST", body: JSON.stringify({ raw: mimeNeu({ von: postfach, ...opts }) }) });
  return { id: String(j?.id || ""), threadId: String(j?.threadId || "") };
}


// ── E-458 (29.10.2026): DIE ECHTE UNTERSCHRIFT EINES POSTFACHS ──────────────
// Die erste Mail des Mail-Motors trägt die Gmail-Signatur, die der Mensch in seinem Postfach eingerichtet hat (Name +
// Signatur mit Bild) — nicht eine nachgebaute Karte. Gelesen über users.settings.sendAs.get (zum Lesen reicht der
// Scope gmail.modify), sechs Stunden im Speicher; ein Fehler nur zehn Minuten (sonst bliebe ein Postfach nach einer
// kurzen Störung sechs Stunden ohne Unterschrift).
const absenderCache = new Map<string, { wert: { displayName: string; signature: string } | null; bis: number; fehler?: string }>();
export async function absenderLesen(postfach: string): Promise<{ displayName: string; signature: string }> {
  const p = String(postfach || "").trim().toLowerCase();
  const im = absenderCache.get(p);
  if (im && im.bis > Date.now()) {
    if (im.wert) return im.wert;
    throw new Error(im.fehler ?? `sendAs ${p} nicht lesbar`);
  }
  try {
    const j = await api(p, `/settings/sendAs/${encodeURIComponent(p)}`);
    const wert = { displayName: String(j?.displayName ?? "").trim(), signature: String(j?.signature ?? "") };
    absenderCache.set(p, { wert, bis: Date.now() + 6 * 3_600_000 });
    return wert;
  } catch (e: any) {
    absenderCache.set(p, { wert: null, bis: Date.now() + 10 * 60_000, fehler: String(e?.message || e).slice(0, 200) });
    throw e;
  }
}

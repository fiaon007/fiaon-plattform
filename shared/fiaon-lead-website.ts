// ═══════════════════════════════════════════════════════════════════════════
// E-611 (21.12.2026): DIE WEBSITE EINES LEADS — welche Adresse ist es, und wie sicher sind wir?
//
// Justin (21.12.2026): „… und immer Link der Website, falls vorhanden.“
//
// ── DER BEFUND (gemessen am 21.12.2026, nur lesend) ─────────────────────────────────────────────────────────
// Das Feld fiaon_firmen_leads.website war bei allen Global-Leads leer: Kein Meta-Formular fragt danach, und der Eingang
// schreibt es nie. Die Adresse lag trotzdem im Haus — verstreut in den Lead-Mappen (Impressum, Register, KI-Check), in der
// Domain der Mailadresse und in dem, was der Lead selbst geschrieben hat.
//
// ── WAS HIER STEHT (rein: kein Netz, keine Datenbank) ───────────────────────────────────────────────────────
//   websiteKandidaten  sammelt alle Adressen eines Leads, je Host einmal, die beste zuerst:
//                        bestaetigt      ein Beleg verbindet die Seite mit ihm (Impressum, Register mit Person, eigene Worte …)
//                        wahrscheinlich  die Seite passt zum Namen oder hängt an der Mailadresse, der Beleg fehlt
//                        unbekannt       nur noch eine Spur, keine Empfehlung
//   suchLinks          der Rückfall: Google und LinkedIn, ausdrücklich als Suche
//   websiteSauber      prüft eine Adresse, die jemand eintippt oder die KI im Gespräch gehört hat
//
// Der Knopf auf der Seite nennt immer den Grund („Domain der Mailadresse, Bezug zur Firma ungeprüft“), nie einfach „seine
// Website“: Eine Mail-Domain kann ein Arbeitgeber sein, ein Treffer im Netz eine gleichnamige fremde Firma.
//
// Wahrscheinliche Adressen gehören NIE von allein in fiaon_firmen_leads.website — das Office zeigt das Feld als festen Link, und
// die Gesprächsvorbereitung liest die Seite als Inhalt der Firma.
//
// Repo ist öffentlich: Beispiele nur mit erfundenen Namen und .invalid/example-Adressen. Geprüft von scripts/pruef-global-dialer.ts.
// ═══════════════════════════════════════════════════════════════════════════
import { firmaBrauchbar, firmenDomain, firmenKern, istFreemail, namenForm } from "./fiaon-global-lead";

export type WebsiteStufe = "bestaetigt" | "wahrscheinlich" | "unbekannt";

/** Woher die Adresse kommt — in der Rangfolge, in der sie gewinnt. */
export type WebsiteArt =
  | "karte"          // steht an der Lead-Karte
  | "impressum"      // Impressum gelesen, nennt Firma oder Person oder führt zu seinem Registereintrag
  | "genannt"        // vom Lead genannt, und der Name passt
  | "register"       // steht im Register seiner Firma, Person belegt
  | "mail_register"  // Mail-Domain = Name der Firma, die er laut Register vertritt
  | "ki_rolle"       // der KI-Check hat seine Rolle auf dieser Seite nachgelesen
  | "mail_name"      // Mail-Domain passt zum Firmennamen
  | "register_offen" // steht im Register, Person nicht belegt
  | "ki_name"        // Websuche, passt zum Firmennamen
  | "mail_person"    // Mail-Domain passt zum Personennamen
  | "genannt_offen"  // vom Lead genannt, passt zu keinem Namen
  | "mail_domain"    // Mail-Domain ohne Bezug
  | "mail_fremd";    // Mail-Domain, an der keine Post ankommt

export interface WebsiteKandidat {
  /** Zum Öffnen: immer http/https, nur Host (kein Pfad, keine Zugangsdaten). */
  url: string;
  /** Zum Anzeigen: ohne „www.“, Umlaute lesbar („müller-bau.invalid“ statt „xn--…“). */
  host: string;
  stufe: WebsiteStufe;
  art: WebsiteArt;
  /** Der Beleg in einem kurzen Satz — steht immer neben dem Knopf. */
  grund: string;
}

export interface SuchLinks {
  google: string | null;
  linkedin: string | null;
  /** Wonach gesucht wird — „nummer“ heißt: Es gibt weder einen brauchbaren Firmennamen noch einen Personennamen. */
  worauf: "firma" | "name" | "nummer" | "nichts";
}

/** Eine Aussage des KI-Checks — nur, was die Regel braucht. */
interface KiFund { text?: string | null; url?: string | null; zitat?: string | null }

/** Eine Lead-Mappe (fiaon_lead_dossier): `{ ...basis, ki }` — alle Felder dürfen fehlen, alte Mappen sind lückenhaft. */
export interface WebsiteDossier {
  register?: { status?: string | null; name?: string | null; website?: string | null; vertreterPasst?: boolean | null; ausImpressum?: boolean | null } | null;
  impressum?: { status?: string | null; url?: string | null; nenntFirma?: boolean | null; nenntPerson?: boolean | null } | null;
  kontakt?: { mx?: string | null } | null;
  registerBestaetigt?: boolean | null;
  ki?: {
    kurz?: KiFund | null; branche?: KiFund | null; sitz?: KiFund | null; gegruendet?: KiFund | null; mitarbeiter?: KiFund | null;
    usBezug?: KiFund | null; personRolle?: KiFund | null; hinweis?: string | null; hinweisArt?: string | null;
  } | null;
}

export interface WebsiteEingang {
  /** fiaon_firmen_leads.website */
  karte?: string | null;
  /** fiaon_firmen_leads.status — bei „ungueltig“ gibt es keine Website, nur die Suche. */
  status?: string | null;
  firma: string | null;
  name: string | null;
  mails: (string | null)[];
  /** Was der Lead SELBST geschrieben hat (Nachricht, Antwort-Mails, WhatsApp) — nie unsere Texte, nie Rückläufer, nie KI-Texte. */
  eigeneWorte: string | null;
  /** Was unsere Leute im Gespräch mitgeschrieben haben — derselbe Rang, aber ehrlich beschriftet. */
  notizen?: string | null;
  /** ALLE Mappen des Leads, neueste zuerst: Die Belege verteilen sich, die jüngste allein reicht nicht. */
  dossiers: WebsiteDossier[];
  /** Hosts, die jemand mit „falsch“ abgelehnt hat — sie kommen nicht wieder. */
  ausgeschlossen?: (string | null)[];
}

// ── Welche Hosts nie „die Website des Leads“ sind ────────────────────────────────────────────────────────────
/** Unsere eigenen Adressen — stehen in Antwort-Mails und WhatsApp-Verläufen als Zitat. */
const EIGENE = /(^|\.)(fiaon\.(com|de|at|ch)|onrender\.com|schwarzott-?group\.[a-z]{2,})$/;

const KURZLINKS: readonly string[] = [
  "bit.ly", "t.co", "tinyurl.com", "goo.gl", "ow.ly", "is.gd", "rb.gy", "cutt.ly", "lnkd.in", "t.ly", "shorturl.at", "wa.me", "we.tl",
  "maps.app.goo.gl", "g.co", "g.page",
];

const SOZIALE: readonly string[] = [
  "linkedin.com", "xing.com", "facebook.com", "fb.com", "fb.me", "instagram.com", "tiktok.com", "youtube.com", "youtu.be", "x.com",
  "twitter.com", "threads.net", "threads.com", "linktr.ee", "t.me", "telegram.me", "snapchat.com", "reddit.com", "medium.com", "whatsapp.com",
];

/**
 * Verzeichnisse, Register, Bewertungen, Marktplätze und Dienste. Die Liste stammt aus den gemessenen Suchtreffern und wächst mit:
 * Ein Eintrag dort ist eine Seite ÜBER die Firma, nie ihre eigene. Baukasten-Adressen (jimdosite.com, wixsite.com) stehen
 * mit Absicht nicht hier — das sind echte Seiten von Leads.
 */
const VERZEICHNISSE: readonly string[] = [
  // Register und Wirtschaftsauskunft
  "openregister.de", "companyhouse.de", "online-handelsregister.de", "registercheck.de", "registerblick.de", "northdata.de", "northdata.com",
  "unternehmen24.info", "unternehmensregister.de", "implisense.com", "fusionbase.com", "viaductus.de", "eulerpool.com", "dnb.com",
  "firmenfinden.de", "firmenschau.com", "firminform.de", "validatis.de", "webvalid.de", "creditsafe.com", "crunchbase.com", "kompass.com",
  "bundesanzeiger.de", "bafin.de", "ihk.de", "leinummer.de", "dealroom.co", "gruendungsindex.de", "firmy.ai", "startupservice.net",
  // Branchenbücher und Bewertungen
  "wlw.de", "wlw.at", "wlw.ch", "gelbeseiten.de", "11880.com", "dasoertliche.de", "dastelefonbuch.de", "cylex.de", "meinestadt.de",
  "marktplatz-mittelstand.de", "werkenntdenbesten.de", "provenexpert.com", "trustpilot.com", "kununu.com", "speisekarte.de", "speisekarte.menu",
  "auftragsbank.de", "cleanerportal.de", "rechtecheck.de", "anwaltvergleich.de", "himmelfreund.de", "herold.at", "local.ch",
  // Marktplätze, Stellen, Presseportale
  "check24.de", "kleinanzeigen.de", "etsy.com", "malt.de", "freelancermap.de", "join.com", "stepstone.de", "indeed.com", "arbeitsagentur.de",
  "openpr.de", "fair-news.de", "cutestat.com", "clearwebstats.com", "scribd.com", "wikipedia.org",
  // Dienste, deren Links in Nachrichten stehen (Termin, Datei, Zahlung, Konto) — nie die Seite des Leads
  "calendly.com", "zoom.us", "dropbox.com", "wetransfer.com", "docusign.com", "docusign.net", "notion.so", "microsoft.com", "apple.com", "bing.com",
  "airwallex.com", "mercury.com", "stripe.com", "wise.com", "paypal.com", "paypal.me",
  // Behörden der EU
  "europa.eu",
];
/** Dieselben Anbieter in vielen Ländern oder mit wechselnden Namen — als Muster statt als lange Liste. */
const VERZEICHNIS_MUSTER = /(^|\.)(handelsregister[a-z-]*\.(de|ai|live|online)|insolvenz[a-z]*\.de|(google|tripadvisor|opentable|ebay|amazon)\.[a-z.]+|gov(\.[a-z]+)?)$/;
const PINTEREST = /(^|\.)pinterest\.[a-z.]+$/;

const inListe = (host: string, liste: readonly string[]): boolean => liste.some((d) => host === d || host.endsWith(`.${d}`));

export type HostArt = "eigen" | "kurz" | "sozial" | "verzeichnis" | "ok";

/** Was für ein Host ist das? Nur „ok“ kann die Website eines Leads sein. Rein. */
export function hostArt(host: string): HostArt {
  if (EIGENE.test(host)) return "eigen";
  if (inListe(host, KURZLINKS)) return "kurz";
  if (inListe(host, SOZIALE) || PINTEREST.test(host)) return "sozial";
  if (inListe(host, VERZEICHNISSE) || VERZEICHNIS_MUSTER.test(host)) return "verzeichnis";
  return "ok";
}

// ── Aus Text wird ein Host (und nichts anderes) ──────────────────────────────────────────────────────────────
const MIT_SCHEMA = /^https?:\/\//i;
const HOST_FORM = /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

function urlLesen(roh: unknown): URL | null {
  const s = String(roh ?? "").trim();
  // Eine Mailadresse ist keine Website; „@“ hinter dem Schema fängt websiteSauber ab (Zugangsdaten im Link).
  if (!s || s.length > 2000 || /@/.test(s.split("/")[0])) return null;
  try {
    // Alles ohne http(s) bekommt https davor: „javascript:…“, „data:…“ und „ftp:…“ werden so zu einem kaputten Host und fallen heraus.
    return new URL(MIT_SCHEMA.test(s) ? s : `https://${s}`);
  } catch { return null; }
}

/** Der Host einer Adresse: klein, ohne „www.“, Umlaute in der technischen Form (xn--…). null bei IP-Adresse, Mailadresse, Unsinn. Rein. */
export function hostAus(roh: unknown): string | null {
  const u = urlLesen(roh);
  if (!u) return null;
  const h = u.hostname.toLowerCase().replace(/\.$/, "").replace(/^www\./, "");
  return h.length <= 253 && HOST_FORM.test(h) ? h : null;
}

/**
 * Die Adresse zum Öffnen. Wo eine ganze Adresse belegt ist (Impressum gelesen, Register, von Hand), bleiben Schema und „www.“
 * stehen: Manche Seiten antworten nur dort. Sonst https:// und der Host.
 */
function adresseAus(roh: unknown, host: string): string {
  const s = String(roh ?? "").trim();
  if (!MIT_SCHEMA.test(s)) return `https://${host}`;
  const u = urlLesen(s);
  return u ? `${u.protocol}//${u.hostname.replace(/\.$/, "")}` : `https://${host}`;
}

/** Ein Punycode-Stück ohne „xn--“ zurück in Buchstaben (RFC 3492). Node und Browser haben dafür keinen gemeinsamen Weg. */
function punycodeLesen(stueck: string): string | null {
  const trenner = stueck.lastIndexOf("-");
  const zeichen = trenner > 0 ? stueck.slice(0, trenner).split("") : [];
  let n = 128, i = 0, bias = 72;
  let pos = trenner > 0 ? trenner + 1 : 0;
  while (pos < stueck.length) {
    const vorher = i;
    let gewicht = 1;
    for (let k = 36; ; k += 36) {
      if (pos >= stueck.length) return null;
      const c = stueck.charCodeAt(pos++);
      const ziffer = c >= 97 && c <= 122 ? c - 97 : c >= 48 && c <= 57 ? c - 22 : -1;
      if (ziffer < 0) return null;
      i += ziffer * gewicht;
      const schwelle = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias;
      if (ziffer < schwelle) break;
      gewicht *= 36 - schwelle;
      if (gewicht > 1e9 || i > 1e9) return null;
    }
    const laenge = zeichen.length + 1;
    let delta = vorher === 0 ? Math.floor((i - vorher) / 700) : (i - vorher) >> 1;
    delta += Math.floor(delta / laenge);
    let k = 0;
    while (delta > 455) { delta = Math.floor(delta / 35); k += 36; }
    bias = k + Math.floor((36 * delta) / (delta + 38));
    n += Math.floor(i / laenge);
    i %= laenge;
    if (n > 0x10ffff) return null;
    zeichen.splice(i, 0, String.fromCodePoint(n));
    i++;
  }
  return zeichen.join("");
}

/**
 * Der Host, wie ein Mensch ihn liest: „xn--mller-kva.invalid“ → „müller.invalid“. Nur lateinische Buchstaben werden umgeschrieben — ein
 * Host mit kyrillischem „а“ sähe sonst aus wie ein bekannter Name. Rein.
 */
export function hostLesbar(host: string): string {
  return host.split(".").map((t) => {
    if (!t.startsWith("xn--")) return t;
    const klar = punycodeLesen(t.slice(4));
    return klar && /^[a-z0-9ßäöüàáâãåæçèéêëìíîïñòóôõøœùúûý-]+$/.test(klar) ? klar : t;
  }).join(".");
}

const MEHRTEILIG = /\.(co|com|org|net|gov|ac)\.[a-z]{2}$/;
const hauptDomain = (host: string): string => host.split(".").slice(MEHRTEILIG.test(host) ? -3 : -2).join(".");

// ── Passt der Host zum Namen? ────────────────────────────────────────────────────────────────────────────────
// domainPasstZurFirma (fiaon-global-lead.ts) bleibt, wie sie ist — daran hängen Lead-Mappe und Kartentrennung. Sie kennt zwei
// Fälle nicht, die hier zählen: Umlaute („Krämer“ ↔ „kraemer“) und Füllwörter im Namen („Haus der Möbel“ ↔ „hausdermoebel“).
/** „Müller“ → „Mueller“ — so schreiben Domains Umlaute. */
const umlautLang = (s: unknown): string => String(s ?? "")
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/Ä/g, "Ae").replace(/Ö/g, "Oe").replace(/Ü/g, "Ue").replace(/ø/gi, "o");
const formLang = (s: unknown): string => namenForm(umlautLang(s));

/** Ein Host mit Umlauten in den Schreibweisen, in denen Namen verglichen werden. Ohne Umlaut: nur er selbst. */
function hostFormen(host: string): string[] {
  const lesbar = hostLesbar(host);
  if (lesbar === host) return [host];
  const teil = (f: (s: unknown) => string) => lesbar.split(/([.-])/).map((t) => (/^[.-]$/.test(t) ? t : f(t).replace(/\s+/g, ""))).join("");
  return Array.from(new Set([teil(formLang), teil(namenForm)]));
}

/** Wörter, die in tausend Namen stehen — ein Treffer darauf beweist nichts. */
const ALLERWELT = /^(gmbh|holding|group|gruppe|international|service|services|solution|solutions|consulting|handel|handels|bau|management|media|digital|capital|global|reisen|praxis|restaurant|shop|store|selbstaendig|selbststaendig|onlineshop|privatperson|rechtsanwalt|architekt|unternehmen|firma|marketing|immobilien|beratung|germany|deutschland|kiel|hamburg|berlin)$/;

/**
 * Streng, für fremde Fundstellen (Websuche): Der Name IST der Host oder einer beginnt mit dem anderen — nie mitten im Wort,
 * sonst trifft „Otto Beispiel“ einen fremden Laden, in dessen Namen „otto“ vorkommt. Rein.
 */
export function hostGleicht(host: string, name: unknown): boolean {
  const kerne = [firmenKern(name), formLang(firmenKern(umlautLang(name)))].map((k) => k.replace(/\s+/g, "")).filter((k) => k.length >= 5);
  return hostFormen(host).some((h) => {
    const label = hauptDomain(h).split(".")[0].replace(/[^a-z0-9]/g, "");
    return label.length >= 5 && kerne.some((k) => label === k || label.startsWith(k) || k.startsWith(label));
  });
}

/** „stark“ = der ganze Namenskern steckt im Host (oder umgekehrt), „schwach“ = ein unverwechselbares Wort daraus. Rein. */
export function hostPasst(host: string, name: unknown): "stark" | "schwach" | null {
  const kerne = [
    firmenKern(name),
    formLang(firmenKern(umlautLang(name))),
    // Mit Füllwörtern: firmenKern wirft „die“, „der“, „und“ heraus, in Domains stehen sie.
    formLang(String(name ?? "").replace(/\b(gmbh|ug|ag|kg|llc|inc|ltd|mbh)\b/gi, " ")),
  ].map((k) => k.replace(/\s+/g, "")).filter((k) => k.length >= 5);
  const woerter = Array.from(new Set([...namenForm(name).split(" "), ...formLang(name).split(" ")])).filter((w) => w && !ALLERWELT.test(w));
  let schwach = false;
  for (const h of hostFormen(host)) {
    const teile = h.split(".");
    const label = teile.slice(0, -1).join("-");
    const flach = label.replace(/[^a-z0-9]/g, "");
    // Mit Endung: „Muster.Berlin“ heißt als Host „muster.berlin“.
    const mitEndung = teile.join("").replace(/[^a-z0-9]/g, "");
    if (flach.length >= 5 && kerne.some((k) => flach === k || mitEndung === k || flach.includes(k) || k.includes(flach))) return "stark";
    const stuecke = label.split(/[^a-z0-9]+/);
    if (woerter.some((w) => (w.length >= 5 && flach.includes(w)) || (w.length >= 3 && stuecke.length > 1 && stuecke.includes(w)))) schwach = true;
  }
  return schwach ? "schwach" : null;
}

// ── Adressen im Fließtext ────────────────────────────────────────────────────────────────────────────────────
// Nur Endungen, die niemand aus Versehen tippt: „.es“, „.it“ oder „.me“ entstehen sonst aus „gut.es geht“ ohne Leerzeichen.
const ADRESSE_IM_TEXT = /(?:https?:\/\/)?(?:www\.)?[a-z0-9äöüß][a-z0-9äöüß-]*(?:\.[a-z0-9äöüß-]+)*\.(?:co\.(?:uk|at|za|nz)|com\.(?:tr|br|au|mx)|de|at|ch|com|net|org|eu|info|io|biz|shop|online|ai|app|co|li|agency|group|gmbh|berlin|hamburg|koeln|bayern|wien|tirol|swiss|capital|cc|immobilien|consulting|solutions|digital|studio|store|tech)(?![a-z0-9äöüß-])/gi;

function adressenImText(text: string | null | undefined): string[] {
  const ohneMails = String(text ?? "").replace(/\S+@\S+/g, " ");
  return Array.from(new Set((ohneMails.match(ADRESSE_IM_TEXT) ?? []).map((x) => hostAus(x)).filter((h): h is string => !!h)));
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE KANDIDATEN
// ═══════════════════════════════════════════════════════════════════════════
/**
 * Alle Adressen, die zu diesem Lead gehören könnten — die beste zuerst, je Host einmal. `nur` misst einzelne Quellen (Prüfstand).
 *
 * Was bewusst NICHT zählt: „Impressum nennt ihn nicht“ ist kein Gegenbeweis (oft wurde nur die Startseite gelesen); die Trefferliste der
 * KI (ki.quellen) ist ungeprüft; hinweisArt „nicht_eindeutig“ heißt, es gibt gleichnamige Firmen — dann zählt kein KI-Fund.
 */
export function websiteKandidaten(e: WebsiteEingang, nur?: readonly WebsiteArt[]): WebsiteKandidat[] {
  // Falsche Nummer heißt meist falsche Angaben: Auch die Mail-Domain gehört dann einem Fremden. Es bleibt nur die Suche.
  if (String(e.status ?? "").trim().toLowerCase() === "ungueltig") return [];

  const firma = String(e.firma ?? "").trim();
  const name = String(e.name ?? "").trim();
  const dossiers = (e.dossiers ?? []).filter((d): d is WebsiteDossier => !!d);
  const gesperrt = new Set((e.ausgeschlossen ?? []).map((x) => hostAus(x)).filter((h): h is string => !!h));
  const gefunden = new Set<string>();
  const aus: WebsiteKandidat[] = [];

  const plus = (roh: unknown, stufe: WebsiteStufe, art: WebsiteArt, grund: string): void => {
    if (nur && !nur.includes(art)) return;
    const h = hostAus(roh);
    if (!h || gefunden.has(h) || gesperrt.has(h) || hostArt(h) !== "ok" || istFreemail(h)) return;
    gefunden.add(h);
    aus.push({ url: adresseAus(roh, h), host: hostLesbar(h), stufe, art, grund });
  };

  const mailDomains = Array.from(new Set((e.mails ?? []).map((m) => firmenDomain(m)).filter((d): d is string => !!d)));
  const firmaZaehlt = firmaBrauchbar(firma, name).brauchbar;
  const passt = (h: string): "stark" | "schwach" | null => (firmaZaehlt ? hostPasst(h, firma) : null) ?? (hostPasst(h, name) ? "schwach" : null);
  // „keine“ = die Domain nimmt gar keine Post an — dann ist auch die Mailadresse ausgedacht und belegt nichts.
  const ohnePost = dossiers.some((d) => d.kontakt?.mx === "keine");

  // ── Bestätigt ──
  if (e.karte) plus(e.karte, "bestaetigt", "karte", "Steht an der Lead-Karte");
  for (const d of dossiers) {
    const i = d.impressum, r = d.register;
    if (i?.status !== "gelesen" || !i.url) continue;
    const ueberRegister = !!d.registerBestaetigt || (!!r?.ausImpressum && r?.vertreterPasst === true);
    if (i.nenntFirma !== true && i.nenntPerson !== true && !ueberRegister) continue;
    plus(i.url, "bestaetigt", "impressum", i.nenntFirma ? "Impressum nennt die Firma" : i.nenntPerson ? "Impressum nennt die Person" : "Impressum führt zum Registereintrag der Firma");
  }
  const geschrieben = Array.from(new Set([
    // Manche tragen ihre Adresse als Firmenname ein.
    ...(/^\S+\.[a-z]{2,}$/i.test(firma) ? [hostAus(firma)] : []),
    ...adressenImText(e.eigeneWorte),
  ])).filter((h): h is string => !!h);
  const notiert = adressenImText(e.notizen).filter((h) => !geschrieben.includes(h));
  for (const h of geschrieben) if (passt(h) || mailDomains.includes(h)) plus(h, "bestaetigt", "genannt", "Vom Lead selbst genannt");
  for (const h of notiert) if (passt(h) || mailDomains.includes(h)) plus(h, "bestaetigt", "genannt", "Im Gespräch notiert");
  for (const d of dossiers) {
    const r = d.register;
    const h = hostAus(r?.website);
    if (!r || !h || r.status !== "eindeutig") continue;
    const personBelegt = r.vertreterPasst === true || !!d.registerBestaetigt || mailDomains.includes(h);
    if (personBelegt && (passt(h) || mailDomains.includes(h) || hostPasst(h, r.name))) plus(r.website, "bestaetigt", "register", "Steht im Registereintrag der Firma");
  }
  for (const d of dossiers) {
    const r = d.register;
    if (r?.status !== "eindeutig" || r.vertreterPasst !== true || d.kontakt?.mx === "keine") continue;
    for (const h of mailDomains) if (hostPasst(h, r.name) === "stark") plus(h, "bestaetigt", "mail_register", "Mail-Domain heißt wie die Firma, die er laut Register vertritt");
  }
  const nachname = namenForm(name).split(" ").filter((x) => x.length >= 3).slice(-1)[0] ?? null;
  for (const d of dossiers) {
    const rolle = d.ki?.personRolle;
    const h = hostAus(rolle?.url);
    if (!h || hostArt(h) !== "ok" || d.ki?.hinweisArt === "nicht_eindeutig" || !nachname) continue;
    if (passt(h) !== "stark" && !mailDomains.includes(h)) continue;
    if (` ${namenForm(`${rolle?.text ?? ""} ${rolle?.zitat ?? ""}`)} `.includes(` ${nachname} `)) plus(rolle?.url, "bestaetigt", "ki_rolle", "Lead-Check hat dort seine Rolle nachgelesen");
  }

  // ── Wahrscheinlich ──
  if (firmaZaehlt && !ohnePost) for (const h of mailDomains) if (hostPasst(h, firma)) plus(h, "wahrscheinlich", "mail_name", "Domain der Mailadresse, passt zum Firmennamen");
  for (const d of dossiers) if (d.register?.status === "eindeutig") plus(d.register.website, "wahrscheinlich", "register_offen", "Steht im Register unter diesem Firmennamen, Person nicht bestätigt");
  if (firmaZaehlt) {
    for (const d of dossiers) {
      const k = d.ki;
      if (!k || k.hinweis || k.hinweisArt === "nicht_eindeutig") continue;
      for (const fund of [k.kurz, k.branche, k.sitz, k.gegruendet, k.mitarbeiter, k.usBezug]) {
        const h = hostAus(fund?.url);
        if (h && hostGleicht(h, firma)) plus(fund?.url, "wahrscheinlich", "ki_name", "In der Websuche gefunden, passt zum Firmennamen");
      }
    }
  }
  if (!ohnePost) for (const h of mailDomains) if (hostPasst(h, name)) plus(h, "wahrscheinlich", "mail_person", "Domain der Mailadresse, passt zum Namen");
  for (const h of geschrieben) plus(h, "wahrscheinlich", "genannt_offen", "Vom Lead genannt, passt aber nicht zum Namen");
  for (const h of notiert) plus(h, "wahrscheinlich", "genannt_offen", "Im Gespräch notiert, passt aber nicht zum Namen");
  for (const h of mailDomains) {
    if (ohnePost) plus(h, "unbekannt", "mail_fremd", "Domain der Mailadresse, dort kommt aber keine Post an");
    else plus(h, "wahrscheinlich", "mail_domain", "Domain der Mailadresse, Bezug zur Firma ungeprüft");
  }

  const rang: Record<WebsiteStufe, number> = { bestaetigt: 0, wahrscheinlich: 1, unbekannt: 2 };
  return aus.map((k, i) => ({ k, i })).sort((a, b) => rang[a.k.stufe] - rang[b.k.stufe] || a.i - b.i).map((x) => x.k);
}

// ═══════════════════════════════════════════════════════════════════════════
// DIE SUCHE — wenn es keine Adresse gibt, und immer klein daneben
// ═══════════════════════════════════════════════════════════════════════════
const BEGINNT_MIT_BUCHSTABE = new RegExp("^\\p{L}", "u");
const google = (suche: string): string => `https://www.google.com/search?q=${encodeURIComponent(suche)}`;

/**
 * Such-Links für einen Lead. Sie geben Name und Firma an Google weiter — deshalb nur als Link zum Anklicken (neues Fenster,
 * rel="noopener noreferrer"), nie im Hintergrund laden. Rein.
 *
 * `ort` = der Ort aus Register oder Impressum (fiaon_firmen_leads.ort ist ein Landeskürzel), sonst `land` in Worten.
 */
export function suchLinks(e: { firma: string | null; name: string | null; ort: string | null; land: string | null; tel: string | null }): SuchLinks {
  const firmaRoh = String(e.firma ?? "").trim();
  const nameRoh = String(e.name ?? "").trim();
  const firmaTaugt = firmaBrauchbar(firmaRoh, nameRoh).brauchbar && !ALLERWELT.test(formLang(firmenKern(firmaRoh))) && !/@/.test(firmaRoh);
  const firma = firmaTaugt ? firmaRoh.replace(/["„“”]/g, "").replace(/\s+/g, " ").trim() : "";
  // Im Namensfeld stehen manchmal Klammerzusätze oder eine Telefonnummer.
  const name = BEGINNT_MIT_BUCHSTABE.test(nameRoh) ? nameRoh.replace(/\(.*?\)|\+?\d[\d ]{5,}/g, " ").replace(/\s+/g, " ").trim() : "";
  const vollerName = name.includes(" ");
  const wo = String(e.ort ?? "").trim() || String(e.land ?? "").trim();
  const tel = String(e.tel ?? "").trim();

  const suche = firma ? [`"${firma}"`, vollerName ? name : "", wo]
    : name ? [`"${name}"`, "Unternehmer", wo]
    : tel ? [`"${tel}"`] : [];
  const beiLinkedin = vollerName ? [name, firma] : firma ? [firma] : [];
  return {
    google: suche.length ? google(suche.filter(Boolean).join(" ")) : null,
    linkedin: beiLinkedin.length ? google(`site:linkedin.com ${beiLinkedin.filter(Boolean).join(" ")}`) : null,
    worauf: firma ? "firma" : name ? "name" : tel ? "nummer" : "nichts",
  };
}

// ═══════════════════════════════════════════════════════════════════════════
// VON HAND ODER AUS DEM GESPRÄCH
// ═══════════════════════════════════════════════════════════════════════════
/** Endungen, die es nur im eigenen Netz gibt — der Server darf dorthin nie abrufen, und im Browser führen sie ins Leere. */
const NUR_INTERN = /(^|\.)(local|localhost|internal|intern|lan|home|corp|arpa)$/;

/**
 * Taugt diese Eingabe als Website eines Leads? Zurück kommt nur Schema und Host („https://www.muster.invalid“) — kein Pfad, keine
 * Parameter. null bei javascript:, IP-Adressen, Zugangsdaten im Link, internen Namen, Freemail-Anbietern, sozialen Netzwerken, Kurzlinks und
 * Verzeichnissen: Von denen bliebe nach dem Kürzen nur die Startseite eines Fremden übrig. Warum es null ist, sagt hostArt(hostAus(…)). Rein.
 */
export function websiteSauber(roh: unknown): string | null {
  const s = String(roh ?? "").trim();
  const u = urlLesen(s);
  const h = hostAus(s);
  if (!u || !h || u.username || u.password) return null;
  if (NUR_INTERN.test(h) || hostArt(h) !== "ok" || istFreemail(h)) return null;
  return adresseAus(s, h);
}

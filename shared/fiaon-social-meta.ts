// ═══════════════════════════════════════════════════════════════════════════
// META-AUTOMATIK — die Regeln (15.10.2026, E-380)
//
// Justin (15.10.2026): „mach mit META die gesamte Verbindung und Rechte so, dass
// auch die Posts automatisch gehen … es muss einfach automatisiert erfolgen, auch
// das Posten auf Insta und Facebook" und „achte dabei, dass wir nichts kaputt
// machen". Zwei Automatiken, beide hier als reine Regeln (Prüfstand pruef-e380):
//
//   1. POSTEN (server/lib/fiaon-social-meta.ts): Ein freigegebener Post aus dem
//      Social-Studio geht zu seiner Planzeit auf Instagram und auf die
//      Facebook-Seite — von selbst, sobald der Meta-Zugang das Posten erlaubt.
//   2. ANZEIGEN-PARAMETER (server/lib/fiaon-meta-utm.ts): Jede laufende Anzeige,
//      die auf die Website führt, bekommt einmal die utm-Parameter — damit
//      Chefbüro › Besucher Kampagne, Anzeigengruppe und Anzeige kennt.
//
// ── WAS NICHT KAPUTTGEHEN DARF (die Leitplanken) ───────────────────────────
//   · Kein Nachholen: Gepostet wird nur, was nach dem Einschalten der Automatik
//     fällig wird und höchstens zwei Stunden alt ist. Die 22 freigegebenen
//     Launch-Posts mit vergangenem Plantag (teils schon von Hand gepostet, nur
//     nicht gemeldet) gehen NIE automatisch raus.
//   · Nie doppelt: ein Auftrag je Post, Kanal und Fassung (eindeutiger Index);
//     „media_publish" wird nie wiederholt — ist die Antwort unklar, wird im Profil
//     nachgesehen statt neu gepostet.
//   · KI-Pflicht (Art. 50 KI-VO, Meta-Regel): Instagram setzt die KI-Info über
//     die Schnittstelle (is_ai_generated, seit 22.06.2026). Für Facebook-Seiten
//     gibt es kein belegtes Feld — dort steht am Ende JEDES Beitrags Justins Satz
//     FB_KI_SATZ (Justin 15.10.2026: „es reicht, wenn wir am Ende jedes Beitrages
//     stehen haben: Bild und Textmaterial teilweise mit KI erstellt").
//   · Ein Not-Aus im Social-Studio; ohne Posting-Rechte passiert gar nichts.
// ═══════════════════════════════════════════════════════════════════════════

/** Rechte, die der Meta-Zugang zum Posten braucht (debug_token → scopes). */
export const IG_RECHTE = ["instagram_basic", "instagram_content_publish"] as const;
export const FB_RECHTE = ["pages_manage_posts"] as const;

/** Wie alt darf eine Planzeit höchstens sein, damit die Automatik noch postet? */
export const AUTO_FENSTER_MS = 2 * 3_600_000;
/** Instagram erlaubt 100 API-Posts je 24 h — wir bleiben weit darunter. */
export const IG_TAGESGRENZE = 25;
/** Ein Auftrag, der so lange „läuft", ist hängengeblieben (Absturz, Neustart). */
export const AUFTRAG_HAENGT_MS = 30 * 60_000;
/** Ein Instagram-Container verfällt nach 24 h — danach neu anlegen statt warten. */
export const CONTAINER_VERFALL_MS = 23 * 3_600_000;
/** So oft versucht die Automatik einen Kanal, bevor sie aufgibt (Fehler bleibt sichtbar). */
export const AUTO_HOECHSTVERSUCHE = 3;

/** Steht am Ende jedes automatischen Facebook-Beitrags — Justins Wortlaut (15.10.2026). */
export const FB_KI_SATZ = "(Bild und Textmaterial teilweise mit KI erstellt)";
/** Derselbe Satz für Beiträge auf Englisch (24.12.2026). */
export const FB_KI_SATZ_EN = "(Images and text created in part with AI)";
/** Englischer Beitrag: Der KI-Hinweis im Text steht nur auf Englisch. Zweisprachige Beiträge tragen auch den deutschen. */
export const istEnglischerText = (t: string | null | undefined): boolean => /(?:created|made) with AI/i.test(String(t ?? "")) && !/mit KI erstellt/i.test(String(t ?? ""));

export const AUTO_KANAELE = ["instagram", "facebook"] as const;
export type AutoKanal = (typeof AUTO_KANAELE)[number];
export const AUTO_FORMATE = ["bild", "karussell", "reel", "story"] as const;
/** Was im Profilraster steht. Storys (E-639) stehen dort nicht: Sie zählen nicht im Hell/Dunkel-Wechsel. */
export const RASTER_FORMATE = ["bild", "karussell", "reel"] as const;
/** Steht im Bild ein KI-Hinweis? Für Storys nennt Meta kein sicheres KI-Feld, deshalb muss er sichtbar im Bild stehen. */
export const KI_HINWEIS_IM_BILD = /mit KI erstellt|(?:Bild|Film|Video): KI|(?:created|made) with AI/i;

export interface PostingRechte { instagram: boolean; facebook: boolean; kommentare: boolean }

/** Aus den Scopes des Tokens: was darf die Automatik? */
export function rechteAusScopes(scopes: readonly string[] | null | undefined): PostingRechte {
  const s = new Set((scopes ?? []).map(String));
  return {
    instagram: IG_RECHTE.every((r) => s.has(r)),
    facebook: FB_RECHTE.every((r) => s.has(r)),
    kommentare: s.has("instagram_manage_comments"),
  };
}

/** Ist ein Post jetzt fällig? Nie vor der Planzeit, nie älter als das Fenster, nie vor dem Einschalten. */
export function istFaellig(planMs: number | null, jetztMs: number, aktivSeitMs: number | null): boolean {
  if (planMs == null || !Number.isFinite(planMs) || aktivSeitMs == null) return false;
  return planMs <= jetztMs && planMs >= Math.max(jetztMs - AUTO_FENSTER_MS, aktivSeitMs);
}

export interface AutoPostSicht {
  status: string;
  format: string;
  kanaele: readonly string[];
  ki_noetig: boolean;
  veroeffentlicht?: Record<string, unknown> | null;
  plattform_ids?: Record<string, unknown> | null;
}

/** Warum ein Kanal NICHT automatisch geht — oder null, wenn er geht. Reine Regel, für Anzeige und Lauf. */
export function kanalSperre(p: AutoPostSicht, kanal: AutoKanal, rechte: PostingRechte): string | null {
  if (!p.kanaele.includes(kanal)) return "kein Kanal dieses Posts";
  if (!(p.status === "freigegeben" || p.status === "eingeplant" || p.status === "veroeffentlicht")) return "nicht freigegeben";
  if (!(AUTO_FORMATE as readonly string[]).includes(p.format)) return `Format „${p.format}“ geht nur von Hand`;
  if (p.veroeffentlicht && (p.veroeffentlicht as any)[kanal]) return "schon veröffentlicht";
  if (p.plattform_ids && (p.plattform_ids as any)[kanal]) return "schon veröffentlicht";
  if (kanal === "instagram" && !rechte.instagram) return "Meta erlaubt das Posten noch nicht";
  if (kanal === "facebook" && !rechte.facebook) return "Meta erlaubt das Posten noch nicht";
  return null;
}

/** Die Kanäle, die die Automatik für diesen Post übernimmt. */
export function autoKanaele(p: AutoPostSicht, rechte: PostingRechte): AutoKanal[] {
  return AUTO_KANAELE.filter((k) => kanalSperre(p, k, rechte) === null);
}

export interface AutoDatei { datei_id: number; pos: number; rolle: string; mime: string }
export type MedienPlan =
  | { art: "bild"; bild: AutoDatei }
  | { art: "karussell"; bilder: AutoDatei[] }
  | { art: "reel"; video: AutoDatei; cover: AutoDatei | null }
  | { art: "story"; datei: AutoDatei; video: boolean };

/** Welche Dateien gehen wohin? Instagram nimmt nur JPEG und MP4; ein Karussell hat 2–10 Bilder. */
export function medienPlan(format: string, dateien: readonly AutoDatei[]): MedienPlan | { fehler: string } {
  const nach = (rolle: string) => dateien.filter((d) => d.rolle === rolle).slice().sort((a, b) => a.pos - b.pos);
  const bilder = nach("bild").filter((d) => d.mime === "image/jpeg");
  if (format === "bild") {
    if (!bilder.length) return { fehler: "Kein JPEG-Bild am Post." };
    return { art: "bild", bild: bilder[0] };
  }
  if (format === "karussell") {
    if (bilder.length < 2) return { fehler: "Ein Karussell braucht mindestens zwei JPEG-Bilder." };
    if (bilder.length > 10) return { fehler: "Instagram nimmt höchstens zehn Bilder je Karussell." };
    return { art: "karussell", bilder };
  }
  if (format === "reel") {
    const video = nach("video").find((d) => d.mime === "video/mp4");
    if (!video) return { fehler: "Kein MP4-Video am Post." };
    const cover = nach("cover").find((d) => d.mime === "image/jpeg") ?? null;
    return { art: "reel", video, cover };
  }
  if (format === "story") {
    // Eine Story = eine Datei (JPEG oder MP4, 3–60 s). Mehrere Storys am Tag sind mehrere Posts mit eigener Uhrzeit.
    const alle = dateien.filter((d) => ["story", "bild", "video"].includes(d.rolle) && (d.mime === "image/jpeg" || d.mime === "video/mp4"));
    if (alle.length !== 1) return { fehler: "Eine Story braucht genau eine Datei (JPEG oder MP4)." };
    return { art: "story", datei: alle[0], video: alle[0].mime === "video/mp4" };
  }
  return { fehler: `Format „${format}“ geht nur von Hand.` };
}

/**
 * Facebook macht Adressen im Text anklickbar, Instagram nicht (E-639). Trägt der Post einen Link auf fiaon.com,
 * steht er auf Facebook vollständig (mit utm) im Text: an der Stelle, an der die kurze Adresse schon steht, sonst
 * als eigene Zeile vor den Hashtags. Fremde Adressen werden nie eingesetzt.
 */
export function fbTextMitLink(text: string, link: string | null | undefined): string {
  const ziel = String(link ?? "").trim();
  if (!/^https:\/\/(?:www\.)?fiaon\.com\/\S*$/i.test(ziel) || text.includes(ziel)) return text;
  const kurz = ziel.replace(/^https:\/\//i, "").replace(/[?#].*$/, "");
  for (const form of [`https://${kurz}`, kurz]) {
    const i = text.indexOf(form);
    // Nur die ganze Adresse ersetzen, nicht den Anfang einer längeren.
    if (i >= 0 && !/[\w/?#-]/.test(text[i + form.length] ?? "")) return text.slice(0, i) + ziel + text.slice(i + form.length);
  }
  const teile = text.split("\n\n");
  const tags = /^#\S+(?:\s+#\S+)*$/.test(teile[teile.length - 1] ?? "") ? teile.pop()! : null;
  return [...teile, `${istEnglischerText(text) ? "Read more" : "Mehr dazu"}: ${ziel}`, ...(tags ? [tags] : [])].filter(Boolean).join("\n\n");
}

/**
 * Die Bildunterschrift so, wie sie im Studio steht (Hashtags stehen schon darin); höchstens 2.200 Zeichen.
 * Facebook: am Ende immer FB_KI_SATZ, unter englischen Beiträgen FB_KI_SATZ_EN — gekürzt wird vorher der Text, nie der Satz.
 */
export function captionFuerMeta(caption: string | null | undefined, kanal: AutoKanal = "instagram", link?: string | null): string {
  const roh = String(caption ?? "").replace(/\r\n/g, "\n").trim();
  if (kanal !== "facebook") return roh.slice(0, 2200);
  const text = fbTextMitLink(roh, link), satz = istEnglischerText(roh) ? FB_KI_SATZ_EN : FB_KI_SATZ;
  if (text.endsWith(satz)) return text.slice(-2200);
  return `${text.slice(0, 2200 - satz.length - 2)}\n\n${satz}`.trim();
}

// ── ANZEIGEN-PARAMETER ─────────────────────────────────────────────────────
/**
 * Die Parameter für jede Website-Anzeige. Meta setzt die {{…}} beim Klick ein.
 * Die Kostenzuordnung (fiaon-meta-kosten) liest utm_id, Chefbüro › Besucher den Namen.
 */
export const UTM_TAGS = "utm_source={{site_source_name}}&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_id={{campaign.id}}&utm_term={{adset.name}}&utm_content={{ad.name}}";
/** Höchstens so viele Anzeigen je Lauf — eine neue Fassung schickt die Anzeige erneut in Metas Prüfung. */
export const UTM_JE_LAUF = 5;

export interface AnzeigeSicht {
  id: string;
  effective_status?: string;
  adset?: { effective_status?: string; end_time?: string | null; destination_type?: string | null } | null;
  creative?: {
    id?: string; url_tags?: string | null; object_story_id?: string | null;
    object_story_spec?: any; asset_feed_spec?: any; degrees_of_freedom_spec?: any; contextual_multi_ads?: any;
    instagram_user_id?: string | null; link_url?: string | null;
  } | null;
}

/** Führt die Anzeige auf unsere Website? Lead-Formulare, Profilbesuche und Nachrichten nicht. */
function fuehrtAufWebsite(a: AnzeigeSicht): boolean {
  const ziel = String(a.adset?.destination_type ?? "").toUpperCase();
  const spec = a.creative?.object_story_spec ?? {};
  const cta = spec?.link_data?.call_to_action?.value ?? spec?.video_data?.call_to_action?.value ?? {};
  if (cta?.lead_gen_form_id) return false;
  if (ziel === "WEBSITE") return true;
  if (ziel && ziel !== "UNDEFINED") return false; // ON_AD, INSTAGRAM_PROFILE, MESSENGER, WHATSAPP …
  const link = String(spec?.link_data?.link ?? spec?.video_data?.call_to_action?.value?.link ?? a.creative?.link_url ?? "");
  return /^https:\/\/([a-z0-9-]+\.)?fiaon\.com(\/|$)/i.test(link);
}

/** Bekommt diese Anzeige jetzt die Parameter? null = ja, sonst der Grund dagegen. */
export function utmSperre(a: AnzeigeSicht, jetztMs: number): string | null {
  if (a.effective_status !== "ACTIVE") return "läuft nicht";
  if (a.adset?.effective_status && a.adset.effective_status !== "ACTIVE") return "Anzeigengruppe läuft nicht";
  const ende = a.adset?.end_time ? Date.parse(a.adset.end_time) : NaN;
  if (Number.isFinite(ende) && ende <= jetztMs) return "Anzeigengruppe beendet";
  if (!a.creative?.id) return "keine Anzeigenfassung";
  if (/utm_campaign=/.test(String(a.creative.url_tags ?? ""))) return "hat schon Parameter";
  if (!fuehrtAufWebsite(a)) return "führt nicht auf die Website";
  if (!a.creative.object_story_id && !a.creative.object_story_spec) return "Anzeigenfassung ohne Beitrag/Inhalt";
  return null;
}

/** Die neue Anzeigenfassung: derselbe Inhalt, dazu die Parameter. Nur Felder, die Meta beim Anlegen nimmt. */
export function fassungMitTags(c: NonNullable<AnzeigeSicht["creative"]>, name: string): Record<string, string> {
  const p: Record<string, string> = { name: `${name} · utm`.slice(0, 250), url_tags: UTM_TAGS };
  if (c.object_story_id) {
    p.object_story_id = c.object_story_id;
    if (c.instagram_user_id) p.instagram_user_id = c.instagram_user_id;
    if (c.asset_feed_spec) p.asset_feed_spec = JSON.stringify(c.asset_feed_spec);
  } else {
    p.object_story_spec = JSON.stringify(c.object_story_spec);
    if (c.asset_feed_spec) p.asset_feed_spec = JSON.stringify(c.asset_feed_spec);
  }
  if (c.degrees_of_freedom_spec) p.degrees_of_freedom_spec = JSON.stringify(c.degrees_of_freedom_spec);
  if (c.contextual_multi_ads) p.contextual_multi_ads = JSON.stringify(c.contextual_multi_ads);
  return p;
}

// ── E-383: ABGLEICH, FREIGABE UND DER HELL/DUNKEL-WECHSEL (16.10.2026) ──────
// Justin (16.10.2026): „Ja gebe alle Posts frei bitte und schau dir an was der letzte war, damit wir immer
// perfekt posten … unser Muster ist immer einmal hell, einmal dunkel, hell, dunkel usw."
//   · Abgleich: Was schon im Profil steht (von Hand gepostet), erkennt die Automatik am Text und trägt es im
//     Studio ein — sonst hielte sie es für liegen geblieben und postete es doppelt.
//   · Freigabe: Posts „zur Freigabe" mit nicht-rotem Wort-Check gibt die Automatik frei (Schalter
//     social_auto_freigabe, Vorgabe an).
//   · Wechsel: Die Welt eines Posts bestimmt hell oder dunkel (glas/kanzlei hell, kino/buehne dunkel). Auf
//     den letzten Post im Profil folgt immer die andere Seite. Feste Termine bleiben; liegen gebliebene Posts
//     (geplant nach dem letzten geposteten) werden dort eingeschoben, wo sonst zweimal dieselbe Seite käme,
//     der Rest danach auf freie Plätze (07:30, 12:30, 18:30). Geht es nicht auf, wartet ein Post ohne Uhrzeit.

export type Ton = "hell" | "dunkel";
export function weltTon(welt: string | null | undefined): Ton | null {
  const w = String(welt ?? "").trim().toLowerCase();
  if (w === "glas" || w === "kanzlei") return "hell";
  if (w === "kino" || w === "buehne") return "dunkel";
  return null;
}

/** Text für den Vergleich: nur Buchstaben und Ziffern, klein. */
export function textKern(t: string | null | undefined): string {
  return String(t ?? "").toLowerCase().normalize("NFC").replace(/[^a-z0-9äöüß]+/g, "");
}
/**
 * Ist dieser Profil-Beitrag dieser Studio-Post? Gleich, wenn der Beitrag mit den ersten 30 Zeichen der
 * Studio-Bildunterschrift beginnt — oder mit dem Titel (mindestens 14 Zeichen), falls die Bildunterschrift
 * vor dem Posten noch angepasst wurde („Über rund 69 Millionen" → „Rund 68 Millionen").
 */
export function istDerselbe(profilText: string | null | undefined, studio: { caption?: string | null; titel?: string | null }): boolean {
  const p = textKern(profilText);
  if (p.length < 14) return false;
  const c = textKern(studio.caption).slice(0, 30);
  if (c.length >= 20 && p.startsWith(c)) return true;
  const t = textKern(studio.titel);
  return t.length >= 14 && p.startsWith(t);
}

export interface PlanPost { id: number; ton: Ton | null; planMs: number | null }
export interface PlanZug { id: number; nachMs: number | null }
export const PLAN_PUFFER_MS = 15 * 60_000;
export const PLAN_ABSTAND_MS = 90 * 60_000;

/**
 * Der Wechsel-Plan (rein). `kuenftig` = freigegebene, noch nicht gepostete Posts mit Termin in der Zukunft
 * (nach Termin sortiert, sie behalten ihren Termin), `rueckstand` = liegen gebliebene (Termin vorbei, nach
 * altem Termin sortiert). `slotNach(ms)` liefert den nächsten freien Platz nach ms. Ergebnis: nur die Züge.
 */
export function wechselPlanen(o: {
  letzterTon: Ton | null; jetztMs: number; kuenftig: readonly PlanPost[]; rueckstand: readonly PlanPost[];
  slotNach: (ms: number) => number;
}): PlanZug[] {
  const zuege: PlanZug[] = [];
  const rest = [...o.rueckstand];
  const nimm = (ton: Ton | null) => {
    const i = rest.findIndex((b) => b.ton !== null && (ton === null || b.ton !== ton));
    return i < 0 ? null : rest.splice(i, 1)[0];
  };
  let w: Ton | null = o.letzterTon;
  let vorher = o.jetztMs;
  for (const p of o.kuenftig) {
    const plan = p.planMs ?? 0;
    if (p.ton && w && p.ton === w) {
      const b = nimm(w);
      // So spät wie sinnvoll (sechs Stunden vor dem nächsten Termin), nie früher als Puffer und Abstand erlauben.
      const einschub = Math.ceil(Math.max(o.jetztMs + PLAN_PUFFER_MS, vorher + PLAN_ABSTAND_MS, plan - 6 * 3_600_000) / 300_000) * 300_000;
      if (b && einschub <= plan - 60 * 60_000) {
        zuege.push({ id: b.id, nachMs: einschub });
        w = b.ton;
      } else {
        if (b) rest.unshift(b);
        // Kein Platz und keine andere Seite: dieser Post wartet ohne Uhrzeit, bis ein passender kommt.
        zuege.push({ id: p.id, nachMs: null });
        continue;
      }
    }
    if (p.ton) w = p.ton;
    vorher = Math.max(vorher, plan);
  }
  // Der Rest des Rückstands hinter den letzten Termin, abwechselnd.
  let t = vorher;
  for (;;) {
    const b = nimm(w);
    if (!b) break;
    t = o.slotNach(Math.max(t, o.jetztMs + PLAN_PUFFER_MS));
    zuege.push({ id: b.id, nachMs: t });
    w = b.ton;
  }
  return zuege;
}

// ── DIE ANZEIGE IM STUDIO ──────────────────────────────────────────────────
export interface MetaAutomatikStand {
  ok: true;
  /** Not-Aus: Justin kann das automatische Posten anhalten. */
  postenAn: boolean;
  rechte: PostingRechte;
  /** Seit wann postet die Automatik (null = noch nie mit Rechten gelaufen). */
  aktivSeit: string | null;
  naechster: { id: number; titel: string; plan_zeitpunkt: string; kanaele: AutoKanal[] } | null;
  heuteGepostet: number;
  letzteFehler: { post_id: number; kanal: string; fehler: string; am: string }[];
  anzeigen: { geaendert: number; zuletzt: string | null; fehler: number };
  /** E-383: hell/dunkel des letzten Posts im Profil und des nächsten geplanten. */
  letzterTon?: Ton | null;
  naechsterTon?: Ton | null;
  freigabeAuto?: boolean;
}

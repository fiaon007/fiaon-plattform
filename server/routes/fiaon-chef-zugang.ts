// ═══════════════════════════════════════════════════════════════════════════
// FIAON Chef-Zugang — persönliche Admin-Sitzungen mit Stufen (24.08.2026)
// Bezug: 01_Plattform/CHEFBUERO_PLAN_2026-08-24.md §2.2 (E-053), Scheibe 1.
//
// VORHER: EIN Sammel-Zahlencode (fiaon-admin-zugang.ts) — wer ihn kennt, kann
// alles, und niemand weiß hinterher, wer was tat. NACHHER: Anmeldung mit dem
// eigenen Mitarbeiter-Konto (E-Mail + Passwort, bcrypt wie /agent/login);
// nur die Stufe „inhaber“ braucht zusätzlich den Chef-Code (ADMIN_ACCESS_CODE)
// als zweiten Faktor. Jede Sitzung gehört einer Person und läuft nach 12 h ab
// — bewusst kürzer als die alten 30 Tage des Sammel-Codes.
//
//   POST /chef/anmelden   { email, passwort, code? } → setzt Cookie fiaon_chef
//   GET  /chef/status     → { angemeldet, stufe, quelle }
//   POST /chef/abmelden   → löscht fiaon_chef UND das alte fiaon_admin-Cookie
//
// Stufen (Spalte fiaon_agents.admin_stufe, wird von Hand gesetzt — KEINE
// Migration befüllt sie): NULL = kein Admin · 'inhaber' (Justin, alles) ·
// 'geschaeftsfuehrung' (Florentine) · 'leitung' (Daniel). Rangfolge:
// inhaber > geschaeftsfuehrung > leitung.
//
// ÜBERGANG (Parallelbetrieb): requireChef akzeptiert auch das alte
// fiaon_admin-Cookie und wertet es als 'inhaber' — sonst wäre Justin in der
// Minute des Umbaus ausgesperrt. Das Scharfschalten der Stufen-Prüfung auf
// allen bestehenden /admin-Routen ist eine SPÄTERE Scheibe; die
// adminCodeGate-Kette in server/routes.ts bleibt unangetastet in Betrieb.
//
// Protokoll: Tabelle fiaon_admin_log (wer, wann, was, Ziel). requireChef
// schreibt für jede NICHT-GET-Anfrage automatisch eine Zeile; chefProtokoll()
// ist der Weg für Routen, die Ziel/Notiz genauer benennen wollen. Fehler beim
// Protokoll dürfen die eigentliche Anfrage NIE kippen.
// ═══════════════════════════════════════════════════════════════════════════

import { Router, type Request, type Response, type NextFunction } from "express";
import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import bcrypt from "bcryptjs";
import { sqlPool } from "../lib/db-pool";
import { hasAdminCode } from "./fiaon-admin-zugang";
import { istProduktion, zugangsCode, zugangsCodeFehltWarnen } from "../lib/fiaon-zugangscode";

const COOKIE = "fiaon_chef";
/** 12 Stunden: ein Arbeitstag. Wer morgens kommt, meldet sich einmal an. */
const TTL_MS = 12 * 60 * 60 * 1000;

export type ChefStufe = "inhaber" | "geschaeftsfuehrung" | "leitung";
/** Rangfolge — höher darf alles, was niedriger darf. */
const RANG: Record<ChefStufe, number> = { inhaber: 3, geschaeftsfuehrung: 2, leitung: 1 };
const STUFEN = Object.keys(RANG) as ChefStufe[];

// E-530 (25.11.2026, Sicherheit): Fehlt SESSION_SECRET, griff bisher ein fester Ersatzwert — und der steht im öffentlichen Repo.
// Im Betrieb gilt stattdessen ein beim Start zufällig erzeugter Schlüssel: Kein Satz im Quelltext siegelt ein gültiges Cookie.
// Lokal bleibt der bisherige Wert (Prüfstände und Entwicklungsserver). Den Zugangscode selbst regelt seit 22.12.2026
// server/lib/fiaon-zugangscode.ts (ohne Variable ist die Tür zu). Geprüft: scripts/pruef-e530-a2-technik.ts.
const ERSATZ_SCHLUESSEL = randomBytes(32).toString("hex");

function secret(): string {
  return process.env.SESSION_SECRET || (istProduktion() ? ERSATZ_SCHLUESSEL : "fiaon-dev-admin-zugang-secret");
}

/**
 * Derselbe Code wie beim alten Gate — er bleibt die Einbruchs-Bremse des Inhabers.
 * 22.12.2026: `null` = Produktion ohne Variable → Inhaber-Zugang zu (fail closed), siehe fiaon-zugangscode.ts.
 */
function chefCode(): string | null {
  return zugangsCode();
}

// ── Cookie: agentId.stufe.exp.signatur ──────────────────────────────────────
function sign(agentId: number, stufe: ChefStufe, exp: number): string {
  return createHmac("sha256", secret()).update(`chefzugang:${agentId}:${stufe}:${exp}`).digest("hex").slice(0, 40);
}

function issueToken(agentId: number, stufe: ChefStufe): string {
  const exp = Date.now() + TTL_MS;
  return `${agentId}.${stufe}.${exp}.${sign(agentId, stufe, exp)}`;
}

/** Zeitkonstanter Vergleich — wie im alten Gate. */
function equalStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/** Liest und prüft das neue Cookie. null = keine gültige Chef-Sitzung. */
export function readChef(req: Request): { agentId: number; stufe: ChefStufe } | null {
  const token = (req as any).cookies?.[COOKIE];
  if (typeof token !== "string") return null;
  const [idStr, stufe, expStr, sig] = token.split(".");
  const agentId = Number(idStr);
  const exp = Number(expStr);
  if (!Number.isInteger(agentId) || agentId <= 0) return null;
  if (!STUFEN.includes(stufe as ChefStufe)) return null;
  if (!Number.isFinite(exp) || exp < Date.now() || !sig) return null;
  if (!equalStr(sig, sign(agentId, stufe as ChefStufe, exp))) return null;
  return { agentId, stufe: stufe as ChefStufe };
}

// ── Lazy ensure: Spalte admin_stufe + Tabelle fiaon_admin_log ───────────────
// Muster ensureVertriebSpalten (fiaon-office-vertrieb.ts): memoisiert, und das
// ALTER läuft mit lock_timeout, damit es hinter einer langen Transaktion nicht
// alle Abfragen auf fiaon_agents in die Warteschlange zwingt. Die Spalte wird
// NUR angelegt — Werte setzt Justin von Hand (bewusst keine Migration).
let chefBereit: Promise<void> | null = null;
function ensureChefSchema(): Promise<void> {
  if (!chefBereit) {
    chefBereit = (async () => {
      await sqlPool.begin(async (tx: any) => {
        await tx`SET LOCAL lock_timeout = '3s'`;
        await tx`ALTER TABLE fiaon_agents ADD COLUMN IF NOT EXISTS admin_stufe VARCHAR`;
        // 28.08.2026 (Justin): Im Kopf des Chefbüros steht nicht die technische
        // Stufe, sondern der TITEL der Person — „Künftige Geschäftsführung",
        // „Assistent der Geschäftsleitung". Rechte regelt weiter admin_stufe;
        // admin_titel ist reine Anzeige.
        await tx`ALTER TABLE fiaon_agents ADD COLUMN IF NOT EXISTS admin_titel VARCHAR`;
      });
      await sqlPool`
        CREATE TABLE IF NOT EXISTS fiaon_admin_log (
          id BIGSERIAL PRIMARY KEY,
          agent_id INTEGER,
          stufe VARCHAR,
          methode VARCHAR,
          pfad TEXT,
          ziel TEXT,
          notiz TEXT,
          zeit TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sqlPool`CREATE INDEX IF NOT EXISTS fiaon_admin_log_zeit_idx ON fiaon_admin_log (zeit DESC)`;
    })().catch((e) => { chefBereit = null; throw e; });
  }
  return chefBereit;
}

// ── Protokoll ───────────────────────────────────────────────────────────────
export async function protokollSchreiben(
  agentId: number | null, stufe: string | null, methode: string, pfad: string,
  ziel: string | null, notiz: string | null,
): Promise<void> {
  try {
    await ensureChefSchema();
    await sqlPool`
      INSERT INTO fiaon_admin_log (agent_id, stufe, methode, pfad, ziel, notiz)
      VALUES (${agentId}, ${stufe}, ${methode}, ${pfad}, ${ziel}, ${notiz})`;
  } catch (err) {
    // Ein Protokoll, das Anfragen kippt, wäre schlimmer als keins.
    console.warn("[CHEF-ZUGANG] Protokoll fehlgeschlagen:", err);
  }
}

/** Pfad ohne Query — Suchbegriffe/Filter gehören nicht ins Protokoll. */
function reinerPfad(req: Request): string {
  return String((req as any).originalUrl || req.path || "").split("?")[0];
}

export interface ChefRequest extends Request {
  chef?: { agentId: number | null; stufe: ChefStufe; quelle: "chef" | "alt" };
}

/**
 * Für Routen, die Ziel und Notiz genauer benennen wollen als der Automatik-
 * Eintrag von requireChef (z. B. ziel "person:4711", notiz "vorher→nachher").
 * Feuert und vergisst — der Aufrufer muss nicht warten.
 */
export function chefProtokoll(req: Request, ziel: string, notiz?: string): Promise<void> {
  const chef = (req as ChefRequest).chef ?? readChef(req);
  const stufe = chef?.stufe ?? (hasAdminCode(req) ? "inhaber" : null);
  return protokollSchreiben(chef && "agentId" in chef ? chef.agentId : null, stufe, req.method, reinerPfad(req), ziel, notiz ?? null);
}

/**
 * requireChef('leitung' | 'geschaeftsfuehrung' | 'inhaber') — die Wand vor
 * künftigen Chefbüro-Routen. Akzeptiert das neue fiaon_chef-Cookie ODER
 * (Übergang) das alte fiaon_admin-Cookie als 'inhaber' ohne Personenbezug.
 * NICHT-GET-Anfragen landen automatisch im fiaon_admin_log.
 */
export function requireChef(mindestStufe: ChefStufe = "leitung") {
  return (req: ChefRequest, res: Response, next: NextFunction) => {
    const c = readChef(req);
    const chef: ChefRequest["chef"] = c
      ? { agentId: c.agentId, stufe: c.stufe, quelle: "chef" }
      : hasAdminCode(req)
        ? { agentId: null, stufe: "inhaber", quelle: "alt" }
        : undefined;
    if (!chef) {
      return res.status(401).json({ ok: false, code: "CHEF_ANMELDUNG_ERFORDERLICH", error: "Bitte im Chefbüro anmelden." });
    }
    if (RANG[chef.stufe] < RANG[mindestStufe]) {
      return res.status(403).json({ ok: false, code: "STUFE_ZU_NIEDRIG", error: "Dafür reicht deine Stufe nicht.", stufe: chef.stufe, noetig: mindestStufe });
    }
    req.chef = chef;
    if (req.method !== "GET") {
      void protokollSchreiben(chef.agentId, chef.stufe, req.method, reinerPfad(req), null, chef.quelle === "alt" ? "altes Admin-Cookie" : null);
    }
    next();
  };
}

// ── Fehlversuche bremsen (Muster fiaon-admin-zugang.ts, hier je IP+E-Mail) ──
type Attempt = { fails: number; lockedUntil: number };
const attempts = new Map<string, Attempt>();
const FREE_TRIES = 5;

function clientKey(req: Request, email: string): string {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return `${fwd || req.ip || "unbekannt"}|${email}`;
}

function lockMs(fails: number): number {
  if (fails <= FREE_TRIES) return 0;
  return Math.min(15 * 60_000, 30_000 * 2 ** (fails - FREE_TRIES - 1));
}

function fehlversuch(key: string): number {
  const a = attempts.get(key) || { fails: 0, lockedUntil: 0 };
  a.fails += 1;
  const sperre = lockMs(a.fails);
  a.lockedUntil = sperre > 0 ? Date.now() + sperre : 0;
  attempts.set(key, a);
  return sperre;
}

// ── Router (mount: /api/fiaon — Pfade beginnen bewusst NICHT mit /admin,
//    sonst würden blockAgentsFromAdmin/adminCodeGate die eigene Tür zumauern) ─
const router = Router();

/**
 * POST /chef/anmelden { email, passwort, code? }
 * Der Code wird erst verlangt, wenn E-Mail+Passwort stimmen UND die Stufe
 * 'inhaber' ist — die Oberfläche blendet das Feld dann nach (CODE_NOETIG).
 * Für 'geschaeftsfuehrung' und 'leitung' genügt E-Mail+Passwort.
 */
router.post("/chef/anmelden", async (req: Request, res: Response) => {
  try {
    await ensureChefSchema();
    const email = String((req.body as any)?.email || "").trim().toLowerCase();
    const passwort = String((req.body as any)?.passwort || "");
    const code = String((req.body as any)?.code ?? "").replace(/\D/g, "");
    if (!email || !passwort) {
      return res.status(400).json({ ok: false, error: "E-Mail und Passwort erforderlich." });
    }

    const key = clientKey(req, email);
    const gesperrt = attempts.get(key);
    const warten = gesperrt ? Math.max(0, gesperrt.lockedUntil - Date.now()) : 0;
    if (warten > 0) {
      return res.status(429).json({ ok: false, code: "TOO_MANY", wartezeitMs: warten, error: `Zu viele Fehlversuche. Bitte ${Math.ceil(warten / 1000)} Sekunden warten.` });
    }

    const rows = (await sqlPool`SELECT id, name, email, active, password_hash, admin_stufe, admin_titel FROM fiaon_agents WHERE LOWER(email) = ${email}`) as any[];
    const row = rows.length === 1 ? rows[0] : null;
    // Passwort ZUERST — wer das Passwort nicht kennt, erfährt auch nicht,
    // ob hinter der Adresse ein Admin-Konto steckt. Bewusst AUCH inaktive
    // Konten zulassen, WENN admin_stufe gesetzt ist: der Office-Umbau (E-038)
    // deaktiviert Mitarbeiter — Justin/Florentine dürfen trotzdem hinein.
    if (!row || !row.password_hash || !(await bcrypt.compare(passwort, row.password_hash))) {
      const sperre = fehlversuch(key);
      console.warn(`[CHEF-ZUGANG] Fehlversuch (Passwort) für ${email}`);
      return res.status(401).json({ ok: false, code: "ANMELDUNG_UNGUELTIG", wartezeitMs: sperre, error: "Anmeldedaten ungültig." });
    }
    const stufe = String(row.admin_stufe || "").trim() as ChefStufe;
    if (!STUFEN.includes(stufe)) {
      // Richtiges Passwort, aber kein Admin — ehrlich sagen, nicht raten lassen.
      return res.status(403).json({ ok: false, code: "KEIN_CHEF_ZUGANG", error: "Für dieses Konto ist kein Chef-Zugang eingerichtet." });
    }
    if (!row.active && !row.admin_stufe) {
      return res.status(403).json({ ok: false, code: "KEIN_CHEF_ZUGANG", error: "Zugang deaktiviert." });
    }
    if (stufe === "inhaber") {
      if (!code) {
        // Kein Fehlversuch: Die Oberfläche fragt jetzt erst nach dem Code.
        return res.status(428).json({ ok: false, code: "CODE_NOETIG", error: "Für den Inhaber-Zugang ist zusätzlich der Chef-Code nötig." });
      }
      const soll = chefCode();
      if (soll === null) zugangsCodeFehltWarnen();
      if (soll === null || !equalStr(code, soll)) {
        const sperre = fehlversuch(key);
        console.warn(`[CHEF-ZUGANG] Fehlversuch (Code) für ${email}`);
        return res.status(401).json({ ok: false, code: "CODE_FALSCH", wartezeitMs: sperre, error: "Chef-Code falsch." });
      }
    }

    // ── DAS GRATULATIONS-POPUP (Justins Auftrag 28.08.2026) ────────────────
    // Wer einen Anzeigetitel bekommen hat, sieht ihn bei den ersten sieben
    // Anmeldungen als Gratulation. Der Zähler liegt in fiaon_settings
    // (chef_titel_gratulation:<agentId>) — wird der Titel später geändert,
    // setzt man den Zähler einfach zurück und die Gratulation läuft erneut.
    let gratulation: { titel: string; mal: number } | null = null;
    if (row.admin_titel) {
      try {
        const gKey = `chef_titel_gratulation:${row.id}`;
        const [g] = (await sqlPool`SELECT value FROM fiaon_settings WHERE key = ${gKey}`) as any[];
        const bisher = Math.max(0, Number(g?.value || 0));
        if (bisher < 7) {
          gratulation = { titel: String(row.admin_titel), mal: bisher + 1 };
          await sqlPool`
            INSERT INTO fiaon_settings (key, value, updated_at)
            VALUES (${gKey}, ${String(bisher + 1)}, NOW())
            ON CONFLICT (key) DO UPDATE SET value = ${String(bisher + 1)}, updated_at = NOW()`;
        }
      } catch { /* Eine Gratulation, die die Anmeldung kippt, wäre keine. */ }
    }

    attempts.delete(key);
    res.cookie(COOKIE, issueToken(Number(row.id), stufe), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: TTL_MS,
      path: "/",
    });
    void protokollSchreiben(Number(row.id), stufe, "ANMELDUNG", "/chef/anmelden", `agent:${row.id}`, `Stufe ${stufe}`);
    console.log(`[CHEF-ZUGANG] Anmeldung: ${row.name} (${row.email}) als ${stufe}`);
    return res.json({ ok: true, angemeldet: true, stufe, name: String(row.name || ""), titel: row.admin_titel ? String(row.admin_titel) : null, gratulation });
  } catch (err) {
    console.error("[CHEF-ZUGANG] anmelden:", err);
    return res.status(500).json({ ok: false, error: "Serverfehler" });
  }
});

/**
 * GET /chef/status — was die Oberfläche wissen muss: Bin ich drin? Als wer?
 * `quelle: "alt"` heißt: nur das alte fiaon_admin-Cookie (Übergang, zählt als
 * Inhaber ohne Personenbezug). `codeNurFuerInhaber` sagt der Anmeldemaske,
 * dass das Code-Feld erst gezeigt wird, wenn der Server es verlangt.
 */
router.get("/chef/status", async (req: Request, res: Response) => {
  const c = readChef(req);
  if (c) {
    let name: string | null = null;
    let titel: string | null = null;
    try {
      const rows = (await sqlPool`SELECT name, admin_titel FROM fiaon_agents WHERE id = ${c.agentId}`) as any[];
      name = rows[0]?.name ?? null;
      titel = rows[0]?.admin_titel ?? null;
    } catch { /* Anzeige-Zucker — Status bleibt gültig auch ohne Namen */ }
    return res.json({ ok: true, angemeldet: true, stufe: c.stufe, agentId: c.agentId, name, titel, quelle: "chef" });
  }
  if (hasAdminCode(req)) {
    return res.json({ ok: true, angemeldet: true, stufe: "inhaber", agentId: null, name: null, quelle: "alt" });
  }
  return res.json({ ok: true, angemeldet: false, codeNurFuerInhaber: true });
});

/**
 * POST /chef/office-sitzung — EINE Anmeldung für die ganze Akte (E-352, 14.10.2026).
 *
 * Justin (Screenshot /akte/…): „Ich finde den Knopf auch nirgendwo … nicht alle Funktionen." Die Akte zeigte
 * ohne Office-Sitzung nur die Verwaltung und verlangte eine ZWEITE Anmeldung mit denselben Zugangsdaten.
 * Die Chefbüro-Anmeldung ist die stärkere (Passwort, beim Inhaber dazu der Code) und gehört derselben Person —
 * also stellt sie hier die Office-Sitzung DERSELBEN Person aus: dasselbe Cookie wie /agent/login, dieselbe
 * Sperre (Zugang gesperrt), nie für jemand anderen. „Nicht aktiv“ hält ein Chefbüro-Konto nicht auf (requireAgent
 * lässt Konten mit admin_stufe zu). Eine laufende Ansichts-Sitzung endet dabei.
 */
router.post("/chef/office-sitzung", async (req: Request, res: Response) => {
  let c = readChef(req);
  // E-585 Nachtrag 6 (18.12.2026): Mit dem ALTEN Inhaber-Cookie (fiaon_admin, ohne Person — /chef/status „quelle: alt")
  // gab es keine Office-Sitzung, also kein Telefon im Chefbüro (Justin: „in /chef/cockpit kein Phone"). Das alte Cookie
  // IST der Inhaber — es bekommt die Office-Sitzung des aktiven Inhaber-Kontos, das zuletzt im Office war. Keine
  // Rechte-Erweiterung: Das alte Cookie darf im Chefbüro ohnehin alles.
  if (!c && hasAdminCode(req)) {
    const [inh] = (await sqlPool`
      SELECT a.id FROM fiaon_agents a
       WHERE a.admin_stufe = 'inhaber' AND a.active AND a.zugang_gesperrt_am IS NULL
       ORDER BY (SELECT MAX(p.zuletzt) FROM fiaon_praesenz p WHERE p.agent_id = a.id) DESC NULLS LAST, a.id DESC
       LIMIT 1
    `.catch(() => [])) as any[];
    if (inh) c = { agentId: Number(inh.id), stufe: "inhaber" };
  }
  if (!c) return res.status(401).json({ ok: false, code: "CHEF_ANMELDUNG_ERFORDERLICH", error: "Bitte im Chefbüro anmelden." });
  try {
    const [row] = (await sqlPool`SELECT id, name, email, active, admin_stufe, zugang_gesperrt_am, session_epoch FROM fiaon_agents WHERE id = ${c.agentId}`) as any[];
    if (!row || !String(row.admin_stufe || "").trim()) return res.status(403).json({ ok: false, error: "Kein Chefbüro-Zugang mehr." });
    if (row.zugang_gesperrt_am) return res.status(423).json({ ok: false, error: "Dein Office-Zugang ist gesperrt." });
    const { issueAgentCookie } = await import("./fiaon-agent");
    const { ANSICHT_COOKIE } = await import("../lib/fiaon-ansicht");
    res.clearCookie(ANSICHT_COOKIE, { path: "/" });
    issueAgentCookie(res, Number(row.id), Number(row.session_epoch ?? 0));
    void protokollSchreiben(c.agentId, c.stufe, "OFFICE_SITZUNG", "/chef/office-sitzung", `agent:${c.agentId}`, "Office-Sitzung aus der Chefbüro-Anmeldung");
    res.json({ ok: true, agent: { id: Number(row.id), name: row.name, email: row.email } });
  } catch (err) {
    console.error("[CHEF] office-sitzung:", err);
    res.status(500).json({ ok: false, error: "Die Office-Sitzung ließ sich nicht öffnen." });
  }
});

/**
 * POST /chef/abmelden — beide Türen schließen. Wer sich abmeldet, will WEG:
 * Bliebe das alte fiaon_admin-Cookie stehen, wäre man sofort wieder
 * „inhaber“ (Lehre aus /agent/logout, 11.08.2026).
 */
router.post("/chef/abmelden", (req: Request, res: Response) => {
  const c = readChef(req);
  if (c) void protokollSchreiben(c.agentId, c.stufe, "ABMELDUNG", "/chef/abmelden", `agent:${c.agentId}`, null);
  res.clearCookie(COOKIE, { path: "/" });
  res.clearCookie("fiaon_admin", { path: "/" });
  res.json({ ok: true, angemeldet: false });
});

export default router;

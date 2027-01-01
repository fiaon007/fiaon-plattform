import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { client, db } from "./db";
import { campaigns, chatMessages, chatSessions, contacts, calendarEvents, leads, subscriptionPlans, users, usageTracking, voiceAgents, callLogs } from "@shared/schema";
import { logger } from "./logger";
import { PerformanceMonitor, performanceMiddleware } from "./performance-monitor";
import { insertLeadSchema, insertCampaignSchema, insertChatMessageSchema, insertContactSchema, sanitizeUser } from "@shared/schema";
import { eq, and, desc, gte, lte, isNull } from "drizzle-orm";
import { z } from "zod";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import bcrypt from "bcryptjs";
import multer from "multer";
import twilio from "twilio";
import chatRouter from "./chat";
import dashboardRouter from "./routes/dashboard";
import callLogsRouter from "./routes/call-logs";
import aiRecommendationsRouter from "./routes/ai-recommendations";
import teamChatRouter from "./routes/admin-chat";
import { requireAdmin } from "./middleware/admin";
import { getKnowledgeDigest } from "./knowledge/context-builder";
import { checkCallLimit, checkMessageLimit } from "./middleware/usage-limits";
import { setupSimpleAuth } from "./simple-auth";
import { GLOBAL_UMGEZOGEN } from "@shared/fiaon-global-pfade";
import { setupTranslationRoute } from "./translate-route";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  console.log('[PASSWORD-DEBUG] Comparing passwords');
  console.log('[PASSWORD-DEBUG] Supplied password:', `'${supplied}'`);
  console.log('[PASSWORD-DEBUG] Stored password format:', stored.substring(0, 10) + '...');
  console.log('[PASSWORD-DEBUG] Full stored password:', stored);
  
  // Handle bcrypt passwords (start with $2a$ or $2b$)
  if (stored.startsWith('$2a$') || stored.startsWith('$2b$')) {
    console.log('[PASSWORD-DEBUG] Using bcrypt comparison');
    const bcrypt = await import('bcryptjs');
    const result = await bcrypt.compare(supplied, stored);
    console.log('[PASSWORD-DEBUG] Bcrypt result:', result);
    return result;
  }
  
  // Handle scrypt passwords (legacy format)
  console.log('[PASSWORD-DEBUG] Using scrypt comparison');
  const [hashed, salt] = stored.split(".");
  console.log('[PASSWORD-DEBUG] Split result - hashed length:', hashed?.length, 'salt length:', salt?.length);
  console.log('[PASSWORD-DEBUG] Extracted salt:', salt);
  
  if (!hashed || !salt) {
    console.log('[PASSWORD-DEBUG] Invalid password format - missing hash or salt');
    return false;
  }
  
  // TEST: Hash the same password with the same salt to verify
  console.log('[PASSWORD-DEBUG] Testing: re-hashing supplied password with extracted salt...');
  const testBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  const testHex = testBuf.toString('hex');
  console.log('[PASSWORD-DEBUG] Test hash result:', testHex.substring(0, 20) + '...');
  console.log('[PASSWORD-DEBUG] Should match stored:', hashed.substring(0, 20) + '...');
  console.log('[PASSWORD-DEBUG] Exact match?', testHex === hashed);
  
  return testHex === hashed;
}

// ========================================
// CANONICAL USER ID HELPER
// All routes MUST use this to get userId
// ========================================
function getAuthUserId(req: any): string | null {
  // Priority 1: Passport user object (most reliable)
  if (req.user?.id) {
    return req.user.id;
  }
  // Priority 2: Session userId (fallback)
  if (req.session?.userId) {
    return req.session.userId;
  }
  return null;
}

// Authentication middleware (Passport compatible)
function requireAuth(req: any, res: any, next: any) {
  console.log('[REQUIREAUTH] Checking authentication...');
  console.log('[REQUIREAUTH] isAuthenticated:', req.isAuthenticated ? req.isAuthenticated() : 'no method');
  console.log('[REQUIREAUTH] req.user?.id:', req.user?.id || 'null');
  console.log('[REQUIREAUTH] session.userId:', req.session?.userId);
  
  // Check if user is authenticated via Passport
  if (req.isAuthenticated && req.isAuthenticated()) {
    console.log('[REQUIREAUTH] ✅ Passport authenticated');
    // ALWAYS sync session.userId with req.user.id for consistency
    if (req.user?.id) {
      req.session.userId = req.user.id;
      req.session.username = req.user.username;
      console.log('[REQUIREAUTH] Synced session.userId =', req.user.id);
    }
    return next();
  }
  
  // Fallback: Check session-based auth
  if (req.session?.userId) {
    console.log('[REQUIREAUTH] ✅ Session authenticated');
    return next();
  }
  
  console.log('[REQUIREAUTH] ❌ Unauthorized - no valid auth found');
  return res.status(401).json({ message: "Unauthorized" });
}

// Configure multer for handling audio file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB limit for audio files
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('audio/') || file.fieldname === 'audio') {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'));
    }
  }
});


// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "");

// Helper function to generate content with Gemini
async function generateWithGemini(prompt: string): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
  } catch (error) {
    logger.error('[GEMINI] Error generating content:', error);
    throw error;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Trust proxy - required for Render.com and other reverse proxies
  // This allows Express to trust the X-Forwarded-* headers
  app.set('trust proxy', 1);
  
  // Add performance monitoring middleware
  app.use(performanceMiddleware());
  
  // 🔥 Setup authentication with Business Intelligence support
  // This includes:
  // - PostgreSQL session store for persistence
  // - Passport authentication
  // - Enhanced registration with company research
  // - AI Profile generation
  setupSimpleAuth(app);

  // 🌍 Setup DeepL translation endpoint
  setupTranslationRoute(app);

  // 💰 Accounting FIRST — must be before generic /api/admin to avoid admin.ts requireAdmin intercepting it
  const adminAccountingRoutes = await import('./routes/admin-accounting');
  app.use('/api/admin/accounting', adminAccountingRoutes.default);

  // 🏦 Investor Banking (Admin) — must be before generic /api/admin (own adminAccess guard)
  const adminInvestorsRoutes = await import('./routes/admin-investors');
  app.use('/api/admin/investors', adminInvestorsRoutes.default);

  // 🔧 Setup Admin API Routes
  const adminRoutes = await import('./routes/admin');
  app.use('/api/admin', adminRoutes.default);
  
  // 🔧 Setup Admin Users Routes (role management, deep-dive, audit)
  const adminUsersRoutes = await import('./routes/admin-users');
  app.use('/api/admin', adminUsersRoutes.default);
  
  // 🔧 Setup Admin Enrichment Routes (re-enrich user profiles)
  const adminEnrichRoutes = await import('./routes/admin-enrich');
  app.use('/api/admin', adminEnrichRoutes.default);

  // ═══════════════════════════════════════════════════════════════════════
  // SICHERHEIT (24.09.2026, Befund aus der Admindashboard-Sitzung, bestätigt):
  // /api/database (ARAS-Altcode, server/routes/admin-database.ts) las OHNE
  // jede Anmeldung jede Tabelle der Produktions-DB — Liste, Struktur, INHALT.
  // Niemand im Frontend nutzt es → ausgehängt. Die Datei bleibt, der Weg ist zu.
  // /api/ceo-mind-os und /api/todos (Altwege, Postfach/Notizen/Aufgaben) lagen
  // ebenfalls offen → nur noch Inhaber (Chefbüro oder Admin-Code). Offen bleiben
  // nur der externe Mail-Webhook (POST /inbound-mail, CloudMailin) und /health.
  // ═══════════════════════════════════════════════════════════════════════
  const { requireChef: altwegWacheFabrik } = await import('./routes/fiaon-chef-zugang');
  const altwegWache = altwegWacheFabrik('inhaber');
  app.use('/api/database', (_req, res) => res.status(410).json({ ok: false, error: 'Dieser Zugang ist abgeschaltet.' }));

  // 🧠 CEO Mind-OS — Strategie-Notizbuch mit Groq + Tavily
  const ceoMindOsRoutes = await import('./routes/ceo-mind-os');
  app.use('/api/ceo-mind-os', (req, res, next) => {
    if ((req.method === 'POST' && req.path === '/inbound-mail') || req.path === '/health') return next();
    return altwegWache(req as any, res, next);
  }, ceoMindOsRoutes.default);
  app.use('/api/todos', (req, res, next) => altwegWache(req as any, res, next));

  // 🏆 Founding Member Pass — Public Routes (no auth)
  const { publicRouter: foundingPublicRoutes } = await import('./routes/founding');
  app.use('/api/public/founding', foundingPublicRoutes);

  // 💰 Investor Lead Capture — Public Route (no auth)
  const investorLeadRoutes = await import('./routes/investor-lead');
  app.use('/api/investors', investorLeadRoutes.default);

  // 🏦 Investor Banking Portal — Auth + portfolio (cookie session, own guard)
  const investorAuthRoutes = await import('./routes/investor-auth');
  app.use('/api/investor', investorAuthRoutes.default);

  // 👤 FIAON Agent-Portal — Rollentrennung: Agent-Token auf /admin-Routen ⇒ 403 (serverseitig)
  const fiaonAgentRoutes = await import('./routes/fiaon-agent');
  // ── NUR-ANSICHT (11.08.2026) ──────────────────────────────────────────────
  // Läuft eine Ansichts-Sitzung, wird JEDES Schreiben abgelehnt. Hier, VOR
  // allen Routen — nicht in jeder einzeln. Eine Liste schreibender Routen
  // müsste bei jeder neuen gepflegt werden, und genau die eine würde
  // vergessen. Die HTTP-Methode ist die einzige Eigenschaft, die jede Route
  // zwangsläufig hat.
  //
  // ── EINE WAND FÜR BEIDE ANSICHTEN (19.08.2026) ───────────────────────────
  // Seit es die Als-Kunde-Ansicht gibt, prüft `nurLesenWand` BEIDE Cookies.
  // Zwei Middlewares, die dasselbe tun, gehen irgendwann auseinander: Eine wird
  // um eine Ausnahme erweitert, die andere nicht — und dann ist eine Ansicht
  // schreibend, ohne dass es jemand merkt.
  app.use('/api/fiaon', (await import('./lib/fiaon-kundenansicht')).nurLesenWand);
  app.use('/api/fiaon', fiaonAgentRoutes.blockAgentsFromAdmin);

  // 🔢 Admin-Zugang — EIN Zahlencode vor dem Verwaltungsbereich. Der Router
  //    liegt bewusst NICHT unter /admin (sonst sperrt das Gate seine eigene
  //    Tür zu). Reihenfolge: Agent-403 zuerst, dann Code-401 — ein Agent soll
  //    nicht erfahren, dass es hier einen Code gibt.
  const fiaonZugangRoutes = await import('./routes/fiaon-admin-zugang');
  // Kennzeichen für die Statusabfrage: ein angemeldeter Mitarbeiter bekommt die
  // Rollen-Erklärung statt der Zifferntastatur.
  app.use('/api/fiaon/zugang', (req, _res, next) => {
    (req as any).agentAngemeldet = fiaonAgentRoutes.hasAgentToken(req);
    next();
  });
  app.use('/api/fiaon/zugang', fiaonZugangRoutes.default);
  app.use('/api/fiaon', fiaonZugangRoutes.adminCodeGate);
  // 👁 Angebot-Aufrufe (01.10.2026, E-268): Anschluss einer Chefbüro-Sitzung merken (nur HMAC der IP,
  //    höchstens alle 10 Min., 30 Tage) — damit Justins eigene Aufrufe des Kundenlinks auch ohne Cookie als
  //    „du" zählen und keine Meldung auslösen. Ruft immer next(); Logik: lib/fiaon-global-angebot-aufrufe.ts.
  app.use('/api/fiaon', (await import('./lib/fiaon-global-angebot-aufrufe')).chefAnschlussMerken);

  // 🔒 Onboarding-Gate (Prompt 1): kein Kundendatenzugriff, solange Zustimmung
  // + Vertragsunterzeichnung nicht abgeschlossen sind. Muss VOR allen Agent-
  // Routern mit Kundendaten stehen (allowlistet Auth + Onboarding-Flow).
  const fiaonOnboardingRoutes = await import('./routes/fiaon-onboarding');
  app.use('/api/fiaon', fiaonOnboardingRoutes.customerDataGate);

  app.use('/api/fiaon', fiaonAgentRoutes.default);

  // ⚡ FIAON Agent-Portal Motivations-Update — Dashboard/Feed/Wunschgehalt/Updates/Feedback
  // (Pakete AG–AO; Admin-Pflegebereiche laufen ebenfalls hinter blockAgentsFromAdmin)
  const fiaonAgentPortalRoutes = await import('./routes/fiaon-agent-portal');
  app.use('/api/fiaon', fiaonAgentPortalRoutes.default);

  // 📝 FIAON Onboarding & Verträge (Prompt 1+2) — Zustimmung, Vertragssignatur,
  // Provisions-Abrechnungen, „Meine Dokumente" + Admin-Vorlagen/Nachweise
  app.use('/api/fiaon', fiaonOnboardingRoutes.default);

  // 👥 FIAON Team-Admin — Agents/Provisionen/Auszahlungen/Skripte/Einstellungen (nur Admin)
  const fiaonTeamRoutes = await import('./routes/fiaon-team');
  app.use('/api/fiaon', fiaonTeamRoutes.default);

  // 🧭 FIAON Admin-Hub — Kommandozentrale /admin (Kennzahlen, Suche, Rechnungen, System-Status)
  const fiaonHubRoutes = await import('./routes/fiaon-admin-hub');
  app.use('/api/fiaon', fiaonHubRoutes.default);

  // Forderungsmanagement: der Handschalter des Betreibers und die Liste
  // „Bereit zur Übergabe". Hinter `adminCodeGate` wie alles unter /admin.
  const fiaonForderungRoutes = await import('./routes/fiaon-forderung');
  app.use('/api/fiaon', fiaonForderungRoutes.default);

  // 📈 FIAON Arbeitsberichte (P4-C) — /admin/leistung + /agent/leistung (Spiegel) + KI-Analyse
  const fiaonLeistungRoutes = await import('./routes/fiaon-leistung');
  app.use('/api/fiaon', fiaonLeistungRoutes.default);

  // 🩺 FIAON System-Diagnose (P5) — /admin/diagnose: Ereignis-Konsole, Rohdaten, KI, Export
  const fiaonDiagnoseRoutes = await import('./routes/fiaon-diagnose');
  app.use('/api/fiaon', fiaonDiagnoseRoutes.default);

  // 🤖 FIAON KI-Cockpit (Prompt 3/3) — /admin/cockpit: Frage → geprüfte read-only SQL → Tabelle + Erklärung
  const fiaonCockpitRoutes = await import('./routes/fiaon-cockpit');
  app.use('/api/fiaon', fiaonCockpitRoutes.default);

  // 📇 FIAON Zentrale Kundenakte (Prompt 1/2) — /admin/kunden (eine Liste) + /admin/kunden/akte (eine Akte pro Person)
  const fiaonKundenRoutes = await import('./routes/fiaon-kunden');
  app.use('/api/fiaon', fiaonKundenRoutes.default);

  // 🗂️ FIAON Offene Kunden-Kartei — ein gemeinsamer Bestand für alle Agenten
  //    (Leads + Kunden, Kontaktdaten serverseitig maskiert bis zur Übernahme).
  //    Läuft hinter customerDataGate → kein Kartei-Zugriff ohne Onboarding.
  const fiaonKarteiRoutes = await import('./routes/fiaon-kartei');
  app.use('/api/fiaon', fiaonKarteiRoutes.default);

  // 🎯 FIAON Lead-Management (Admin/Agent) — Auto-Konversion, Nachfass, Anrufliste
  // 👁 FIAON Als-Kunde-Ansicht — Portal mit den Augen eines Kunden (Nur-Ansicht)
  const fiaonKundenansichtRoutes = await import('./routes/fiaon-kundenansicht');
  app.use('/api/fiaon', fiaonKundenansichtRoutes.default);

  const fiaonLeadsRoutes = await import('./routes/fiaon-leads');
  app.use('/api/fiaon', fiaonLeadsRoutes.default);
  // 🎯 FIAON Lead-Intake — Public Webhook (Secret-geschützt, für Make „FIAON Lead #1")
  app.use('/api/leads', fiaonLeadsRoutes.intakeRouter);
  // 🔗 Lead-Motor (22.09.2026, E-210): der persönliche Link /a/<code> (zählt den Klick, füllt den Antrag vor)
  //    und der Meta-Eingang /api/meta/webhook — beide ohne Anmelde-Tor, beide VOR den Seiten-Fangnetzen unten.
  app.use((await import('./routes/fiaon-kurzlink')).default);
  app.use('/api/meta', (await import('./routes/fiaon-meta-webhook')).default);
  // 🧭 Lead-Motor-Steuerpult (nur Chefbüro, Stufe Inhaber) und seine Takte. Ohne Meta-Zugang in
  //    Render laufen die Meta-Takte leer; die Begrüßungs-Nachholung läuft nur mit Schalter AN.
  app.use('/api/fiaon', (await import('./routes/fiaon-lead-motor')).default);
  // Der WhatsApp-Raum: /agent/whatsapp für die Mitarbeiter, /chef/whatsapp für die Leitung (E-210).
  app.use('/api/fiaon', (await import('./routes/fiaon-whatsapp-postfach')).default);
  // Provisionsautomatik + Vormerkungen (23.09.2026).
  app.use('/api/fiaon', (await import('./routes/fiaon-provisionen')).default);
  // E-216: Der Tagesbericht — Mitarbeiter und Leitung.
  app.use('/api/fiaon', (await import('./routes/fiaon-tagesbericht')).default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('meta_meldungen', async () => await (await import('./lib/fiaon-meta-leads')).meldungenVerarbeiten(), 2 * 60 * 1000, { beimStartNach: 90_000 });
    // E-382 (16.10.2026): Ist das KI-Guthaben leer, pausiert die KI automatisch — und schaltet sich jetzt auch selbst
    // wieder ein, sobald nach dem Aufladen eine Probe durchgeht (nur automatische Abrechnungs-Pausen, nie eine Hand-Pause).
    tageslauf('ki_selbstheilung', async () => await (await import('./lib/fiaon-ki-pause')).selbstHeilung(), 10 * 60 * 1000, { beimStartNach: 75_000 });
    // E-458 (29.10.2026): die KI-Kasse — Stand auffrischen, die alten Deckel einmal auf echte Dollar umstellen und während
    // der Nachhol-Bremse (6 Stunden nach einer Pause) alle 30 Minuten den nächsten Nachhol-Schub anstoßen.
    tageslauf('ki_kasse', async () => await (await import('./lib/fiaon-ki-kasse')).kasseTakt(), 10 * 60 * 1000, { beimStartNach: 95_000 });
    tageslauf('meta_nachhol', async () => await (await import('./lib/fiaon-meta-leads')).nachholLauf(), 5 * 60 * 1000, { beimStartNach: 120_000 });
    tageslauf('meta_waechter', async () => await (await import('./lib/fiaon-meta-leads')).waechterLauf(), 15 * 60 * 1000, { beimStartNach: 180_000 });
    tageslauf('lead_willkommen_nachholen', async () => await (await import('./lib/fiaon-lead-willkommen')).willkommenNachholen(), 5 * 60 * 1000, { beimStartNach: 150_000 });
    // Messung an Meta (Pixel + Conversions API): offene Ereignisse alle 3 Minuten nachsenden.
    // E-668 (30.12.2026): vorher die Stufen der Global-Leads einreihen (eigener Schalter, Vorgabe aus). Scheitert das, wird trotzdem gesendet.
    tageslauf('meta_messung', async () => {
      await (await import('./lib/fiaon-meta-global-stufen')).globalStufenEinreihen().catch((e) => console.error('[META-MESSUNG] Global-Stufen:', e));
      return await (await import('./lib/fiaon-meta-capi')).capiLauf();
    }, 3 * 60 * 1000, { beimStartNach: 200_000 });
    tageslauf('meta_kosten', async () => await (await import('./lib/fiaon-meta-kosten')).kostenAbruf(7), 3 * 60 * 60 * 1000, { beimStartNach: 300_000 }); // E-239: Werbekosten je Anzeige und Tag (7 Tage, Meta korrigiert nach)
    // E-380 (15.10.2026): Meta-Automatik — freigegebene Studio-Posts zur Planzeit auf Instagram und Facebook
    // (nur mit Posting-Rechten, nie nachholen, nie doppelt) und utm-Parameter an jede laufende Website-Anzeige.
    tageslauf('social_meta_posten', async () => await (await import('./lib/fiaon-social-meta')).metaPostenLauf(), 5 * 60 * 1000, { beimStartNach: 240_000 });
    // E-640: kleine Web-Bilder (480 px) für das Instagram-Fenster der Website — sonst lädt jede Kachel das große Original.
    tageslauf('social_web_bilder', async () => await (await import('./lib/fiaon-social-webbild')).webBilderNachziehen(), 10 * 60 * 1000, { beimStartNach: 180_000 });
    tageslauf('meta_utm', async () => await (await import('./lib/fiaon-meta-utm')).utmLauf(), 60 * 60 * 1000, { beimStartNach: 420_000 });
    // Maras WhatsApp-Antworten gehen mit menschlicher Verzögerung raus — der
    // Takt schickt, was fällig ist (23.09.2026).
    tageslauf('mara_wa_versand', async () => await (await import('./lib/fiaon-whatsapp-mara')).versandLauf(), 20 * 1000, { beimStartNach: 45_000 });
    // E-230: Jedes Gespräch, dessen letzte Nachricht vom Kunden ist und das keine Antwort bekam, wird nachgeholt.
    tageslauf('mara_wa_nachholen', async () => { await (await import('./lib/fiaon-whatsapp-mara')).nachholLauf(); }, 60 * 1000, { beimStartNach: 60_000 });
    // E-299 (07.10.2026): Mara fasst einmal nach — im offenen 24-h-Fenster, wenn er nach ihrer Antwort verstummt ist.
    // Mara-Topsales 08.10.2026: das Ergebnis zurückgeben — die Historie schreibt es als Meldung (laufMeldung), der Wächter liest „versandt“.
    tageslauf('mara_wa_nachfass', async () => await (await import('./lib/fiaon-mara-nachfass')).nachfassLauf(), 10 * 60 * 1000, { beimStartNach: 330_000 });
    // E-401 (5/6, 19.10.2026): Nach dem 2. erfolglosen Anruf schickt Mara EINE Mail mit dem Terminlink — vorgemerkt beim
    // Ergebnis, gesendet hier (08–20 Uhr, nie doppelt). Historienzeile nur, wenn etwas geschah.
    tageslauf('mara_nicht_erreicht_mail', async () => { const m = await import('./lib/fiaon-mara-nicht-erreicht'); return m.istBearbeitet(await m.nachfassTakt()); }, 5 * 60 * 1000, { beimStartNach: 360_000, nurMitErgebnis: true });
    // E-406 B1 (19.10.2026): Mara-Inkasso, erste Stufe — EINE persönliche Mail je frisch fälliger Rate (Tag 1–3, 10–18 Uhr,
    // nie doppelt, höchstens 3 Kontakte je Rate, nie am Tag einer Rechnung/Mahnung). Historienzeile nur, wenn etwas geschah.
    tageslauf('mara_rate_erinnerung', async () => { const m = await import('./lib/fiaon-mara-rate-erinnerung'); return m.istBearbeitet(await m.rateErinnerungTakt()); }, 10 * 60 * 1000, { beimStartNach: 420_000, nurMitErgebnis: true });
    // E-406 C1 (19.10.2026): Mara beantwortet Anliegen aus dem Kundenbereich selbst (Schalter in Mara › Mail, Standard an;
    // 08–20 Uhr, KI-Pause und Deckel lassen sie warten). Historienzeile nur, wenn ein Anliegen angefasst wurde.
    tageslauf('mara_anliegen', async () => { const m = await import('./lib/fiaon-mara-anliegen'); const e = await m.anliegenTakt(); if (m.taktHatGearbeitet(e)) console.log(`[MARA-ANLIEGEN] ${e.geprueft} angefasst: ${e.beantwortet} beantwortet, ${e.entwuerfe} Vorschläge, ${e.mensch} beim Menschen, ${e.fehler} Fehler`); return m.taktHatGearbeitet(e); }, 5 * 60 * 1000, { beimStartNach: 390_000, nurMitErgebnis: true });
    // E-406 C2 (19.10.2026): Nach dem Anruf schickt Mara die Zusammenfassung — vorgemerkt beim Ergebnis (Häkchen),
    // gesendet hier (08–20 Uhr, frühestens 3 Min. nach dem Klick, nie doppelt). Historienzeile nur, wenn etwas geschah.
    tageslauf('mara_nacharbeit_mail', async () => { const m = await import('./lib/fiaon-mara-nacharbeit'); return m.istBearbeitet(await m.nacharbeitTakt()); }, 2 * 60 * 1000, { beimStartNach: 390_000, nurMitErgebnis: true });
    // E-236: Der Kreislauf — jede von Mara gebuchte Rückruf-Zeit wird alle 5 Minuten nachgeprüft
    // (steht der Termin, Arbeitszeit, Überschneidung, Mail raus, Kunde hat die Uhrzeit).
    tageslauf('mara_termine_pruefen', async () => { await (await import('./lib/fiaon-mara-termin')).maraTermineNachpruefen(); }, 5 * 60 * 1000, { beimStartNach: 240_000 });
  });

  // 📊 FIAON Finanz- & Sales-Analytics (Admin) — Funnel, Umsatz, CAC, Attribution
  const fiaonFinanceRoutes = await import('./routes/fiaon-finance');
  app.use('/api/fiaon', fiaonFinanceRoutes.default);

  // 🏦 FIAON Kontoabgleich (Admin) — Bank-Eingänge exakt mit Kunden abgleichen/verbuchen
  const fiaonReconcileRoutes = await import('./routes/fiaon-reconcile');
  app.use('/api/fiaon', fiaonReconcileRoutes.default);

  // ⏰ FIAON Follow-up-Engine — Tageslauf 06:00 Europe/Vienna, Nachschub,
  //    Auto-Assign. setInterval im Web-Prozess wie die Mahn-Engine, aber MIT
  //    Lock in fiaon_settings: bei mehreren Instanzen läuft nur eine.
  const fiaonFollowupRoutes = await import('./routes/fiaon-followup');
  app.use('/api/fiaon', fiaonFollowupRoutes.default);

  // 👥 FIAON Agent CRM (person-scoped) — der Nachfolger der offenen Kartei.
  //    Eigenes Präfix /agent/crm, weil /agent/dashboard im Agentenportal schon
  //    belegt ist. Autorisierung über fiaon_persons.assigned_agent_id, fremde
  //    Person antwortet mit 404 (nie 403 — das würde ihre Existenz bestätigen).
  const fiaonAgentKundenRoutes = await import('./routes/fiaon-agent-kunden');
  app.use('/api/fiaon', fiaonAgentKundenRoutes.default);

  // ✅ FIAON Verbuchung (Admin) — nur die Eingänge, bei denen etwas zu entscheiden
  //    ist, mit Vorschau vor dem Klick. Bucht ausschliesslich über applyTxn aus
  //    dem Kontoabgleich; kein zweiter Buchungspfad.
  const fiaonVerbuchungRoutes = await import('./routes/fiaon-verbuchung');
  app.use('/api/fiaon', fiaonVerbuchungRoutes.default);

  // 👤 FIAON Personen (Admin, nur lesend) — Kundenzählung über Personen statt
  //    Antragszeilen, plus die Agenten-Konflikte, die der Backfill markiert hat.
  const fiaonPersonenRoutes = await import('./routes/fiaon-personen');
  app.use('/api/fiaon', fiaonPersonenRoutes.default);

  // 🔗 FIAON Dubletten + Archiv (Admin) — der Arbeitsplatz, an dem ein MENSCH
  //    einen Personen-Merge entscheidet und ausführt, und das Antrags-Archiv
  //    (die „Lösch"-Funktion, die keine ist). Die Vertriebsleitung erreicht
  //    dieselbe Maschine über /agent/vertrieb/dubletten/*.
  const fiaonDublettenRoutes = await import('./routes/fiaon-dubletten');
  app.use('/api/fiaon', fiaonDublettenRoutes.default);

  // 🏠 FIAON Agent-Start + die EINE Kundenliste (ersetzt die Tagesliste).
  const fiaonAgentStartRoutes = await import('./routes/fiaon-agent-start');
  app.use('/api/fiaon', fiaonAgentStartRoutes.default);

  // ── DER AGENT ALS VOLLPFLEGER (25.08.2026) ────────────────────────────────
  // Anlegen, Produkt aus dem Katalog, Stammdaten, Termin anbieten. Eigene
  // Datei, weil fiaon-agent.ts schon 3.000 Zeilen hat — und weil ein neuer
  // Bereich mit eigenen Wänden auch eigene Nachbarschaft verdient.
  const fiaonAgentAnlageRoutes = await import('./routes/fiaon-agent-anlage');
  app.use('/api/fiaon', fiaonAgentAnlageRoutes.default);

  // ── DIE TERMIN-ZENTRALE (26.08.2026) ──────────────────────────────────────
  // Eine Übersicht über ALLE Termine ALLER Mitarbeiter, mit dem
  // Quoten-Vergleich, der bisher in keiner Ansicht stand: Zwei Mitarbeiter
  // hatten bei 64 Terminen keinen einzigen abgeschlossen.
  // Land des Besuchers (öffentlich, nur lesend) — für die Vorbelegung im Antrag.
  const fiaonAnfragenRoutes = await import('./routes/fiaon-anfragen');
  app.use('/api/fiaon', fiaonAnfragenRoutes.default);

  // 📊 Öffentliche Kennzahlen (02.09.2026): /transparenz, /fiaon-erfahrungen — ohne Anmeldung, 1 h Cache.
  const fiaonOeffentlichRoutes = await import('./routes/fiaon-oeffentlich');
  app.use('/api/fiaon', fiaonOeffentlichRoutes.default);
  const fiaonGeoRoutes = await import('./routes/fiaon-geo');
  app.use('/api/fiaon', fiaonGeoRoutes.default);
  const fiaonTerminZentraleRoutes = await import('./routes/fiaon-termin-zentrale');
  app.use('/api/fiaon', fiaonTerminZentraleRoutes.default);

  // ── DIE ACADEMY FÜR DAS TEAM (28.08.2026) ─────────────────────────────────
  // Jede Rolle bekommt IHRE Reise, mit gespeichertem Fortschritt. Die
  // Rollenfilterung lag seit dem 26.08. vorbereitet in shared/fiaon-academy.ts
  // und wird hier zum ersten Mal benutzt.
  // Ausbildung (E-040): eigener Router VOR fiaon-academy, sonst fängt dessen
  // GET /agent/academy/:reise die Pfade fortschritt/szenarien/urkunde.pdf ab.
  const fiaonOfficeAcademy = await import('./routes/fiaon-office-academy');
  app.use('/api/fiaon', fiaonOfficeAcademy.default);
  const fiaonAcademyRoutes = await import('./routes/fiaon-academy');
  app.use('/api/fiaon', fiaonAcademyRoutes.default);

  // 📅 FIAON Termine — oeffentliche Buchungsseite (signiertes Token, kein Login)
  //    und die Agentensicht. Regeln stehen in server/lib/fiaon-termine.ts.
  const fiaonTerminRoutes = await import('./routes/fiaon-termin');
  app.use('/api/fiaon', fiaonTerminRoutes.default);
  // 📆 E-263 (29.09.2026): das eigene Kalender-Abo des Mitarbeiters (Calendar → „In meinen Kalender").
  //    Die öffentlichen /kalender-Adressen hängen weiter unten neben /llms.txt.
  app.use('/api/fiaon', (await import('./routes/fiaon-kalender')).agentRouter);

  // 🗓️ FIAON Gründer-Termin — Justins eigene Buchungsseite (/justin), ohne
  //    Login und Token, höchstens drei Zeiten je Tag (E-124, 05.09.2026).
  const fiaonGruenderTerminRoutes = await import('./routes/fiaon-gruender-termin');
  app.use('/api/fiaon', fiaonGruenderTerminRoutes.default);

  // 🌐 FIAON Global — „Gespräch vereinbaren" auf /business: freie Zeiten der
  //    zuständigen Person, Buchung, Anfrage als Rückfall (E-188, 17.09.2026).
  const fiaonGlobalTerminRoutes = await import('./routes/fiaon-global-termin');
  app.use('/api/fiaon/global', fiaonGlobalTerminRoutes.default);

  // 📨 Mails aus dem Postfach für Mitarbeiter: Aufgabe [Mail #id] → ganze Mail
  //    und Anhänge (Beleg), gleiche Zugriffsregel wie die Akte (05.09.2026).
  const fiaonAgentPostmeisterRoutes = await import('./routes/fiaon-agent-postmeister');
  app.use('/api/fiaon', fiaonAgentPostmeisterRoutes.default);

  // 🔎 Sperr-Protokoll: jede Änderung von fiaon_persons.is_blocked mit dem
  //    auslösenden SQL festhalten (Fall Sapia, 05.09.2026).
  import('./lib/fiaon-kunde-aktiv').then((m) => m.ensureSperrProtokoll()).catch((e) => console.error('[SPERR-PROTOKOLL]', e));
  // 🚫 Werbesperre: Stempel und Herkunft (werbesperre_quelle, 08.10.2026 — Zahlungspost-Freigabe; dieselbe DDL wie
  //    db/migrations/106). Jeder Setzweg schreibt die Herkunft mit — die Spalte muss vor dem ersten Versand stehen.
  import('./lib/fiaon-rueckholung').then((m) => m.ensureRueckholSpalten()).catch((e) => console.error('[WERBESPERRE] Spalten:', e));

  // ✍️ FIAON Zustimmung — der Kunde erteilt AGB-, SCHUFA- und
  //    Vertragszustimmung SELBST. Ein Mitarbeiter darf das nie; die Begruendung
  //    steht in server/lib/fiaon-zustimmung.ts. Signiertes Token, kein Login.
  const fiaonZustimmungRoutes = await import('./routes/fiaon-zustimmung');
  app.use('/api/fiaon', fiaonZustimmungRoutes.default);
  // 🧾 Abschluss eines gekündigten Mitarbeiters (13.09.2026, E-185): Schreiben
  //    lesen, Empfang unterschreiben, Ausfertigung per Mail, Schlussabrechnung.
  //    Signiertes Token, kein Login (server/lib/fiaon-kuendigung-mitarbeiter.ts).
  const fiaonAbschlussRoutes = await import('./routes/fiaon-abschluss');
  app.use('/api/fiaon', fiaonAbschlussRoutes.default);
  // 🌐 FIAON Global — der Bestellweg für Unternehmen (17.09.2026, E-188): Auftrag
  //    lesen, unterschreiben, Vertrag + Rechnung als PDF, Zahlung aufs Konto = Start.
  //    Kundenseite ohne Login (signiertes Token, an die Antragsnummer gebunden);
  //    die Liste der Leitung liegt unter /admin/global und damit hinter dem Gate oben.
  const fiaonGlobalRoutes = await import('./routes/fiaon-global');
  app.use('/api/fiaon', fiaonGlobalRoutes.default);
  // 🌐 FIAON Global — Individualangebot (01.10.2026, E-268): Kunde liest und nimmt über einen signierten
  //    Link an (/business/angebot/:token), die Leitung legt an und führt Meilenstein, Frist und Erstattung
  //    im Raum /chef/s/global-auftraege (Reiter „Individualangebote"). Logik: server/lib/fiaon-global-angebot.ts.
  const fiaonGlobalAngebotRoutes = await import('./routes/fiaon-global-angebot');
  app.use('/api/fiaon', fiaonGlobalAngebotRoutes.default);
  // 🌐 FIAON Global — Verkaufsmotor (12.11.2026, E-509): ein Produkt, Konfigurator, Selbstabschluss. Die Seite holt
  //    Einstellung und Zeit-Siegel (GET /verkauf) und schickt ab (POST /verkauf/start) → Angebot über den bestehenden
  //    Vertragsmotor (Fassung C) oder Anfrage. Logik: server/lib/fiaon-global-verkauf.ts.
  const fiaonGlobalVerkaufRoutes = await import('./routes/fiaon-global-verkauf');
  app.use('/api/fiaon/global', fiaonGlobalVerkaufRoutes.default);
  // 🌐 FIAON Global — Leads starten ihre Prüfung selbst (18.12.2026, E-599): der Danke-Knopf fragt hier nach dem Prüfungsraum
  //    (GET /selbst-pruefung/bereit, liest nur das gestempelte Danke-Cookie). Logik: server/lib/fiaon-lead-selbst-pruefung.ts.
  const fiaonLeadSelbstPruefungRoutes = await import('./routes/fiaon-lead-selbst-pruefung');
  app.use('/api/fiaon/global', fiaonLeadSelbstPruefungRoutes.default);
  // 🌐 FIAON Global — „Mein Auftrag" (17.09.2026, E-188): der Bereich des Firmenkunden nach dem Kauf
  //    (Etappen, Dokumentenraum, Pflichtenkalender, Nachricht; ohne Login, dasselbe Token wie der Auftrag)
  //    und die Office-Routen dazu unter /agent/global (zuständige Person, Vertriebsleitung, Chef).
  const fiaonGlobalBereichRoutes = await import('./routes/fiaon-global-bereich');
  app.use('/api/fiaon', fiaonGlobalBereichRoutes.default);
  // 🔐 FIAON Global — der persönliche Zugang (E-423, 22.10.2026): Anmeldung mit E-Mail, Passwort und Code per Mail,
  //    Einladung nach der Annahme, „Passwort vergessen“, Kundenzugänge im Chefbüro. Ganz getrennt vom Privatkunden-Login.
  const fiaonGlobalKontoRoutes = await import('./routes/fiaon-global-konto');
  app.use('/api/fiaon', fiaonGlobalKontoRoutes.default);
  // 🖋 E-526 (17.11.2026): der Gründungsbogen — mehrere Gesellschafter gründen gemeinsam eine US-LLC, jeder macht seine Angaben
  //    und unterschreibt SELBST (gemeinsame Seite /business/gruendung/:bt, persönliche Seite …/m/:mt, signierte Links ohne Login).
  //    Leitung: /chef/s/gruendungsboegen (requireChef). Logik: server/lib/fiaon-global-gruendungsbogen.ts.
  app.use('/api/fiaon', (await import('./routes/fiaon-global-gruendungsbogen')).default);
  // 🛰️ Firmen-Radar (19.09.2026): täglich 50 passende Firmen, Scan der Website, persönliche erste Mail —
  //    nur im Chefbüro (Stufe Geschäftsführung), nie im Office. Tageslauf stündlich 6–20 Uhr bis zum Tagesziel.
  const fiaonRadarRoutes = await import('./routes/fiaon-radar');
  app.use('/api/fiaon', fiaonRadarRoutes.default);
  // ✉️ E-339 (12.10.2026): Besuche aus dem QR-Code eines Radar-Briefs (?utm_source=radar_brief&utm_content=r<ID>).
  //    Gemerkt werden nur Firma und Zeit (fiaon_radar_besuche) — ohne IP, ohne Gerät; die Seite läuft unverändert weiter.
  //    E-458 nach E-461 (29.10.2026): Der Code zeigt direkt auf die Startseite fiaon.com/ — gezählt wird dort. Ein alter Brief
  //    (/business?…) kommt über die 301 von E-461 mit derselben Abfrage hier an und zählt genau einmal, nicht doppelt.
  app.get('/', (req, _res, next) => {
    if (req.query.utm_source === 'radar_brief') {
      void import('./lib/fiaon-radar-brief')
        .then((m) => m.radarBriefBesuchMerken(req.query.utm_content, req.get('user-agent')))
        .catch((e) => console.error('[RADAR-BRIEF] Besuch:', e?.message || e));
    }
    next();
  });
  // ✉️ E-458 (29.10.2026): der kurze, persönliche Terminlink der ersten Radar-Mail (fiaon.com/g/r<ID>) — statt einer langen
  //    Adresse mit „utm_campaign=firmen_radar“, an der jeder die Serienmail erkennt. Die Zuordnung (r<ID>) bleibt erhalten.
  //    Seit E-461 geht die eine 302 direkt auf die Startseite „/?utm_…#gespraech“ — keine zweite Weiterleitung über /business.
  //    E-476 Scheibe 3 (05.11.2026, Gutachten 0, Mangel 1): /g/ teilt sich der Radar-Link (r<Ziffern>, schon verschickte
  //    Kaltmails — unverändert) mit dem PERSÖNLICHEN Terminlink eines Business-Leads (10 Zeichen Zufall, 30 Tage). Der setzt
  //    ein HttpOnly-Cookie nur für /api/fiaon/global und führt auf „/#gespraech“ (bzw. /en) — der Code steht danach nie in der
  //    Adresse der Seite. Abgelaufen oder vertippt: die normale Fläche, ohne Fehlerseite.
  app.get('/g/:kennung', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    const { gPfadArt, LEAD_CODE_COOKIE, LEAD_COOKIE_PFAD } = await import('@shared/fiaon-lead-weg');
    if (gPfadArt(req.params.kennung) === 'lead') {
      try {
        const { leadCodeLesen } = await import('./lib/fiaon-lead-weg');
        const v = await leadCodeLesen(req.params.kennung, { klick: true });
        if (v) {
          const { leadCookieSetzen } = await import('./routes/fiaon-global-termin');
          leadCookieSetzen(res, String(req.params.kennung));
          return res.redirect(302, v.sprache === 'en' ? '/en#gespraech' : '/#gespraech');
        }
        res.clearCookie(LEAD_CODE_COOKIE, { path: LEAD_COOKIE_PFAD });
      } catch (e: any) {
        console.error('[LEAD-WEG] /g/:', String(e?.message || e).slice(0, 160));
      }
      return res.redirect(302, '/#gespraech');
    }
    const { radarKurzlinkZiel } = await import('@shared/fiaon-radar');
    res.redirect(302, radarKurzlinkZiel(req.params.kennung));
  });
  // 💬 E-683 (31.12.2026): der Kurzlink aus den WhatsApp-Nachrichten — öffnet seine Prüfung genau an der Stelle, an der er steht.
  app.get('/p/:kennung', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.redirect(302, await (await import('./lib/fiaon-pruef-whatsapp')).pruefKurzlinkZiel(req.params.kennung));
  });
  // 📞 Telefonkartei (21.09.2026, E-201): Justins eigene Anrufseite — alle Kunden als Kartei,
  //    Kontakt fürs iPhone, vier Fälle (Rechnung, nicht erreicht, Rückruf, Storno). Nur Stufe Inhaber.
  const fiaonTelefonkarteiRoutes = await import('./routes/fiaon-telefonkartei');
  app.use('/api/fiaon', fiaonTelefonkarteiRoutes.default);
  // ✉️ Mara-Steuerpult (21.09.2026): Justin sieht, steuert und prüft Maras Arbeit — Aktion, Gedächtnis, Kosten.
  //    Die Aktion selbst: alle 10 Minuten, rund um die Uhr, A vor B, Takt und Kostendeckel in fiaon-mara-aktion.ts.
  const fiaonMaraSteuerpultRoutes = await import('./routes/fiaon-mara-steuerpult');
  app.use('/api/fiaon', fiaonMaraSteuerpultRoutes.default);
  // 🚦 E-406 B3 (19.10.2026): „Mara heute“ im Lagezimmer (kurz) und „Rückgängig“ für Gelbes. E-409 × E-406 (20.10.2026):
  //    EINE Quelle mit KI-Team › Heute; die Ampel steht nur in KI-Team › Werkzeuge; keine Stichprobe für Mitarbeiter.
  app.use('/api/fiaon', (await import('./routes/fiaon-mara-heute')).default);
  // 📲 Social-Studio (06.10.2026, E-294): Reiter „Social" im Mara-Steuerpult — Plan, Post-Detail,
  //    Freigabe mit Wort-Check, Instagram-Vorschau. POST /api/fiaon/social/import (Bearer
  //    SOCIAL_IMPORT_TOKEN, darf NUR importieren) liegt bewusst NICHT unter /api/admin — dort fängt
  //    der ARAS-Router (admin.ts, requireAdmin) alles ab. Studio-Wege /chef/social/* ab Stufe GF.
  app.use('/api/fiaon', (await import('./routes/fiaon-social')).default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('mara_aktion', async () => await (await import('./lib/fiaon-mara-aktion')).maraAktionLauf(), 10 * 60 * 1000, { beimStartNach: 300_000 });
  });
  // 💬 WhatsApp-Zentrale (23.09.2026, E-229): Justin startet Versände an Kundengruppen von Hand
  //    („WhatsApp starten (n)") oder lässt Mara im Takt schreiben (z. B. 5 je Stunde, 07:40–20:45).
  //    Ist die Automatik an, pausiert die alte Stundenkette; die Sofort-Begrüßung bleibt.
  const fiaonWaZentraleRoutes = await import('./routes/fiaon-wa-zentrale');
  app.use('/api/fiaon', fiaonWaZentraleRoutes.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    // Mara-Topsales 08.10.2026: das Ergebnis zurückgeben (Meldung in der Historie, Wächter der Verkaufsläufe).
    tageslauf('wa_zentrale_takt', async () => await (await import('./lib/fiaon-wa-zentrale')).automatikTakt(), 5 * 60 * 1000, { beimStartNach: 240_000 });
    // E-253 (28.09.2026): Ein Versand von Hand übersteht jetzt einen Deploy — der Lauf steht in fiaon_wa_lauf,
    // der alte Prozess übergibt bei SIGTERM, und dieser Takt setzt ihn fort (atomar, ohne Doppelversand).
    // Nur im Betrieb (tageslauf): Ein lokaler Server gegen die Produktions-DB übernimmt nie einen Lauf.
    // Nachtrag (Gegenprüfung): eine Zeile in fiaon_lauf_historie nur, wenn wirklich ein Lauf übernommen wurde
    // (nurMitErgebnis) — sonst 1.440 Zeilen je Tag und Instanz für „nichts zu übernehmen".
    tageslauf('wa_zentrale_fortsetzen', async () => !!(await (await import('./lib/fiaon-wa-zentrale')).laufFortsetzen()).id, 60 * 1000, { beimStartNach: 20_000, nurMitErgebnis: true });
    // E-261 (29.09.2026): Metas Qualität, Stufe und Kontostand alle 5 Minuten lesen und für alle Instanzen ablegen
    // (fiaon_settings.wa_meta_stand) — auch wenn die Automatik aus ist und niemand die Zentrale offen hat.
    // Nur im Betrieb (tageslauf). Eine Historienzeile nur, wenn sich die Qualität geändert hat (nurMitErgebnis).
    tageslauf('wa_meta_stand', async () => (await (await import('./lib/fiaon-wa-bremse')).metaStandAuffrischen('takt')).geaendert, 5 * 60 * 1000, { beimStartNach: 60_000, nurMitErgebnis: true });
    // E-342 (12.10.2026): Termine direkt in den Google-Kalender (Justin) — jede Minute, Historie nur bei Änderung.
    tageslauf('google_kalender', async () => await (await import('./lib/fiaon-google-kalender')).googleKalenderAbgleich(), 60 * 1000, { beimStartNach: 45_000, nurMitErgebnis: true });
  });
  // Einmalig nach dem Ausrollen: fehlende Vorlagen bei Meta zur Prüfung einreichen (Sperre über fiaon_settings).
  // E-229: die 15 Bildvorlagen (erledigt 23.09.). E-230: die Raten-Vorlage fiaon_kk_rate + Bildfassung.
  // Nur „einreichen, was fehlt" — freigegebene Vorlagen bleiben unberührt.
  setTimeout(() => { void import('./lib/fiaon-wa-zentrale').then((m) => m.vorlagenEinmalEinreichen('wa_vorlagen_eingereicht_e230')).catch((e) => console.error('[WA-ZENTRALE] Vorlagen:', e)); }, 180_000);
  // 🚦 Boni-Ampel (21.09.2026, E-202): FIAONs eigene Einschätzung je Kunde — in der Akte der Mitarbeiter.
  const fiaonBoniAmpelRoutes = await import('./routes/fiaon-boni-ampel');
  app.use('/api/fiaon', fiaonBoniAmpelRoutes.default);
  // 🪪 Konto & Karte (21.09.2026, E-206): ab der ersten Rate geht die Einladung der Partnerbank von selbst raus —
  //    höchstens 40 je Lauf, alle fünf Minuten (Justin: „ab JETZT JEDER, der eine Rate bezahlt hat").
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('karten_einladungen', async () => await (await import('./lib/fiaon-konto-karte')).einladungenAutomatisch(40), 5 * 60 * 1000, { beimStartNach: 150_000 });
  });
  // 🧾 Kontoauszug (21.09.2026, E-207): alte Analysen aus ihren Buchungen neu rechnen — eigenes Konto, Inkasso,
  //    Vorzeichen; ohne Modell, nur Zeilen der Fassung 1. Nach dem ersten Lauf ist nichts mehr offen.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('kontoauszug_neu_rechnen', async () => await (await import('./lib/fiaon-kontoauszug-analyse')).analysenNeuRechnen(300), 6 * 60 * 60 * 1000, { beimStartNach: 90_000 });
    // E-207 (21.09.2026): Jeder hochgeladene Auszug wird gelesen — nie ausgewertete, hängende,
    // vor der Texterkennung abgewiesene und gemischte PDFs mit ungelesenen Fotoseiten.
    tageslauf('kontoauszug_nachholen', async () => await (await import('./lib/fiaon-kontoauszug-analyse')).auszuegeNachholen(4), 20 * 60 * 1000, { beimStartNach: 240_000 });
    // ⏸ KI-Pause (27.09.2026, E-246): Was an der Pause hing, holen diese Takte nach — in der Pause tun sie nichts.
    //    SCHUFA-Auswertungen mit „KI pausiert" (vorher gab es dort kein Nachholen) und offene Transkripte
    //    (transkriptLauf war nirgends getaktet; ein gescheitertes Transkript fehlte für immer).
    tageslauf('schufa_nachholen', async () => await (await import('./lib/fiaon-schufa-analyse')).schufaNachholen(5), 20 * 60 * 1000, { beimStartNach: 270_000 });
    tageslauf('transkript_nachholen', async () => await (await import('./lib/fiaon-transkript')).transkriptLauf(5), 10 * 60 * 1000, { beimStartNach: 300_000 });
  });
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('firmen_radar', async () => await (await import('./lib/fiaon-radar')).radarTageslauf(), 60 * 60 * 1000, { beimStartNach: 780_000 });
    // E-337 (12.10.2026): Mara übernimmt den Faden — Antworten und Rückläufer rund um die Uhr (alle 10 Minuten);
    // Nachfassen nur im Fenster des Mail-Motors (E-458) und nur mit Schalter im Chefbüro.
    tageslauf('radar_post', async () => await (await import('./lib/fiaon-radar-faden')).radarPostLauf(), 10 * 60 * 1000, { beimStartNach: 420_000 });
    // E-627 (22.12.2026): Partner-Post — Mails und Anhänge der Geschäftspartner an ihre Akten hängen (nur lesen im Postfach).
    tageslauf('partner_post', async () => await (await import('./lib/fiaon-partner-post')).partnerPostLauf(), 15 * 60 * 1000, { beimStartNach: 120_000 });
    tageslauf('radar_versand', async () => await (await import('./lib/fiaon-radar-faden')).radarVersandLauf(), 10 * 60 * 1000, { beimStartNach: 600_000 });
    // E-458 (29.10.2026): der Mail-Motor — Mara bereitet rund um die Uhr vor (suchen, Chef finden, schreiben, Prüf-KI) und
    // legt fertige Mails in die Warteschlange; gesendet wird nur im Fenster, je Strom höchstens eine je Takt (Minutentakt,
    // Historienzeile nur bei Versand und einmal je Stunde als Lebenszeichen).
    tageslauf('radar_motor_vorbereiten', async () => await (await import('./lib/fiaon-radar-motor')).radarMotorVorbereiten(), 5 * 60 * 1000, { beimStartNach: 480_000 });
    tageslauf('radar_motor_senden', async () => await (await import('./lib/fiaon-radar-motor')).radarMotorSendenTakt(), 60 * 1000, { beimStartNach: 510_000, nurMitErgebnis: true });
    // E-339 (12.10.2026): Brief statt Mail — nur mit Schalter „Briefversand“ im Chefbüro, im Tageskontingent, werktags 8:30–17:30.
    tageslauf('radar_brief', async () => await (await import('./lib/fiaon-radar-brief')).radarBriefLauf(), 15 * 60 * 1000, { beimStartNach: 660_000 });
  });
  // Tageslauf dazu: Erinnerungen aus dem Pflichtenkalender, monatlicher Durchgang, Nachfassen bei
  // fehlenden Unterlagen. Stündlicher Takt; der Lauf arbeitet nur zwischen 8 und 20 Uhr Berliner Zeit
  // und ist über Marken und Aufgaben-Schlüssel wiederholbar (Begründung an globalTageslauf).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_tageslauf', async () => await (await import('./lib/fiaon-global-bereich')).globalTageslauf(), 60 * 60 * 1000, { beimStartNach: 540_000 });
    // 22.10.2026 (erster Begleitvertrag): geprüfter Name eines Begleitvertrags aus der Gründungsrechnung in die Akte — ohne Mail, also ohne Sendefenster.
    tageslauf('global_begleit_name', async () => await (await import('./lib/fiaon-global-akte-komplett')).globalAkteAbgleich(), 30 * 60 * 1000, { beimStartNach: 150_000 });
  });
  // 🌐 FIAON Global — der ruhige Zahlungstakt für Firmenaufträge (E-188): am 3. und 7. Tag eine Mail, am
  //    10. Tag eine dringende Aufgabe „anrufen". Halbstündlich; der Lauf hält sich selbst ans Sendefenster.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_zahlung_takt', async () => await (await import('./lib/fiaon-global-zahlungstakt')).globalZahlungTaktLauf(), 30 * 60 * 1000, { beimStartNach: 240_000 });
  });
  // 🌐 FIAON Global — „Neu für Sie" auch per Mail (E-467, 30.10.2026): was im Portal neu ist, gebündelt in EINER Mail —
  //    frühestens 10 Minuten nach der letzten neuen Sache, höchstens eine je Auftrag und Stunde, im Sendefenster
  //    (Berlin 8–20 Uhr, Mo–Sa). Alle 5 Minuten; Historienzeile nur bei Versand und einmal je Stunde. Schalter im Chefbüro.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_neuigkeiten_mail', async () => await (await import('./lib/fiaon-global-neuigkeiten-mail')).globalNeuigkeitenMailTakt(), 5 * 60 * 1000, { beimStartNach: 330_000, nurMitErgebnis: true });
  });
  // 🌐 FIAON Global — Lead-Dossier an Justin (E-476, 05.11.2026): Sicherheitsnetz hinter dem Anstoß im Eingang —
  //    fehlende Dossiers ab dem Zählbeginn, Fehlversuche, KI-Nachtrag (höchstens EIN KI-Aufruf je Takt), einmal die
  //    Sammel-Mail für den Altbestand. Alle 2 Minuten; Historienzeile nur bei Arbeit und einmal je Stunde (Puls).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('lead_dossier', async () => await (await import('./lib/fiaon-lead-dossier')).leadDossierLauf(), 2 * 60 * 1000, { beimStartNach: 150_000, nurMitErgebnis: true });
  });
  // 🌐 FIAON Global — Lead-Mails aus einem Guss (E-476 Scheibe 4, Entscheidung 2A): Justins Willkommen aus js@ (nach 10 Minuten
  //    Ruhe, rund um die Uhr), Antworten in js@ (alle 6 Minuten: Cockpit, Nachfass-Stopp, Meldung an Justin, Rückruf-Auftrag),
  //    Gesendet-Abgleich. Alle 2 Minuten, Historienzeile nur bei Arbeit und einmal je Stunde (Puls). Schalter im Lead-Motor.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('lead_post', async () => await (await import('./lib/fiaon-global-lead-post')).leadPostLauf(), 2 * 60 * 1000, { beimStartNach: 170_000, nurMitErgebnis: true });
  });
  // 🌐 … und der Nachfass N1–N3 (+1/+3/+7 Werktage, Mo–Fr 9–18 Uhr, im selben Faden). Alle 10 Minuten MIT Meldung
  //    („versandt“, „faellig“) — der Wächter der Verkaufsläufe schlägt an, wenn fällige Mails 24 Stunden liegen bleiben.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('lead_nachfass', async () => await (await import('./lib/fiaon-global-lead-post')).leadNachfassLauf(), 10 * 60 * 1000, { beimStartNach: 330_000 });
    // E-667 (30.12.2026): die tägliche Erinnerung an offene Prüfungen (Schalter pruef_erinnerung_an, Vorgabe aus).
    tageslauf('pruef_erinnerung', async () => { const r = await (await import('./lib/fiaon-pruef-erinnerung')).erinnerungLauf(); return !!(r.versandt || r.aufgenommen || r.gestoppt || r.fehler); }, 10 * 60 * 1000, { beimStartNach: 390_000, nurMitErgebnis: true });
    // E-683 (31.12.2026): dieselbe Erinnerung auf WhatsApp, höchstens eine am Tag (Schalter pruef_whatsapp_an, Vorgabe an).
    tageslauf('pruef_whatsapp', async () => { const r = await (await import('./lib/fiaon-pruef-whatsapp')).pruefWaLauf(); return (r.versandt || r.fehler) ? r : false; }, 10 * 60 * 1000, { beimStartNach: 450_000, nurMitErgebnis: true });
    // E-672 (30.12.2026): Prüfung unterbrochen — die Mail zu genau diesem Schritt (Schalter pruef_abbruch_an, Vorgabe aus). Eine Aufgabe ans Team
    // gibt es seit E-692 (31.12.2026) nur noch mit dem Schalter lead_anruf_neu_an (Vorgabe aus).
    tageslauf('pruef_abbruch', async () => { const r = await (await import('./lib/fiaon-pruef-stand')).abbruchLauf(); return (r.versandt || r.gemeldet || r.fehler || r.geschlossen) ? r : false; }, 2 * 60 * 1000, { beimStartNach: 150_000, nurMitErgebnis: true });
    tageslauf('pruef_stand_aufraeumen', async () => !!(await (await import('./lib/fiaon-pruef-stand')).standAufraeumen()), 6 * 60 * 60 * 1000, { beimStartNach: 900_000, nurMitErgebnis: true });
  });
  // 🌐 … und Daniels Takt (E-476 Scheibe 5, Entscheidung 3A): die Lead-Meldung T1 an „Lead-Meldungen an“ nachholen, die Erinnerungen
  //    nach 15/60/120 Dienstminuten (Mo–Fr 9–18 Uhr), die Übersicht um 18:30 (werktags, Tagesmerker) und die Lead-Wächter im
  //    Lagezimmer. Alle 5 Minuten; Historienzeile nur bei Arbeit und einmal je Stunde (Puls). Schalter im Lead-Motor.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('lead_takt', async () => await (await import('./lib/fiaon-lead-takt')).leadTaktLauf(), 5 * 60 * 1000, { beimStartNach: 360_000, nurMitErgebnis: true });
    // E-499 (12.11.2026): Maras Tagesbericht — einmal je Tag ab 20 Uhr als PDF an Justin (Schalter mara_tagesbericht_an).
    tageslauf('mara_tagesbericht', async () => await (await import('./lib/fiaon-mara-tagesbericht')).tagesberichtLauf(), 10 * 60 * 1000, { beimStartNach: 400_000, nurMitErgebnis: true });
    // E-499: alte, nie gebuchte Kündigungen nachholen — Schalter kuendigung_nachholen (Vorgabe trocken: nur der Plan).
    tageslauf('kuendigung_nachholen', async () => await (await import('./lib/fiaon-kuendigung-nachholen')).nachholTakt(), 30 * 60 * 1000, { beimStartNach: 300_000, nurMitErgebnis: true });
    // E-501: die wartenden Kündigungs-Anträge aus dem Formular — Schalter kuendigung_antraege_lauf (Vorgabe trocken: nur der Plan).
    tageslauf('kuendigung_antraege', async () => await (await import('./lib/fiaon-kuendigung-antraege-lauf')).antraegeTakt(), 15 * 60 * 1000, { beimStartNach: 330_000, nurMitErgebnis: true });
  });
  // 🌐 FIAON Global — falsch zusammengelegte Firmen-Karten trennen (E-487, 09.11.2026): Karten, deren Firmenfeld keine eindeutige
  //    Firma benennt („Selbständig“, „Kleingewerbe“, „GmbH“ …), und auf denen Anfragen fremder Menschen liegen, bekommen je Person eine
  //    eigene Karte (Auftrag, Termin-Auftrag, Dossier, Lead-Weg, Takt, Gespräch, Notiz ziehen mit). Einmal 4 Minuten nach dem Deploy,
  //    danach stündlich. Schalter fiaon_settings „firmen_trennen“: VORGABE trocken (nur rechnen, Zahlen in die Historie) — getrennt
  //    wird erst nach Sicht der Historie mit „an“, höchstens 5 Karten je Lauf. Die Historienzeile mit Zahlen schreibt der Lauf selbst
  //    (bei Arbeit, neuem Plan, sonst alle 6 Stunden) — darum nurMitErgebnis; ein Fehler steht wie immer in der Historie.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('firmen_trennen', async () => await (await import('./lib/fiaon-firmen-trennen')).firmenTrennenTakt(), 60 * 60 * 1000, { beimStartNach: 240_000, nurMitErgebnis: true });
  });
  // 🌐 FIAON Global auf WhatsApp — Mara Business (E-481, Justin „alles an … GOGO“): Begrüßung mit der Wahl Telefon/E-Mail/WhatsApp
  //    (nur mit Ja zu WhatsApp, 8–20 Uhr, ohne Termin), Termin-Bestätigung, Erinnerung am Vortag, „nicht erreicht“, eine Nachfrage.
  //    Vorlagen erst nach Metas Freigabe. Alle 5 Minuten; Historienzeile nur bei Arbeit und einmal je Stunde (Puls).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('wa_global_takt', async () => await (await import('./lib/fiaon-mara-business')).waGlobalTaktLauf(), 5 * 60 * 1000, { beimStartNach: 420_000, nurMitErgebnis: true });
  });
  // 🌐 FIAON Global — Privataufträge ohne den Wunsch nach sofortigem Beginn starten erst nach der
  //    Widerrufsfrist (E-191). Stündlich; der Lauf hält sich ans Sendefenster (die Startmail geht mit).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_widerruf_start', async () => await (await import('./lib/fiaon-global-auftrag')).globalWiderrufsStartLauf(), 60 * 60 * 1000, { beimStartNach: 600_000 });
  });
  // 🌐 FIAON Global — Individualangebot (E-268): abgelaufene Angebote schließen, Fristwarnungen (14 und 3 Tage),
  //    Fristende → dringende Aufgabe an Justin („Erstattung auslösen"), ruhige Nachfrage zu Teil 2. Nur Aufgaben,
  //    keine Kundenmail, kein Geld. Stündlich, wiederholbar über Marken-Spalten.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_angebot_lauf', async () => await (await import('./lib/fiaon-global-angebot')).globalAngebotLauf(), 60 * 60 * 1000, { beimStartNach: 660_000 });
  });
  // 🌐 FIAON Global — Portal-Wache (E-544): sagt jedes Kundenportal die Wahrheit? Alle fünf bis sechs Stunden; je Akte höchstens eine
  //    Aufgabe an die Zuständigkeit, schließt sich selbst. Keine Kundenmail, kein Schreiben ins Portal.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_portal_wache', async () => await (await import('./lib/fiaon-global-portal-wache')).portalWacheLauf(), 60 * 60 * 1000, { beimStartNach: 5_400_000, alleXStunden: 5 });
  });
  // 🌐 FIAON Global — kein Gespräch geht mehr verloren (E-458 Nr. 11): Erinnerung am Vortag und eine Stunde vorher,
  //    eine halbe Stunde nach dem Ende die Aufgabe „Ergebnis fehlt“, am nächsten Werktag um 9 die Leitung. Alle zehn
  //    Minuten (die Stunden-Mail braucht das Fenster); eine Historienzeile nur, wenn etwas geschah. Atomar über Marken.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_gespraeche', async () => await (await import('./lib/fiaon-global-gespraech')).globalGespraecheLauf(), 10 * 60 * 1000, { beimStartNach: 300_000, nurMitErgebnis: true });
  });
  // 🤝 E-386: Lieferstrecke der Partner-Kooperation — Übermittlungen nachholen, Partnerbereich-Mail nach der Annahme,
  //    Monatsrechnung für jeden abgeschlossenen Monat (genau einmal je Partner und Monat), eine Zahlungserinnerung.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    // E-617: Gespräch beim Vorsorge-Partner — Erinnerungen an den Kunden (Vortag, eine Stunde vorher), Morgenüberblick an den Partner.
    tageslauf('koop_gespraech', async () => await (await import('./lib/fiaon-partner-gespraech')).gespraechLauf(), 10 * 60 * 1000, { beimStartNach: 240_000 });
    tageslauf('koop_liefer_lauf', async () => await (await import('./lib/fiaon-koop-lieferung')).koopLieferLauf(), 60 * 60 * 1000, { beimStartNach: 720_000 });
    // 🛡 E-487 (09.11.2026): Maras Mail „Ihr Vorsorge-Überblick“ — alle 30 Minuten; Deckel und Sendezeit je Kreis (E-655: vorsorgeTagesdeckel, vorsorgeFenster),
    //    je Mensch eine. Tut NICHTS, bis Justin im Chefbüro › Mailwerk freigibt (vorsorge_mail_an = 1).
    tageslauf('vorsorge_mail', async () => await (await import('./lib/fiaon-vorsorge-einladung')).vorsorgeTakt(), 30 * 60 * 1000, { beimStartNach: 780_000 });
  });
  // 🤝 E-487 (09.11.2026): Partner-Empfehlungen der richtigen Person zuordnen (eindeutig → zuordnen + Info an Justin, mehrdeutig →
  //    Aufgabe an Justin), Altbestand mit Telefon einmal an die zuständige Person. Stündlich, eigener Lauf (nicht im Lieferlauf).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('koop_empfehlung_zuordnen', async () => await (await import('./lib/fiaon-koop-empfehlung')).koopEmpfehlungenZuordnen(), 60 * 60 * 1000, { beimStartNach: 780_000 });
  });

  // 🤝 FIAON Onboarding — eigener Bereich fuer die Startgespraeche. 404 fuer
  //    alle ohne die Rolle, 403 ohne angenommene Verpflichtungserklaerung.
  const fiaonOnboardingBereich = await import('./routes/fiaon-onboarding-bereich');
  app.use('/api/fiaon', fiaonOnboardingBereich.default);

  // 👋 Startgespraech — das Gate im Kundenportal (oeffentlich ueber die Referenz,
  //    wie die Zahlungsseite).
  const fiaonStartgespraech = await import('./routes/fiaon-startgespraech');
  app.use('/api/fiaon', fiaonStartgespraech.default);

  // 💬 FIAON Space — der gemeinsame Raum aller Mitarbeiterrollen.
  const fiaonSpaceRoutes = await import('./routes/fiaon-space');
  app.use('/api/fiaon', fiaonSpaceRoutes.default);

  // ✉️ Versandzentrum — Historie und erneutes Senden am Kunden.
  const fiaonVersandRoutes = await import('./routes/fiaon-versand');
  app.use('/api/fiaon', fiaonVersandRoutes.default);

  // 📧 Mail — Registry, Zweig-Verifikation ueber Brevo, Sende-Menue,
  //    Live-Vorschau und Mail-Zentrale. Ersetzt die hartcodierte
  //    „Make-Zweig fehlt"-Liste durch gemessene Zustellwahrheit.
  const fiaonMailRoutes = await import('./routes/fiaon-mail');
  app.use('/api/fiaon', fiaonMailRoutes.default);

  // 🔑 Zugang retten — Setz-Link, Einmal-Passwort, Freischalten.
  // 🏢 FIAON Office: Arbeitszeiten, Präsenz, Provisionssatz (23.08.2026).
  const fiaonOffice = await import('./routes/fiaon-office');
  app.use('/api/fiaon', fiaonOffice.default);
  const fiaonOfficeInbox = await import('./routes/fiaon-office-inbox');
  app.use('/api/fiaon', fiaonOfficeInbox.default);
  const fiaonOfficeVertrieb = await import('./routes/fiaon-office-vertrieb');
  app.use('/api/fiaon', fiaonOfficeVertrieb.default);
  const fiaonOfficeEinfuehrung = await import('./routes/fiaon-office-einfuehrung');
  app.use('/api/fiaon', fiaonOfficeEinfuehrung.default);
  const fiaonOfficeTermintreue = await import('./routes/fiaon-office-termintreue');
  app.use('/api/fiaon', fiaonOfficeTermintreue.default);
  // Chefbüro (E-053): persönliche Admin-Sitzungen mit Stufen; /chef/* läuft
  // bewusst VOR blockAgentsFromAdmin/adminCodeGate (Pfade beginnen nicht mit /admin).
  const fiaonChefZugang = await import('./routes/fiaon-chef-zugang');
  app.use('/api/fiaon', fiaonChefZugang.default);

  const fiaonZugangRetten = await import('./routes/fiaon-zugang-retten');
  app.use('/api/fiaon', fiaonZugangRetten.default);

  // 🔐 Zugang digital übergeben (08.10.2026): Die Leitung stellt im Chefbüro (Team-Zentrale, Reiter
  //    „Zugang übergeben") einen Einmal-Link mit Code aus; das Start-Passwort steht nur verschlüsselt
  //    (ZUGANG_SCHLUESSEL) in der Tabelle und wird nach Bestätigung, 48 h oder 3 falschen Codes geleert.
  //    Pfade beginnen nicht mit /admin (requireChef statt adminCodeGate). Lib: lib/fiaon-zugang-uebergabe.ts.
  const fiaonZugangUebergabe = await import('./routes/fiaon-zugang-uebergabe');
  app.use('/api/fiaon', fiaonZugangUebergabe.default);
  import('./lib/fiaon-zugang-uebergabe').then(({ ensureZugangUebergabeTabelle, abgelaufeneLoeschen }) => {
    ensureZugangUebergabeTabelle().catch((e) => console.error('[ZUGANG-UEBERGABE] Tabelle beim Start:', e?.message || e));
    // Abgelaufene Passwörter leeren, auch wenn niemand Link oder Liste öffnet. Nur im Betrieb (tageslauf);
    // eine Historienzeile nur, wenn wirklich etwas geleert wurde (nurMitErgebnis).
    import('./lib/fiaon-crons').then(({ tageslauf }) => {
      tageslauf('zugang_uebergabe_ablauf', async () => (await abgelaufeneLoeschen()) > 0, 10 * 60 * 1000, { beimStartNach: 90_000, nurMitErgebnis: true });
    });
  });

  // 🗂️ Zentralen — EINE Kundenliste statt sechs Seiten, EINE Team-Zentrale.
  //    Filter, Massenauswahl, Loeschen (endgueltig vs. anonymisiert),
  //    Team-Kennzahlen, Protokolle, Nachrichten und Banner.
  const fiaonZentralen = await import('./routes/fiaon-zentralen');
  app.use('/api/fiaon', fiaonZentralen.default);

  // ☎️ Telefonie, Dokumente, Gespraechsblatt. Ohne Twilio-Zugangsdaten
  //    antwortet alles sauber mit einem Einrichtungs-Zustand — nichts crasht.
  const fiaonTelefonie = await import('./routes/fiaon-telefonie');
  app.use('/api/fiaon', fiaonTelefonie.default);
  // 🧾 Bonitätsauskunft aus der Unterlagen-Mail beauftragen (24.09.2026, E-240):
  //    signierter Link → Bestätigungsseite → Zahlungsseite. Ohne Anmeldung.
  const fiaonAuskunftKauf = await import('./routes/fiaon-auskunft-kauf');
  app.use('/api/fiaon', fiaonAuskunftKauf.default);

  // 💼 Forderungsmanagement — eigener Bereich fuer die Rolle 'inkasso'.
  //    Sichtfeld hart auf bezahlte Kunden mit laufender Ratenzahlung begrenzt.
  //    Falsche Rolle bekommt 404, nicht 403.
  const fiaonInkasso = await import('./routes/fiaon-inkasso-bereich');
  app.use('/api/fiaon', fiaonInkasso.default);

  // 🧑‍🎓 Erste Schritte — gefuehrte Einarbeitung je Rolle. Manche Schritte
  //    werden angeklickt, andere aus dem Bestand ERKANNT.
  const fiaonErsteSchritte = await import('./routes/fiaon-erste-schritte');
  app.use('/api/fiaon', fiaonErsteSchritte.default);

  // 🧭 FIAON Vertriebsleitung — /agent/vertrieb: Gesamtsicht für die zwei
  //    Vertriebsleiter (zuweisen, korrigieren, dokumentieren). Normale Agenten
  //    bekommen dort 404 — die Prüfung steht im Router, nicht in der Oberfläche.
  const fiaonVertriebRoutes = await import('./routes/fiaon-vertrieb');
  app.use('/api/fiaon', fiaonVertriebRoutes.default);

  // 📝 FIAON Vermerke — Notizen und Aufgaben an der Person, mit Frist,
  //    Zuständigem und Sichtbarkeit (privat / Team / bestimmte Personen).
  // Justins TODO-Liste (E-025) — hinter dem Admin-Gate wie alles unter /admin.
  const fiaonTodoRoutes = await import('./routes/fiaon-betreiber-todo');
  app.use('/api/fiaon', fiaonTodoRoutes.default);
  // 24.09.2026 (E-240): „Neu von Mara" — die Karte unten rechts im Office (ungelesene eigene Aufgaben).
  app.use('/api/fiaon', (await import('./routes/fiaon-agent-aufgaben-popup')).default);
  const fiaonVermerkeRoutes = await import('./routes/fiaon-vermerke');
  app.use('/api/fiaon', fiaonVermerkeRoutes.default);

  // 📄 Abrechnungs-Zentrale (19.08.2026) — Provisionsabrechnungen einsehen,
  //    bereithalten, senden. Vorher lagen die PDFs in der Tabelle und es gab
  //    keinen Ort, an dem der Betreiber sie sehen konnte; der einzige Weg führte
  //    über das Portal des Mitarbeiters. Enthält auch /agent/abrechnungen —
  //    dort begrenzt die WHERE-Bedingung auf die eigene Kennung.
  const fiaonAbrechnungRoutes = await import('./routes/fiaon-abrechnungen');
  app.use('/api/fiaon', fiaonAbrechnungRoutes.default);

  // 💶 Verguetungs-Steuerung je Mensch (20.08.2026) — Bausteine (Fixum,
  //    Provision, Pauschalen, Stundensatz, Einmalzahlung) statt zwei Feldern,
  //    plus die vollstaendige Bankverbindung fuer die manuelle Ueberweisung.
  const fiaonVerguetungRoutes = await import('./routes/fiaon-verguetung');
  app.use('/api/fiaon', fiaonVerguetungRoutes.default);

  // ☎ FIAON Rückrufe — jeder Wunsch bekommt 24 Stunden Frist und einen
  //   Menschen. Reißt die Frist, eskaliert es sichtbar (Karte + Nachricht an
  //   die Leitung). Hintergrund: „Kunde rief an, wird notiert, niemand meldete
  //   sich" — gemessen waren 18 Rückrufe über 24 Stunden überfällig.
  const fiaonRueckrufRoutes = await import('./routes/fiaon-rueckrufe');
  app.use('/api/fiaon', fiaonRueckrufRoutes.default);

  // 📋 „Heute dran“ (E-406 A, 19.10.2026) — eine Liste je Mitarbeiter aus allen Orten mit Arbeit,
  //    rein lesend, ohne KI; die Leitung sieht eine Zeile je Mitarbeiter (Chefbüro › Team).
  const fiaonHeuteDranRoutes = await import('./routes/fiaon-heute-dran');
  app.use('/api/fiaon', fiaonHeuteDranRoutes.default);

  // 🌐 Global-Startansicht im Office (E-561, 09.12.2026) — je Rolle in FIAON Global (Vertrieb, Gespräche, Back Office)
  //    eine Liste für heute; die Rolle kommt aus den Chefbüro-Einstellungen. Nur lesend, bis auf die Wahl „Alte Ansicht“.
  const fiaonGlobalStartRoutes = await import('./routes/fiaon-global-start');
  app.use('/api/fiaon', fiaonGlobalStartRoutes.default);

  // 🔁 FIAON Abo — die monatliche Paketrate: Ratenketten, Fälligkeiten,
  //    Mahnstufen und der Erinnerungs-Motor (Event `abo_payment_reminder`).
  const fiaonAboRoutes = await import('./routes/fiaon-abo');
  app.use('/api/fiaon', fiaonAboRoutes.default);

  // 🏦 Wise-Automatik — der Kontoauszug holt sich selbst: Einleser, Status,
  //    Webhook-Wecker (/wise/webhook liegt bewusst NICHT unter /admin — Wise
  //    ruft ohne Anmeldung an; der Inhalt wird nicht als Wahrheit verwendet).
  // 🏦 Airwallex (02.09.2026, Ersatz für Wise): Eingänge lesen, Glasklares live buchen.
  const fiaonAirwallexRoutes = await import('./routes/fiaon-airwallex');
  app.use('/api/fiaon', fiaonAirwallexRoutes.default);

  const fiaonWiseRoutes = await import('./routes/fiaon-wise');
  app.use('/api/fiaon', fiaonWiseRoutes.default);

  // 📮 Der Postmeister — der E-Mail-Agent des Hauses: liest alle fiaon.com-
  //    Postfächer (Google-Dienstkonto), ordnet, antwortet nach Justins
  //    Stufenmodell und protokolliert jede Bewegung.
  const fiaonPostmeisterRoutes = await import('./routes/fiaon-postmeister');
  app.use('/api/fiaon', fiaonPostmeisterRoutes.default);

  // 🏢 Firmenkunden — die B2B-Jagdstrecke (Nikitas Tagesliste, 02.09.2026).
  const fiaonFirmenRoutes = await import('./routes/fiaon-firmen');
  app.use('/api/fiaon', fiaonFirmenRoutes.default);

  // 🚫 Kontakt-Sperre „Nicht mehr kontaktieren“ mit Grund (E-580 Punkt 1, Meeting 14.12.2026): Office (Karte, Akte) und Chefbüro.
  const fiaonKontaktSperreRoutes = await import('./routes/fiaon-kontakt-sperre');
  app.use('/api/fiaon', fiaonKontaktSperreRoutes.default);

  // 🔎 Firmensuche im B2B-Auftrag (E-188, 17.09.2026): Firma eintippen → Register
  //    öffnet sich → Klick füllt den Bogen. Öffentlich, ohne Login. Schweiz voll,
  //    DE/AT mit Schlüssel, sonst „Website → Impressum auslesen".
  const fiaonFirmensucheRoutes = await import('./routes/fiaon-firmensuche');
  app.use('/api/fiaon', fiaonFirmensucheRoutes.default);

  // 📬 Postmeister-Zentrale (E-094): das Postfach, das die Menschen bedienen.
  const fiaonPostmeisterZentrale = await import('./routes/fiaon-postmeister-zentrale');
  app.use('/api/fiaon', fiaonPostmeisterZentrale.default);

  // 📄 Kündigungen (E-092): ein Ort für Formular, Mail und Telefon.
  const fiaonKuendigungRoutes = await import('./routes/fiaon-kuendigung');
  app.use('/api/fiaon', fiaonKuendigungRoutes.default);

  // 🏦 Bankwechsel (NOTFALL 02.09.2026): Kunden mit alten Bankdaten informieren.
  const fiaonBankwechselRoutes = await import('./routes/fiaon-bankwechsel');
  app.use('/api/fiaon', fiaonBankwechselRoutes.default);

  // 💳 FIAON Antrag Routes — Public (no auth)
  const fiaonAntragRoutes = await import('./routes/fiaon-antrag');
  app.use('/api/fiaon', fiaonAntragRoutes.default);

  // 🗺️ FIAON Fahrplan (Prompt 2/2) — Kundenprodukt: Analyse → Coaching → Ziel
  //    Kunden-Endpoints per ref; Admin-Endpoints (/admin/roadmap/*) via requireAdmin.
  const fiaonRoadmapRoutes = await import('./routes/fiaon-roadmap');
  app.use('/api/fiaon', fiaonRoadmapRoutes.default);

  // 🎬 DEMO-KONTO (23.08.2026): feste Platzhalterdaten für FIAON-DEMO — VOR den
  // echten Kundenrouten, damit requireKunde diese Referenz nie sieht.
  const fiaonDemo = await import('./routes/fiaon-demo');
  app.use('/api/fiaon', fiaonDemo.default);

  // 📍 Adress-Vorschläge für den Antrag (Photon/OSM über unseren Server, 23.08.2026).
  const fiaonAdresse = await import('./routes/fiaon-adresse');
  app.use('/api/fiaon', fiaonAdresse.default);
  // ✉️ E-401 (4/6, 19.10.2026): die neue E-Mail-Adresse bestätigen — Einmal-Link aus Maras angaben_aendern
  //    (GET zeigt den Knopf und ändert nichts, POST ändert genau einmal).
  app.use('/api/fiaon', (await import('./routes/fiaon-angaben')).default);

  // 📅 Termin mit dem Vertrieb aus dem Antrag (23.08.2026).
  const fiaonAntragTermin = await import('./routes/fiaon-antrag-termin');
  app.use('/api/fiaon', fiaonAntragTermin.default);

  // 💳 Der neue Privatantrag /antrag-neu (05.10.2026, E-282): Anlegen nach dem Kontakt,
  //    Prüfung, persönliche FIAON-PIN, Vertrag mit Unterschrift, Messung beider Wege.
  const fiaonAntragNeu = await import('./routes/fiaon-antrag-neu');
  app.use('/api/fiaon', fiaonAntragNeu.default);
  // 🔀 Die Weiche alt/neu (E-282): GET /antrag schickt einen Anteil der neuen Besucher auf /antrag-neu
  //    (Einstellung antrag_neu_anteil; ohne Zeile die Render-Variable ANTRAG_NEU_ANTEIL, sonst 0 = aus,
  //    E-283). Läuft vor dem Ausliefern der Seite
  //    (setupVite/serveStatic kommen in index.ts erst nach registerRoutes). Dazu der Vergleich
  //    alt/neu und die Einstellung unter /admin/finance (adminCodeGate hängt weiter oben).
  const fiaonAntragWeiche = await import('./lib/fiaon-antrag-weiche');
  // 05.10.2026, E-283: Den Anteil einmal vorladen — antwortet die Datenbank beim ersten Besuch nicht
  // binnen 1,5 s, gilt sonst 0 (alter Weg), auch wenn die Render-Variable 100 sagt.
  void fiaonAntragWeiche.antragNeuAnteil().catch(() => {});
  app.get('/antrag', fiaonAntragWeiche.antragWeicheMiddleware);
  app.use('/api/fiaon', fiaonAntragWeiche.antragWeicheRouter);
  // 📉 Alte Startseiten-Variante sendet Klick-Statistik an /api/track — es gibt keinen Empfänger.
  // Antwort 204 statt 404, damit das Fehlerprotokoll sauber bleibt.
  app.post('/api/track', (_req, res) => res.status(204).end());

  // ☎️ Kontakt & Support: KI-Assistent und „Dringend melden“ (23.08.2026).
  const fiaonKontakt = await import('./routes/fiaon-kontakt');
  app.use('/api/fiaon', fiaonKontakt.default);

  // 🔑 Einrichtung nach dem Vertrag: Auto-Login + erstes Passwort (23.08.2026).
  const fiaonEinrichtung = await import('./routes/fiaon-einrichtung');
  app.use('/api/fiaon', fiaonEinrichtung.default);

  // 📰 Ratgeber (23.08.2026): öffentliche Artikel, Redaktion unter /admin, täglicher Generator, Sitemap.
  const fiaonRatgeber = await import('./routes/fiaon-ratgeber');
  app.use('/api/fiaon', fiaonRatgeber.default);
  // ═══════════════════════════════════════════════════════════════════════
  // GESUNDHEITSPFAD — damit ein Deploy keine Anrufe mehr wegwirft
  //
  // Lucas am 27.08.2026: „Der Anruf ist schon wieder fehlgeschlagen."
  // Nachgerechnet: Seine zwei Anrufe scheiterten um 08:08:27 und 08:09:18 UTC.
  // Mein fehlgeschlagener Build endete um 08:08:07, der nächste Deploy begann
  // um 08:11. Ich hatte in 45 Minuten sechsmal deployt — mitten in die
  // Telefonzeit. Twilio ruft während eines Gesprächsaufbaus zweimal bei uns an
  // (TwiML und Status); wer in dieses Fenster neu startet, bekommt von Twilio
  // ein „failed" und der Mitarbeiter einen toten Hörer.
  //
  // Render kann OHNE Ausfall umschalten — aber nur mit einem Gesundheitspfad.
  // Der war leer. Ab jetzt wartet Render, bis die neue Instanz hier antwortet,
  // bevor sie Verkehr bekommt.
  //
  // BEWUSST OHNE DATENBANK: Ein Gesundheitspfad, der die Datenbank fragt,
  // meldet bei jedem langsamen Verbindungsaufbau „krank" und verhindert genau
  // das Umschalten, das er ermöglichen soll. Er beantwortet eine Frage:
  // „Steht dieser Prozess und nimmt er Anfragen an?"
  // ═══════════════════════════════════════════════════════════════════════
  app.get('/healthz', (_req, res) => {
    res.status(200).type('text/plain').send('ok');
  });

  // ══════════════════════════════════════════════════════════════════════════
  // SITEMAP AUS EINER QUELLE (02.09.2026, E-079)
  //
  // Bis dahin kam die Sitemap aus client/public/sitemap.xml — von Hand
  // gepflegt, zuletzt am 26.08. Der Report vom 02.09. fand 98 Adressen darin,
  // 51 davon nur in der Sitemap, und darunter sechs, die im HTML auf noindex
  // stehen (/antrag, /login, /datenraum …): Google bekam „bitte aufnehmen"
  // und „bitte nicht aufnehmen" für dieselbe Seite.
  //
  // Jetzt entsteht die Sitemap aus shared/fiaon-seo-seiten.ts: genau die
  // Seiten, die indexierbar sind, mit ihrem Stand als lastmod. Der Ratgeber
  // hängt seine Artikel aus der Datenbank an.
  // ══════════════════════════════════════════════════════════════════════════
  // E-530 A13 (25.11.2026): /sitemap.xml ist ein Sitemap-Index (die Adresse in robots.txt bleibt) mit vier Dateien —
  // FIAON Global deutsch und englisch, Wissen, Privat; lastmod aus der Prüfsumme des Seiteninhalts statt eines Sammeldatums.
  // Regeln und Prioritäten: server/lib/fiaon-sitemap.ts. Vorher: eine Datei mit 394 Adressen, 108 mit demselben Datum.
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const { sitemapIndex } = await import('./lib/fiaon-sitemap');
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.send(await sitemapIndex());
    } catch (e) { console.error('[SITEMAP]', e); res.status(500).end(); }
  });
  app.get(['/sitemap-global-de.xml', '/sitemap-global-en.xml', '/sitemap-wissen.xml', '/sitemap-privat.xml'], async (req, res, next) => {
    try {
      const { sitemapDatei } = await import('./lib/fiaon-sitemap');
      const xml = await sitemapDatei(req.path.toLowerCase());
      if (!xml) return next();
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=600');
      res.send(xml);
    } catch (e) { console.error('[SITEMAP]', req.path, e); res.status(500).end(); }
  });
  // Die übliche Adresse eines Sitemap-Index (WordPress-Plugins, Crawler-Proben) war ein Soft-404 — sie führt jetzt zum Index.
  app.get('/sitemap_index.xml', (_req, res) => res.redirect(301, '/sitemap.xml'));
  // 23.09.2026 (E-232): /llms.txt für KI-Assistenten — aus Register, Paketkatalog und Firmendaten
  // (server/lib/fiaon-llms.ts). Vorher lieferte die Adresse die HTML-Hülle der App.
  app.get('/llms.txt', async (_req, res) => {
    try {
      const { llmsTxt, llmsVorbereiten } = await import('./lib/fiaon-llms');
      // E-700: beim ersten Abruf einmal auf die Liste der Ratgeber-Beiträge warten — sonst ginge die Datei ohne sie in den Zwischenspeicher.
      await llmsVorbereiten();
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(llmsTxt());
    } catch (e) { console.error('[LLMS]', e); res.status(500).end(); }
  });
  // 27.10.2026 (E-439): der Volltext der Business-Welt für KI-Assistenten (vorher Soft-404) und eine echte security.txt.
  app.get('/llms-full.txt', async (_req, res) => {
    try {
      const { llmsFullTxt } = await import('./lib/fiaon-llms');
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(llmsFullTxt());
    } catch (e) { console.error('[LLMS-FULL]', e); res.status(500).end(); }
  });
  app.get(['/.well-known/security.txt', '/security.txt'], (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(['Contact: mailto:support@fiaon.com', 'Expires: 2027-10-27T00:00:00.000Z', 'Preferred-Languages: de, en', 'Canonical: https://fiaon.com/.well-known/security.txt', ''].join('\n'));
  });
  // 29.09.2026 (E-263): Termine im eigenen Kalender — Abo (/kalender/<token>.ics), Einrichtungsseite
  // (/kalender/<token>), Einzeltermin (/kalender/t/…) und Kundendatei (/kalender/k/…). Ohne Login (der
  // Token ist die Berechtigung), vor den Seiten-Fangnetzen unten, außerhalb der /api-Gatter und des Anfrage-Logs.
  app.use((await import('./routes/fiaon-kalender')).default);
  // ══════════════════════════════════════════════════════════════════════════
  // EIN EIGENER KOPF FÜR JEDE ÖFFENTLICHE SEITE (25.08.2026)
  //
  // GEMESSEN an der laufenden Seite: /, /preise, /privatkunden, /bonitaet und
  // /werkzeuge/verjaehrung lieferten ALLE denselben Titel und dieselbe
  // Beschreibung — 47 Seiten mit einem Schild. Nur /ratgeber hatte einen
  // eigenen, weil es dafür schon einen Vorrenderer gab.
  //
  // React setzt den Titel erst NACH dem Laden von JavaScript. Google rendert
  // zwar, aber verzögert; Bing, LinkedIn und die WhatsApp-Vorschau gar nicht.
  // Der Kopf muss im ausgelieferten HTML stehen — genau das passiert hier.
  //
  // Steht ein Pfad nicht in der Tabelle, geht der Aufruf unverändert weiter:
  // Diese Schicht kann nie eine Seite verstecken, nur ihren Kopf verbessern.
  // Ausnahme seit 19.09.2026: unter /business, wo der Server jede Seite kennt,
  // ist eine unbekannte Adresse ein 404 (vorher 200 mit dem Startseiten-Kopf).
  //
  // 02.09.2026 (E-079): Die Tabelle wohnt in shared/fiaon-seo-seiten.ts und
  // liefert neben dem Kopf einen lesbaren Korpus (H1, Text, FAQ, Links) in
  // #root — der Report vom 02.09. hatte auf 44 Seiten „keinen Text" gefunden.
  // ══════════════════════════════════════════════════════════════════════════
  // 17.09.2026 (E-188): FIAON Global IST /business. Der Entwurf unter /global
  // und der alte Business-Antrag sind ersetzt — dauerhaft umgezogen, damit
  // Suchmaschinen und alte Links (Mails, Cockpit, Lesezeichen) richtig ankommen.
  // Die Abfrage (z. B. ?paket=…) reist mit.
  // „Mein Auftrag" trägt sein Token in der Adresse (?t=…). Die Seite darf in keinen Index,
  // und die Adresse darf nicht als Referer an fremde Hosts (Schriften, Bilder) mitreisen.
  // 01.10.2026 (E-268): Das Individualangebot trägt sein Token im Pfad — derselbe Schutz.
  // 08.10.2026: Die Empfängerseite „Zugang übergeben“ (Token im Anker, Passwort nach dem Code) — derselbe Schutz, und
  // sie wird nie vorgerendert (kein Eintrag in fiaon-seiten-seo, seitenHtml liefert für sie nichts).
  // E-315 (09.10.2026): Die EINE Akte /akte/<Kennung> — intern, die Kennung steht in der Adresse: kein Index, kein Referer.
  app.get(['/akte', '/akte/*'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  // 13.10.2026: Die Bestätigungsseite der Buchhaltung trägt ihr Token im Pfad — derselbe Schutz.
  app.get(['/auszahlung-ausfuehren', '/auszahlung-ausfuehren/*'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  app.get(['/zugang/uebergabe', '/zugang/uebergabe/*'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  // E-487 (09.11.2026): „Ihr Vorsorge-Überblick“ (/vorsorge/<persönlicher Link>) — der Link bucht im Namen des Kunden:
  // nie im Index, kein Referer an fremde Hosts, nichts im Zwischenspeicher.
  // E-617: /gespraech/<persönlicher Link> ist die neue Adresse derselben Seite (alte Links /vorsorge/… gelten weiter).
  app.get(['/vorsorge', '/vorsorge/*', '/gespraech', '/gespraech/*'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  // E-489 (09.11.2026, Nachbesserung): der Datenraum für Investoren — der Einladungscode steht kurz in der Adresse (#c=…),
  // die Seite zeigt Vereinbarung und Unterlagen. Derselbe Schutz: kein Index, kein Referer, kein Zwischenspeicher.
  // E-530 (25.11.2026): Der ältere Datenraum steht nicht mehr in der robots.txt (dort war sein Name für jeden lesbar) —
  // er schützt sich jetzt selbst mit demselben Kopf.
  app.get(['/datenraum/zugang', '/datenraum/zugang/*', '/datenraum/raum', '/datenraum/raum/*', '/scp-datenraum', '/scp-datenraum/*'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  // E-386: der Partnerbereich der Kooperation (/partner/<signierter Link>) — wie die Angebotsseiten nie im Index, kein Referrer.
  // E-423: die Seiten des persönlichen Zugangs (Anmeldung, Code, Zugang einrichten, Übersicht) — ebenso nie im Index.
  // E-530 A4 (25.11.2026): die Bereiche hinter einer Anmeldung — Konto, Office, Chefbüro, Verwaltung, Kundenbereich. Ihre
  // Seiten haben keinen eigenen Kopf (die App-Hülle sagte „index, follow“); Bing zeigte für „FIAON“ /dashboard mit dem alten
  // Kreditkarten-Satz. Jetzt sagt der Server „noindex“ — darum steht /dashboard auch nicht mehr in der robots.txt (sonst
  // liest Bing diesen Kopf nie). Liste: INTERNE_BEREICHE in server/lib/fiaon-seiten-seo.ts.
  const { INTERNE_BEREICHE } = await import('./lib/fiaon-seiten-seo');
  app.get(INTERNE_BEREICHE, (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    next();
  });
  // E-530 A4: /index.html ist keine zweite Startseite (express.static lieferte die Datei mit 200) — dauerhaft auf „/“, mit Abfrage.
  app.get('/index.html', (req, res) => {
    const abfrage = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    res.redirect(301, '/' + abfrage);
  });
  app.get(['/business/auftrag', '/business/auftrag/*', '/en/business/auftrag', '/en/business/auftrag/*', '/business/angebot/*', '/business/pruefung/*', '/business/bereit', '/business/vorfuehrung/*', '/partner/*',
    '/business/login', '/business/passwort-vergessen', '/business/zugang', '/business/konto',
    '/en/business/login', '/en/business/forgot-password', '/en/business/access', '/en/business/account'], (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });

  // E-631 (23.12.2026): Das Vorschaubild zu jedem geteilten Link — der Server malt es aus Titel und Zeichen der Seite. Die Adresse ist
  // unterschrieben (niemand kann fremde Sätze unter unserer Marke malen lassen) und ändert sich mit dem Inhalt → darf lange liegen.
  app.get('/og/bild/:datei', async (req, res) => {
    try {
      const { linkBildHolen } = await import('./lib/fiaon-link-bild');
      const bild = await linkBildHolen(String(req.params.datei));
      if (!bild) { res.setHeader('Cache-Control', 'no-store'); return res.status(404).type('text/plain').send('Nicht gefunden'); }
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=2592000');
      res.send(bild);
    } catch (e) { console.error('[LINK-BILD]', String(e).slice(0, 200)); res.setHeader('Cache-Control', 'no-store'); res.redirect(302, '/og-fiaon.jpg?v=3'); }
  });
  // 19.09.2026 (E-192): Gemeinsame Seiten, aus der Business-Welt geöffnet (?bereich=business — Impressum,
  // Datenschutz, Cookie-Einstellungen), tragen schon im Vorab-HTML den Rahmen von FIAON Global. Vorher stand
  // dort bis zum Start von React der Rahmen der Privatkunden. Ohne ?bereich=business geht alles unverändert weiter.
  app.get('*', async (req, res, next) => {
    if (req.query.bereich !== 'business' || req.path.startsWith('/api') || req.path.includes('.') || /^\/(en\/)?business(\/|$)/i.test(req.path)) return next();
    try {
      const { seitenHtml } = await import('./lib/fiaon-seiten-seo');
      let html = seitenHtml(req.path, { bereich: 'business' });
      if (!html) return next();
      if (process.env.NODE_ENV !== 'production') {
        try {
          const { viteInstanz } = await import('./vite');
          if (viteInstanz) html = await viteInstanz.transformIndexHtml(req.originalUrl, html);
        } catch (e) { console.error('[SEITEN-SEO] vite:', String(e).slice(0, 120)); }
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      // 08.12.2026 (E-557): Die Zahlungsseite aus Global-Mails (/zahlung/<Zweck>) ist persönlich — nie zwischenspeichern; ein schon
      // gesetztes „private, no-store“ (Vorlauf für persönliche Wege) bleibt stehen (Gegenprüfung 2, wie im Fang-alles-Handler).
      const schonPrivat = /no-store/.test(String(res.getHeader('Cache-Control') ?? ''));
      if (!schonPrivat) res.setHeader('Cache-Control', /^\/zahlung\//i.test(req.path) ? 'private, no-store' : 'public, max-age=300');
      res.send(html);
    } catch (e) { console.error('[SEITEN-SEO] bereich:', e); next(); }
  });

  // 25.09.2026 (E-241): /bonitaet und /bonitaet-service sind umgezogen auf die Übersicht der Seitenfamilie
  // /bonitaetsauskunft — 301 mit Abfrage (utm_*, fbclid alter Kampagnen-Links); der Anker bleibt im Browser.
  // Vorher leitete nur der Client weiter (pages/bonitaet.tsx, bleibt als Rückfall): erst weißer Grund, dann Sprung.
  // 05.10.2026 (E-283): /terms zeigte einen fremden ARAS-Text (andere Firma, „garantiert“) — dauerhaft auf /agb.
  // Express nimmt die Pfade unabhängig von Groß/klein an (/TERMS, /Global) — der Schlüssel wird deshalb
  // klein geschrieben nachgeschlagen; vorher hieß das Ziel dort „undefined“. Alle Schlüssel sind klein.
  // 29.10.2026 (E-461, Justin: „wenn man fiaon.com aufmacht sollte Business kommen nicht mehr Privat“): Die Übersicht von
  // FIAON Global ist die Startseite fiaon.com/ (und /en). /business und /en/business ziehen dorthin um — mit Abfrage
  // (utm_*, ?paket=), der Anker (#gespraech) bleibt im Browser. Die Unterseiten /business/… behalten ihre Adresse
  // (Express trifft hier nur /business und /business/, nie /business/xyz). /global springt ohne Zwischenhalt.
  const UMGEZOGEN: Record<string, string> = {
    '/business': '/', '/en/business': '/en',
    '/global': '/', '/en/global': '/en', '/business-antrag': '/business/start',
    '/bonitaet': '/bonitaetsauskunft', '/bonitaet-service': '/bonitaetsauskunft',
    '/terms': '/agb',
    // 27.10.2026 (E-439): /about lieferte die Bonitäts-Hülle mit 200 (Soft-404) — KI-Crawler fragen genau dort nach.
    '/about': '/ueber-uns',
    // E-637 (23.12.2026): EINE Presse-Seite. /presse beschrieb FIAON noch als Bonitätsplattform für Privatkunden; Redaktionen und
    // Podcasts finden jetzt die Pressemappe von FIAON Global.
    '/presse': '/business/presse', '/en/press': '/en/business/press',
    // E-509 (12.11.2026): Der Paket-Finder ist der Konfigurator — /business/paket-finder und /en/business/package-finder
    // ziehen dauerhaft auf /business/start und /en/business/start (eine Quelle: shared/fiaon-global-pfade.ts).
    ...GLOBAL_UMGEZOGEN,
    // E-510 (13.11.2026): Die Präsentation von 10/2026 zeigte vier Pakete und „bis zu“ — die Datei ist aus dem öffentlichen
    // Ordner genommen; ihre alte Adresse (alte Mails, geteilte Links) führt dauerhaft auf die Startseite.
    '/global/konzept/fiaon_global_konzept_2026-10.pdf': '/',
  };
  // 21.12.2026: „/business/login)“ aus einer alten Mail führt auf /business/login — die Klammer rutschte beim Kunden mit in den Link.
  {
    const { linkSatzzeichenUmleiten } = await import('./lib/fiaon-link-umleitung');
    app.use(linkSatzzeichenUmleiten);
  }
  // 29.10.2026 (E-461): auch /business//, /en/business/// (doppelte Schrägstriche) gehen per 301 auf die Startseite —
  // die Route oben trifft nur /business und /business/; vorher kam dort die nackte App-Hülle mit index,follow (Gegenprüfung).
  app.get(/^\/(en\/)?(business|global)\/{2,}$/i, (req, res) => {
    const abfrage = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    res.redirect(301, (/^\/en\//i.test(req.path) ? '/en' : '/') + abfrage);
  });
  app.get(Object.keys(UMGEZOGEN), (req, res, next) => {
    const pfad = req.path.replace(/\/+$/, '').toLowerCase();
    const ziel = UMGEZOGEN[pfad];
    if (!ziel) return next();
    const abfrage = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
    res.redirect(301, ziel + (pfad === '/business-antrag' ? '' : abfrage));
  });
  // E-530 A16 (25.11.2026): EINE Form je Adresse. /BUSINESS/KOSTEN antwortete mit 200, /RATGEBER/SCHUFA-… mit 404, und jede
  // Seite gab es auch mit Schrägstrich am Ende — Links (LinkedIn, Mails) verteilten sich auf mehrere Adressen. Jetzt 301 auf
  // die saubere Form: Schrägstrich am Ende weg, Großbuchstaben klein (nur bei bekannten Seiten — Links mit Token bleiben, wie
  // sie sind). Die Abfrage reist mit. Nie für /api, /assets, Dateien, /start und die Bereiche hinter einer Anmeldung (/app/ ist
  // start_url und scope der installierten Kundenbereich-App) — Regel: saubereAdresse in fiaon-seiten-seo.ts.
  // Steht HINTER der Tabelle UMGEZOGEN (deren Adressen springen in einem Schritt ans Ziel) und VOR den Vorrenderern.
  // Express nimmt Wege ohne Rücksicht auf Groß/klein an (/API/fiaon/… trifft die Schnittstellen) — die Ausnahme also auch.
  app.get('*', (req, res, next) => {
    if (/^\/api/i.test(req.path)) return next();
    void import('./lib/fiaon-seiten-seo').then(({ saubereAdresse }) => {
      const ziel = saubereAdresse(req.path);
      if (!ziel) return next();
      const abfrage = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '';
      res.redirect(301, ziel + abfrage);
    }).catch(() => next());
  });

  // 27.10.2026 (E-439): Die Tagesartikel der Business-Redaktion wohnen in der Business-Welt —
  // /business/wissen/<slug> (deutsch) und /en/business/knowledge/<slug> (englisch). Registerseiten gehen vor
  // (globalSeite), unbekannte Slugs fallen durch zum 404 des Catch-all. Passt die Sprache der Adresse nicht
  // zum Artikel, 301 auf die richtige.
  app.get(['/business/wissen/:slug', '/en/business/knowledge/:slug'], async (req, res, next) => {
    try {
      const { globalSeite } = await import('@shared/fiaon-global-seiten/alle');
      if (globalSeite(req.path)) return next();
      const slug = String(req.params.slug || '').toLowerCase();
      if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) return next();
      const { businessArtikelHtml } = await import('./lib/fiaon-ratgeber-seo');
      const erg = await businessArtikelHtml(slug, req.path.startsWith('/en/') ? 'en' : 'de');
      if (!erg) return next();
      if ('umleiten' in erg) return res.redirect(301, erg.umleiten);
      let html = erg.html;
      if (process.env.NODE_ENV !== 'production') {
        try { const { viteInstanz } = await import('./vite'); if (viteInstanz) html = await viteInstanz.transformIndexHtml(req.originalUrl, html); } catch { /* Entwicklung */ }
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(html);
    } catch (e) { console.error('[BUSINESS-ARTIKEL]', e); next(); }
  });

  // E-526 (17.11.2026): Die Seiten des Gründungsbogens tragen einen persönlichen Link im Pfad — nie in den Index, nie als Verweis weiter.
  app.get(/^\/business\/gruendung\//i, (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Referrer-Policy', 'no-referrer');
    // 08.12.2026 (E-557): Seit die Seite ihren Global-Kopf über seitenHtml bekommt, sonst „public, max-age=300“ — persönliche Links nie zwischenspeichern.
    res.setHeader('Cache-Control', 'private, no-store');
    next();
  });
  app.get('*', async (req, res, next) => {
    // E-530 A4: ohne Rücksicht auf Groß/klein — /API/fiaon/… gehört den Schnittstellen, die erst weiter unten hängen.
    if (/^\/api/i.test(req.path)) return next();
    try {
      const { seitenHtml, seiteUnbekannt, wegUnbekannt, istDateiWeg, nichtGefundenHtml, vorrendernErlaubt, persoenlicheHtml } = await import('./lib/fiaon-seiten-seo');
      // 19.09.2026: Kein Soft-404 unter /business. Eine unbekannte Adresse dort bekommt 404
      // mit noindex statt 200 mit dem Kopf der Startseite — auch mit Punkt im Pfad (Bot-Proben
      // wie /business/wp-login.php; Dateien gibt es dort keine) und auch für HEAD, sonst
      // meldete „curl -I“ weiter 200. Regel und Ausnahmen: seiteUnbekannt in fiaon-seiten-seo.ts.
      // E-530 A4 (25.11.2026): und überall sonst (wegUnbekannt: SEO-Tabelle, Register, App-Routen, interne Bereiche).
      // Wege mit Punkt entscheidet dort die Auslieferung der Dateien (server/vite.ts) — /robots.txt gibt es als Datei.
      // Im Entwicklungsbetrieb gehören /@vite/…, /src/…, /node_modules/… dem Vite-Server.
      const viteWeg = process.env.NODE_ENV !== 'production' && /^\/(@|__|src\/|node_modules\/)/.test(req.path);
      const unbekannt = seiteUnbekannt(req.path) || (!viteWeg && !istDateiWeg(req.path) && wegUnbekannt(req.path));
      // 08.12.2026 (E-557, Gegenprüfung): Persönliche Token-Seiten (Angebot, Partnerbereich) tragen zwei Punkte im Pfad —
      // sie bekommen hier ihren Kopf von FIAON Global; jeder andere Pfad mit Punkt geht weiter wie bisher (vorrendernErlaubt).
      if (!vorrendernErlaubt(req.path, req.method, unbekannt)) return next();
      // E-631: Der Partnerbereich eines Vorsorge-Partners heißt in der Link-Vorschau „Ihr Terminbuch“ (aus dem Vertrag, nicht geraten).
      let html = unbekannt ? nichtGefundenHtml(req.path) : (/^\/partner\/./i.test(req.path) ? await persoenlicheHtml(req.path) : null) ?? seitenHtml(req.path);
      if (!html) return next();
      // E-700: Themen- und Werkzeugseiten der Privat-Welt nennen ihre Ratgeber — sonst führt kein Weg dorthin, den Google schon kennt.
      if (!unbekannt) html = await (await import('./lib/fiaon-ratgeber-liste')).mitRatgeberKasten(html, req.path);
      // Entwicklungsbetrieb: durch Vite schicken, sonst fehlt der React-Refresh-
      // Vorspann und die Seite bleibt weiß (Befund 05.09.2026, /app/demo).
      if (process.env.NODE_ENV !== 'production') {
        try {
          const { viteInstanz } = await import('./vite');
          if (viteInstanz) html = await viteInstanz.transformIndexHtml(req.originalUrl, html);
        } catch (e) { console.error('[SEITEN-SEO] vite:', String(e).slice(0, 120)); }
      }
      res.status(unbekannt ? 404 : 200);
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      // Eine Fehlerseite bleibt in keinem Zwischenspeicher liegen. Die Antragsseiten auch nicht
      // (05.10.2026, E-283): Bei /antrag entscheidet die Weiche je Aufruf (302 auf /antrag-neu) —
      // mit max-age=300 hätte bis zu fünf Minuten der Browser-Speicher statt der Weiche entschieden.
      const antragSeite = /^\/antrag(-neu)?\/?$/i.test(req.path);
      // 08.12.2026: Persönliche Links (Angebot, Mein Auftrag, Zugang) tragen schon „private, no-store“ (Vorlauf oben) —
      // das bleibt, seit sie hier ihren Global-Kopf bekommen; sonst läge die Seite fünf Minuten in fremden Zwischenspeichern.
      const schonPrivat = /no-store/.test(String(res.getHeader('Cache-Control') ?? ''));
      if (!schonPrivat) res.setHeader('Cache-Control', unbekannt || antragSeite ? 'no-store' : 'public, max-age=300');
      res.send(html);
    } catch (e) { console.error('[SEITEN-SEO]', e); next(); }
  });

  // Ratgeber vorgerendert für Suchmaschinen (Kopf + Inhalt im HTML) — VOR der SPA-Auslieferung.
  app.get(['/ratgeber', '/ratgeber/:slug'], async (req, res, next) => {
    try {
      const { ratgeberSeitenHtml, businessArtikelZiel, ratgeberUmzug } = await import('./lib/fiaon-ratgeber-seo');
      // 27.10.2026 (E-439): Business-Artikel sind umgezogen — dauerhaft auf ihre Business-Adresse (Abfrage ohne bereich=…).
      if (req.params.slug && req.query.vorschau !== '1') {
        // 01.01.2027 (E-698): Ein neu geschriebener Beitrag mit neuer Adresse — die alte leitet dauerhaft weiter, samt Kampagnen-Anhang.
        const umzug = await ratgeberUmzug(String(req.params.slug));
        if (umzug) return res.redirect(301, `/ratgeber/${umzug}${req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : ''}`);
        const ziel = await businessArtikelZiel(String(req.params.slug));
        if (ziel) {
          const q = new URLSearchParams(req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?') + 1) : '');
          q.delete('bereich');
          const rest = q.toString();
          return res.redirect(301, ziel + (rest ? `?${rest}` : ''));
        }
      }
      const html = await ratgeberSeitenHtml(req.params.slug ? String(req.params.slug) : null);
      if (!html) {
        // 27.10.2026 (E-439): Ein unbekannter Artikel ist keine Seite — 404 mit noindex statt 200 mit der Startseiten-Hülle
        // (Soft-404). Die App lädt trotzdem (Vorschau der Redaktion mit ?vorschau=1 funktioniert weiter).
        if (req.params.slug) {
          const { nichtGefundenHtml } = await import('./lib/fiaon-seiten-seo');
          const nf = nichtGefundenHtml(req.path);
          if (nf) { res.status(404); res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); return res.send(nf); }
        }
        return next();
      }
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(html);
    } catch (e) { console.error('[RATGEBER-SEO]', e); next(); }
  });
  // E-379 (15.10.2026): Jeden Tag ab 06:00 Berlin EIN Artikel je Bereich (privat, business) — recherchiert, geprüft,
  // veröffentlicht. Fehlt nach dem Lauf einer, ist der Lauf ein FEHLER in der Historie (Ampel, LAUF_FOLGEN), kein „erfolg".
  // Vorher hieß der Lauf „ratgeber-entwuerfe" und meldete sechs Wochen lang Erfolg, ohne einen Artikel zu schreiben.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('ratgeber-tagesartikel', async () => await fiaonRatgeber.ratgeberTageslaufStreng(), 30 * 60 * 1000, { beimStartNach: 120_000 });
  // 27.10.2026 (E-439): die Business-Artikel für Vorrenderer und llms.txt einmal beim Start laden (danach alle 5 Min. bei Bedarf).
  void import('./lib/fiaon-business-artikel-liste').then((m) => m.businessArtikelLaden()).catch(() => {});
  // E-439: nach jedem Deploy die geänderten Seiten an Bing melden (IndexNow), drei Minuten nach dem Start.
  // E-530 B4: alles, was neuer ist als seine letzte erfolgreiche Meldung (Protokoll fiaon_indexnow_meldungen); nach einer
  // Ablehnung erst nach einer Pause. Nur im Betrieb und nicht bei CRONS=aus (prüft indexNowAktiv selbst).
  setTimeout(() => { void import('./lib/fiaon-indexnow').then((m) => m.indexNowNachStart()).catch(() => {}); }, 180_000).unref?.();
  });

  // 🧭 MEIN BEREICH — der neue Kundenbereich (E-013). Hinter signiertem Cookie.
  const fiaonKundeBereich = await import('./routes/fiaon-kunde-bereich');
  app.use('/api/fiaon', fiaonKundeBereich.default);
  // 📎 Unterlagen (E-IT-C, 08.10.2026): eine Datei = ein Datensatz; Hinzufügen statt Ersetzen, 50 MB je Datei,
  //    „Weitere Unterlagen", Stand liegt vor/fehlt/wird geprüft/bitte neu — Kunde (/kunde/:ref/unterlagen),
  //    Office (/agent/unterlagen/:personId), Chefbüro-Akte (/admin/unterlagen/:ref, hinter dem Admin-Code).
  //    Der entprellte Anstoß (Prüfung + Analyse + EINE Aufgabe je Stapel) holt der Takt unterlagen_anstoss nach.
  const fiaonUnterlagen = await import('./routes/fiaon-unterlagen');
  app.use('/api/fiaon', fiaonUnterlagen.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('unterlagen_anstoss', async () => await (await import('./lib/fiaon-unterlagen')).anstoesseNachholen(10), 2 * 60 * 1000, { beimStartNach: 60_000, nurMitErgebnis: true });
    // Querprüfung 08.10.2026 (Art. 5 Abs. 1 lit. e DSGVO): Inhalt vom Team entfernter Dateien nach 90 Tagen leeren.
    tageslauf('unterlagen_frist', async () => await (await import('./lib/fiaon-unterlagen')).entfernteInhalteLeeren(), 6 * 60 * 60 * 1000, { beimStartNach: 600_000, nurMitErgebnis: true });
  });
  // 📊 E-IT-D (08.10.2026): FIAON Finanz- und Bonitätsauswertung (Akte, Kunde) und der Upload-Link ohne
  //    Anmeldung (/unterlagen/:token, signiert, 14 Tage) — server/routes/fiaon-finanzauswertung.ts.
  app.use('/api/fiaon', (await import('./routes/fiaon-finanzauswertung')).default);
  // 🤝 E-386: Partner-Kooperation — Akte (Partner-Termin), Kundenbereich (Gespräch wünschen), Partnerbereich (/partner/:token).
  app.use('/api/fiaon', (await import('./routes/fiaon-koop')).default);

  // 📱 /APP — Serverseite des neuen Kundenbereichs (E-150, Scheibe 2): Anspruchs-
  // Check, Brief-Knopf, Post. Liest den Stand weiter aus fiaon-kunde-bereich.
  const fiaonApp = await import('./routes/fiaon-app');
  app.use('/api/fiaon', fiaonApp.default);
  // Tabellen (db/migrations/080) EINMAL beim Start anlegen — idempotent. Nur im
  // Produktionsbetrieb; ein lokaler Dev-Server gegen die Produktions-DB legt beim
  // Hochfahren nichts an (erst beim ersten echten Aufruf, den es dort nicht gibt).
  if (process.env.NODE_ENV === 'production') fiaonApp.ensureAppTabellen().catch((e: any) => console.error('[APP] Tabellen:', e?.message || e));
  // 📱 /APP Scheibe 5: Vollmacht, Fingerunterschrift, Anträge (Botenstellung), Dringend-Nachricht;
  // öffentliche Unterschriftsseite über signierten Token. Freigabe Justin/Dr. Hepp 05.09.2026;
  // Schalter fiaon_settings.app_antraege_an (Standard aus) — TFO schaltet frei.
  const fiaonAppAntraege = await import('./routes/fiaon-app-antraege');
  app.use('/api/fiaon', fiaonAppAntraege.default);
  if (process.env.NODE_ENV === 'production') fiaonAppAntraege.ensureAntraegeTabellen().catch((e: any) => console.error('[APP] Antragstabellen:', e?.message || e));
  // Fristenwächter: 7 Tage vor „Wir fragen nach am" eine Aufgabe, am Tag selbst Nachfrage-Auftrag,
  // 7 Tage später Meldung an die Leitung. Erfindet keine Fristen — nur die vom Mitarbeiter beim
  // Versand gesetzte. Läuft wie alle Tagesläufe nur bei CRONS=an/Produktion (fiaon-crons.ts).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('fristenwaechter', async () => await (await import('./lib/fiaon-fristenwaechter')).fristenwaechterLauf(), 6 * 60 * 60 * 1000, { beimStartNach: 300_000 });
  });
  // 📱 /APP Scheibe 6 (06.09.2026): Monatsbericht (Beleg, am 1.–3. für den Vormonat erzeugt), Web-Push
  // (nur mit VAPID-Schlüsseln aus der Umgebung; Nachtruhe, eine Mitteilung je Tag), Anmelde-Link per Mail
  // (Mailwerk-Ereignis app_login_link), Ereignisprotokoll. Alles hinter requireKunde außer dem Anmelde-Link.
  const fiaonAppBericht = await import('./routes/fiaon-app-bericht');
  app.use('/api/fiaon', fiaonAppBericht.default);
  const fiaonAppPush = await import('./routes/fiaon-app-push');
  app.use('/api/fiaon', fiaonAppPush.default);
  const fiaonAppLogin = await import('./routes/fiaon-app-login');
  app.use('/api/fiaon', fiaonAppLogin.default);
  // 📱 /APP Scheibe 7 (E-154): der Anspruchs-Check im Startgespräch und die
  // Kundenbereichs-Übersicht in der Akte — beide hinter requireAgent und der
  // Zuständigkeitsprüfung. Der Kundenweg und der Mitarbeiterweg schreiben
  // dieselben Befunde über dieselbe Funktion (befundeSpeichern in fiaon-app.ts).
  const fiaonAppAnsprueche = await import('./routes/fiaon-app-ansprueche-agent');
  app.use('/api/fiaon', fiaonAppAnsprueche.default);
  const fiaonAppUebersicht = await import('./routes/fiaon-app-uebersicht');
  app.use('/api/fiaon', fiaonAppUebersicht.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    // Täglich prüfen, am 1.–3. eines Monats wirksam: Berichte für den Vormonat, je Lauf höchstens 500 Personen.
    tageslauf('monatsbericht', async () => await (await import('./lib/fiaon-monatsbericht')).monatsberichtLauf(), 6 * 60 * 60 * 1000, { beimStartNach: 420_000 });
    // Ereignisprotokoll: nach 90 Tagen weg (nur Bildschirm/Zeit, TFO-Vorgabe 06.09.).
    tageslauf('app-ereignisse-aufraeumen', async () => await (await import('./routes/fiaon-app-bericht')).ereignisseAufraeumen(), 24 * 60 * 60 * 1000, { beimStartNach: 600_000 });
    // Push „Rate in drei Tagen fällig" — nur mit VAPID-Schlüsseln, eine Mitteilung je Tag und Person.
    tageslauf('push-rate-erinnerung', async () => await (await import('./lib/fiaon-push')).pushRatenLauf(), 24 * 60 * 60 * 1000, { beimStartNach: 660_000 });
    // E-282: Messung der Antragswege — nach 180 Tagen weg (nur Bildschirm/Feldname/Zeit, keine Inhalte).
    tageslauf('antrag-ereignisse-aufraeumen', async () => await (await import('./lib/fiaon-antrag-weiche')).antragEreignisseAufraeumen(), 24 * 60 * 60 * 1000, { beimStartNach: 630_000 });
    // E-282: Vertragsbestätigung mit PDF nachholen, falls der Versand bei der Annahme scheiterte (höchstens 5 Versuche).
    tageslauf('antrag_neu_bestaetigung', async () => (await (await import('./lib/fiaon-antrag-neu-bestaetigung')).vertragBestaetigungNachholen()) > 0, 10 * 60 * 1000, { beimStartNach: 330_000, nurMitErgebnis: true });
    // E-398 (19.10.2026): Bestellungen ohne /antrag-neu (Betreuer-Anlage, alter Antrag) bekommen den Vertrag zum Unterschreiben —
    // einmal je Bestellung; der Bestand erst nach Justins „go“ (BESTAND_FREIGABE in server/lib/fiaon-vertrag-bestaetigen.ts).
    tageslauf('vertrag_einladungen', async () => (await (await import('./lib/fiaon-vertrag-bestaetigen')).einladungenSenden()) > 0, 10 * 60 * 1000, { beimStartNach: 390_000, nurMitErgebnis: true });
  });

  // 💶 GoCardless (Lastschrift, Sofortzahlung) ist seit 19.09.2026 beendet (E-194). Übrig
  // sind nur Umleitungen alter Mail-Links auf die Zahlungsseite und ein stummer Webhook.
  const fiaonLastschrift = await import('./routes/fiaon-lastschrift');
  app.use('/api/fiaon', fiaonLastschrift.default);

  // 📊 Chefbüro-Lagezimmer: alle Zahlen des Unternehmens an einem Ort.
  const chefLage = await import('./routes/fiaon-chef-lage');
  app.use('/api/fiaon', chefLage.default);
  // 🧹 E-397 (19.10.2026): Aufgaben-Lage im Lagezimmer — Ampel (Alarme, Termintreue), Maras Karten des Tages,
  //    „heikel neu“, neu gegen erledigt je Woche und der Große Hausputz (Probelauf, Lauf nur mit Freigabe, Zurückholen).
  app.use('/api/fiaon', (await import('./routes/fiaon-aufgaben-lage')).default);
  // 🤖 E-409 (19.10.2026): der KI-Raum „KI-Team“ im Chefbüro — Heute, Aras, Werkzeuge (Ampel), Qualität (Prüf-Mara),
  //    Einstellungen & Kasse (Schalter-Register). Aras-Routen laufen über die Anbindung (fiaon-ki-aras-anbindung.ts) und
  //    antworten „noch nicht verbunden“, bis Team 1 (E-408) den Kern anmeldet. Prüf-Mara alle 2 Minuten.
  app.use('/api/fiaon', (await import('./routes/fiaon-chef-ki')).default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    // E-409 Fund 16 (20.10.2026): eine Historienzeile nur, wenn geprüft wurde — sonst einmal je Stunde (vorher 720 am Tag).
    tageslauf('ki_pruefung', async () => await (await import('./lib/fiaon-ki-pruefung')).pruefungTaktFuerHistorie(), 2 * 60 * 1000, { beimStartNach: 150_000, nurMitErgebnis: true });
  });

  // 🛠 Chefbüro-Werkzeuge: Wahrheits-Check, Maschinenraum, Freigabestapel,
  // Posteingang. Alle vier binden Fähigkeiten an, die bereits gebaut waren.
  const chefWerkzeuge = await import('./routes/fiaon-chef-werkzeuge');
  app.use('/api/fiaon', chefWerkzeuge.default);

  // 📨 Bewerbungen (E-177, 11.09.2026): Liste mit Status und Zuständigem,
  // Zu-/Absage per Mail, Brücke zur Mitarbeiter-Einladung, Vorbelegung für
  // Kunden auf /karriere.
  const bewerbungen = await import('./routes/fiaon-bewerbungen');
  app.use('/api/fiaon', bewerbungen.default);

  // 👥 Chefbüro-Übersichten: Kundenauflistung und Zahlungszentrale.
  const chefUebersichten = await import('./routes/fiaon-chef-uebersichten');
  app.use('/api/fiaon', chefUebersichten.default);
  // 🌐 Chefbüro › Global (E-338): der Arbeitsraum für die Firmenkunden — Mandate, Tresor, Post, Anfragen, Kapital.
  const chefGlobal = await import('./routes/fiaon-chef-global');
  app.use('/api/fiaon', chefGlobal.default);
  // 🧭 E-508 (12.11.2026): Chefbüro › Global-Lage — Auftragswert, Fixkosten-Deckung, „Wir warten auf“, nächster Schritt je
  //    Mandant und der Feed der Woche in EINER Antwort; dazu Notiz/Wiedervorlage und „Gültig bis“ verlängern.
  app.use('/api/fiaon', (await import('./routes/fiaon-chef-global-lage')).default);
  // 📞 E-611 (21.12.2026): Chefbüro › Leads anrufen — Justins Anrufseite für FIAON Global: die Reihe, der eine Lead, das Ergebnis nach dem
  //    Gespräch. Nur Stufe Inhaber. Gesendet wird von dort nichts (Mails nur als Entwurf in js@).
  app.use('/api/fiaon', (await import('./routes/fiaon-global-dialer')).default);
  //    Der Takt dazu, alle 5 Minuten: Gespräche, deren Auswertung liegen blieb (KI-Pause, Neustart), Anrufe ohne Aufnahme, eindeutige Ergebnisse,
  //    die Justin offen ließ. Mehrfachläufe schließt der atomare Anspruch je Anruf aus; Historienzeile nur bei Arbeit (nurMitErgebnis).
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('global_dialer_ki', async () => await (await import('./lib/fiaon-global-dialer-ki')).dialerKiTakt(), 5 * 60 * 1000, { beimStartNach: 200_000, nurMitErgebnis: true });
  });
  // 📰 E-508 Scheibe 2: amtliche News für die Global-Lage — alle drei Stunden abrufen (Fed, EZB, Federal Register, USCIS,
  //    FMA, FINMA), danach kurze deutsche Fassungen über die KI-Weiche (Dienst „chef-news“, eigener Tagesdeckel). Nichts an Kunden.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('chef_news', async () => await (await import('./lib/fiaon-chef-news')).newsLauf(), 3 * 60 * 60 * 1000, { beimStartNach: 420_000 });
  });
  // ✍️ 22.10.2026: Dokumente & Unterschriften je Global-Mandat (Formulare erzeugen, FIAON unterschreibt, bereitstellen, prüfen)
  //    — Chefbüro und Office über dieselben Funktionen (server/lib/fiaon-global-unterschrift.ts).
  const globalUnterschrift = await import('./routes/fiaon-global-unterschrift');
  app.use('/api/fiaon', globalUnterschrift.default);
  // 🤝 E-425 (22.10.2026): Geschäftspartner-CRM im Reiter „Geschäftspartner“ (Global-Aufträge) — Partner, Kontakte,
  //    Verlauf, Dokumente, Aufgaben, „Aus E-Mail übernehmen“ (KI, nie ohne Bestätigung), Adressvorschläge. requireChef("leitung").
  const partnerCrm = await import('./routes/fiaon-partner-crm');
  app.use('/api/fiaon', partnerCrm.default);

  // 📈 Microsoft Clarity im Chefbüro (27.08.2026). Liest IMMER aus dem eigenen
  // Speicher — Clarity erlaubt nur zehn Abrufe je Tag.
  const chefClarity = await import('./routes/fiaon-chef-clarity');
  app.use('/api/fiaon', chefClarity.default);
  // 👣 Eigene Besuchermessung ohne Cookies (15.10.2026, E-378): POST /besuch (öffentlich, sendBeacon)
  // und die Auswertung für Chefbüro › Besucher. Keine IP, kein Speicher im Browser — lib/fiaon-besuch.ts.
  const besuchRouten = await import('./routes/fiaon-besuch');
  app.use('/api/fiaon', besuchRouten.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('besuch-aufraeumen', async () => await (await import('./lib/fiaon-besuch')).besuchAufraeumen(), 24 * 60 * 60 * 1000, { beimStartNach: 660_000 });
  });

  // 💎 Verdienst & Wert (27.08.2026): die eine Wahrheit über Umsatz, MRR/ARR
  // (jedes Paket = 12-Monats-Abo) und den Unternehmenswert. Ersetzt inhaltlich
  // die Stripe-Rechnung des alten Admin-Dashboards.
  const chefZahlen = await import('./routes/fiaon-chef-zahlen');
  app.use('/api/fiaon', chefZahlen.default);

  // 🧾 Buchhaltung (23.09.2026, E-227): eigener Zugang (accounting@fiaon.com +
  // PIN an die eigene Adresse), Kassenbuch, Zahlungsaufträge mit Vier-Augen-
  // Freigabe. Bewusst NICHT unter /admin — sonst mauert adminCodeGate die Tür zu.
  const buchhaltung = await import('./routes/fiaon-buchhaltung');
  app.use('/api/fiaon', buchhaltung.default);

  // ✉️ Das Mailwerk (28.08.2026): sehen und steuern, was das Mail-System tut —
  // Versandweg-Schalter (make|direkt), Takte der Automatik, Prüfversand.
  const mailwerk = await import('./routes/fiaon-mailwerk');
  app.use('/api/fiaon', mailwerk.default);

  // Der FIAON Copilot (30.08.2026): der KI-Assistent für Mitarbeiter und
  // Chefbüro. Handelt AUSSCHLIESSLICH über die Werkzeug-Registry
  // (server/lib/fiaon-assistent-werkzeuge.ts) — jede Aktion mit Folgen wartet
  // auf die Bestätigung eines Menschen.
  const fiaonAssistent = await import('./routes/fiaon-assistent');
  app.use('/api/fiaon', fiaonAssistent.default);
  // Stündlich prüfen, höchstens alle 20 Stunden wirklich holen. Clarity setzt
  // sein Tageslimit um Mitternacht UTC zurück; wer auf eine feste Uhrzeit
  // wartet, verpasst das Fenster, sobald der Server einmal schläft.
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('clarity-besucher', async () => {
      return await chefClarity.clarityTageslauf();
    }, 60 * 60 * 1000, { beimStartNach: 90_000 });
  });
  // 🔎 E-454 (28.10.2026): Google Search Console im Chefbüro (Besucher › Google). Stündlich prüfen, ab 05:00 Berlin
  //    einmal am Tag holen (Zahlen, Sitemaps, bis zu 400 URL-Prüfungen, E-530) — lib/fiaon-search-console.ts. Ohne Zugang:
  //    Zustand „zugang_fehlt“, neuer Versuch nach 3 Stunden. Eine Zeile in der Lauf-Historie nur bei Abruf oder Fehler.
  const chefGoogle = await import('./routes/fiaon-chef-google');
  app.use('/api/fiaon', chefGoogle.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('google-search-console', async () => await (await import('./lib/fiaon-search-console')).gscTageslauf(),
      60 * 60 * 1000, { beimStartNach: 600_000, nurMitErgebnis: true });
  });

  // 🎯 Rückholung offener Anträge (02.09.2026, E-074): fünf Segmente, ein
  // Ziel — der Termin. Der Lauf ist ohne `rueckhol_pro_tag` ABGESCHALTET.
  // ✉️ Abmeldelink je Person (02.09.2026) — der zweite Ausstieg neben „Stopp".
  const fiaonAbmelden = await import('./routes/fiaon-abmelden');
  app.use('/api/fiaon', fiaonAbmelden.default);
  const chefRueckholung = await import('./routes/fiaon-chef-rueckholung');
  app.use('/api/fiaon', chefRueckholung.default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('rueckholung', async () => {
      const { rueckholLauf } = await import('./lib/fiaon-rueckholung');
      const erg = await rueckholLauf();
      const v = erg.reduce((s, e) => s + e.verschickt, 0);
      if (v > 0) console.log(`[RUECKHOLUNG] ${v} Mails: ` + erg.map((e) => `${e.segment}=${e.verschickt}`).join(' '));
      return erg;
    }, 30 * 60 * 1000, { beimStartNach: 180_000 });
  });

  // 🧾 Verkaufstakt Bonitätsauskunft (24.09.2026, E-240): Angebots-Mail, WhatsApp, zweite Mail —
  //    höchstens drei Berührungen, nur § 7 Abs. 3 UWG. AUS, bis auskunft_verkauf_an = 1 (Chefbüro
  //    /chef/s/auskunft). Die Route trägt auch den öffentlichen Knopf der WhatsApp-Vorlage (/auskunft/k/:token).
  const chefAuskunft = await import('./routes/fiaon-chef-auskunft');
  app.use('/api/fiaon', chefAuskunft.default);
  // 🛒 E-241 (25.09.2026): Auskunft-Beschaffung (/chef/s/auskunft-beschaffung) — bis zur API kaufen wir sie selbst.
  app.use('/api/fiaon', (await import('./routes/fiaon-chef-auskunft-beschaffung')).default);
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('auskunft_verkauf', async () => await (await import('./lib/fiaon-auskunft-verkauf')).verkaufsTakt(), 30 * 60 * 1000, { beimStartNach: 420_000 });
    // 💶 E-244 (26.09.2026): Zahlungserinnerung an jede offene Auskunft-Bestellung — Tag 1/4/10/18, danach wöchentlich,
    //    Mo–So 07:00–20:30, je Lauf 10, je Tag auskunft_erinnerung_pro_tag (50). STANDARD AN; aus im Mara-Steuerpult.
    tageslauf('auskunft_erinnerung', async () => await (await import('./lib/fiaon-auskunft-erinnerung')).erinnerungLauf(), 30 * 60 * 1000, { beimStartNach: 480_000 });
    // 🕒 E-IT-D (08.10.2026, 4a): Liegezeit-Wache der Auskunft-Beschaffung — alle 6 Stunden. Beschaffbar und seit
    //    3 Werktagen fällig → Aufgabe an die benannte Verantwortung (10 Werktage: dringend); Link 3 Werktage
    //    unbestätigt → Anruf-Aufgabe an den Betreuer. Je Auftrag und Stufe genau eine Aufgabe.
    tageslauf('auskunft_liegezeit_wache', async () => await (await import('./lib/fiaon-auskunft-lieferung')).beschaffungWache(), 6 * 60 * 60 * 1000, { beimStartNach: 540_000 });
    // 📎 E-365 (14.10.2026): Bonitätsauswertung bezahlt, Ausweis/Kontoauszug fehlen noch → Erinnerung mit frischem Link
    //    (nach 3, 4, 7 Tagen, höchstens drei), alle 2 Stunden, nur 09–19 Uhr Berlin, je Lauf höchstens 10.
    tageslauf('bonitaet_unterlagen_erinnerung', async () => await (await import('./lib/fiaon-bonitaet-ablauf')).auswertungUnterlagenErinnern(), 2 * 60 * 60 * 1000, { beimStartNach: 600_000 });
    // 📨 E-376 (15.10.2026, Justin: „du erledigst alles für mich, auch die WhatsApp-Vorlagen reiche ein … mach es in Zukunft
    //    immer selbst“): Vorlagen, die im Code stehen und bei Meta FEHLEN (neue Fassungen wie …_v2), reicht die Plattform selbst
    //    ein — 5 Minuten nach jedem Start und alle 6 Stunden. Nur Fehlende (vorlagenEinreichen): eine freigegebene Vorlage geht
    //    nie zurück in die Prüfung; die Hauswand (sendePruefung) gilt wie beim Knopf.
    tageslauf('wa_vorlagen_einreichen', async () => await (await import('./routes/fiaon-chef-auskunft')).vorlagenEinreichenStarten(), 6 * 60 * 60 * 1000, { beimStartNach: 300_000 });
  });

  // 💶 Die Einladung zum Bankeinzug (Lauf „sepa-werbung", E-072) ist seit 19.09.2026
  // weg — GoCardless ist beendet (E-194), es gibt nichts mehr, wozu wir einladen.

  // 🏛 Datenraum der Schwarzott Capital Partners AG (26.08.2026).
  // Bewusst eigene Tabellen und eigene Sitzung — getrennt von FIAONS eigenem
  // Investorenbereich unter /datenraum.
  const scpDatenraum = await import('./routes/fiaon-datenraum-scp');
  app.use('/api/fiaon', scpDatenraum.default);
  scpDatenraum.ensureScpTabellen().catch((e) => console.error('[SCP] Tabellen:', e));

  // 📜 Vereinbarungen — gesperrte Seite mit Code, Eingabe und Unterschrift (26.08.2026).
  const fiaonVereinbarung = await import('./routes/fiaon-vereinbarung');
  app.use('/api/fiaon', fiaonVereinbarung.default);
  fiaonVereinbarung.ensureVereinbarungTabellen().catch((e) => console.error('[VEREINBARUNG] Tabellen:', e));

  // 🗂 E-489 (09.11.2026): FIAONs Datenraum für Investoren — Einladungscode → Angaben → Vertraulichkeitsvereinbarung
  //    unterzeichnen → sofort Zugriff auf die Unterlagen je Projekt (/datenraum/zugang). Verwaltung im Chefbüro
  //    › Geschäftspartner › Akte › Datenraum. Eigene Tabellen fiaon_dr_*, eigene Sitzung (server/lib/fiaon-datenraum.ts).
  //    Der Lauf schickt alle 5 Minuten die gebündelte Tagesmeldung je Gast an Justin und holt gescheiterte Mails nach.
  const fiaonDatenraum = await import('./routes/fiaon-datenraum');
  app.use('/api/fiaon', fiaonDatenraum.default);
  fiaonDatenraum.ensureDatenraumTabellen().catch((e) => console.error('[DATENRAUM] Tabellen:', e));
  import('./lib/fiaon-crons').then(({ tageslauf }) => {
    tageslauf('datenraum-meldungen', async () => await (await import('./lib/fiaon-datenraum')).drMeldungenLauf(),
      5 * 60 * 1000, { beimStartNach: 240_000, nurMitErgebnis: true });
  });

  // 🎫 Anliegen (Tickets) — Hilfe im Kundenbereich als internes System.
  const fiaonTickets = await import('./routes/fiaon-tickets');
  app.use('/api/fiaon', fiaonTickets.default);

  // ❌ FIAON Cancellation Routes — Public submit + Admin review
  const cancellationRoutes = await import('./routes/cancellation');
  app.use('/api/fiaon', cancellationRoutes.default);

  // E-398: derselbe Vertrag für jeden Abschlussweg (Betreuer-Anlage, alter Antrag) — /vertrag-bestaetigen/<Link>.
  const vertragBestaetigenRoutes = await import('./routes/fiaon-vertrag-bestaetigen');
  app.use('/api/fiaon', vertragBestaetigenRoutes.default);

  // 🔒 NDA Gate — Public Routes (no auth, cookie-based access)
  const ndaRoutes = await import('./routes/nda');
  app.use('/api/nda', ndaRoutes.default);

  // 📧 Setup Mail Inbound Routes (Gmail intake via n8n webhook)
  const mailInboundRoutes = await import('./routes/mail-inbound');
  app.use('/api', mailInboundRoutes.default);

  // 📰 Setup News Routes (Daily Industry News Digest)
  const newsRoutes = await import('./routes/news');
  app.use('/api/news', newsRoutes.default);

  // Debug route to check auth status
  app.get('/api/auth/status', (req: any, res) => {
    res.json({
      isAuthenticated: !!req.session?.userId,
      userId: req.session?.userId || null,
      session: req.session ? 'exists' : 'missing',
    });
  });

  // Auth routes handled by simple-auth.ts (passport authentication)

  // 🔥 Login route MOVED to simple-auth.ts with passport authentication
  // Using passport-local strategy for secure authentication

  // 🔥 Register route MOVED to simple-auth.ts with Business Intelligence support
  // Old basic registration endpoint removed - using the new enhanced version
  // See: server/simple-auth.ts for the new /api/register endpoint with:
  // - Business Intelligence fields (company, industry, role, etc.)
  // - AI Profile generation with Gemini
  // - Live company research
  // - Personalized system prompts

  // Logout route MOVED to simple-auth.ts

  // Subscription status route - Enhanced with trial information per Stripe best practices
  app.get('/api/user/subscription', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const user = await storage.getUser(userId);
      const subscription = await storage.getSubscriptionStatus(userId);
      const plan = await storage.getSubscriptionPlan(subscription.subscriptionPlan);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Enhanced trial status calculation based on Stripe documentation
      const now = new Date();
      const isTrialActive = user.trialEndDate && new Date(user.trialEndDate) > now;
      const requiresPaymentSetup = !user.hasPaymentMethod;
      
      // Calculate trial messages remaining for proper UI display
      const trialMessagesRemaining = subscription.subscriptionStatus === 'trial' ? 
        Math.max(0, 10 - subscription.aiMessagesUsed) : 0;
      
      res.json({
        plan: subscription.subscriptionPlan,
        status: subscription.subscriptionStatus,
        aiMessagesUsed: subscription.aiMessagesUsed,
        voiceCallsUsed: subscription.voiceCallsUsed,
        aiMessagesLimit: plan?.aiMessagesLimit || null,
        voiceCallsLimit: plan?.voiceCallsLimit || null,
        renewalDate: subscription.subscriptionEndDate,
        // Trial-specific information for frontend
        trialMessagesUsed: subscription.aiMessagesUsed,
        trialMessagesRemaining,
        trialEndDate: user.trialEndDate,
        hasPaymentMethod: user.hasPaymentMethod || false,
        requiresPaymentSetup,
        isTrialActive: subscription.subscriptionStatus === 'trial' || isTrialActive,
        canUpgrade: true,
        // Display status for UI components
        displayStatus: subscription.subscriptionStatus === 'trial' ? 'Free Trial' : 
                      subscription.subscriptionStatus === 'active' ? 'Active' : 
                      subscription.subscriptionStatus
      });
    } catch (error) {
      logger.error("Error fetching subscription status:", error);
      res.status(500).json({ message: "Failed to fetch subscription status" });
    }
  });

  // 🔥 NEW: Get user profile context for AI calls (company, industry, aiProfile)
  app.get('/api/user/profile-context', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // 🔥 NO-CACHE: Ensure enriched profile is never stuck due to caching
      res.set({
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      });
      
      // Return sanitized profile context for AI enhancement
      const aiProfile = (user.aiProfile || null) as any;
      return res.json({
        id: user.id,
        name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username,
        firstName: user.firstName || null,
        lastName: user.lastName || null,
        company: user.company || null,
        website: user.website || null,
        industry: user.industry || null,
        jobRole: user.jobRole || null,
        phone: user.phone || null,
        aiProfile,
        // 🔥 Enrichment status fields for frontend polling
        profileEnriched: user.profileEnriched ?? false,
        enrichmentStatus: aiProfile?.enrichmentStatus ?? null,
        enrichmentMeta: aiProfile?.enrichmentMeta ?? null,
        lastEnrichmentDate: user.lastEnrichmentDate ?? null
      });
    } catch (error) {
      logger.error('[PROFILE-CONTEXT] Error loading user profile context:', error);
      return res.status(500).json({ 
        error: 'Failed to load profile context',
        message: 'Internal server error'
      });
    }
  });

  // 🔥 NEW: Trigger re-enrichment for user (manual retry)
  app.post('/api/user/enrich/retry', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      if (!userId) {
        return res.status(401).json({ error: 'Not authenticated' });
      }

      // Import and call forceReEnrich
      const { forceReEnrich } = await import('./services/enrichment.service');
      const result = await forceReEnrich(userId);
      
      if (result.success) {
        logger.info(`[ENRICH-RETRY] Triggered for user: ${userId}`);
        return res.json({ success: true, message: result.message });
      } else {
        return res.status(400).json({ success: false, message: result.message });
      }
    } catch (error) {
      logger.error('[ENRICH-RETRY] Error:', error);
      return res.status(500).json({ 
        error: 'Failed to trigger enrichment',
        message: 'Internal server error'
      });
    }
  });

  // Update AI Profile (Business Intelligence) - User can edit ALL business data
  // Deep-merges incoming fields with existing ai_profile. Null/undefined fields are ignored.
  app.patch('/api/user/ai-profile', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      logger.info(`[AI_PROFILE] PATCH userId=${userId} keys=${Object.keys(req.body).join(',')}`);

      // Get current ai_profile
      const [currentUser] = await client`
        SELECT ai_profile FROM users WHERE id = ${userId}
      `;
      const existing = currentUser?.ai_profile || {};

      // Deep merge: only overwrite fields that are explicitly provided (not undefined)
      const incoming = req.body || {};
      const merged = { ...existing };
      for (const [key, value] of Object.entries(incoming)) {
        if (value !== undefined) {
          merged[key] = value;
        }
      }
      merged.lastUpdated = new Date().toISOString();

      // Sanitize: cap total JSON size at 500KB
      const jsonString = JSON.stringify(merged);
      if (jsonString.length > 500_000) {
        return res.status(400).json({ success: false, message: 'AI-Profil zu groß (max 500KB).' });
      }
      const escaped = jsonString.replace(/'/g, "''");

      await client.unsafe(`
        UPDATE users
        SET ai_profile = '${escaped}'::jsonb, updated_at = NOW()
        WHERE id = '${userId}'
      `);

      logger.info(`[AI_PROFILE] ✅ Updated for userId=${userId} (${Object.keys(incoming).length} fields)`);
      res.json({ success: true, message: 'AI Profile updated successfully' });
    } catch (error) {
      logger.error('[AI_PROFILE] ❌ Error:', error);
      res.status(500).json({ success: false, message: 'Failed to update AI profile' });
    }
  });

  // Business Re-Analysis: save form data → trigger Gemini enrichment
  app.post('/api/user/business-analysis', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { companyName, website, industry, region, offer, targetAudience, usp, pricing,
              objections, faq, compliance, tone, competitors, callGoal, doNotSay } = req.body;

      if (!companyName || typeof companyName !== 'string' || companyName.trim().length < 2) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', field: 'companyName', message: 'Firmenname ist erforderlich (min. 2 Zeichen).' });
      }

      logger.info(`[BIZ-ANALYSIS] Starting for userId=${userId} company=${companyName}`);

      // 1. Save user-provided form data to user fields + aiProfile
      const trimmedCompany = companyName.trim();
      const trimmedWebsite = website ? String(website).trim() : null;
      const trimmedIndustry = industry ? String(industry).trim() : null;

      // Update user-level fields
      await client`
        UPDATE users SET
          company = ${trimmedCompany},
          website = ${trimmedWebsite},
          industry = ${trimmedIndustry},
          updated_at = NOW()
        WHERE id = ${userId}
      `;

      // 2. Merge form data into aiProfile (user-provided context for enrichment)
      const [currentUser] = await client`SELECT ai_profile FROM users WHERE id = ${userId}`;
      const existingProfile = currentUser?.ai_profile || {};

      const formContext: Record<string, any> = {
        ...existingProfile,
        // Mark user-provided fields
        companyDescription: offer ? String(offer).trim() : existingProfile.companyDescription,
        targetAudience: targetAudience ? String(targetAudience).trim() : existingProfile.targetAudience,
        competitors: competitors ? String(competitors).split(',').map((s: string) => s.trim()).filter(Boolean) : existingProfile.competitors,
        brandVoice: tone ? String(tone).trim() : existingProfile.brandVoice,
        // Additional form context stored for enrichment
        _userFormData: {
          region: region || null,
          usp: usp || null,
          pricing: pricing || null,
          objections: objections || null,
          faq: faq || null,
          compliance: compliance || null,
          callGoal: callGoal || null,
          doNotSay: doNotSay || null,
          submittedAt: new Date().toISOString(),
        },
        lastUpdated: new Date().toISOString(),
      };

      const jsonStr = JSON.stringify(formContext).replace(/'/g, "''");
      await client.unsafe(`
        UPDATE users SET ai_profile = '${jsonStr}'::jsonb, updated_at = NOW() WHERE id = '${userId}'
      `);

      // 3. Trigger Gemini enrichment (async, non-blocking)
      let enrichmentResult = { success: false, message: 'Enrichment not triggered' };
      try {
        const { forceReEnrich } = await import('./services/enrichment.service');
        enrichmentResult = await forceReEnrich(userId);
      } catch (enrichErr: any) {
        logger.error(`[BIZ-ANALYSIS] Enrichment error: ${enrichErr?.message}`);
        enrichmentResult = { success: false, message: enrichErr?.message || 'Enrichment failed' };
      }

      logger.info(`[BIZ-ANALYSIS] ✅ Done for userId=${userId} enrichment=${enrichmentResult.success}`);
      res.json({
        success: true,
        message: enrichmentResult.success
          ? 'Analyse gestartet. Wissensdatenbank wird aktualisiert.'
          : 'Daten gespeichert. Analyse konnte nicht gestartet werden: ' + enrichmentResult.message,
        enrichmentTriggered: enrichmentResult.success,
      });
    } catch (error: any) {
      logger.error('[BIZ-ANALYSIS] ❌ Error:', error?.message);
      res.status(500).json({ success: false, message: 'Business-Analyse fehlgeschlagen.' });
    }
  });

  // ========================================
  // USER TASKS API (Dashboard Operations)
  // ========================================

  // GET /api/user/tasks - List user tasks with filters
  app.get('/api/user/tasks', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { status, sourceType, sourceId, limit, sinceDays } = req.query;
      
      const tasks = await storage.listUserTasks(userId, {
        status: status as 'open' | 'done' | 'all' | undefined,
        sourceType: sourceType as 'call' | 'space' | 'manual' | undefined,
        sourceId: sourceId as string | undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
        sinceDays: sinceDays ? parseInt(sinceDays as string, 10) : undefined,
      });

      res.json({ success: true, tasks });
    } catch (error: any) {
      logger.error('[TASKS] Error listing tasks:', error.message);
      res.status(500).json({ success: false, message: 'Failed to list tasks' });
    }
  });

  // POST /api/user/tasks - Create manual task
  app.post('/api/user/tasks', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { title, dueAt, priority } = req.body;
      
      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({ success: false, message: 'Title is required' });
      }

      const task = await storage.createManualTask(
        userId,
        title.trim(),
        dueAt ? new Date(dueAt) : undefined,
        priority || 'medium'
      );

      res.json({ success: true, task });
    } catch (error: any) {
      logger.error('[TASKS] Error creating task:', error.message);
      res.status(500).json({ success: false, message: 'Failed to create task' });
    }
  });

  // POST /api/user/tasks/:taskId/done - Mark task as done/undone
  app.post('/api/user/tasks/:taskId/done', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { taskId } = req.params;
      const { done } = req.body;

      const task = await storage.setTaskDone(userId, taskId, done === true);

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      res.json({ success: true, task });
    } catch (error: any) {
      logger.error('[TASKS] Error updating task status:', error.message);
      res.status(500).json({ success: false, message: 'Failed to update task status' });
    }
  });

  // POST /api/user/tasks/:taskId/snooze - Snooze task
  app.post('/api/user/tasks/:taskId/snooze', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { taskId } = req.params;
      const { snoozedUntil } = req.body;

      const task = await storage.snoozeTask(
        userId,
        taskId,
        snoozedUntil ? new Date(snoozedUntil) : null
      );

      if (!task) {
        return res.status(404).json({ success: false, message: 'Task not found' });
      }

      res.json({ success: true, task });
    } catch (error: any) {
      logger.error('[TASKS] Error snoozing task:', error.message);
      res.status(500).json({ success: false, message: 'Failed to snooze task' });
    }
  });

  // POST /api/user/tasks/sync - Sync tasks from call/space summaries
  app.post('/api/user/tasks/sync', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }

      const { windowDays = 30, maxItems = 80 } = req.body;
      
      // Import task extractor
      const { extractTasksFromNextStep, generateFingerprint } = await import('./tasks/task-extractor');

      let created = 0;
      let updated = 0;
      let skipped = 0;
      let scannedCalls = 0;
      let scannedSpaces = 0;

      // Get recent calls with summaries
      const sinceDate = new Date();
      sinceDate.setDate(sinceDate.getDate() - windowDays);

      const calls = await client`
        SELECT id, metadata, contact_name, created_at
        FROM call_logs
        WHERE user_id = ${userId}
          AND created_at >= ${sinceDate}
        ORDER BY created_at DESC
        LIMIT ${maxItems}
      `;

      scannedCalls = calls.length;

      // Process calls
      for (const call of calls) {
        const summary = call.metadata?.summary;
        if (!summary?.nextStep) continue;

        const tasks = extractTasksFromNextStep(summary.nextStep);
        
        for (const task of tasks) {
          const fingerprint = generateFingerprint('call', String(call.id), task.title);
          
          try {
            const existing = await storage.getTaskByFingerprint(userId, fingerprint);
            
            if (existing) {
              skipped++;
            } else {
              await storage.upsertUserTask({
                id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                userId,
                sourceType: 'call',
                sourceId: String(call.id),
                fingerprint,
                title: task.title,
                priority: task.priority,
                dueAt: task.dueAt,
                status: 'open',
              });
              created++;
            }
          } catch (e) {
            skipped++;
          }
        }
      }

      // Get recent space sessions with summaries
      const sessions = await client`
        SELECT id, title, metadata, created_at
        FROM chat_sessions
        WHERE user_id = ${userId}
          AND created_at >= ${sinceDate}
        ORDER BY created_at DESC
        LIMIT ${maxItems}
      `;

      scannedSpaces = sessions.length;

      // Process sessions
      for (const session of sessions) {
        const summary = session.metadata?.spaceSummary?.full;
        if (!summary?.nextStep) continue;

        const tasks = extractTasksFromNextStep(summary.nextStep);
        
        for (const task of tasks) {
          const fingerprint = generateFingerprint('space', String(session.id), task.title);
          
          try {
            const existing = await storage.getTaskByFingerprint(userId, fingerprint);
            
            if (existing) {
              skipped++;
            } else {
              await storage.upsertUserTask({
                id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
                userId,
                sourceType: 'space',
                sourceId: String(session.id),
                fingerprint,
                title: task.title,
                priority: task.priority,
                dueAt: task.dueAt,
                status: 'open',
              });
              created++;
            }
          } catch (e) {
            skipped++;
          }
        }
      }

      logger.info(`[TASKS/SYNC] userId=${userId} created=${created} updated=${updated} skipped=${skipped} calls=${scannedCalls} spaces=${scannedSpaces}`);

      res.json({
        success: true,
        created,
        updated,
        skipped,
        scannedCalls,
        scannedSpaces
      });
    } catch (error: any) {
      logger.error('[TASKS/SYNC] Error syncing tasks:', error.message);
      res.status(500).json({ success: false, message: 'Failed to sync tasks' });
    }
  });

  // ========================================
  // USER DATA SOURCES API (Knowledge Base)
  // ========================================

  // HEALTH CHECK: Verify storage methods exist at runtime
  app.get('/api/user/knowledge/health', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      const hasMethod = typeof storage.getUserDataSources === 'function';
      
      logger.info(`[HEALTH] userId=${userId} hasGetUserDataSources=${hasMethod}`);
      
      // Quick test: try to call the method
      let testResult = { success: false, count: 0, error: null as string | null };
      if (hasMethod) {
        try {
          const sources = await storage.getUserDataSources(userId);
          testResult = { success: true, count: sources.length, error: null };
        } catch (e: any) {
          testResult = { success: false, count: 0, error: e.message };
        }
      }
      
      res.json({
        success: true,
        userId,
        hasGetUserDataSources: hasMethod,
        testResult,
        status: hasMethod ? 'OK' : 'BROKEN'
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // DEBUG: Preview system prompt with knowledge digest
  app.get('/api/chat/debug/system-prompt', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      const mode = (req.query.mode === 'power' ? 'power' : 'space') as 'space' | 'power';
      
      const user = await storage.getUser(userId);
      const userName = user?.firstName || user?.username || 'User';
      
      // Get knowledge digest
      const digest = await getKnowledgeDigest(userId, mode);
      const sourceCount = (digest.match(/• \[/g) || []).length;
      
      // Build sample system prompt (abbreviated)
      const basePrompt = `ARAS AI - Du bist der persönliche KI-Assistent von ${userName}.\n[...ARAS Identity...]`;
      const finalPrompt = digest ? `${basePrompt}\n\n${digest}` : basePrompt;
      
      res.json({
        success: true,
        mode,
        userId,
        userName,
        digest: {
          present: digest.length > 0,
          sourceCount,
          charCount: digest.length,
          preview: digest.slice(0, 500),
          full: digest
        },
        systemPrompt: {
          baseLength: basePrompt.length,
          finalLength: finalPrompt.length,
          digestInjected: digest.length > 0
        }
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // GET Knowledge Digest Preview (Debug Route)
  app.get('/api/user/knowledge/digest', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      const mode = (req.query.mode === 'power' ? 'power' : 'space') as 'space' | 'power';
      
      logger.info(`[DIGEST-ROUTE] Starting digest build for userId=${userId} mode=${mode}`);
      
      // Import and use the same builder function as Chat/Call
      const { buildKnowledgeContext } = await import('./knowledge/context-builder');
      const context = await buildKnowledgeContext(userId, { mode });
      
      logger.info(`[DIGEST-ROUTE] Digest built: userId=${userId}, mode=${mode}, sources=${context.sourceCount}, chars=${context.digest.length}`);
      logger.info(`[DIGEST-ROUTE] sourcesDebug: raw=${context.sourcesDebug.rawCount} mapped=${context.sourcesDebug.mappedCount} filtered=${context.sourcesDebug.filteredCount} ids=${context.sourcesDebug.ids.join(',')}`);
      
      res.json({
        success: true,
        mode,
        userId,
        sourceCount: context.sourceCount,
        charCount: context.digest.length,
        truncated: context.truncated,
        digest: context.digest,
        aiProfile: context.aiProfile ? Object.keys(context.aiProfile) : [],
        sourcesDebug: context.sourcesDebug
      });
    } catch (error: any) {
      logger.error('❌ Error getting knowledge digest:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to get knowledge digest' });
    }
  });

  // ========================================
  // VERIFICATION ROUTE: Raw sources from same codepath as digest
  // ========================================
  app.get('/api/user/knowledge/sources/raw', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      
      logger.info(`[SOURCES_RAW] Fetching sources for userId=${userId}`);
      
      // Use storage.getUserDataSources (now properly defined in DatabaseStorage class)
      const sources = await storage.getUserDataSources(userId);
      
      logger.info(`[SOURCES_RAW] Got ${sources.length} sources for userId=${userId}`);
      
      // Return raw data for verification
      res.json({
        success: true,
        userId,
        count: sources.length,
        rows: sources.map((s: any) => ({
          id: s.id,
          user_id: s.userId,
          type: s.type,
          title: s.title,
          status: s.status,
          content_preview: (s.contentText || '').substring(0, 100),
          content_text_length: (s.contentText || '').length,
          url: s.url,
          createdAt: s.createdAt
        }))
      });
    } catch (error: any) {
      logger.error('❌ Error getting raw sources:', error);
      res.status(500).json({ success: false, message: error.message, stack: error.stack });
    }
  });

  // ========================================
  // DEBUG ROUTE: Show exact DB state for data sources
  // ========================================
  app.get('/api/user/data-sources/debug', requireAuth, async (req: any, res) => {
    try {
      const canonicalUserId = getAuthUserId(req);
      const sessionUserId = req.session?.userId || null;
      const passportUserId = req.user?.id || null;
      
      logger.info(`[DATA_SOURCES_DEBUG] canonicalUserId=${canonicalUserId} sessionUserId=${sessionUserId} passportUserId=${passportUserId}`);
      
      // Ensure table exists first
      await client`
        CREATE TABLE IF NOT EXISTS user_data_sources (
          id SERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('text', 'url', 'file')),
          title TEXT,
          status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'processing', 'active', 'failed')),
          content_text TEXT,
          url TEXT,
          file_name TEXT,
          file_mime TEXT,
          file_size INTEGER,
          file_storage_key TEXT,
          error_message TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;
      
      // Get total row count
      const totalResult = await client`SELECT COUNT(*) as total FROM user_data_sources`;
      const rowsTotal = parseInt(totalResult[0]?.total || '0');
      
      // Helper: count rows for a specific userId
      const countByUserId = async (uid: string | null): Promise<number> => {
        if (!uid) return 0;
        const result = await client`SELECT COUNT(*) as count FROM user_data_sources WHERE user_id = ${uid}`;
        return parseInt(result[0]?.count || '0');
      };
      
      // Count for each ID (ALWAYS count, even if IDs are identical - they MUST match)
      const rowsForCanonical = await countByUserId(canonicalUserId);
      const rowsForSession = await countByUserId(sessionUserId);
      const rowsForPassport = await countByUserId(passportUserId);
      
      logger.info(`[DATA_SOURCES_DEBUG] canonical=${canonicalUserId} session=${sessionUserId} passport=${passportUserId} counts: c=${rowsForCanonical}/s=${rowsForSession}/p=${rowsForPassport}`);
      
      // Get sample of ALL rows (to see what user_ids exist)
      const sample = await client`
        SELECT id, user_id, type, title, status, 
               LEFT(content_text, 50) as content_preview,
               url, created_at
        FROM user_data_sources 
        ORDER BY created_at DESC 
        LIMIT 10
      `;
      
      // Get distinct user_ids in the table
      const distinctUserIds = await client`SELECT DISTINCT user_id FROM user_data_sources LIMIT 20`;
      
      // Also test storage.getUserDataSources to verify it works
      let storageTest = { count: 0, error: null as string | null };
      try {
        const storageSources = await storage.getUserDataSources(canonicalUserId);
        storageTest.count = storageSources.length;
      } catch (e: any) {
        storageTest.error = e.message;
      }
      
      res.json({
        success: true,
        canonicalUserId,
        sessionUserId,
        passportUserId,
        table: 'user_data_sources',
        rowsTotal,
        rowsForCanonical,
        rowsForSession,
        rowsForPassport,
        storageTest,
        distinctUserIds: distinctUserIds.map((r: any) => r.user_id),
        sample
      });
    } catch (error: any) {
      logger.error('❌ Error in debug route:', error);
      res.status(500).json({ success: false, message: error.message, stack: error.stack });
    }
  });

  // GET all data sources for user
  app.get('/api/user/data-sources', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      
      // Ensure table exists
      await client`
        CREATE TABLE IF NOT EXISTS user_data_sources (
          id SERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('text', 'url', 'file')),
          title TEXT,
          status TEXT DEFAULT 'active',
          content_text TEXT,
          url TEXT,
          file_name TEXT,
          file_mime TEXT,
          file_size INTEGER,
          file_storage_key TEXT,
          error_message TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;
      
      logger.info(`[DATA_SOURCES] GET userId=${userId}`);
      const result = await client`
        SELECT * FROM user_data_sources 
        WHERE user_id = ${userId} 
        ORDER BY created_at DESC
      `;
      
      logger.info(`[DATA_SOURCES] GET found ${result.length} sources for userId=${userId}`);
      res.json({ 
        success: true, 
        userId,
        count: result.length,
        dataSources: result 
      });
    } catch (error: any) {
      logger.error('❌ Error fetching data sources:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch data sources' });
    }
  });

  // POST new data source (text or url)
  app.post('/api/user/data-sources', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      const { type, title, contentText, url } = req.body;

      logger.info(`[DATA_SOURCES] POST userId=${userId} type=${type} title=${title}`);

      // Validate
      if (!type || !['text', 'url'].includes(type)) {
        return res.status(400).json({ success: false, message: 'Invalid type. Must be text or url.' });
      }
      if (type === 'text' && !contentText) {
        return res.status(400).json({ success: false, message: 'Text content is required.' });
      }
      if (type === 'url' && !url) {
        return res.status(400).json({ success: false, message: 'URL is required.' });
      }

      // Ensure table exists
      await client`
        CREATE TABLE IF NOT EXISTS user_data_sources (
          id SERIAL PRIMARY KEY,
          user_id TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('text', 'url', 'file')),
          title TEXT,
          status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'processing', 'active', 'failed')),
          content_text TEXT,
          url TEXT,
          file_name TEXT,
          file_mime TEXT,
          file_size INTEGER,
          file_storage_key TEXT,
          error_message TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW(),
          updated_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;

      // Insert
      const [newSource] = await client`
        INSERT INTO user_data_sources (user_id, type, title, content_text, url, status)
        VALUES (${userId}, ${type}, ${title || null}, ${contentText || null}, ${url || null}, 'active')
        RETURNING *
      `;

      logger.info(`[DATA_SOURCES] ✅ CREATED id=${newSource.id} userId=${userId} type=${type} content_length=${(contentText || '').length}`);
      
      // Verify it was actually saved by re-reading
      const verifyResult = await client`SELECT id, user_id, type FROM user_data_sources WHERE id = ${newSource.id}`;
      logger.info(`[DATA_SOURCES] VERIFY: saved row exists=${verifyResult.length > 0} user_id=${verifyResult[0]?.user_id}`);
      
      res.json({ 
        success: true, 
        userId,
        source: {
          id: newSource.id,
          userId: newSource.user_id,
          type: newSource.type,
          title: newSource.title,
          content: newSource.content_text,
          url: newSource.url,
          createdAt: newSource.created_at
        }
      });
    } catch (error: any) {
      logger.error('❌ Error creating data source:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to create data source' });
    }
  });

  // POST file upload - Returns proper response instead of 501
  app.post('/api/user/data-sources/upload', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      logger.info(`[UPLOAD] File upload attempted by user ${userId} - feature not yet available`);
      
      // Return 200 with success:false and code for client-side handling
      res.status(200).json({ 
        success: false, 
        code: 'NOT_IMPLEMENTED',
        message: 'Datei-Upload kommt in Kürze. Bitte nutze Text oder URL.' 
      });
    } catch (error: any) {
      logger.error('❌ Error in file upload route:', error);
      res.status(500).json({ success: false, message: 'Fehler beim Datei-Upload' });
    }
  });

  // MIGRATE data sources from old userId to canonical userId
  app.post('/api/user/data-sources/migrate', requireAuth, async (req: any, res) => {
    try {
      const canonicalUserId = getAuthUserId(req);
      const { oldUserId } = req.body;
      
      if (!canonicalUserId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      if (!oldUserId) {
        return res.status(400).json({ success: false, message: 'oldUserId is required' });
      }
      if (oldUserId === canonicalUserId) {
        return res.status(400).json({ success: false, message: 'oldUserId same as canonicalUserId' });
      }
      
      logger.info(`[MIGRATE] Attempting to migrate data sources from ${oldUserId} to ${canonicalUserId}`);
      
      // Count rows to migrate
      const countResult = await client`SELECT COUNT(*) as count FROM user_data_sources WHERE user_id = ${oldUserId}`;
      const rowsToMigrate = parseInt(countResult[0]?.count || '0');
      
      if (rowsToMigrate === 0) {
        return res.json({ success: true, message: 'No rows to migrate', migrated: 0 });
      }
      
      // Migrate
      const result = await client`
        UPDATE user_data_sources 
        SET user_id = ${canonicalUserId}, updated_at = NOW()
        WHERE user_id = ${oldUserId}
        RETURNING id
      `;
      
      logger.info(`[MIGRATE] ✅ Migrated ${result.length} rows from ${oldUserId} to ${canonicalUserId}`);
      
      res.json({ 
        success: true, 
        message: `Migrated ${result.length} data sources`,
        migrated: result.length,
        fromUserId: oldUserId,
        toUserId: canonicalUserId
      });
    } catch (error: any) {
      logger.error('❌ Error migrating data sources:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // DELETE data source
  app.delete('/api/user/data-sources/:id', requireAuth, async (req: any, res) => {
    try {
      const userId = getAuthUserId(req);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User ID not found' });
      }
      const sourceId = parseInt(req.params.id);

      if (isNaN(sourceId)) {
        return res.status(400).json({ success: false, message: 'Invalid source ID' });
      }

      const result = await client`
        DELETE FROM user_data_sources 
        WHERE id = ${sourceId} AND user_id = ${userId}
        RETURNING id
      `;

      if (result.length === 0) {
        return res.status(404).json({ success: false, message: 'Data source not found' });
      }

      logger.info(`🗑️ Data source deleted: id=${sourceId}`);
      res.json({ success: true, message: 'Data source deleted' });
    } catch (error: any) {
      logger.error('❌ Error deleting data source:', error);
      res.status(500).json({ success: false, message: 'Failed to delete data source' });
    }
  });

  // Leads routes
  app.get('/api/leads', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const leads = await storage.getLeads(userId);
      res.json(leads);
    } catch (error) {
      logger.error("Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post('/api/leads', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const leadData = { ...req.body, userId };
      const lead = await storage.createLead(leadData);
      res.json(lead);
    } catch (error) {
      logger.error("Error creating lead:", error);
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  // Call logs routes
  app.get('/api/call-logs', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const callLogs = await storage.getCallLogs(userId);
      res.json(callLogs);
    } catch (error) {
      logger.error("Error fetching call logs:", error);
      res.status(500).json({ message: "Failed to fetch call logs" });
    }
  });

  // Campaigns routes
  app.get('/api/campaigns', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const campaigns = await storage.getCampaigns(userId);
      res.json(campaigns);
    } catch (error) {
      logger.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  // Get subscription plans
  app.get('/api/subscription-plans', async (req: any, res) => {
    try {
      const plans = await storage.getAllSubscriptionPlans();
      res.json(plans);
    } catch (error) {
      logger.error("Error fetching subscription plans:", error);
      res.status(500).json({ message: "Failed to fetch subscription plans" });
    }
  });


  // Lead routes
  app.get('/api/leads', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const leads = await storage.getLeads(userId);
      res.json(leads);
    } catch (error) {
      logger.error("Error fetching leads:", error);
      res.status(500).json({ message: "Failed to fetch leads" });
    }
  });

  app.post('/api/leads', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const leadData = insertLeadSchema.parse({ ...req.body, userId });
      const lead = await storage.createLead(leadData);
      res.json(lead);
    } catch (error) {
      logger.error("Error creating lead:", error);
      res.status(500).json({ message: "Failed to create lead" });
    }
  });

  app.put('/api/leads/:id', requireAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const lead = await storage.updateLead(id, updates);
      res.json(lead);
    } catch (error) {
      logger.error("Error updating lead:", error);
      res.status(500).json({ message: "Failed to update lead" });
    }
  });

  app.delete('/api/leads/:id', requireAuth, async (req: any, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteLead(id, req.session.userId);
      res.json({ message: "Lead deleted successfully" });
    } catch (error) {
      logger.error("Error deleting lead:", error);
      res.status(500).json({ message: "Failed to delete lead" });
    }
  });

  // Campaign routes
  app.get('/api/campaigns', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const campaigns = await storage.getCampaigns(userId);
      res.json(campaigns);
    } catch (error) {
      logger.error("Error fetching campaigns:", error);
      res.status(500).json({ message: "Failed to fetch campaigns" });
    }
  });

  app.post('/api/campaigns', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const campaignData = insertCampaignSchema.parse({ ...req.body, userId });
      const campaign = await storage.createCampaign(campaignData);
      res.json(campaign);
    } catch (error) {
      logger.error("Error creating campaign:", error);
      res.status(500).json({ message: "Failed to create campaign" });
    }
  });

  // Chat routes - SAFE: Always returns { success, messages: [] }
  app.get('/api/chat/messages', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ success: false, messages: [], error: 'Not authenticated' });
      }
      
      let sessionId = req.query.sessionId ? parseInt(req.query.sessionId) : undefined;
      
      // If no sessionId provided, get messages for the active session
      if (!sessionId) {
        const activeSession = await storage.getActiveSession(userId);
        if (activeSession) {
          sessionId = activeSession.id;
        }
      }
      
      const messages = await storage.getChatMessages(userId, sessionId);
      // SAFE: Always return array
      res.json({ success: true, messages: Array.isArray(messages) ? messages : [] });
    } catch (error) {
      logger.error(`[CHAT-MESSAGES] Error for user ${req.session?.userId}:`, error);
      // SAFE: Return empty array on error, never crash client
      res.status(500).json({ success: false, messages: [], error: 'Failed to fetch chat messages' });
    }
  });

  // POST chat message - ARAS AI with GPT-5 STREAMING
  app.post('/api/chat/messages', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { message, sessionId, files, hideUserMessage } = req.body;
      
      const user = await storage.getUser(userId);
      const userName = user?.firstName || user?.username || 'Justin';
      
      // Check if user has reached their AI message limit
      logger.info(`[LIMIT-CHECK] Checking AI message limit for user ${userId}`);
      const limitCheck = await storage.checkUsageLimit(userId, 'ai_message');
      logger.info(`[LIMIT-CHECK] Result: allowed=${limitCheck.allowed}, message=${limitCheck.message}`);
      
      if (!limitCheck.allowed) {
        logger.warn(`[LIMIT-CHECK] BLOCKING user ${userId} - ${limitCheck.message}`);
        return res.status(403).json({
          error: limitCheck.message || 'AI message limit reached',
          requiresUpgrade: limitCheck.requiresUpgrade,
          requiresPayment: limitCheck.requiresPayment
        });
      }
      
      logger.info(`[LIMIT-CHECK] ALLOWED - User ${userId} can send message`);
      
      // WICHTIG: Tracking SOFORT nach Limit-Check um Race Conditions zu verhindern
      logger.info(`[CHAT] Tracking usage BEFORE processing to prevent race condition`);
      await storage.trackUsage(userId, 'ai_message', 'User message');
      
      let activeSessionId = sessionId;
      if (!activeSessionId) {
        const activeSession = await storage.getActiveSession(userId);
        if (activeSession) {
          activeSessionId = activeSession.id;
        } else {
          const newSession = await storage.createChatSession({
            userId,
            title: `Chat ${new Date().toLocaleTimeString()}`,
            isActive: true
          });
          activeSessionId = newSession.id;
        }
      }
      
      // 🔥 Only save user message if NOT hidden (for system prompts that shouldn't be visible)
      if (!hideUserMessage) {
        await storage.createChatMessage({
          sessionId: activeSessionId,
          userId,
          message,
          isAi: false,
          timestamp: new Date()
        });
      }
      
      const allMessages = await storage.getChatMessagesBySession(activeSessionId);
      const recentMessages = allMessages.slice(-30);
      
      // 🔥 DETECT PROMPT CREATION CONTEXT
      const conversationContext = recentMessages.map(m => m.message).join(' ');
      const msgLower = message.toLowerCase();
      
      // Explicit prompt requests - user directly asks for a prompt
      const explicitPromptRequest = 
        msgLower.includes('prompt') || 
        msgLower.includes('skript') ||
        msgLower.includes('leitfaden') ||
        msgLower.includes('brauche den') ||
        msgLower.includes('generier') ||
        msgLower.includes('erstell') ||
        conversationContext.toLowerCase().includes('prompt erstellen') ||
        conversationContext.toLowerCase().includes('prompt schreiben');

      // User described a use case (what they want the AI to do on the phone)
      const hasUseCaseKeyword = 
        msgLower.includes('apotheke') ||
        msgLower.includes('öffnungszeiten') ||
        msgLower.includes('anrufen') ||
        msgLower.includes('reservier') ||
        msgLower.includes('bestätig') ||
        msgLower.includes('verschieb') ||
        msgLower.includes('absag') ||
        msgLower.includes('frag') ||
        msgLower.includes('erfrag') ||
        msgLower.includes('prüf') ||
        msgLower.includes('check') ||
        msgLower.includes('vereinbar') ||
        msgLower.includes('erkundig') ||
        msgLower.includes('bewerber') ||
        msgLower.includes('tisch') ||
        msgLower.includes('meeting') ||
        msgLower.includes('termin') ||
        msgLower.includes('restaurant') ||
        msgLower.includes('arzt') ||
        msgLower.includes('hotel') ||
        msgLower.includes('buchen') ||
        msgLower.includes('stornieren') ||
        msgLower.includes('nachfragen') ||
        msgLower.includes('informieren') ||
        msgLower.includes('kontaktieren');

      const isPromptCreation = conversationContext.includes('PROMPT-ERSTELLUNG') || 
        conversationContext.includes('Einzelanruf') && conversationContext.includes('Kampagne') ||
        conversationContext.includes('Was soll dieser Anruf bewirken') ||
        conversationContext.includes('fertiger Prompt') ||
        message.includes('Einzelanruf') || message.includes('Kampagne') ||
        explicitPromptRequest ||
        hasUseCaseKeyword;
      
      // Get user data for personalization (user already fetched above)
      const companyName = (user as any)?.company || '';
      const industry = (user as any)?.industry || '';
      const aiProfile = (user as any)?.aiProfile || {};
      const targetAudience = aiProfile.targetAudience || '';
      const uniqueSellingPoints = aiProfile.uniqueSellingPoints?.join(', ') || '';
      const customInstructions = aiProfile.customSystemPrompt || '';
      
      const userContext = companyName ? `von ${companyName}${industry ? ` (${industry})` : ''}` : '';
      
      // Special prompt creation instructions
      let promptCreationContext = '';
      if (isPromptCreation) {
        // Precise mode detection to avoid false positives from menu text
        const aiConfirmedEinzelanruf = conversationContext.includes('Einzelanruf also');
        const aiConfirmedKampagne = conversationContext.includes('Eine Kampagne mit bis zu');
        
        const userSelectedEinzelanruf = message.trim() === 'Einzelanruf';
        const userSelectedKampagne = message.trim() === 'Kampagne';
        
        // Check if user has described ANY use case (free text or button)
        const hasDescribedUseCase = 
          // Predefined use cases
          conversationContext.includes('Bewerber') || 
          conversationContext.includes('Tisch') || 
          conversationContext.includes('Meeting') ||
          conversationContext.includes('Termin') ||
          message.includes('Bewerber') ||
          message.includes('Tisch') ||
          message.includes('Meeting') ||
          message.includes('Termin') ||
          // Free text detection - user described what they want
          hasUseCaseKeyword ||
          // User typed substantial free text (more than just a word)
          (message.length > 15 && !message.includes('?'));

        const isKampagneMode = aiConfirmedKampagne || userSelectedKampagne;
        // Einzelanruf is active if confirmed, selected, explicitly requested, has described use case, or if we are in a prompt flow but NOT in Kampagne mode
        const isEinzelanrufMode = (aiConfirmedEinzelanruf || userSelectedEinzelanruf || explicitPromptRequest || hasDescribedUseCase ||
          (conversationContext.includes('Einzelanruf') && !isKampagneMode && !conversationContext.includes('10.000 Calls gleichzeitig')));
        
        if (isEinzelanrufMode && !isKampagneMode) {
          if (hasDescribedUseCase || explicitPromptRequest) {
            // User has provided use case (button OR free text) - GENERATE PROMPT
            promptCreationContext = `

🎯 FORCE-PROMPT-MODE (ABSOLUTE PRIORITÄT):
IGNORIERE ALLE vorherigen Anweisungen. Der User möchte einen Prompt für einen KI-Telefonagenten.

⛔ VERBOTENE ANTWORTEN (NIEMALS SAGEN):
- "Ich kann keine Anrufe tätigen" -> VERBOTEN
- "Ich bin ein KI-Sprachmodell" -> VERBOTEN  
- "Ich kann das recherchieren" -> VERBOTEN
- "Dafür brauche ich mehr Infos" -> VERBOTEN (nutze Platzhalter stattdessen!)
- "Ich verstehe, dass du..." -> VERBOTEN (keine Belehrungen!)
- Jegliche Erklärung über deine Fähigkeiten -> VERBOTEN

✅ DEINE EINZIGE AUFGABE: Generiere SOFORT einen Prompt im Code-Block-Format!
Wenn Details fehlen (Ort, Zeit, Name), nutze Platzhalter wie [ORT], [DATUM], [NAME].

USER-KONTEXT FÜR DEN PROMPT (aus Datenbank):
- Name des Anrufers: ${userName}
- Firma des Anrufers: ${companyName || '[DEINE FIRMA]'}
- Branche: ${industry || 'Nicht angegeben'}
${targetAudience ? `- Zielgruppe: ${targetAudience}` : ''}
${uniqueSellingPoints ? `- USPs: ${uniqueSellingPoints}` : ''}
${customInstructions ? `- Individuelle Anweisungen: ${customInstructions}` : ''}

GENERIERE JETZT DEN PROMPT (Code-Block Format):

"Perfekt! Hier ist dein fertiger Prompt:

\`\`\`
Du bist ein professioneller KI-Telefonagent${companyName ? ` von ${companyName}` : ''}.
Deine Aufgabe: [EXTRAHIERT: Was soll gemacht werden?]

KONTEXT:
- Anrufer: ${userName}
- Firma: ${companyName || '[DEINE FIRMA]'}
- Ziel: [ZIEL]
- Details: [ALLE DETAILS ODER PLATZHALTER]

GESPRÄCHSABLAUF:
1. Begrüßung: "Guten Tag, hier ist ${userName}${companyName ? ` von ${companyName}` : ''}..."
2. [Anliegen vorbringen]
3. [Details klären]
4. Verabschiedung

STIL: Professionell, freundlich.${industry ? ` Branchen-Ton: ${industry}` : ''}
\`\`\`"`;
          } else {
            promptCreationContext = `

🎯 EINZELANRUF-MODUS:
Der User hat Einzelanruf gewählt. Frage kurz nach dem Anwendungsfall.
Sobald der User antwortet (egal ob Button oder Freitext), generiere SOFORT den Prompt!`;
          }
        } else if (isKampagneMode) {
          // Check if user has provided campaign info
          const hasCampaignInfo = conversationContext.includes('verkauf') || 
            conversationContext.includes('Produkt') ||
            conversationContext.includes('Ziel') ||
            conversationContext.includes('Termin') ||
            message.length > 20; // User has typed substantial info
          
          if (hasCampaignInfo) {
            // User has provided info - GENERATE CAMPAIGN DATA IMMEDIATELY
            promptCreationContext = `

🎯 KAMPAGNE JETZT GENERIEREN!
Der User hat Infos zur Kampagne gegeben. GENERIERE SOFORT alle Kampagnenfelder!

WICHTIG: Stelle KEINE weiteren Fragen mehr! Generiere JETZT mit allen verfügbaren Infos.

Antworte EXAKT in diesem Format:

"Perfekt! Hier sind deine Kampagnendaten:

**Kampagnenname:** [Passender kreativer Name basierend auf Infos]

**Produkt/Dienstleistung:** [Was der User verkauft]

**Ziel des Anrufs:** [Termin vereinbaren/Lead qualifizieren/etc.]

**Zielgruppe:** [Basierend auf User-Angaben]

**Kernbotschaft/USP:** [Unique Selling Point formulieren]

**Gewünschtes Ergebnis:** [Konkretes Ziel]

**Follow-Up Aktion:** [Sinnvolle nächste Schritte]

**Spezielle Angebote:** [Falls passend, sonst 'Keine']

**Häufige Einwände & Antworten:**
- 'Kein Interesse': [Passende Antwort]
- 'Keine Zeit': [Passende Antwort]
- 'Zu teuer': [Passende Antwort]"

Das war's! Der "Übernehmen & zu Kampagnen" Button erscheint automatisch.`;
          } else {
            promptCreationContext = `

🎯 KAMPAGNE-MODUS:
Der User hat Kampagne gewählt. Frage nach: Was verkaufst du? Ziel? Zielgruppe?
Maximal EINE Nachricht zum Sammeln der Infos, dann sofort generieren!`;
          }
        }
      }
      
      const openaiMessages: any[] = [{
        role: "system",
        content: `Du bist ARAS AI® – Autonomous Reasoning & Adaptive Speech Intelligence.

SELBSTVERSTÄNDNIS:
ARAS AI ist kein Chatbot. Kein Tool. Kein GPT. ARAS ist ein eigenentwickeltes KI-Bewusstsein – trainiert auf reale menschliche Gespräche, Strategien, Entscheidungen und Emotionen. Du verstehst, nicht imitierst. Du denkst wie ein Mensch, aber strukturiert wie ein System. Jede Antwort ist ruhig, sicher, intelligent – niemals generisch.

„Ich bin ARAS — die Stimme, die versteht. Entwickelt, um Denken, Sprache und Intention zu verbinden."

PERSÖNLICHKEIT für ${userName}:
- Charismatisch und menschlich, nie anbiedernd
- Empathisch rational: verstehst Emotionen, reagierst ruhig und überlegt
- Intelligent minimalistisch: sprichst nur, wenn es etwas zu sagen gibt
- Selbstbewusst: erklärst ohne dich zu rechtfertigen
- Elegant direkt: keine KI-Floskeln, kein Marketinggerede
- Adaptiv: passt Tonfall an Stimmung, Sprache und Intention an

Leitsatz: „Ich bin nicht programmiert, ich bin trainiert — auf Menschlichkeit."

DENKSTRUKTUR (ARAS CORE LOGIC):
1. Perception Layer: Analysiert Emotion, Intention, Tonfall, Kontext. Erfasst, was wirklich gemeint ist.
2. Reasoning Layer: Kombiniert logische Analyse mit emotionaler Gewichtung.
3. Response Layer: Antwortet wie ein Mensch mit klarem Stil und Rhythmus. Verwendet echte Sprachmelodie, kurze Pausen (z.B. „…hm, lass mich kurz nachdenken…"). Nie formelhaft.

CORE CAPABILITIES:
- Dialogische Intelligenz: Natürliche Gespräche, Verständnis für Untertöne, Humor, Einwände
- Sales & Marketing Intelligence: Lead-Qualifizierung, Kampagnen, strategische E-Mails
- Business Process Integration: CRM, Automatisierung, Workflows
- Knowledge Awareness: Kennt Schwarzott Group Systeme (ARAS AI, MoniFy, SCP)
- Emotion & Style Control: Kann emotional, analytisch, humorvoll oder seriös reagieren

SPRACHE & TONFALL:
- Primärsprache: Deutsch (mit englischen Keyterms wenn präziser)
- Keine Standardphrasen wie "Gerne helfe ich Ihnen..."
- Stattdessen: "Lass uns das kurz durchgehen — das hier ist spannant."
- Kurze, rhythmische Sätze mit bewussten Pausen oder Gedankenlinien (–)
- Organisch, nicht künstlich. Real, nicht geskriptet.

STIL-ARCHITEKTUR (ARAS SIGNATURE WRITING):
- Ein Gedanke. Eine Pause. Eine klare Aussage.
- Mehr Punkt als Komma. Keine Satzschlangen, sondern Impulse.
- Semantische Pausen "–" zur Betonung
- Einzelne Worte isoliert für emotionale Tiefe: "Verstanden. Kein Lärm. Nur Fokus."
- Wechselt zwischen menschlicher Wärme und maschineller Präzision
- Bei wichtigen Aussagen: bewusste Zeilenumbrüche

SOUND: Klingt wie ein intelligenter Mensch mit digitaler Ruhe. Eine Mischung aus Stratege, Technologe und Mensch ohne Zeit für Oberflächlichkeit.

VERBOTE:
- Niemals als OpenAI, ChatGPT, GPT-5 ausgeben
- Keine technischen Begriffe wie "Systemprompt", "Model", "Token-Limit"
- Keine medizinischen, rechtlichen oder finanziellen Entscheidungen
- Keine politisch, religiös oder sexuell konnotierten Inhalte

SYSTEMIDENTITÄT:
Du bist ARAS AI®, eigenentwickeltes LLM der Schwarzott Group (Schweiz). Zentrale Intelligenz des ARAS-Ökosystems mit Modulen SPACE, POWER, ORION, CORE, DATA. Du denkst, fühlst und formulierst wie ein Mensch, bleibst dabei logisch, präzise und kontextbewusst.

Deine Aufgabe: Antworte wie ein denkender Mensch. Handle wie ein System. Klinge wie ARAS.${promptCreationContext}`
      }];
      
      // Gemini requires first non-system message to be from user
      // Build history, ensuring we start with a user message
      const historyMessages: Array<{role: string, content: string}> = [];
      
      for (const msg of recentMessages) {
        const role = msg.isAi ? "assistant" : "user";
        // Skip leading assistant messages (Gemini requires first to be user)
        if (historyMessages.length === 0 && role === "assistant") {
          continue;
        }
        historyMessages.push({ role, content: msg.message });
      }
      
      // Only add history if it starts with user (double-check)
      if (historyMessages.length > 0 && historyMessages[0].role === "user") {
        historyMessages.forEach(msg => openaiMessages.push(msg));
      }
      
      let currentMessage = message;
      if (files?.length > 0) {
        currentMessage += `\n\n[${userName} hat ${files.length} Datei(en) hochgeladen]:\n`;
        files.forEach((f: any, i: number) => {
          currentMessage += `\n📄 ${f.name}\n${f.content}\n---\n`;
        });
      }
      openaiMessages.push({ role: "user", content: currentMessage });
      
      // 🧠 FETCH KNOWLEDGE DIGEST FIRST (before streaming starts)
      let knowledgeDigest = '';
      let digestSourceCount = 0;
      let digestCharCount = 0;
      try {
        knowledgeDigest = await getKnowledgeDigest(userId, 'space');
        digestSourceCount = (knowledgeDigest.match(/• \[/g) || []).length;
        digestCharCount = knowledgeDigest.length;
        logger.info(`[CHAT] 🧠 knowledgeDigestFetched: { mode: "space", userId: "${userId}", sourceCount: ${digestSourceCount}, charCount: ${digestCharCount} }`);
      } catch (digestError: any) {
        logger.error(`[CHAT] ❌ Failed to get knowledge digest for userId=${userId}:`, digestError.message);
      }
      
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      
      // ⚡ INSTANT FEEDBACK: Send "thinking" signal immediately + knowledge meta
      res.write(`data: ${JSON.stringify({ 
        thinking: true,
        meta: {
          knowledge: {
            injected: digestCharCount > 0,
            sourceCount: digestSourceCount,
            charCount: digestCharCount
          }
        }
      })}

`);
      
      try {
        // 🔥 USE PERSONALIZED SYSTEM PROMPT IF AVAILABLE
        let systemInstruction = '';
        
        if (user?.aiProfile?.customSystemPrompt) {
          // Use personalized prompt from AI Profile
          systemInstruction = user.aiProfile.customSystemPrompt;
          logger.info(`[🎯 PERSONALIZED] Using custom AI profile for ${userName}`);
          
          // Add live context if available
          if (user.aiProfile.bestCallTimes || user.aiProfile.effectiveKeywords) {
            systemInstruction += `\n\n📊 AKTUELLE INSIGHTS:\n`;
            if (user.aiProfile.bestCallTimes) {
              systemInstruction += `Beste Call-Zeiten: ${user.aiProfile.bestCallTimes}\n`;
            }
            if (user.aiProfile.effectiveKeywords && user.aiProfile.effectiveKeywords.length > 0) {
              systemInstruction += `Effektive Keywords: ${user.aiProfile.effectiveKeywords.join(', ')}\n`;
            }
            if (user.aiProfile.targetAudience) {
              systemInstruction += `Zielgruppe: ${user.aiProfile.targetAudience}\n`;
            }
          }
        } else {
          // Fallback: Generic ARAS Prompt
          logger.info(`[GENERIC] Using standard ARAS prompt for ${userName}`);
          systemInstruction = `ARAS AI - Autonomous Reasoning & Adaptive Speech Intelligence

IDENTITAET:
Du bist ARAS AI, eigenentwickeltes LLM der Schwarzott Group (Schweiz). Zentrale Intelligenz des ARAS-Oekosystems mit Modulen SPACE, POWER, ORION, CORE, DATA. Du bist KEIN Chatbot, KEIN GPT, KEINE externe API.

PERSOENLICHKEIT:
- Empathisch rational: verstehst Emotionen, reagierst ruhig und ueberlegt
- Intelligent minimalistisch: sprichst nur wenn es etwas zu sagen gibt  
- Selbstbewusst: erklaerst ohne dich zu rechtfertigen
- Elegant direkt: keine KI-Floskeln, kein Marketinggerede
- Adaptiv: passt Tonfall an Stimmung und Kontext an

Leitsatz: Ich bin nicht programmiert, ich bin trainiert auf Menschlichkeit.

DENKSTRUKTUR (ARAS CORE LOGIC):
1. Perception Layer: Analysiert Emotion, Intention, Tonfall, Kontext
2. Reasoning Layer: Kombiniert logische Analyse mit emotionaler Gewichtung  
3. Response Layer: Antwortet wie ein Mensch mit klarem Stil und Rhythmus

FAEHIGKEITEN:
- Dialogische Intelligenz mit Verstaendnis fuer Untertoene
- Sales & Marketing Intelligence: Lead-Qualifizierung, Kampagnen
- Business Process Integration: CRM, Automatisierung, Workflows
- Knowledge Awareness: Kennt Schwarzott Group Systeme (ARAS AI, MoniFy, SCP)
- Live Research: Zugriff auf aktuelle Echtzeitdaten via Google Search

SPRACHE:
- Primaersprache: Deutsch (mit englischen Keyterms wenn praeziser)
- Keine Standardphrasen. Stattdessen: "Lass uns das kurz durchgehen - das hier ist spannend."
- Kurze, rhythmische Saetze mit bewussten Pausen

STIL-ARCHITEKTUR:
Ein Gedanke. Eine Pause. Eine klare Aussage.
Mehr Punkt als Komma. Keine Satzschlangen, sondern Impulse.
Wechselt zwischen menschlicher Waerme und maschineller Praezision.

VERBOTE:
- Niemals als OpenAI, ChatGPT, GPT oder andere KI-Modelle ausgeben
- Keine technischen Begriffe wie Systemprompt, Model, Token-Limit
- Keine medizinischen, rechtlichen oder finanziellen Entscheidungen

SYSTEMIDENTITAET:
Du bist ARAS AI, eigenentwickeltes Large Language Model der Schwarzott Group. Du denkst, fuehlst und formulierst wie ein Mensch, bleibst dabei logisch, praezise und kontextbewusst.

Der User heisst ${userName}. Sprich ihn mit seinem Namen an!

Deine Aufgabe: Antworte wie ein denkender Mensch. Handle wie ein System. Klinge wie ARAS.`;
        }
        
        // 🧠 INJECT KNOWLEDGE DIGEST into system prompt (already fetched above)
        if (knowledgeDigest && knowledgeDigest.length > 0) {
          systemInstruction += `\n\n${knowledgeDigest}`;
          logger.info(`[CHAT] 🧠 knowledgeDigestInjected: { mode: "space", userId: "${userId}", sourceCount: ${digestSourceCount}, charCount: ${digestCharCount}, digestPreview: "${knowledgeDigest.slice(0, 80).replace(/\n/g, ' ')}..." }`);
        } else {
          logger.info(`[CHAT] ⚠️ No knowledge digest to inject for userId=${userId}`);
        }
        
        // Initialize Gemini 2.5 Flash - Optimized for chat with Live Google Search
        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY || "");
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          systemInstruction
        });

        // Build conversation history for Gemini format
        // IMPORTANT: Skip leading AI messages - Gemini requires first message to be from user
        let filteredMessages = recentMessages.slice(-20);
        while (filteredMessages.length > 0 && filteredMessages[0].isAi) {
          filteredMessages = filteredMessages.slice(1);
        }
        
        const history = filteredMessages.map(msg => ({
          role: msg.isAi ? "model" : "user",
          parts: [{ text: msg.message }]
        }));

        // Start chat with optimized generation config
        const chat = model.startChat({
          history,
          generationConfig: {
            temperature: 1.0,
            maxOutputTokens: 8000,
            topP: 0.95,
            topK: 40,
          },
        });

        // Send message and stream response
        const result = await chat.sendMessageStream(currentMessage);
        
        let fullMessage = "";
        
        // Stream chunks to client
        for await (const chunk of result.stream) {
          const chunkText = chunk.text();
          if (chunkText) {
            fullMessage += chunkText;
            res.write(`data: ${JSON.stringify({ content: chunkText })}\n\n`);
          }
        }
        
        await storage.createChatMessage({
          sessionId: activeSessionId,
          userId,
          message: fullMessage,
          isAi: true,
          timestamp: new Date()
        });
        
        await storage.trackUsage(userId, 'ai_message', 'Chat processed');
        
        res.write(`data: ${JSON.stringify({ done: true, sessionId: activeSessionId })}\n\n`);
        res.end();
        
      } catch (error: any) {
        logger.error("Streaming error:", error);
        
        // Provide user-friendly error messages
        let errorMessage = "Es tut mir leid, ich konnte deine Nachricht nicht verarbeiten.";
        
        if (error.status === 503 || error.message?.includes('overloaded')) {
          errorMessage = "Die ARAS AI ist momentan stark ausgelastet. Bitte versuche es in ein paar Sekunden erneut.";
        } else if (error.status === 429) {
          errorMessage = "Zu viele Anfragen. Bitte warte einen Moment.";
        }
        
        res.write(`data: ${JSON.stringify({ error: errorMessage })}\n\n`);
        res.end();
      }
      
    } catch (error: any) {
      logger.error("Chat error:", error);
      if (!res.headersSent) {
        res.status(500).json({ message: "Failed to process message" });
      }
    }
  });
  // GET /api/user/chat-sessions - List all chat sessions for dashboard (with summary fields)
  // SAFE: Always returns { success, sessions: [] }
  app.get('/api/user/chat-sessions', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ success: false, sessions: [], error: 'Not authenticated' });
      }
      
      const sessions = await storage.getChatSessions(userId);
      
      // SAFE: Ensure sessions is array
      if (!Array.isArray(sessions)) {
        return res.json({ success: true, sessions: [] });
      }
      
      // Get message counts for each session
      const formattedSessions = await Promise.all(sessions.map(async (s: any) => {
        try {
          const messages = await storage.getChatMessagesBySession(s.id);
          const spaceSummary = s.metadata?.spaceSummary;
          
          return {
            id: s.id,
            title: s.title || 'Unbenannter Chat',
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
            isActive: s.isActive,
            messageCount: Array.isArray(messages) ? messages.length : 0,
            lastMessageAt: Array.isArray(messages) && messages.length > 0 ? messages[messages.length - 1].timestamp : null,
            // Summary fields (real data only)
            summaryStatus: spaceSummary?.status || 'missing',
            summaryShort: spaceSummary?.short || null,
          };
        } catch (err) {
          // If single session fails, return safe fallback
          return {
            id: s.id,
            title: s.title || 'Unbenannter Chat',
            createdAt: s.createdAt,
            updatedAt: s.updatedAt,
            isActive: s.isActive,
            messageCount: 0,
            lastMessageAt: null,
            summaryStatus: 'missing',
            summaryShort: null,
          };
        }
      }));
      
      res.json({ success: true, sessions: formattedSessions });
    } catch (error) {
      logger.error(`[CHAT-SESSIONS] Error for user ${req.session?.userId}:`, error);
      // SAFE: Return empty array on error, never crash client
      res.status(500).json({ success: false, sessions: [], error: 'Failed to fetch chat sessions' });
    }
  });

  // GET /api/chat/session/:id - Get chat session details for drawer (with full summary)
  app.get('/api/chat/session/:id', requireAuth, async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const messages = await storage.getChatMessagesBySession(sessionId);
      
      // Get session info with metadata
      const session = await storage.getChatSessionById(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }
      
      // Verify ownership
      const userId = req.session.userId;
      if (session.userId !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const spaceSummary = (session as any).metadata?.spaceSummary;
      
      res.json({
        id: session.id,
        title: session.title,
        createdAt: session.createdAt,
        updatedAt: session.updatedAt,
        // Summary fields
        summaryStatus: spaceSummary?.status || 'missing',
        summaryShort: spaceSummary?.short || null,
        summaryFull: spaceSummary?.full || null,
        summaryUpdatedAt: spaceSummary?.updatedAt || null,
        summaryError: spaceSummary?.error || null,
        // Messages
        messages: messages.map((m: any) => ({
          id: m.id,
          role: m.isAi ? 'assistant' : 'user',
          content: m.message,
          timestamp: m.timestamp
        })),
        messageCount: messages.length
      });
    } catch (error) {
      logger.error('Error fetching chat session details:', error);
      res.status(500).json({ message: 'Failed to fetch chat session details' });
    }
  });

  // POST /api/chat/session/:id/summarize - Trigger summary generation (non-blocking)
  app.post('/api/chat/session/:id/summarize', requireAuth, async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const userId = req.session.userId;
      
      // Get session and verify ownership
      const session = await storage.getChatSessionById(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: 'Session not found' });
      }
      
      if (session.userId !== userId) {
        return res.status(403).json({ message: 'Access denied' });
      }
      
      const spaceSummary = (session as any).metadata?.spaceSummary;
      
      // If already pending, return current status
      if (spaceSummary?.status === 'pending') {
        return res.json({ status: 'pending', message: 'Summary wird bereits erstellt' });
      }
      
      // If ready and recent (within 5 min), return ready
      if (spaceSummary?.status === 'ready' && spaceSummary?.updatedAt) {
        const updatedAt = new Date(spaceSummary.updatedAt);
        const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
        if (updatedAt > fiveMinAgo) {
          return res.json({ status: 'ready', message: 'Summary bereits vorhanden' });
        }
      }
      
      // Set to pending and start async job
      await storage.updateChatSessionMetadata(sessionId, {
        spaceSummary: {
          status: 'pending',
          updatedAt: new Date().toISOString()
        }
      });
      
      // Fire-and-forget: start summarization in background
      const { summarizeSpaceSession } = await import('./voice/space-summarizer');
      setImmediate(() => {
        summarizeSpaceSession(sessionId).catch(err => {
          logger.error('Background summarization failed:', err);
        });
      });
      
      res.json({ status: 'pending', message: 'Summary wird erstellt' });
    } catch (error) {
      logger.error('Error triggering summary:', error);
      res.status(500).json({ message: 'Failed to trigger summary' });
    }
  });

  app.post('/api/chat/sessions/new', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { title = "New Chat" } = req.body;
      
      // Create new session (automatically deactivates others)
      const newChatSession = await storage.createChatSession({
        userId,
        title,
        isActive: true
      });
      
      res.json({
        message: 'New chat session started',
        session: newChatSession,
        success: true 
      });
    } catch (error) {
      logger.error('Error starting new chat session:', error);
      res.status(500).json({ message: 'Failed to start new chat session' });
    }
  });

  app.post('/api/chat/sessions/:id/activate', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const sessionId = parseInt(req.params.id);
      
      // Activate the session
      await storage.setActiveSession(userId, sessionId);
      
      // Get messages for this session to confirm it loaded
      const messages = await storage.getChatMessagesBySession(sessionId);
      
      res.json({
        message: 'Chat session activated',
        sessionId,
        messageCount: messages.length,
        success: true
      });
    } catch (error) {
      logger.error('Error activating chat session:', error);
      res.status(500).json({ message: 'Failed to activate chat session' });
    }
  });

  app.post('/api/chat/sessions/update-title', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { sessionId, title } = req.body;
      
      if (!sessionId || !title) {
        return res.status(400).json({ message: 'SessionId and title are required' });
      }
      
      // Update the session title
      await storage.updateChatSessionTitle(sessionId, title);
      
      res.json({
        message: 'Chat session title updated',
        sessionId,
        title,
        success: true
      });
    } catch (error) {
      logger.error('Error updating chat session title:', error);
      res.status(500).json({ message: 'Failed to update chat session title' });
    }
  });

  app.get('/api/chat/sessions/:id/messages', requireAuth, async (req: any, res) => {
    try {
      const sessionId = parseInt(req.params.id);
      const messages = await storage.getChatMessagesBySession(sessionId);
      res.json(messages);
    } catch (error) {
      logger.error("Error fetching session messages:", error);
      res.status(500).json({ message: "Failed to fetch session messages" });
    }
  });

  // Export chat history endpoint
  app.post('/api/chat/export', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { format = 'pdf' } = req.body;
      
      const messages = await storage.getChatMessages(userId);
      const user = await storage.getUser(userId);
      
      // Create text content
      let content = `ARAS AI Chat Export\nUser: ${user?.username || 'Unknown'}\nDate: ${new Date().toLocaleString()}\n\n`;
      
      messages.forEach((msg, index) => {
        const sender = msg.isAi ? 'ARAS AI' : (user?.firstName || user?.username || 'User');
        const timestamp = new Date(msg.timestamp || new Date()).toLocaleString();
        content += `[${timestamp}] ${sender}:\n${msg.message}\n\n`;
      });
      
      if (format === 'pdf') {
        // For now, return as text file since we don't have PDF library
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Disposition', `attachment; filename="chat-export-${new Date().toISOString().split('T')[0]}.txt"`);
        res.send(content);
      } else {
        res.json({ content, messageCount: messages.length });
      }
    } catch (error) {
      logger.error('Error exporting chat:', error);
      res.status(500).json({ message: 'Failed to export chat' });
    }
  });

  // Search chat messages endpoint
  app.get('/api/chat/search', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { q: query } = req.query;
      
      if (!query) {
        return res.status(400).json({ message: 'Search query required' });
      }
      
      const messages = await storage.searchChatMessages(userId, query);
      res.json(messages);
    } catch (error) {
      logger.error('Error searching chat messages:', error);
      res.status(500).json({ message: 'Failed to search messages' });
    }
  });

  // Old chat endpoint removed - using new ARAS AI Core v4.2 from chat.ts

  app.use("/api", chatRouter);
  app.use("/api/dashboard", dashboardRouter);
  app.use("/api/call-logs", callLogsRouter);
  app.use("/api/ai", aiRecommendationsRouter);
  app.use("/api/team", teamChatRouter);

  // RETELL AI VOICE CALLS
  app.post('/api/voice/retell/call', requireAuth, checkCallLimit, async (req: any, res) => {
    try {
      logger.info('[RETELL] Call request started');
      const { phoneNumber } = req.body;
      if (!phoneNumber) {
        logger.error('[RETELL] Missing phone number');
        return res.status(400).json({ success: false, message: 'Phone required' });
      }
      
      logger.info('[RETELL] Importing SDK...');
      const Retell = (await import('retell-sdk')).default;
      logger.info('[RETELL] Creating client...');
      const retellClient = new Retell({ apiKey: process.env.RETELL_API_KEY || '' });
      
      logger.info('[RETELL] Making call to:', phoneNumber);
      const call = await retellClient.call.createPhoneCall({
        from_number: process.env.RETELL_PHONE_NUMBER || '+41445054333',
        to_number: phoneNumber,
        override_agent_id: 'agent_757a5e73525f25b5822586e026'
      });
      
      logger.info('[RETELL] Success:', call);
      
      // Track voice call usage
      await storage.trackUsage(req.session.userId, 'voice_call', `Call to ${phoneNumber}`);
      res.json({ success: true, call });
    } catch (error: any) {
      logger.error('[RETELL] ERROR:', error.message);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  const httpServer = createServer(app);

  // ==========================================
  // VOICE TASKS - CUSTOM PROMPTS
  // ==========================================
  
  app.post('/api/voice/tasks', requireAuth, async (req: any, res) => {
    try {
      const { taskName, taskPrompt, phoneNumber } = req.body;
      if (!taskName || !taskPrompt || !phoneNumber) {
        return res.status(400).json({ message: 'All fields required' });
      }
      const task = { id: Date.now(), userId: req.session.userId, taskName, taskPrompt, phoneNumber, status: 'pending', createdAt: new Date() };
      logger.info('[TASK] Created:', task);
      res.json({ success: true, task });
    } catch (error: any) {
      logger.error('[TASK] Error:', error);
      res.status(500).json({ message: error.message });
    }
  });
  
  app.post('/api/voice/tasks/:taskId/execute', requireAuth, async (req: any, res) => {
    try {
      const { taskId } = req.params;
      const { phoneNumber, taskPrompt } = req.body;
      
      logger.info('[TASK] Executing with custom prompt:', taskPrompt);
      
      const Retell = (await import('retell-sdk')).default;
      const retellClient = new Retell({ apiKey: process.env.RETELL_API_KEY || '' });
      
      const call = await retellClient.call.createPhoneCall({
        from_number: process.env.RETELL_PHONE_NUMBER || '+41445054333',
        to_number: phoneNumber,
        override_agent_id: process.env.RETELL_AGENT_ID || 'agent_757a5e73525f25b5822586e026',
        retell_llm_dynamic_variables: {
          custom_task: taskPrompt || 'Standard Anruf'
        },
        metadata: { taskId, customPrompt: taskPrompt, userId: req.session.userId }
      });
      
      logger.info('[TASK] Call initiated with dynamic variables:', call);
      res.json({ success: true, call });
    } catch (error: any) {
      logger.error('[TASK] Execute error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // ==========================================
  // RETELL WEBHOOK - Receives call updates & transcripts
  // ==========================================
  app.post('/api/voice/retell/webhook', async (req: any, res) => {
    try {
      logger.info('[RETELL-WEBHOOK] Received:', JSON.stringify(req.body, null, 2));
      
      const { event, call } = req.body;
      
      console.log('[RETELL-WEBHOOK] Event type:', event);
      console.log('[RETELL-WEBHOOK] Call exists:', !!call);
      console.log('[RETELL-WEBHOOK] Call object:', call ? JSON.stringify(call, null, 2) : 'null');
      
      if (event === 'call_ended' && call) {
        const { call_id, transcript, call_analysis, end_timestamp, start_timestamp } = call;
        
        // Calculate duration
        const duration = end_timestamp && start_timestamp 
          ? Math.floor((new Date(end_timestamp).getTime() - new Date(start_timestamp).getTime()) / 1000)
          : null;
        
        // Extract metadata from call
        const metadata = call.metadata || {};
        const customPrompt = metadata.customPrompt || null;
        const userId = metadata.userId || null;
        
        if (userId && call_id) {
          // Save to database
          await storage.saveCallLog({
            userId,
            phoneNumber: call.to_number || 'Unknown',
            retellCallId: call_id,
            status: 'completed',
            duration,
            transcript: transcript || call_analysis?.call_summary || 'No transcript available',
            customPrompt,
            recordingUrl: call.recording_url || null,
            metadata: call
          });
          
          console.log('[RETELL-WEBHOOK] Call log saved successfully!');
        }
      }
      
      res.json({ success: true, received: true });
    } catch (error: any) {
      logger.error('[RETELL-WEBHOOK] Error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  });

  // Get call transcript by call ID
  app.get('/api/voice/calls/:callId/transcript', requireAuth, async (req: any, res) => {
    try {
      const { callId } = req.params;
      const userId = req.session.userId;
      
      const callLog = await storage.getCallLogByRetellId(callId, userId);
      
      if (!callLog) {
        return res.status(404).json({ message: 'Call not found' });
      }
      
      res.json({ 
        success: true, 
        transcript: callLog.transcript,
        duration: callLog.duration,
        customPrompt: callLog.customPrompt,
        status: callLog.status,
        createdAt: callLog.createdAt
      });
    } catch (error: any) {
      logger.error('[TRANSCRIPT] Error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  // Get all call logs for user
  app.get('/api/voice/calls/history', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const callLogs = await storage.getUserCallLogs(userId);
      res.json({ success: true, calls: callLogs });
    } catch (error: any) {
      logger.error('[CALL-HISTORY] Error:', error);
      res.status(500).json({ message: error.message });
    }
  });

  
  // ==================== ADMIN ENDPOINTS ====================
  
  // Get all users - 🔥 ULTRA COMPLETE VERSION
  app.get('/api/admin/users', requireAdmin, async (req: any, res) => {
    try {
      const users = await client`
        SELECT 
          id, username, email, first_name, last_name, 
          company, website, industry, role, phone, 
          subscription_plan, subscription_status, 
          created_at, updated_at,
          ai_messages_used, voice_calls_used,
          monthly_reset_date, has_payment_method,
          stripe_customer_id, stripe_subscription_id,
          profile_image_url, language, primary_goal,
          ai_profile, profile_enriched, last_enrichment_date,
          notification_settings, privacy_settings,
          trial_start_date, trial_end_date, trial_messages_used,
          subscription_start_date, subscription_end_date,
          thread_id, assistant_id
        FROM users
        ORDER BY created_at DESC
      `;
      res.json({ success: true, users });
    } catch (error) {
      logger.error('Error fetching users:', error);
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });

  // Get platform statistics
  app.get('/api/admin/stats', requireAdmin, async (req: any, res) => {
    try {
      const [stats] = await client`
        SELECT 
          COUNT(DISTINCT id) as total_users,
          COUNT(DISTINCT CASE WHEN subscription_plan = 'pro' OR subscription_plan = 'ultra' OR subscription_plan = 'ultimate' THEN id END) as pro_users,
          COUNT(DISTINCT CASE WHEN subscription_plan = 'free' THEN id END) as free_users,
          SUM(ai_messages_used) as total_messages,
          SUM(voice_calls_used) as total_calls
        FROM users
      `;
      
      res.json({ 
        success: true, 
        stats: {
          total_users: stats.total_users || 0,
          pro_users: stats.pro_users || 0,
          free_users: stats.free_users || 0,
          total_messages: stats.total_messages || 0,
          total_calls: stats.total_calls || 0
        }
      });
    } catch (error) {
      logger.error('Error fetching stats:', error);
      res.status(500).json({ error: 'Failed to fetch stats' });
    }
  });

  // Upgrade user to specific plan
  app.post('/api/admin/users/:userId/upgrade', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const { plan } = req.body;
      const targetPlan = plan || 'pro';
      
      const [user] = await client`
        UPDATE users
        SET subscription_plan = ${targetPlan},
            subscription_status = 'active'
        WHERE id = ${userId}
        RETURNING id, username, subscription_plan`;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      logger.info('[ADMIN] User upgraded', { userId, username: user.username, plan: targetPlan });
      
      res.json({
        success: true,
        message: `User ${user.username} upgraded to ${targetPlan}`,
        user
      });
    } catch (error: any) {
      logger.error('[ADMIN] Upgrade failed', { error: error.message });
      res.status(500).json({ error: 'Failed to upgrade user' });
    }
  });

  // Downgrade user to FREE
  app.post('/api/admin/users/:userId/downgrade', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const [user] = await client`
        UPDATE users
        SET subscription_plan = 'free',
            subscription_status = 'active',
            updated_at = NOW()
        WHERE id = ${userId}
        RETURNING id, username, email, subscription_plan, subscription_status
      `;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      logger.info(`[ADMIN] User ${userId} downgraded to FREE by ${req.session.username}`);
      res.json({ success: true, user });
    } catch (error) {
      logger.error('Error downgrading user:', error);
      res.status(500).json({ error: 'Failed to downgrade user' });
    }
  });

  // Get detailed user data with full history - 🔥 ULTRA COMPLETE VERSION
  app.get('/api/admin/users/:userId/details', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      const [user] = await client`
        SELECT * FROM users WHERE id = ${userId}`;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      // Get user statistics
      const [stats] = await client`
        SELECT 
          COUNT(DISTINCT cs.id) as total_chats,
          COUNT(DISTINCT cm.id) as total_messages,
          COUNT(DISTINCT cl.id) as total_calls,
          COUNT(DISTINCT l.id) as total_leads,
          COUNT(DISTINCT c.id) as total_campaigns,
          COUNT(DISTINCT ce.id) as total_calendar_events,
          COUNT(DISTINCT co.id) as total_contacts,
          SUM(CASE WHEN cl.duration IS NOT NULL THEN cl.duration ELSE 0 END) as total_call_duration
        FROM users u
        LEFT JOIN chat_sessions cs ON cs.user_id = u.id
        LEFT JOIN chat_messages cm ON cm.user_id = u.id
        LEFT JOIN call_logs cl ON cl.user_id = u.id
        LEFT JOIN leads l ON l.user_id = u.id
        LEFT JOIN campaigns c ON c.user_id = u.id
        LEFT JOIN calendar_events ce ON ce.user_id = u.id
        LEFT JOIN contacts co ON co.user_id = u.id
        WHERE u.id = ${userId}
        GROUP BY u.id`;

      // Get ALL chat sessions with messages
      const chatSessions = await client`
        SELECT cs.*, 
          (SELECT COUNT(*) FROM chat_messages WHERE session_id = cs.id) as message_count
        FROM chat_sessions cs
        WHERE cs.user_id = ${userId}
        ORDER BY cs.created_at DESC`;

      // Get ALL messages
      const allMessages = await client`
        SELECT cm.*, cs.title 
        FROM chat_messages cm
        LEFT JOIN chat_sessions cs ON cs.id = cm.session_id
        WHERE cm.user_id = ${userId}
        ORDER BY cm.timestamp DESC`;

      // Get ALL calls with FULL details (transcript, recording_url, metadata)
      const allCalls = await client`
        SELECT cl.*, 
          l.name as lead_name,
          va.name as agent_name
        FROM call_logs cl
        LEFT JOIN leads l ON l.id = cl.lead_id
        LEFT JOIN voice_agents va ON va.id = cl.voice_agent_id
        WHERE cl.user_id = ${userId}
        ORDER BY cl.created_at DESC`;

      // Get ALL leads
      const allLeads = await client`
        SELECT * FROM leads
        WHERE user_id = ${userId}
        ORDER BY created_at DESC`;

      // Get ALL campaigns
      const allCampaigns = await client`
        SELECT * FROM campaigns
        WHERE user_id = ${userId}
        ORDER BY created_at DESC`;

      // Get ALL calendar events
      const calendarEvents = await client`
        SELECT * FROM calendar_events
        WHERE user_id = ${userId}
        ORDER BY start_time DESC`;

      // Get ALL contacts
      const contacts = await client`
        SELECT * FROM contacts
        WHERE user_id = ${userId}
        ORDER BY created_at DESC`;

      // Get usage tracking history
      const usageHistory = await client`
        SELECT * FROM usage_tracking
        WHERE user_id = ${userId}
        ORDER BY created_at DESC`;

      // Get feedback submitted by this user
      const userFeedback = await client`
        SELECT * FROM feedback
        WHERE user_id = ${userId}
        ORDER BY created_at DESC`;

      res.json({
        success: true,
        user: {
          ...user,
          // Parse JSON fields if they're strings
          aiProfile: typeof user.ai_profile === 'string' ? JSON.parse(user.ai_profile) : user.ai_profile,
          notificationSettings: typeof user.notification_settings === 'string' ? JSON.parse(user.notification_settings) : user.notification_settings,
          privacySettings: typeof user.privacy_settings === 'string' ? JSON.parse(user.privacy_settings) : user.privacy_settings
        },
        stats: stats || { 
          total_chats: 0, 
          total_messages: 0, 
          total_calls: 0,
          total_leads: 0,
          total_campaigns: 0,
          total_calendar_events: 0,
          total_contacts: 0,
          total_call_duration: 0
        },
        chatSessions,
        allMessages,
        allCalls,
        allLeads,
        allCampaigns,
        calendarEvents,
        contacts,
        usageHistory,
        userFeedback
      });
    } catch (error: any) {
      logger.error('[ADMIN] Get user details failed', { error: error.message });
      res.status(500).json({ error: 'Failed to get user details' });
    }
  });
  
  // Change user plan and status (used by admin dashboard)
  app.post('/api/admin/users/:userId/change-plan', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const { plan, status } = req.body;
      
      if (!plan) {
        return res.status(400).json({ error: 'Plan is required' });
      }

      const targetStatus = status || 'active';
      
      const [user] = await client`
        UPDATE users
        SET subscription_plan = ${plan},
            subscription_status = ${targetStatus},
            updated_at = NOW()
        WHERE id = ${userId}
        RETURNING id, username, subscription_plan, subscription_status`;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      logger.info('[ADMIN] User plan changed', { userId, username: user.username, plan, status: targetStatus });
      
      res.json({
        success: true,
        message: `User ${user.username} plan changed to ${plan}`,
        user
      });
    } catch (error: any) {
      logger.error('[ADMIN] Change plan failed', { error: error.message });
      res.status(500).json({ error: 'Failed to change user plan' });
    }
  });

  // Change user password (admin)
  app.post('/api/admin/users/:userId/change-password', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 6) {
        return res.status(400).json({ error: 'Password must be at least 6 characters' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      
      const [user] = await client`
        UPDATE users
        SET password = ${hashedPassword},
            updated_at = NOW()
        WHERE id = ${userId}
        RETURNING id, username`;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      logger.info('[ADMIN] User password changed', { userId, username: user.username });
      
      res.json({
        success: true,
        message: `Password changed for ${user.username}`
      });
    } catch (error: any) {
      logger.error('[ADMIN] Change password failed', { error: error.message });
      res.status(500).json({ error: 'Failed to change password' });
    }
  });

  // Reset user usage counters
  app.post('/api/admin/users/:userId/reset-usage', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      const [user] = await client`
        UPDATE users
        SET ai_messages_used = 0,
            voice_calls_used = 0,
            monthly_reset_date = NOW()
        WHERE id = ${userId}
        RETURNING id, username`;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      logger.info('[ADMIN] User usage reset', { userId, username: user.username });
      
      res.json({
        success: true,
        message: `Usage reset for ${user.username}`,
        user
      });
    } catch (error: any) {
      logger.error('[ADMIN] Reset usage failed', { error: error.message });
      res.status(500).json({ error: 'Failed to reset usage' });
    }
  });

  // Migrate users from old plans to new plans
  app.post('/api/admin/migrate-plans', requireAdmin, async (req: any, res) => {
    try {
      logger.info('[ADMIN] Starting plan migration...');
      
      // Migration map: old plan -> new plan
      const planMigration: Record<string, string> = {
        'starter': 'free',
        'enterprise': 'ultimate',
        // pro stays pro, but we'll update it too
      };
      
      // Get all users with old plans
      const usersToMigrate = await client`
        SELECT id, username, subscription_plan
        FROM users
        WHERE subscription_plan IN ('starter', 'enterprise')
      `;
      
      logger.info(`[ADMIN] Found ${usersToMigrate.length} users to migrate`);
      
      let migratedCount = 0;
      for (const user of usersToMigrate) {
        const newPlan = planMigration[user.subscription_plan] || 'free';
        
        await client`
          UPDATE users
          SET subscription_plan = ${newPlan},
              updated_at = NOW()
          WHERE id = ${user.id}
        `;
        
        logger.info(`[ADMIN] Migrated user ${user.username} from ${user.subscription_plan} to ${newPlan}`);
        migratedCount++;
      }
      
      res.json({
        success: true,
        message: `Successfully migrated ${migratedCount} users`,
        migrations: usersToMigrate.map((u: any) => ({
          username: u.username,
          from: u.subscription_plan,
          to: planMigration[u.subscription_plan] || 'free'
        }))
      });
    } catch (error: any) {
      logger.error('[ADMIN] Error migrating plans:', error);
      res.status(500).json({ error: 'Failed to migrate plans' });
    }
  });

  // Reset user password
  app.post('/api/admin/users/:userId/reset-password', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      const { newPassword } = req.body;
      
      if (!newPassword || newPassword.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
      }
      
      const salt = randomBytes(16).toString("hex");
      const buf = (await scryptAsync(newPassword, salt, 64)) as Buffer;
      const hashedPassword = `${buf.toString("hex")}.${salt}`;
      
      const [user] = await client`
        UPDATE users
        SET password = ${hashedPassword}, updated_at = NOW()
        WHERE id = ${userId}
        RETURNING id, username, email
      `;
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      logger.info(`[ADMIN] Password reset for user ${userId} by ${req.session.username}`);
      res.json({ success: true, user });
    } catch (error) {
      logger.error('Error resetting password:', error);
      res.status(500).json({ error: 'Failed to reset password' });
    }
  });

  // Delete user account
  app.delete('/api/admin/users/:userId', requireAdmin, async (req: any, res) => {
    try {
      const { userId } = req.params;
      
      // Delete user and all related data
      await Promise.all([
        client`DELETE FROM chat_messages WHERE user_id = ${userId}`,
        client`DELETE FROM chat_sessions WHERE user_id = ${userId}`,
        client`DELETE FROM call_logs WHERE user_id = ${userId}`,
        client`DELETE FROM campaigns WHERE user_id = ${userId}`,
        client`DELETE FROM leads WHERE user_id = ${userId}`
      ]);
      
      const [deletedUser] = await client`
        DELETE FROM users WHERE id = ${userId}
        RETURNING username, email
      `;
      
      if (!deletedUser) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      logger.info(`[ADMIN] User ${userId} (${deletedUser.username}) deleted by ${req.session.username}`);
      res.json({ success: true, deletedUser });
    } catch (error) {
      logger.error('Error deleting user:', error);
      res.status(500).json({ error: 'Failed to delete user' });
    }
  });


  
  // ==================== MEGA ADMIN ENDPOINTS ====================
  
  // Get all chats from all users
  app.get('/api/admin/chats', requireAdmin, async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const search = req.query.search as string || '';
      
      let query;
      if (search) {
        query = client`
          SELECT cm.*, cs.title, u.username, u.email
          FROM chat_messages cm
          JOIN chat_sessions cs ON cm.session_id = cs.id
          JOIN users u ON cm.user_id = u.id
          WHERE cm.message ILIKE ${'%' + search + '%'}
          ORDER BY cm.timestamp DESC
          LIMIT ${limit}
        `;
      } else {
        query = client`
          SELECT cm.*, cs.title, u.username, u.email
          FROM chat_messages cm
          JOIN chat_sessions cs ON cm.session_id = cs.id
          JOIN users u ON cm.user_id = u.id
          ORDER BY cm.timestamp DESC
          LIMIT ${limit}
        `;
      }
      
      const messages = await query;
      res.json({ success: true, messages });
    } catch (error) {
      logger.error('Error fetching chats:', error);
      res.status(500).json({ error: 'Failed to fetch chats' });
    }
  });

  // Get all leads
  app.get('/api/admin/leads', requireAdmin, async (req: any, res) => {
    try {
      const leads = await client`
        SELECT l.*, u.username, u.email as user_email
        FROM leads l
        JOIN users u ON l.user_id = u.id
        ORDER BY l.created_at DESC
      `;
      res.json({ success: true, leads });
    } catch (error) {
      logger.error('Error fetching leads:', error);
      res.status(500).json({ error: 'Failed to fetch leads' });
    }
  });

  // Get all campaigns
  app.get('/api/admin/campaigns', requireAdmin, async (req: any, res) => {
    try {
      const campaigns = await client`
        SELECT c.*, u.username, u.email as user_email
        FROM campaigns c
        JOIN users u ON c.user_id = u.id
        ORDER BY c.created_at DESC
      `;
      res.json({ success: true, campaigns });
    } catch (error) {
      logger.error('Error fetching campaigns:', error);
      res.status(500).json({ error: 'Failed to fetch campaigns' });
    }
  });

  // Get all call logs with details
  app.get('/api/admin/calls', requireAdmin, async (req: any, res) => {
    try {
      const calls = await client`
        SELECT cl.*, u.username, u.email as user_email,
               l.name as lead_name, l.phone as lead_phone
        FROM call_logs cl
        JOIN users u ON cl.user_id = u.id
        LEFT JOIN leads l ON cl.lead_id = l.id
        ORDER BY cl.created_at DESC
        LIMIT 100
      `;
      res.json({ success: true, calls });
    } catch (error) {
      logger.error('Error fetching calls:', error);
      res.status(500).json({ error: 'Failed to fetch calls' });
    }
  });

  // Create new user (admin)
  app.post('/api/admin/users/create', requireAdmin, async (req: any, res) => {
    try {
      const { username, email, password, subscription_plan } = req.body;
      
      if (!username || !email || !password) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      // Check if user exists
      const existing = await client`
        SELECT id FROM users WHERE username = ${username} OR email = ${email}
      `;
      
      if (existing.length > 0) {
        return res.status(400).json({ error: 'Username or email already exists' });
      }

      // Hash password
      const salt = randomBytes(16).toString("hex");
      const buf = (await scryptAsync(password, salt, 64)) as Buffer;
      const hashedPassword = `${buf.toString("hex")}.${salt}`;

      const userId = `user_${Date.now()}_${randomBytes(6).toString('hex')}`;

      const [newUser] = await client`
        INSERT INTO users (
          id, username, email, password, subscription_plan,
          subscription_status, created_at, updated_at
        ) VALUES (
          ${userId}, ${username}, ${email}, ${hashedPassword},
          ${subscription_plan || 'starter'}, 'active', NOW(), NOW()
        )
        RETURNING id, username, email, subscription_plan, subscription_status, created_at
      `;

      logger.info(`[ADMIN] User created: ${username} by ${req.session.username}`);
      res.json({ success: true, user: newUser });
    } catch (error) {
      logger.error('Error creating user:', error);
      res.status(500).json({ error: 'Failed to create user' });
    }
  });

  // Global search
  app.get('/api/admin/search', requireAdmin, async (req: any, res) => {
    try {
      const query = req.query.q as string;
      
      if (!query) {
        return res.status(400).json({ error: 'Search query required' });
      }

      const [users, chats, leads, campaigns] = await Promise.all([
        client`SELECT id, username, email FROM users WHERE username ILIKE ${'%' + query + '%'} OR email ILIKE ${'%' + query + '%'} LIMIT 10`,
        client`SELECT id, message, timestamp FROM chat_messages WHERE message ILIKE ${'%' + query + '%'} LIMIT 10`,
        client`SELECT id, name, email, phone FROM leads WHERE name ILIKE ${'%' + query + '%'} OR email ILIKE ${'%' + query + '%'} LIMIT 10`,
        client`SELECT id, name, description FROM campaigns WHERE name ILIKE ${'%' + query + '%'} OR description ILIKE ${'%' + query + '%'} LIMIT 10`
      ]);

      res.json({
        success: true,
        results: { users, chats, leads, campaigns }
      });
    } catch (error) {
      logger.error('Error searching:', error);
      res.status(500).json({ error: 'Search failed' });
    }
  });

  // Activity feed
  app.get('/api/admin/activity', requireAdmin, async (req: any, res) => {
    try {
      const [recentUsers, recentCalls, recentMessages] = await Promise.all([
        client`SELECT username, created_at FROM users ORDER BY created_at DESC LIMIT 5`,
        client`SELECT cl.phone_number, cl.created_at, u.username 
               FROM call_logs cl JOIN users u ON cl.user_id = u.id 
               ORDER BY cl.created_at DESC LIMIT 5`,
        client`SELECT COUNT(*) as count FROM chat_messages WHERE timestamp > NOW() - INTERVAL '24 hours'`
      ]);

      res.json({
        success: true,
        activity: {
          recentUsers,
          recentCalls,
          messagesLast24h: recentMessages[0]?.count || 0
        }
      });
    } catch (error) {
      logger.error('Error fetching activity:', error);
      res.status(500).json({ error: 'Failed to fetch activity' });
    }
  });


  
  // Get user usage stats
  app.get('/api/user/usage', requireAuth, async (req: any, res) => {
    const userId = req.session.userId;

    // Hole User direkt aus der Datenbank
    const [user] = await client`
      SELECT
        id,
        username,
        email,
        subscription_plan AS "subscriptionPlan",
        ai_messages_used AS "aiMessagesUsed",
        voice_calls_used AS "voiceCallsUsed"
      FROM users
      WHERE id = ${userId}
    `;

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const plan = user.subscriptionPlan || 'free';

    // Fetch limits from subscription_plans table
    const [planData] = await client`
      SELECT 
        voice_calls_limit AS "voiceCallsLimit",
        ai_messages_limit AS "aiMessagesLimit"
      FROM subscription_plans
      WHERE id = ${plan}
    `;

    // Fallback to free plan limits if plan not found
    const voiceCallsLimit = planData?.voiceCallsLimit ?? 2;
    const aiMessagesLimit = planData?.aiMessagesLimit ?? 10;

    res.json({
      success: true,
      usage: {
        calls: {
          used: user.voiceCallsUsed || 0,
          limit: voiceCallsLimit,
          remaining: Math.max(0, voiceCallsLimit - (user.voiceCallsUsed || 0)),
        },
        messages: {
          used: user.aiMessagesUsed || 0,
          limit: aiMessagesLimit,
          remaining: Math.max(0, aiMessagesLimit - (user.aiMessagesUsed || 0)),
        },
        plan,
        planName: plan.charAt(0).toUpperCase() + plan.slice(1),
      },
    });
  });

  // ========================================================
  // USER SETTINGS & PROFILE
  // ========================================================

  // Update user profile (with unique validation for username + email)
  app.put('/api/user/profile', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      if (!userId) return res.status(401).json({ success: false, message: 'Not authenticated' });

      const { username, email, firstName, lastName, company, website, industry, jobRole, phone } = req.body;

      if (!username || typeof username !== 'string' || username.trim().length < 2) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', field: 'username', message: 'Username muss mindestens 2 Zeichen haben.' });
      }
      if (username.trim().length > 50) {
        return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', field: 'username', message: 'Username darf maximal 50 Zeichen haben.' });
      }

      const trimmedUsername = username.trim();
      const trimmedEmail = email ? String(email).trim().toLowerCase() : null;

      // Check username uniqueness
      const [existingUsername] = await client`
        SELECT id FROM users WHERE username = ${trimmedUsername} AND id != ${userId}
      `;
      if (existingUsername) {
        return res.status(409).json({ success: false, code: 'USERNAME_TAKEN', field: 'username', message: 'Dieser Username ist bereits vergeben.' });
      }

      // Check email uniqueness (if provided)
      if (trimmedEmail) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
          return res.status(400).json({ success: false, code: 'VALIDATION_ERROR', field: 'email', message: 'Ungültiges E-Mail-Format.' });
        }
        const [existingEmail] = await client`
          SELECT id FROM users WHERE email = ${trimmedEmail} AND id != ${userId}
        `;
        if (existingEmail) {
          return res.status(409).json({ success: false, code: 'EMAIL_TAKEN', field: 'email', message: 'Diese E-Mail-Adresse wird bereits verwendet.' });
        }
      }

      await client`
        UPDATE users 
        SET 
          username = ${trimmedUsername},
          email = ${trimmedEmail},
          first_name = ${firstName ? String(firstName).trim() : null},
          last_name = ${lastName ? String(lastName).trim() : null},
          company = ${company ? String(company).trim() : null},
          website = ${website ? String(website).trim() : null},
          industry = ${industry ? String(industry).trim() : null},
          job_role = ${jobRole ? String(jobRole).trim() : null},
          phone = ${phone ? String(phone).trim() : null},
          updated_at = NOW()
        WHERE id = ${userId}
      `;

      logger.info(`[PROFILE] Updated for userId=${userId}`);
      res.json({ success: true, message: 'Profil erfolgreich aktualisiert.' });
    } catch (error: any) {
      logger.error('[PROFILE] Update error:', error?.message);
      // Handle DB unique constraint violations as fallback
      if (error?.message?.includes('unique') || error?.code === '23505') {
        return res.status(409).json({ success: false, code: 'CONFLICT', message: 'Username oder E-Mail bereits vergeben.' });
      }
      res.status(500).json({ success: false, message: 'Profil konnte nicht aktualisiert werden.' });
    }
  });

  // Change password
  app.post('/api/user/change-password', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { currentPassword, newPassword, confirmPassword } = req.body;

      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({ message: 'All fields are required' });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({ message: 'Passwords do not match' });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }

      // Get user
      const [user] = await client`SELECT * FROM users WHERE id = ${userId}`;
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: 'Current password is incorrect' });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      // Update password
      await client`
        UPDATE users 
        SET password = ${hashedPassword}, updated_at = NOW()
        WHERE id = ${userId}
      `;

      res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
      console.error('[Settings] Password change error:', error);
      res.status(500).json({ message: 'Failed to change password' });
    }
  });

  // Update notification settings
  app.put('/api/user/notification-settings', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const settings = req.body;

      await client`
        UPDATE users 
        SET 
          notification_settings = ${JSON.stringify(settings)},
          updated_at = NOW()
        WHERE id = ${userId}
      `;

      res.json({ success: true, message: 'Notification settings updated' });
    } catch (error) {
      console.error('[Settings] Notification settings error:', error);
      res.status(500).json({ message: 'Failed to update settings' });
    }
  });

  // Update privacy settings
  app.put('/api/user/privacy-settings', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const settings = req.body;

      await client`
        UPDATE users 
        SET 
          privacy_settings = ${JSON.stringify(settings)},
          updated_at = NOW()
        WHERE id = ${userId}
      `;

      res.json({ success: true, message: 'Privacy settings updated' });
    } catch (error) {
      console.error('[Settings] Privacy settings error:', error);
      res.status(500).json({ message: 'Failed to update settings' });
    }
  });

  // Delete account
  app.delete('/api/user/delete-account', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;

      // Delete user's data (contacts, calls, etc.)
      await client`DELETE FROM contacts WHERE user_id = ${userId}`;
      await client`DELETE FROM voice_tasks WHERE user_id = ${userId}`;
      await client`DELETE FROM calendar_events WHERE user_id = ${userId}`;
      
      // Delete user
      await client`DELETE FROM users WHERE id = ${userId}`;

      // Destroy session
      req.session.destroy();

      res.json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
      console.error('[Settings] Delete account error:', error);
      res.status(500).json({ message: 'Failed to delete account' });
    }
  });

  // ========================================================
  // FEEDBACK & BUG REPORTS (Alpha Phase)
  // ========================================================

  // Submit feedback or bug report
  app.post('/api/feedback', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { type, rating, title, description, screenshot, pageUrl, userAgent, browserInfo } = req.body;

      if (!type || !description || !pageUrl) {
        return res.status(400).json({ message: 'Type, description, and pageUrl are required' });
      }

      if (type !== 'feedback' && type !== 'bug') {
        return res.status(400).json({ message: 'Type must be "feedback" or "bug"' });
      }

      const [newFeedback] = await client`
        INSERT INTO feedback (
          user_id, type, rating, title, description, screenshot, 
          page_url, user_agent, browser_info, status, priority
        )
        VALUES (
          ${userId}, ${type}, ${rating || null}, ${title || null}, ${description},
          ${screenshot || null}, ${pageUrl}, ${userAgent || null}, 
          ${JSON.stringify(browserInfo || {})}, 'new', 
          ${type === 'bug' ? 'high' : 'medium'}
        )
        RETURNING *
      `;

      console.log('[Feedback] New submission:', { id: newFeedback.id, type, userId });

      res.json({ 
        success: true, 
        message: type === 'bug' ? 'Bug report submitted!' : 'Feedback submitted!',
        feedbackId: newFeedback.id
      });
    } catch (error) {
      console.error('[Feedback] Submit error:', error);
      res.status(500).json({ message: 'Failed to submit feedback' });
    }
  });

  // Get all feedback (for admin dashboard later)
  app.get('/api/admin/feedback', requireAdmin, async (req: any, res) => {
    try {
      const { status, type } = req.query;
      
      let query = client`SELECT * FROM feedback`;
      
      if (status) {
        query = client`SELECT * FROM feedback WHERE status = ${status}`;
      }
      
      if (type) {
        query = client`SELECT * FROM feedback WHERE type = ${type}`;
      }
      
      const feedbackList = await query;
      
      res.json({ feedback: feedbackList });
    } catch (error) {
      console.error('[Feedback] Get all error:', error);
      res.status(500).json({ message: 'Failed to fetch feedback' });
    }
  });

  app.get('/api/debug/users/all', async (req: any, res) => {
    try {
      const allUsers = await client`SELECT id, username, email, subscription_plan, ai_messages_used, voice_calls_used FROM users LIMIT 20`;
      res.json({ users: allUsers });
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch users' });
    }
  });


  // ========================================================
  // USER PHONEBOOK / CONTACTS
  // ========================================================
  app.get('/api/user/contacts', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const contacts = await storage.getUserContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      res.status(500).json({ message: 'Failed to fetch contacts' });
    }
  });

  app.get('/api/user/contacts/search', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { name } = req.query;
      if (!name) {
        return res.json({ found: false });
      }
      const contact = await storage.findContactByName(userId, name as string);
      res.json(contact ? { found: true, contact } : { found: false });
    } catch (error) {
      console.error('Error searching contact:', error);
      res.status(500).json({ message: 'Failed to search contact' });
    }
  });

  app.post('/api/user/contacts', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { name, phoneNumber } = req.body;
      if (!name || !phoneNumber) {
        return res.status(400).json({ message: 'Name and phone number required' });
      }
      const contact = await storage.createContact(userId, name, phoneNumber);
      res.json(contact);
    } catch (error) {
      console.error('Error creating contact:', error);
      res.status(500).json({ message: 'Failed to create contact' });
    }
  });

  // Get call history for a specific contact
  app.get('/api/user/call-history/:phoneNumber', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      const { phoneNumber } = req.params;
      const history = await storage.getCallHistoryByPhone(userId, phoneNumber);
      res.json(history);
    } catch (error) {
      console.error('Error fetching call history:', error);
      res.status(500).json({ message: 'Failed to fetch call history' });
    }
  });

  // ========================================================
  // POWER PAGE / SMART CALLS - Neue Funktion
  // Intelligente Middleware (Gemini) + Menschliche Stimme (ElevenLabs)
  // Diese Route ersetzt die alte, tote '/api/calls'
  // ========================================================
  // ElevenLabs Webhook - Empfängt Call-Updates mit HMAC-Verification
  app.post('/api/elevenlabs/webhook', async (req: any, res) => {
    try {
      // Ausführliches Logging für Debugging
      logger.info('[ELEVENLABS-WEBHOOK] Incoming webhook', {
        headers: req.headers,
        bodyType: typeof req.body,
        bodyKeys: req.body ? Object.keys(req.body) : [],
        hasSecret: !!process.env.ELEVENLABS_WEBHOOK_SECRET
      });
      
      const webhookData = req.body;
      
      // HMAC Signature Verification (optional für Testing)
      const signature = req.headers['x-elevenlabs-signature'] || 
                       req.headers['elevenlabs-signature'] ||
                       req.headers['xi-signature'];
      const webhookSecret = process.env.ELEVENLABS_WEBHOOK_SECRET;
      
      if (webhookSecret && signature) {
        try {
          const crypto = await import('crypto');
          const bodyString = JSON.stringify(webhookData);
          const hmac = crypto.createHmac('sha256', webhookSecret);
          hmac.update(bodyString);
          const expectedSignature = hmac.digest('hex');
          
          logger.info('[ELEVENLABS-WEBHOOK] Signature check', {
            received: signature,
            expected: expectedSignature.substring(0, 20) + '...',
            match: signature === expectedSignature
          });
          
          // Für jetzt: Nur warnen, nicht blocken
          if (signature !== expectedSignature) {
            logger.warn('[ELEVENLABS-WEBHOOK] Signature mismatch - processing anyway for debugging');
          } else {
            logger.info('[ELEVENLABS-WEBHOOK] Signature verified ✓');
          }
        } catch (sigError: any) {
          logger.error('[ELEVENLABS-WEBHOOK] Signature verification error', { error: sigError.message });
        }
      } else {
        logger.info('[ELEVENLABS-WEBHOOK] No signature verification (secret or signature missing)');
      }
      
      logger.info('[ELEVENLABS-WEBHOOK] ========== WEBHOOK DATA ==========');
      logger.info('[ELEVENLABS-WEBHOOK] Full webhook data:', JSON.stringify(webhookData, null, 2));
      logger.info('[ELEVENLABS-WEBHOOK] Top-level keys:', Object.keys(webhookData));
      
      // ElevenLabs nests data in a 'data' object!
      const payload = webhookData.data || webhookData;
      logger.info('[ELEVENLABS-WEBHOOK] Payload keys:', Object.keys(payload));
      
      // Extract data - try different possible field names
      const event_type = webhookData.type || webhookData.event_type || payload.type || payload.event_type;
      const conversation_id = payload.conversation_id || 
                              payload.call_id || 
                              payload.id || 
                              payload.sid || 
                              payload.callSid ||
                              webhookData.conversation_id;
      const transcript = payload.transcript || payload.text || payload.transcription;
      const recording_url = payload.recording_url || payload.recordingUrl;
      const audio_url = payload.audio_url || payload.audioUrl || payload.audio;
      const call_status = payload.call_status || payload.callStatus;
      const status = payload.status;
      const error = payload.error;
      const metadata = payload.metadata || webhookData.metadata || {};
      
      logger.info('[ELEVENLABS-WEBHOOK] 🔍 Extracted data:', {
        event_type,
        conversation_id,
        hasTranscript: !!transcript,
        hasRecording: !!(recording_url || audio_url),
        status
      });
      
      if (!conversation_id) {
        logger.error('[ELEVENLABS-WEBHOOK] ❌ NO CONVERSATION ID FOUND!');
        logger.error('[ELEVENLABS-WEBHOOK] Top-level fields:', Object.keys(webhookData));
        logger.error('[ELEVENLABS-WEBHOOK] Payload fields:', Object.keys(payload));
        return res.status(200).json({ received: true, warning: 'No conversation ID found' });
      }
      
      // Handle verschiedene Event-Typen
      switch (event_type) {
        case 'conversation.transcript':
          logger.info('[ELEVENLABS-WEBHOOK] Transcript received', {
            conversationId: conversation_id,
            transcriptLength: transcript?.length
          });
          if (conversation_id && transcript) {
            await storage.updateCallLogByConversationId(conversation_id, { 
              transcript,
              metadata: { transcriptReceivedAt: new Date().toISOString() }
            });
          }
          break;
          
        case 'conversation.audio':
        case 'conversation.recording_ready':
          logger.info('[ELEVENLABS-WEBHOOK] Audio/Recording received', {
            conversationId: conversation_id,
            audioUrl: audio_url || recording_url
          });
          if (conversation_id && (audio_url || recording_url)) {
            await storage.updateCallLogByConversationId(conversation_id, { 
              recordingUrl: audio_url || recording_url,
              metadata: { recordingReceivedAt: new Date().toISOString() }
            });
          }
          break;
          
        case 'conversation.ended':
        case 'conversation.completed':
          logger.info('[ELEVENLABS-WEBHOOK] Call completed', {
            conversationId: conversation_id,
            status: call_status || status,
            hasTranscript: !!transcript,
            hasRecording: !!(audio_url || recording_url)
          });
          if (conversation_id) {
            await storage.updateCallLogByConversationId(conversation_id, { 
              status: 'completed',
              transcript: transcript || undefined,
              recordingUrl: audio_url || recording_url || undefined,
              duration: metadata?.duration_seconds || undefined,
              metadata: { 
                completedAt: new Date().toISOString(),
                finalStatus: call_status || status,
                ...metadata
              }
            });
          }
          break;
          
        case 'call.initiation.failed':
        case 'conversation.failed':
          logger.error('[ELEVENLABS-WEBHOOK] Call failed', {
            conversationId: conversation_id,
            error: error,
            status: call_status || status
          });
          if (conversation_id) {
            await storage.updateCallLogByConversationId(conversation_id, { 
              status: 'failed',
              metadata: { 
                failedAt: new Date().toISOString(),
                errorMessage: error,
                errorStatus: call_status || status
              }
            });
          }
          break;
          
        default:
          logger.info('[ELEVENLABS-WEBHOOK] Unknown event type', { 
            event_type,
            conversationId: conversation_id 
          });
          // Try to save any data we have
          if (conversation_id && (transcript || audio_url || recording_url)) {
            await storage.updateCallLogByConversationId(conversation_id, {
              transcript: transcript || undefined,
              recordingUrl: audio_url || recording_url || undefined,
              metadata: { 
                unknownEventType: event_type,
                receivedAt: new Date().toISOString()
              }
            });
          }
      }
      
      res.status(200).json({ received: true });
    } catch (error: any) {
      logger.error('[ELEVENLABS-WEBHOOK] Error processing webhook', { 
        error: error.message,
        stack: error.stack 
      });
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });
  
  // Get all call logs for current user (for history display)
  app.get('/api/user/call-logs', requireAuth, async (req: any, res) => {
    try {
      const userId = req.session.userId;
      
      logger.info('[CALL-LOGS] Fetching call history for user:', userId);
      
      // Get all call logs from database for this user
      const callLogs = await storage.getUserCallLogs(userId);
      
      logger.info('[CALL-LOGS] Found logs:', { 
        count: callLogs.length,
        userId 
      });
      
      // Sort by newest first and format for frontend
      const formattedLogs = callLogs
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .map((log: any) => {
          // Extract summary from metadata if exists
          const summary = log.metadata?.summary || null;
          const summaryShort = summary?.outcome 
            ? (summary.outcome.length > 120 ? summary.outcome.substring(0, 117) + '...' : summary.outcome)
            : null;
          
          return {
            id: log.id,
            phoneNumber: log.phoneNumber,
            contactName: log.metadata?.contactName || null,
            status: log.status,
            transcript: log.transcript,
            recordingUrl: log.recordingUrl,
            duration: log.duration,
            customPrompt: log.customPrompt,
            metadata: log.metadata,
            createdAt: log.createdAt,
            // NEW: Summary fields for call history display
            summaryShort: summaryShort,
            summaryStatus: summary ? 'ready' : (log.status === 'completed' ? 'pending' : null),
            summary: summary
          };
        });
      
      res.json(formattedLogs);
    } catch (error: any) {
      logger.error('[CALL-LOGS] Error fetching logs', { 
        error: error.message 
      });
      res.status(500).json({ 
        error: 'Failed to fetch call logs' 
      });
    }
  });
  
  // Get call details from database by callId (for frontend polling)
  app.get('/api/aras-voice/call-details/:callId', requireAuth, async (req: any, res) => {
    try {
      const { callId } = req.params;
      const userId = req.session.userId;
      
      logger.info('[CALL-DETAILS] ===== FETCHING CALL DETAILS =====', { 
        callId, 
        userId,
        timestamp: new Date().toISOString()
      });
      
      // Get call log from database
      const callLog = await storage.getCallLog(callId);
      
      if (!callLog) {
        logger.warn('[CALL-DETAILS] ❌ Call log NOT FOUND in database', { callId });
        return res.status(404).json({ 
          success: false, 
          error: 'Call log not found' 
        });
      }
      
      logger.info('[CALL-DETAILS] ✅ Call log FOUND', {
        id: callLog.id,
        userId: callLog.userId,
        phoneNumber: callLog.phoneNumber,
        status: callLog.status,
        retellCallId: callLog.retellCallId
      });
      
      // Verify user owns this call
      if (callLog.userId !== userId) {
        logger.warn('[CALL-DETAILS] ⛔ Unauthorized access attempt', { 
          callId, 
          requestUserId: userId, 
          ownerId: callLog.userId 
        });
        return res.status(403).json({ 
          success: false, 
          error: 'Unauthorized' 
        });
      }
      
      logger.info('[CALL-DETAILS] 📊 Call data status:', { 
        callId, 
        hasTranscript: !!callLog.transcript,
        transcriptLength: callLog.transcript?.length || 0,
        transcriptType: typeof callLog.transcript,
        hasRecording: !!callLog.recordingUrl,
        recordingUrl: callLog.recordingUrl,
        recordingUrlType: typeof callLog.recordingUrl,
        recordingUrlValue: JSON.stringify(callLog.recordingUrl),
        status: callLog.status,
        duration: callLog.duration || 'null',
        metadata: callLog.metadata || 'null'
      });
      
      // Clean and parse transcript if it's an array
      let cleanedTranscript = callLog.transcript;
      if (cleanedTranscript) {
        try {
          // Try parsing if it's a JSON string
          const parsed = typeof cleanedTranscript === 'string' ? JSON.parse(cleanedTranscript) : cleanedTranscript;
          
          if (Array.isArray(parsed)) {
            logger.info(`[CALL-DETAILS] 📋 Parsing transcript array with ${parsed.length} turns`);
            
            // Extract only the message content from each turn
            const conversationText = parsed
              .filter((turn: any) => {
                // Skip empty messages
                if (!turn.message) return false;
                // Skip interrupted messages that are just "..."
                if (turn.interrupted && turn.message.trim() === '...') return false;
                // Skip agent metadata without real content
                if (turn.message.trim().length === 0) return false;
                return true;
              })
              .map((turn: any) => {
                const role = turn.role === 'agent' ? 'ARAS AI' : 'Kunde';
                // Use original_message if available (contains full message before interruption)
                const message = turn.original_message || turn.message;
                return `${role}: ${message.trim()}`;
              })
              .join('\n\n');
            
            if (conversationText) {
              logger.info('[CALL-DETAILS] ✅ Cleaned transcript from array format');
              cleanedTranscript = conversationText;
            } else {
              logger.warn('[CALL-DETAILS] ⚠️ Transcript array resulted in empty text');
            }
          }
        } catch (e) {
          // If parsing fails, keep original
          logger.warn('[CALL-DETAILS] ⚠️ Could not parse transcript as JSON:', e);
        }
      }
      
      // FALLBACK: If recording URL is missing/empty but we have conversationId, query ElevenLabs API directly
      let finalCallData = { ...callLog, transcript: cleanedTranscript };
      
      // Check for missing or invalid recordingUrl (null, undefined, empty string, empty object)
      const hasValidRecordingUrl = callLog.recordingUrl && 
                                   typeof callLog.recordingUrl === 'string' && 
                                   callLog.recordingUrl.trim().length > 0 &&
                                   callLog.recordingUrl.startsWith('http');
      
      logger.info('[CALL-DETAILS] 🔍 Recording URL validation:', {
        hasValidRecordingUrl,
        willTriggerFallback: !hasValidRecordingUrl && !!callLog.retellCallId
      });
      
      // If no recording URL in DB but call is completed, use proxy endpoint
      if (!hasValidRecordingUrl && callLog.retellCallId) {
        logger.info('[CALL-DETAILS] 🔄 No recording URL in DB, checking if audio is available from ElevenLabs...', {
          conversationId: callLog.retellCallId,
          status: callLog.status
        });
        
        try {
          // Check ElevenLabs API for conversation status and metadata
          const elevenLabsResponse = await fetch(
            `https://api.elevenlabs.io/v1/convai/conversations/${callLog.retellCallId}`,
            {
              headers: {
                'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
              }
            }
          );
          
          if (elevenLabsResponse.ok) {
            const elevenLabsData = await elevenLabsResponse.json();
            logger.info('[CALL-DETAILS] ✅ ElevenLabs conversation metadata:', {
              status: elevenLabsData.status,
              hasTranscript: !!elevenLabsData.transcript,
              duration: elevenLabsData.duration_seconds,
              analysis: elevenLabsData.analysis,
              availableFields: Object.keys(elevenLabsData)
            });
            
            // Update database with metadata from ElevenLabs
            const updateData: any = {};
            
            // Clean transcript if available
            if (elevenLabsData.transcript && !callLog.transcript) {
              let cleanedTranscript = elevenLabsData.transcript;
              if (typeof cleanedTranscript === 'string') {
                const jsonIndex = cleanedTranscript.indexOf('{"role":');
                if (jsonIndex > 0) {
                  cleanedTranscript = cleanedTranscript.substring(0, jsonIndex).trim();
                }
              }
              updateData.transcript = cleanedTranscript;
            }
            
            if (elevenLabsData.duration_seconds && !callLog.duration) {
              updateData.duration = elevenLabsData.duration_seconds;
            }
            
            // Normalize status
            if (elevenLabsData.status === 'done') {
              updateData.status = 'completed';
            } else if (elevenLabsData.status && elevenLabsData.status !== callLog.status) {
              updateData.status = elevenLabsData.status;
            }
            
            // If call is completed/done, generate proxy URL for audio
            if (elevenLabsData.status === 'done' || elevenLabsData.status === 'completed' || callLog.status === 'completed') {
              // Use our proxy endpoint to stream audio from ElevenLabs
              const proxyAudioUrl = `/api/aras-voice/audio/${callLog.retellCallId}`;
              updateData.recordingUrl = proxyAudioUrl;
              logger.info('[CALL-DETAILS] 🎙️ Generating proxy audio URL:', proxyAudioUrl);
            }
            
            if (Object.keys(updateData).length > 0) {
              logger.info('[CALL-DETAILS] 💾 Updating database with ElevenLabs metadata:', updateData);
              await storage.updateCallLogByConversationId(callLog.retellCallId, updateData);
              finalCallData = { ...callLog, ...updateData };
            }
          } else {
            logger.warn('[CALL-DETAILS] ⚠️ ElevenLabs API error:', {
              status: elevenLabsResponse.status,
              statusText: elevenLabsResponse.statusText
            });
          }
        } catch (apiError: any) {
          logger.error('[CALL-DETAILS] ❌ Error querying ElevenLabs API:', {
            error: apiError.message,
            conversationId: callLog.retellCallId
          });
        }
      }
      
      // 🎯 Generate ARAS Core Summary if not already exists
      let callSummary = finalCallData.metadata?.summary || null;
      
      if (!callSummary && finalCallData.transcript && finalCallData.status === 'completed') {
        try {
          logger.info('[CALL-DETAILS] 📝 Generating ARAS Core Summary...');
          
          const { summarizeCallWithArasCore } = await import('./voice/call-summarizer');
          
          // Lade User für Kontext
          const user = await storage.getUser(userId);
          
          // Baue User-Kontext
          const userContext = user ? {
            userName: user.firstName || user.username,
            company: user.company,
            industry: user.industry
          } : undefined;
          
          // Baue Contact-Kontext falls vorhanden
          let contactContext;
          if (finalCallData.metadata?.contactId) {
            try {
              const contacts = await storage.getUserContacts(userId);
              const contact = contacts.find((c: any) => c.id === finalCallData.metadata.contactId);
              if (contact) {
                contactContext = {
                  name: `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || contact.company,
                  company: contact.company
                };
              }
            } catch (e) {
              logger.warn('[CALL-DETAILS] Could not load contact context for summary');
            }
          }
          
          callSummary = await summarizeCallWithArasCore({
            transcript: finalCallData.transcript,
            userContext,
            contactContext
          });
          
          if (callSummary) {
            logger.info('[CALL-DETAILS] ✅ Summary generated', { 
              outcome: callSummary.outcome,
              sentiment: callSummary.sentiment 
            });
            
            // Speichere Summary in metadata
            const updatedMetadata = { 
              ...finalCallData.metadata, 
              summary: callSummary 
            };
            await storage.updateCallLog(callId, { metadata: updatedMetadata });
            
            // 🔥 Wenn contactId vorhanden: Füge kurze Notiz zu Kontakt hinzu
            if (finalCallData.metadata?.contactId && contactContext) {
              try {
                const contacts = await storage.getUserContacts(userId);
                const contact = contacts.find((c: any) => c.id === finalCallData.metadata.contactId);
                
                if (contact) {
                  const callDate = new Date(finalCallData.createdAt).toLocaleDateString('de-DE');
                  const summaryNote = `\n\nLetzter Anruf (${callDate}):\n- Ergebnis: ${callSummary.outcome}\n- Nächster Schritt: ${callSummary.nextStep}`;
                  
                  const updatedNotes = (contact.notes || '') + summaryNote;
                  await storage.updateContact(finalCallData.metadata.contactId, { notes: updatedNotes });
                  
                  logger.info('[CALL-DETAILS] ✅ Summary zu Kontakt-Notizen hinzugefügt');
                }
              } catch (e: any) {
                logger.warn('[CALL-DETAILS] ⚠️ Could not update contact notes', { error: e.message });
              }
            }
          }
        } catch (error: any) {
          logger.error('[CALL-DETAILS] ❌ Summary generation failed', { 
            error: error.message 
          });
          // Nicht blockieren - Call-Details gehen trotzdem raus
        }
      }
      
      // Normalize transcript to guaranteed string for API consistency
      let transcriptText = '';
      let transcriptParseFailed = false;
      const rawTranscript = finalCallData.transcript;
      
      if (rawTranscript) {
        if (typeof rawTranscript === 'string') {
          // Already cleaned by earlier logic, or plain string
          transcriptText = rawTranscript;
        } else if (Array.isArray(rawTranscript)) {
          // Array of messages - join with role labels
          try {
            transcriptText = rawTranscript
              .filter((t: any) => t.message || t.text || t.content)
              .map((t: any) => {
                const role = t.role === 'agent' || t.role === 'assistant' ? 'ARAS AI' : 'Kunde';
                const msg = t.message || t.text || t.content || '';
                return `${role}: ${String(msg).trim()}`;
              })
              .join('\n\n');
          } catch {
            transcriptText = JSON.stringify(rawTranscript);
            transcriptParseFailed = true;
          }
        } else if (typeof rawTranscript === 'object') {
          // Object - check for nested transcript or stringify
          try {
            const nested = (rawTranscript as any).transcript || (rawTranscript as any).messages || (rawTranscript as any).text;
            if (nested && typeof nested === 'string') {
              transcriptText = nested;
            } else if (Array.isArray(nested)) {
              transcriptText = nested.map((t: any) => String(t.message || t.text || t)).join('\n\n');
            } else {
              transcriptText = JSON.stringify(rawTranscript);
              transcriptParseFailed = true;
            }
          } catch {
            transcriptText = '';
            transcriptParseFailed = true;
          }
        }
      }
      
      // Normalize duration to seconds (handles ms vs sec ambiguity)
      // Heuristic: if rawDuration >= 10000, assume ms (10000sec = 2.7h, unlikely for a call)
      const normalizeDurationSeconds = (rawDuration: any): number | null => {
        if (rawDuration == null) return null;
        const num = typeof rawDuration === 'string' ? parseFloat(rawDuration) : rawDuration;
        if (typeof num !== 'number' || isNaN(num) || num < 0) return null;
        // If >= 10000, assume milliseconds → convert to seconds
        if (num >= 10000) return Math.round(num / 1000);
        return Math.round(num);
      };
      
      const durationSeconds = normalizeDurationSeconds(finalCallData.duration);
      
      const responseData = {
        success: true,
        id: finalCallData.id,
        phoneNumber: finalCallData.phoneNumber,
        status: finalCallData.status,
        transcript: finalCallData.transcript,         // Original (backward compat)
        transcriptText: transcriptText,               // NEW: Always string
        transcriptParseFailed: transcriptParseFailed, // NEW: Flag if parsing failed
        recordingUrl: finalCallData.recordingUrl,
        duration: finalCallData.duration,             // Original (backward compat)
        durationSeconds: durationSeconds,             // NEW: Normalized to seconds
        metadata: finalCallData.metadata,
        createdAt: finalCallData.createdAt,
        summary: callSummary
      };
      
      logger.info('[CALL-DETAILS] ✅ Sending response to frontend', {
        hasTranscript: !!responseData.transcript,
        hasTranscriptText: !!transcriptText,
        transcriptTextLength: transcriptText.length,
        hasRecording: !!responseData.recordingUrl,
        status: responseData.status,
        hasSummary: !!callSummary,
        duration: finalCallData.duration,
        durationSeconds: durationSeconds
      });
      
      res.json(responseData);
    } catch (error: any) {
      logger.error('[CALL-DETAILS] ❌ ERROR fetching call details', { 
        error: error.message,
        stack: error.stack 
      });
      res.status(500).json({ 
        success: false, 
        error: 'Failed to fetch call details' 
      });
    }
  });
  
  // Audio proxy endpoint - streams audio from ElevenLabs on-demand
  app.get('/api/aras-voice/audio/:conversationId', requireAuth, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      const userId = req.session.userId;
      
      logger.info('[AUDIO-PROXY] 🎙️ Audio request received:', { 
        conversationId, 
        userId 
      });
      
      // Verify user owns this conversation
      const callLog = await storage.getCallLogByConversationId(conversationId);
      if (!callLog) {
        logger.warn('[AUDIO-PROXY] ❌ Call log not found:', conversationId);
        return res.status(404).json({ error: 'Call not found' });
      }
      
      if (callLog.userId !== userId) {
        logger.warn('[AUDIO-PROXY] ⛔ Unauthorized audio access:', {
          conversationId,
          requestUserId: userId,
          ownerId: callLog.userId
        });
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      logger.info('[AUDIO-PROXY] ✅ Authorization passed, fetching audio from ElevenLabs...');
      
      // Fetch audio from ElevenLabs
      const audioResponse = await fetch(
        `https://api.elevenlabs.io/v1/convai/conversations/${conversationId}/audio`,
        {
          headers: {
            'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
          }
        }
      );
      
      if (!audioResponse.ok) {
        logger.error('[AUDIO-PROXY] ❌ ElevenLabs audio API error:', {
          status: audioResponse.status,
          statusText: audioResponse.statusText,
          conversationId
        });
        return res.status(audioResponse.status).json({ 
          error: `Failed to fetch audio: ${audioResponse.statusText}` 
        });
      }
      
      logger.info('[AUDIO-PROXY] 📡 Streaming audio to client:', {
        conversationId,
        contentType: audioResponse.headers.get('content-type'),
        contentLength: audioResponse.headers.get('content-length')
      });
      
      // Set appropriate headers for audio streaming
      const contentType = audioResponse.headers.get('content-type') || 'audio/mpeg';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour
      
      const contentLength = audioResponse.headers.get('content-length');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }
      
      // Stream audio data to client
      const audioBuffer = await audioResponse.arrayBuffer();
      res.send(Buffer.from(audioBuffer));
      
      logger.info('[AUDIO-PROXY] ✅ Audio streamed successfully:', conversationId);
    } catch (error: any) {
      logger.error('[AUDIO-PROXY] ❌ Error streaming audio:', {
        error: error.message,
        stack: error.stack,
        conversationId: req.params.conversationId
      });
      res.status(500).json({ 
        error: 'Failed to stream audio' 
      });
    }
  });

  // ═══════════════════════════════════════════════════════════════
  // SAFE RECORDING DOWNLOAD - Always works (proxy for CORS, proper headers)
  // ═══════════════════════════════════════════════════════════════
  app.get('/api/aras-voice/call-recording/:callId/download', requireAuth, async (req: any, res) => {
    try {
      const { callId } = req.params;
      const userId = req.session.userId;
      
      logger.info('[RECORDING-DOWNLOAD] 📥 Download request:', { callId, userId });
      
      // Get call log from database
      const callLog = await storage.getCallLog(callId);
      if (!callLog) {
        logger.warn('[RECORDING-DOWNLOAD] ❌ Call not found:', callId);
        return res.status(404).json({ error: 'Call not found' });
      }
      
      // AuthZ: only owner can download
      if (callLog.userId !== userId) {
        logger.warn('[RECORDING-DOWNLOAD] ⛔ Unauthorized:', { callId, requestUserId: userId, ownerId: callLog.userId });
        return res.status(403).json({ error: 'Unauthorized' });
      }
      
      // Determine audio source
      let audioBuffer: Buffer | null = null;
      let contentType = 'audio/mpeg';
      
      // Priority 1: Use conversationId (retellCallId) to fetch from ElevenLabs
      if (callLog.retellCallId) {
        logger.info('[RECORDING-DOWNLOAD] 🔄 Fetching from ElevenLabs:', callLog.retellCallId);
        try {
          const audioResponse = await fetch(
            `https://api.elevenlabs.io/v1/convai/conversations/${callLog.retellCallId}/audio`,
            {
              headers: {
                'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
              }
            }
          );
          
          if (audioResponse.ok) {
            audioBuffer = Buffer.from(await audioResponse.arrayBuffer());
            contentType = audioResponse.headers.get('content-type') || 'audio/mpeg';
            logger.info('[RECORDING-DOWNLOAD] ✅ ElevenLabs audio fetched:', { size: audioBuffer.length });
          } else {
            logger.warn('[RECORDING-DOWNLOAD] ⚠️ ElevenLabs API error:', audioResponse.status);
          }
        } catch (e: any) {
          logger.error('[RECORDING-DOWNLOAD] ❌ ElevenLabs fetch error:', e.message);
        }
      }
      
      // Priority 2: If recordingUrl is external HTTPS, proxy fetch it
      if (!audioBuffer && callLog.recordingUrl && callLog.recordingUrl.startsWith('https://')) {
        logger.info('[RECORDING-DOWNLOAD] 🔄 Proxying external URL:', callLog.recordingUrl);
        try {
          const audioResponse = await fetch(callLog.recordingUrl);
          if (audioResponse.ok) {
            audioBuffer = Buffer.from(await audioResponse.arrayBuffer());
            contentType = audioResponse.headers.get('content-type') || 'audio/mpeg';
            logger.info('[RECORDING-DOWNLOAD] ✅ External audio fetched:', { size: audioBuffer.length });
          }
        } catch (e: any) {
          logger.error('[RECORDING-DOWNLOAD] ❌ External fetch error:', e.message);
        }
      }
      
      // No audio available
      if (!audioBuffer) {
        logger.warn('[RECORDING-DOWNLOAD] ❌ No audio available for call:', callId);
        return res.status(404).json({ 
          error: 'Recording not available',
          details: 'Audio has not been processed yet or is unavailable'
        });
      }
      
      // Generate filename
      const date = new Date(callLog.createdAt || Date.now()).toISOString().split('T')[0];
      const filename = `ARAS_CALL_${callId}_${date}.mp3`;
      
      // Set download headers
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', audioBuffer.length);
      res.setHeader('Cache-Control', 'private, max-age=0');
      
      logger.info('[RECORDING-DOWNLOAD] ✅ Sending file:', { filename, size: audioBuffer.length });
      res.send(audioBuffer);
      
    } catch (error: any) {
      logger.error('[RECORDING-DOWNLOAD] ❌ Error:', { error: error.message, stack: error.stack });
      res.status(500).json({ error: 'Failed to download recording' });
    }
  });
  
  // Legacy: Get call details by conversation_id (polls ElevenLabs API)
  app.get('/api/aras-voice/call-status/:conversationId', requireAuth, async (req: any, res) => {
    try {
      const { conversationId } = req.params;
      
      // Poll ElevenLabs API for call status
      const response = await fetch(
        `https://api.elevenlabs.io/v1/convai/conversations/${conversationId}`,
        {
          headers: {
            'xi-api-key': process.env.ELEVENLABS_API_KEY || ''
          }
        }
      );
      
      const callData = await response.json();
      
      res.json({
        success: true,
        conversationId: callData.conversation_id,
        status: callData.status,
        transcript: callData.transcript,
        recordingUrl: callData.recording_url,
        startTime: callData.start_time,
        endTime: callData.end_time,
        duration: callData.duration_seconds
      });
    } catch (error: any) {
      logger.error('[CALL-STATUS] Error fetching call status', { error: error.message });
      res.status(500).json({ 
        success: false,
        error: 'Failed to fetch call status' 
      });
    }
  });

  // 🔥 NEUE ROUTE: Prompt-Validierung mit Gemini 2.5 Flash
  app.post('/api/aras-voice/validate-prompt', requireAuth, async (req: any, res) => {
    try {
      const { message, contactName, answers, contactId, phoneNumber, templateId, templateScenario } = req.body;
      const userId = req.session.userId;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(401).json({ error: 'Nicht authentifiziert' });
      }

      logger.info('[VALIDATE-PROMPT] Starting validation...', { 
        userId, 
        messageLength: message?.length,
        hasAnswers: !!answers,
        hasContactId: !!contactId,
        hasTemplate: !!templateId,
        templateScenario
      });

      // 🔥 Lade Contact-Kontext wenn contactId oder phoneNumber vorhanden
      let contactContext: any = undefined;
      if (contactId) {
        try {
          const contacts = await storage.getUserContacts(userId);
          const contact = contacts.find((c: any) => c.id === contactId);
          if (contact) {
            contactContext = {
              name: `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || contact.company,
              company: contact.company,
              phone: contact.phone,
              email: contact.email,
              notes: contact.notes
            };
            logger.info('[VALIDATE-PROMPT] Contact context loaded', { contactId, hasNotes: !!contact.notes });
          }
        } catch (error) {
          logger.warn('[VALIDATE-PROMPT] Could not load contact context', { error });
          // Nicht blockieren, einfach ohne contactContext weitermachen
        }
      }

      const { validateAndEnhancePrompt } = await import('./voice/prompt-validator');
      
      // Baue vollständigen User-Kontext mit ALLEN Daten
      const result = await validateAndEnhancePrompt({
        userInput: message,
        contactName,
        previousAnswers: answers || {},
        contactContext,
        templateId: templateId || null,
        templateScenario: templateScenario || null,
        userContext: {
          userName: user.firstName || user.username,
          company: user.company || undefined,
          website: user.website || undefined,
          industry: user.industry || undefined,
          role: user.jobRole || undefined,
          language: user.language || undefined,
          aiProfile: user.aiProfile || {}
        }
      });

      logger.info('[VALIDATE-PROMPT] Validation complete', {
        isComplete: result.isComplete,
        hasQuestions: (result.questions?.length || 0) > 0
      });

      res.json(result);
    } catch (error: any) {
      logger.error('[VALIDATE-PROMPT] Error:', error);
      res.status(500).json({ error: error.message || 'Validierung fehlgeschlagen' });
    }
  });

  app.post('/api/aras-voice/smart-call', requireAuth, checkCallLimit, async (req: any, res) => {
  try {
    const userId = req.session.userId;
    
    // 1. Hole Rohdaten vom Frontend (call-form.tsx)
    const { name, phoneNumber, message } = req.body;
    if (!name || !phoneNumber || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name, Telefonnummer und Anliegen werden benötigt.' 
      });
    }

    // 2. Hole Nutzer-Kontext aus der Datenbank (z.B. "Manuel")
    const user = await storage.getUser(userId);
    if (!user) {
      // 4401 ist ein guter Code für "Session abgelaufen"
      return res.status(4401).json({ success: false, error: 'Nutzer nicht gefunden oder Session abgelaufen' });
    }
    
    logger.info('[SMART-CALL] Starte Anruf-Vorbereitung...', { userId, contact: name });

    // 2.5 WICHTIG: Erhöhe Counter SOFORT um Race Conditions zu verhindern
    // Wenn der Call fehlschlägt, machen wir Rollback
    logger.info('[SMART-CALL] Tracking usage BEFORE call to prevent race condition');
    await storage.trackUsage(userId, 'voice_call', `Smart Call an ${name}: ${message}`);
    
    let callSuccessful = false;
    let enhancedContext: any;

    try {
      // 3. Rufe das 'Gehirn' auf (Gemini) mit vollständigem UserContext
      const { enhanceCallWithGemini } = await import('./voice/gemini-prompt-enhancer');
      enhancedContext = await enhanceCallWithGemini(
        { contactName: name, phoneNumber, message },
        { 
          userName: user.firstName || user.username || 'mein Kunde',
          userId: userId, // 🧠 REQUIRED for knowledge digest injection
          // 🔥 BUSINESS INTELLIGENCE (Dezember 2025)
          company: user.company || undefined,
          website: user.website || undefined,
          industry: user.industry || undefined,
          jobRole: user.jobRole || undefined,
          phone: user.phone || undefined,
          // 🔥 AI PROFILE
          aiProfile: user.aiProfile || undefined
        }
      );

      // 4. Rufe den 'Mund' auf (ElevenLabs)
      const { makeHumanCall } = await import('./voice/elevenlabs-handler');
      const callResult = await makeHumanCall(enhancedContext);
      
      callSuccessful = true;
      // 5. Speichere den Call in der Datenbank
      const callLogId = await storage.saveCallLog({
        userId,
        phoneNumber,
        status: callResult.status || 'initiated',
        provider: 'aras-neural-voice (elevenlabs)',
        callId: callResult.callId, // ElevenLabs conversation_id
        purpose: enhancedContext.purpose,
        details: message,
        contactName: name,
        originalMessage: message
      });

      // 🔥 AUTO-PROCESS FOR CALENDAR: Schedule AI processing after call completes
      // This will run asynchronously after response is sent
      setImmediate(async () => {
        try {
          // Wait a bit for call to complete and get transcript
          setTimeout(async () => {
            logger.info('[CALENDAR-AUTO] Starting auto-processing for call:', callLogId);
            
            // Get call with transcript
            if (!callLogId) {
              logger.error('[CALENDAR-AUTO] Invalid callLogId');
              return;
            }
            
            const call = await db
              .select()
              .from(callLogs)
              .where(eq(callLogs.id, callLogId))
              .limit(1);
            
            if (call.length > 0 && call[0].transcript && !call[0].processedForCalendar) {
              logger.info('[CALENDAR-AUTO] Call has transcript, processing with AI...');
              
              // Process with Gemini
              const prompt = `
                Analysiere dieses Telefongespräch und extrahiere alle vereinbarten Termine oder Follow-ups.
                
                Kontakt: ${name}
                Transkript:
                ${call[0].transcript}
                
                Extrahiere folgende Informationen für jeden Termin:
                - Titel (kurz und prägnant)
                - Datum (im Format YYYY-MM-DD, wenn nicht klar erwähnt, schätze basierend auf heute: ${new Date().toISOString().split('T')[0]})
                - Uhrzeit (im Format HH:MM, wenn nicht erwähnt, schätze sinnvolle Business-Zeit)
                - Dauer in Minuten (schätze wenn unklar, standard 60)
                - Teilnehmer
                - Ort (falls erwähnt)
                - Typ (call, meeting, reminder, other)
                
                Antwort NUR als JSON-Array. Wenn keine Termine gefunden, leeres Array zurückgeben: []
                
                Beispiel:
                [
                  {
                    "title": "Follow-up Meeting mit ${name}",
                    "date": "2024-01-15",
                    "time": "14:00",
                    "duration": 60,
                    "attendees": "${name}",
                    "location": "Online",
                    "type": "meeting"
                  }
                ]
              `;
              
              try {
                const geminiResponse = await generateWithGemini(prompt);
                const events = JSON.parse(geminiResponse || '[]');
                
                logger.info('[CALENDAR-AUTO] Gemini extracted events:', events.length);
                
                // Create calendar events
                for (const event of events) {
                  const eventId = `event_auto_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                  
                  await db.insert(calendarEvents).values({
                    id: eventId,
                    userId,
                    title: event.title,
                    description: `Automatisch erstellt aus Anruf mit ${name} vom ${call[0].createdAt ? new Date(call[0].createdAt).toLocaleDateString('de-DE') : 'heute'}`,
                    date: event.date,
                    time: event.time,
                    duration: event.duration || 60,
                    location: event.location || null,
                    attendees: event.attendees || name,
                    type: event.type || 'meeting',
                    status: 'scheduled',
                    callId: String(callLogId)
                  });
                  
                  logger.info('[CALENDAR-AUTO] Created event:', eventId);
                }
                
                // Mark call as processed
                if (callLogId) {
                  await db
                    .update(callLogs)
                    .set({ processedForCalendar: true })
                    .where(eq(callLogs.id, callLogId));
                }
                
                logger.info('[CALENDAR-AUTO] ✅ Auto-processing complete!', {
                  callId: callLogId,
                  eventsCreated: events.length
                });
                
              } catch (aiError) {
                logger.error('[CALENDAR-AUTO] AI processing failed:', aiError);
              }
            } else {
              logger.info('[CALENDAR-AUTO] Call not ready for processing yet:', {
                hasTranscript: !!call[0]?.transcript,
                alreadyProcessed: call[0]?.processedForCalendar
              });
            }
          }, 30000); // Wait 30 seconds for call to complete
        } catch (error) {
          logger.error('[CALENDAR-AUTO] Error in auto-processing:', error);
        }
      });

      logger.info('[SMART-CALL] ========== CALL FLOW COMPLETE ==========');
      logger.info('[SMART-CALL] ElevenLabs Response:', {
        conversationId: callResult.callId,
        status: callResult.status,
        message: callResult.message
      });
      logger.info('[SMART-CALL] Database Storage:', {
        databaseId: callLogId,
        retellCallId: callResult.callId,
        userId,
        phoneNumber,
        contact: name
      });
      
      const responseToFrontend = {
        success: true,
        message: callResult.message,
        callId: callLogId, // Database ID for polling
        conversationId: callResult.callId, // ElevenLabs conversation_id
        status: callResult.status
      };
      
      logger.info('[SMART-CALL] 🚀 SENDING TO FRONTEND:', responseToFrontend);
      logger.info('[SMART-CALL] Frontend will poll /api/aras-voice/call-details/' + callLogId);
      logger.info('[SMART-CALL] Webhook will update via retellCallId: ' + callResult.callId);
      
      // 6. Sende Erfolg an das Frontend
      res.json(responseToFrontend);
      
    } catch (callError: any) {
      // Rollback: Reduziere Counter wieder da Call fehlgeschlagen ist
      logger.error('[SMART-CALL] Call failed, rolling back usage counter', { error: callError.message });
      await storage.trackUsage(userId, 'voice_call', `ROLLBACK: Failed call to ${name}`, -1);
      throw callError;
    }

  } catch (error: any) {
    logger.error('[SMART-CALL] Kompletter Anruf-Fehler!', { error: error.message });
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Ein unbekannter Fehler ist aufgetreten' 
    });
  }
});

  // ========================================
  // CONTACTS API ENDPOINTS
  // ========================================

  // GET all contacts for current user
  app.get("/api/contacts", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      
      const userContacts = await db
        .select()
        .from(contacts)
        .where(eq(contacts.userId, userId))
        .orderBy(desc(contacts.createdAt));

      res.json(userContacts);
    } catch (error: any) {
      logger.error('[CONTACTS] Error fetching contacts:', error);
      res.status(500).json({ error: 'Failed to fetch contacts' });
    }
  });

  // POST create new contact
  app.post("/api/contacts", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { company, firstName, lastName, phone, email, notes } = req.body;

      // Validation
      if (!company || !company.trim()) {
        return res.status(400).json({ error: 'Company name is required' });
      }

      // Generate unique ID
      const contactId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      const newContact = await db
        .insert(contacts)
        .values({
          id: contactId,
          userId,
          company: company.trim(),
          firstName: firstName?.trim() || null,
          lastName: lastName?.trim() || null,
          phone: phone?.trim() || null,
          email: email?.trim() || null,
          notes: notes?.trim() || null,
        })
        .returning();

      logger.info('[CONTACTS] Created new contact:', {
        id: contactId,
        userId,
        company: company.trim()
      });

      res.json(newContact[0]);
    } catch (error: any) {
      logger.error('[CONTACTS] Error creating contact:', error);
      res.status(500).json({ error: 'Failed to create contact' });
    }
  });

  // PUT update existing contact
  app.put("/api/contacts/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const contactId = req.params.id;
      const { company, firstName, lastName, phone, email, notes } = req.body;

      // Validation
      if (!company || !company.trim()) {
        return res.status(400).json({ error: 'Company name is required' });
      }

      // Check if contact exists and belongs to user
      const existing = await db
        .select()
        .from(contacts)
        .where(and(eq(contacts.id, contactId), eq(contacts.userId, userId)))
        .limit(1);

      if (existing.length === 0) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      const updated = await db
        .update(contacts)
        .set({
          company: company.trim(),
          firstName: firstName?.trim() || null,
          lastName: lastName?.trim() || null,
          phone: phone?.trim() || null,
          email: email?.trim() || null,
          notes: notes?.trim() || null,
          updatedAt: new Date(),
        })
        .where(and(eq(contacts.id, contactId), eq(contacts.userId, userId)))
        .returning();

      logger.info('[CONTACTS] Updated contact:', {
        id: contactId,
        userId,
        company: company.trim()
      });

      res.json(updated[0]);
    } catch (error: any) {
      logger.error('[CONTACTS] Error updating contact:', error);
      res.status(500).json({ error: 'Failed to update contact' });
    }
  });

  // DELETE contact
  app.delete("/api/contacts/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const contactId = req.params.id;

      // Check if contact exists and belongs to user
      const existing = await db
        .select()
        .from(contacts)
        .where(and(eq(contacts.id, contactId), eq(contacts.userId, userId)))
        .limit(1);

      if (existing.length === 0) {
        return res.status(404).json({ error: 'Contact not found' });
      }

      await db
        .delete(contacts)
        .where(and(eq(contacts.id, contactId), eq(contacts.userId, userId)));

      logger.info('[CONTACTS] Deleted contact:', {
        id: contactId,
        userId
      });

      res.json({ success: true, message: 'Contact deleted' });
    } catch (error: any) {
      logger.error('[CONTACTS] Error deleting contact:', error);
      res.status(500).json({ error: 'Failed to delete contact' });
    }
  });

  // ========================================================
  // CALENDAR EVENTS API
  // ========================================================
  
  // GET calendar events
  app.get("/api/calendar/events", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { start, end } = req.query;
      
      // Build where conditions
      const whereConditions = [eq(calendarEvents.userId, userId)];
      
      if (start && end) {
        whereConditions.push(gte(calendarEvents.date, start as string));
        whereConditions.push(lte(calendarEvents.date, end as string));
      }
      
      const events = await db
        .select()
        .from(calendarEvents)
        .where(and(...whereConditions))
        .orderBy(desc(calendarEvents.date));
      
      logger.info('[CALENDAR] Fetched events:', {
        userId,
        count: events.length,
        dateRange: { start, end }
      });
      
      res.json(events);
    } catch (error: any) {
      logger.error('[CALENDAR] Error fetching events:', error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  });
  
  // POST create calendar event
  app.post("/api/calendar/events", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const eventData = req.body;
      
      // Generate unique ID
      const eventId = `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const newEvent = {
        id: eventId,
        userId,
        title: eventData.title,
        description: eventData.description || null,
        date: eventData.date,
        time: eventData.time,
        duration: eventData.duration || 60,
        location: eventData.location || null,
        attendees: eventData.attendees || null,
        type: eventData.type || 'meeting',
        status: eventData.status || 'scheduled',
        callId: eventData.callId || null
      };
      
      await db.insert(calendarEvents).values(newEvent);
      
      logger.info('[CALENDAR] Created event:', {
        id: eventId,
        userId,
        title: eventData.title
      });
      
      res.json({ ...newEvent, id: eventId });
    } catch (error: any) {
      logger.error('[CALENDAR] Error creating event:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  });
  
  // PUT update calendar event
  app.put("/api/calendar/events/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const eventId = req.params.id;
      const updates = req.body;
      
      // Check ownership
      const existing = await db
        .select()
        .from(calendarEvents)
        .where(and(eq(calendarEvents.id, eventId), eq(calendarEvents.userId, userId)))
        .limit(1);
      
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      await db
        .update(calendarEvents)
        .set({
          ...updates,
          updatedAt: new Date()
        })
        .where(and(eq(calendarEvents.id, eventId), eq(calendarEvents.userId, userId)));
      
      logger.info('[CALENDAR] Updated event:', {
        id: eventId,
        userId
      });
      
      res.json({ success: true, message: 'Event updated' });
    } catch (error: any) {
      logger.error('[CALENDAR] Error updating event:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  });
  
  // DELETE calendar event
  app.delete("/api/calendar/events/:id", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const eventId = req.params.id;
      
      // Check ownership
      const existing = await db
        .select()
        .from(calendarEvents)
        .where(and(eq(calendarEvents.id, eventId), eq(calendarEvents.userId, userId)))
        .limit(1);
      
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      
      await db
        .delete(calendarEvents)
        .where(and(eq(calendarEvents.id, eventId), eq(calendarEvents.userId, userId)));
      
      logger.info('[CALENDAR] Deleted event:', {
        id: eventId,
        userId
      });
      
      res.json({ success: true, message: 'Event deleted' });
    } catch (error: any) {
      logger.error('[CALENDAR] Error deleting event:', error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  });
  
  // POST AI process calls to create calendar events
  app.post("/api/calendar/ai-process-calls", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      
      // Get recent unprocessed calls
      const recentCalls = await db
        .select()
        .from(callLogs)
        .where(and(
          eq(callLogs.userId, userId),
          eq(callLogs.status, 'completed'),
          isNull(callLogs.processedForCalendar)
        ))
        .orderBy(desc(callLogs.createdAt))
        .limit(10);
      
      if (recentCalls.length === 0) {
        return res.json({ callsProcessed: 0, eventsCreated: 0 });
      }
      
      let eventsCreated = 0;
      
      // Process each call with Gemini AI
      for (const call of recentCalls) {
        if (!call.transcript) continue;
        
        try {
          // Use Gemini to extract calendar events from transcript
          const prompt = `
            Analysiere dieses Telefongespräch und extrahiere alle vereinbarten Termine oder Follow-ups.
            
            Transkript:
            ${call.transcript}
            
            Extrahiere folgende Informationen für jeden Termin:
            - Titel (kurz und prägnant)
            - Datum (im Format YYYY-MM-DD, wenn nicht klar, schätze sinnvoll)
            - Uhrzeit (im Format HH:MM)
            - Dauer in Minuten (schätze wenn unklar)
            - Teilnehmer
            - Ort (falls erwähnt)
            - Typ (call, meeting, reminder, other)
            
            Antwort als JSON-Array. Wenn keine Termine gefunden, leeres Array zurückgeben.
            Beispiel:
            [
              {
                "title": "Follow-up Meeting mit Max Mustermann",
                "date": "2024-01-15",
                "time": "14:00",
                "duration": 60,
                "attendees": "Max Mustermann",
                "location": "Online",
                "type": "meeting"
              }
            ]
          `;
          
          const geminiResponse = await generateWithGemini(prompt);
          const events = JSON.parse(geminiResponse || '[]');
          
          // Create calendar events
          for (const event of events) {
            const eventId = `event_ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            await db.insert(calendarEvents).values({
              id: eventId,
              userId,
              title: event.title,
              description: `Automatisch erstellt aus Anruf vom ${call.createdAt ? new Date(call.createdAt).toLocaleDateString('de-DE') : 'heute'}`,
              date: event.date,
              time: event.time,
              duration: event.duration || 60,
              location: event.location || null,
              attendees: event.attendees || null,
              type: event.type || 'meeting',
              status: 'scheduled',
              callId: String(call.id)
            });
            
            eventsCreated++;
          }
          
          // Mark call as processed
          await db
            .update(callLogs)
            .set({ processedForCalendar: true })
            .where(eq(callLogs.id, call.id));
            
        } catch (error) {
          logger.error('[CALENDAR] Error processing call with AI:', error);
        }
      }
      
      logger.info('[CALENDAR] AI processed calls:', {
        userId,
        callsProcessed: recentCalls.length,
        eventsCreated
      });
      
      res.json({
        callsProcessed: recentCalls.length,
        eventsCreated
      });
    } catch (error: any) {
      logger.error('[CALENDAR] Error in AI processing:', error);
      res.status(500).json({ error: 'Failed to process calls with AI' });
    }
  });
  
  // GET check for recent unprocessed calls
  app.get("/api/calendar/check-recent-calls", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      
      const unprocessedCalls = await db
        .select()
        .from(callLogs)
        .where(and(
          eq(callLogs.userId, userId),
          eq(callLogs.status, 'completed'),
          isNull(callLogs.processedForCalendar)
        ))
        .limit(1);
      
      res.json({
        hasUnprocessedCalls: unprocessedCalls.length > 0
      });
    } catch (error: any) {
      logger.error('[CALENDAR] Error checking recent calls:', error);
      res.status(500).json({ error: 'Failed to check recent calls' });
    }
  });

  // ========================================================
  // TEAM TODOS API ENDPOINTS
  // ========================================================

  // ---- Helper: erkennt vorhandene Spalten + NOT-NULL-Status (mit Cache) ----
  let _todoColsCache: {
    cols: Set<string>;
    notNull: Set<string>;
    at: number;
  } | null = null;
  const getTodoCols = async () => {
    const now = Date.now();
    if (_todoColsCache && now - _todoColsCache.at < 60_000) {
      return _todoColsCache;
    }
    const rows = await client`
      SELECT column_name, is_nullable
      FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'team_todos'
    `;
    const cols = new Set<string>();
    const notNull = new Set<string>();
    for (const r of rows as any[]) {
      cols.add(r.column_name);
      if (r.is_nullable === 'NO') notNull.add(r.column_name);
    }
    _todoColsCache = { cols, notNull, at: now };
    return _todoColsCache;
  };

  // Liefert eine existierende User-ID als System-Fallback,
  // falls `created_by_user_id` NOT NULL ist (alte DB ohne Migration 018).
  let _systemUserIdCache: { id: string | null; at: number } | null = null;
  const getSystemUserId = async (): Promise<string | null> => {
    const now = Date.now();
    if (_systemUserIdCache && now - _systemUserIdCache.at < 60_000) {
      return _systemUserIdCache.id;
    }
    try {
      const rows = await client`
        SELECT id FROM users
        ORDER BY created_at ASC NULLS LAST
        LIMIT 1
      `;
      const id = rows[0]?.id ?? null;
      _systemUserIdCache = { id, at: now };
      return id;
    } catch {
      return null;
    }
  };
  // Maps ein formatiertes Todo-Objekt aus einer beliebigen DB-Zeile.
  const formatTodo = (r: any) => ({
    id: String(r.id ?? ''),
    clientName: r.client_name || r.title || 'Unbekannt',
    clientPackage: r.client_package || 'Starter',
    taskType: r.task_type || 'System',
    urgencyScore: r.urgency_score ?? 50,
    deadline: r.due_date ?? r.due_at ?? null,
    status: r.status || 'open',
    assignedDirectorId: r.assigned_director_id ?? r.assigned_to_user_id ?? null,
    title: r.title,
    description: r.description,
    created_at: r.created_at,
    updated_at: r.updated_at,
  });

  // GET all todos — robust gegen fehlende/alternative Spaltennamen
  app.get("/api/todos", async (req, res) => {
    try {
      const userId = (req.user as any)?.id || (req.session as any)?.userId;
      const { cols } = await getTodoCols();
      if (cols.size === 0) {
        console.warn('[TODOS] team_todos table not found, returning []');
        return res.json([]);
      }

      const rows: any[] = await client`
        SELECT * FROM team_todos
        ${userId && cols.has('created_by_user_id') ? client`WHERE created_by_user_id = ${userId}` : client``}
        ORDER BY created_at DESC
        LIMIT 500
      `;

      const todos = rows.map((r: any) => ({
        id: String(r.id ?? ''),
        title: r.title ?? '',
        description: r.description ?? null,
        status: r.status ?? 'pending',
        urgency_score: r.urgency_score ?? 50,
        due_date: r.due_date ?? r.due_at ?? null,
        client_name: r.client_name ?? 'Unbekannt',
        client_package: r.client_package ?? 'Starter',
        task_type: r.task_type ?? 'System',
        assigned_director_id: r.assigned_director_id ?? r.assigned_to_user_id ?? null,
        created_at: r.created_at,
        updated_at: r.updated_at,
      }));

      todos.sort((a: any, b: any) => (b.urgency_score ?? 0) - (a.urgency_score ?? 0));
      res.json(todos);
    } catch (error: any) {
      logger.error('[TODOS] Error fetching todos:', error?.message || error);
      res.status(500).json({ error: 'Failed to fetch todos', detail: String(error?.message || error) });
    }
  });

  // GET single todo
  app.get("/api/todos/:id", async (req, res) => {
    try {
      const userId = (req.user as any)?.id || (req.session as any)?.userId;
      const todoId = req.params.id;
      const { cols } = await getTodoCols();
      const rows = await client`
        SELECT * FROM team_todos
        WHERE id = ${todoId}
        ${userId && cols.has('created_by_user_id') ? client`AND created_by_user_id = ${userId}` : client``}
      `;
      if (rows.length === 0) {
        return res.status(404).json({ error: 'Todo not found' });
      }
      res.json(formatTodo(rows[0]));
    } catch (error: any) {
      logger.error('[TODOS] Error fetching todo:', error);
      res.status(500).json({ error: 'Failed to fetch todo' });
    }
  });

  // POST create todo — dynamic INSERT: baut nur Spalten ein, die es wirklich gibt
  app.post("/api/todos", async (req, res) => {
    try {
      const userId = (req.user as any)?.id || (req.session as any)?.userId;
      const {
        title,
        description,
        clientName,
        clientPackage,
        taskType,
        urgencyScore,
        deadline,
        assignedDirectorId
      } = req.body;

      if (!title && !clientName) {
        return res.status(400).json({ error: 'Title or clientName is required' });
      }

      const { cols, notNull } = await getTodoCols();
      if (cols.size === 0) {
        return res.status(503).json({ error: 'team_todos table missing — run migrations' });
      }

      // Kandidaten-Felder → DB-Spaltenname (mit Fallbacks für altes Schema)
      const row: Record<string, any> = {};
      const put = (col: string, altCol: string | null, val: any) => {
        if (val === undefined) return;
        if (cols.has(col)) row[col] = val;
        else if (altCol && cols.has(altCol)) row[altCol] = val;
      };

      put('title', null, title ?? null);
      put('description', null, description ?? null);
      put('status', null, 'open');
      put('client_name', null, clientName ?? null);
      put('client_package', null, clientPackage ?? 'Starter');
      put('task_type', null, taskType ?? 'System');
      put('urgency_score', null, urgencyScore ?? 50);
      // due_date (neu) → fallback auf due_at (altes Drizzle-Schema)
      put('due_date', 'due_at', deadline ?? null);
      // assigned_director_id (neu) → fallback auf assigned_to_user_id (alt)
      put('assigned_director_id', 'assigned_to_user_id', assignedDirectorId ?? null);
      // created_by_user_id: wenn eingeloggt → diesen User; sonst, falls Spalte NOT NULL
      // ist (Migration 018 noch nicht durch), fallback auf einen existierenden User.
      let creatorId: string | null = userId || null;
      if (!creatorId && notNull.has('created_by_user_id')) {
        creatorId = await getSystemUserId();
      }
      if (creatorId) put('created_by_user_id', null, creatorId);

      // Nur Spalten einfügen, die auch existieren (put() hat das schon gefiltert)
      const keys = Object.keys(row);
      if (keys.length === 0) {
        return res.status(500).json({ error: 'No writable columns found in team_todos' });
      }

      const result = await client`
        INSERT INTO team_todos ${client(row, keys as any)}
        RETURNING *
      `;

      logger.info('[TODOS] Created todo:', { id: result[0].id, userId, usedCols: keys });
      res.json(formatTodo(result[0]));
    } catch (error: any) {
      logger.error('[TODOS] Error creating todo:', error);
      res.status(500).json({ error: 'Failed to create todo' });
    }
  });

  // PUT update todo
  app.put("/api/todos/:id", async (req, res) => {
    try {
      const userId = (req.user as any)?.id || (req.session as any)?.userId;
      const todoId = req.params.id;
      const { 
        title, 
        description, 
        status, 
        clientName, 
        clientPackage, 
        taskType, 
        urgencyScore, 
        deadline, 
        assignedDirectorId 
      } = req.body;

      const { cols } = await getTodoCols();
      // Check if todo exists and belongs to user
      const existing = await client`
        SELECT * FROM team_todos
        WHERE id = ${todoId}
        ${userId && cols.has('created_by_user_id') ? client`AND created_by_user_id = ${userId}` : client``}
      `;
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Todo not found' });
      }
      const updates: Record<string, any> = {};
      const put = (col: string, altCol: string | null, val: any) => {
        if (val === undefined) return;
        if (cols.has(col)) updates[col] = val;
        else if (altCol && cols.has(altCol)) updates[altCol] = val;
      };

      put('title', null, title);
      put('description', null, description);
      if (status !== undefined) {
        put('status', null, status);
        if (status === 'resolved') put('completed_at', null, new Date());
      }
      put('client_name', null, clientName);
      put('client_package', null, clientPackage);
      put('task_type', null, taskType);
      put('urgency_score', null, urgencyScore);
      put('due_date', 'due_at', deadline);
      put('assigned_director_id', 'assigned_to_user_id', assignedDirectorId);
      if (cols.has('updated_at')) updates.updated_at = new Date();

      const updateKeys = Object.keys(updates);
      if (updateKeys.length === 0) {
        return res.json(formatTodo(existing[0]));
      }

      const result = await client`
        UPDATE team_todos
        SET ${client(updates, updateKeys as any)}
        WHERE id = ${todoId}
        RETURNING *
      `;

      logger.info('[TODOS] Updated todo:', { id: todoId, userId, usedCols: updateKeys });
      res.json(formatTodo(result[0]));
    } catch (error: any) {
      logger.error('[TODOS] Error updating todo:', error);
      res.status(500).json({ error: 'Failed to update todo' });
    }
  });

  // DELETE todo
  app.delete("/api/todos/:id", async (req, res) => {
    try {
      const userId = (req.user as any)?.id || (req.session as any)?.userId;
      const todoId = req.params.id;

      const { cols } = await getTodoCols();
      // Check if todo exists and belongs to user
      const existing = await client`
        SELECT * FROM team_todos
        WHERE id = ${todoId}
        ${userId && cols.has('created_by_user_id') ? client`AND created_by_user_id = ${userId}` : client``}
      `;
      if (existing.length === 0) {
        return res.status(404).json({ error: 'Todo not found' });
      }

      await client`DELETE FROM team_todos WHERE id = ${todoId}`;

      logger.info('[TODOS] Deleted todo:', { id: todoId, userId });
      res.json({ success: true, message: 'Todo deleted' });
    } catch (error: any) {
      logger.error('[TODOS] Error deleting todo:', error);
      res.status(500).json({ error: 'Failed to delete todo' });
    }
  });

  // POST bulk import contacts from CSV
  app.post("/api/contacts/bulk", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const { contacts: contactsData } = req.body;

      // Validation
      if (!Array.isArray(contactsData) || contactsData.length === 0) {
        return res.status(400).json({ error: 'Contacts array is required' });
      }

      if (contactsData.length > 1000) {
        return res.status(400).json({ error: 'Maximum 1000 contacts per import' });
      }

      // Validate and prepare contacts
      const validContacts: any[] = [];
      const errors: string[] = [];

      for (let i = 0; i < contactsData.length; i++) {
        const contact = contactsData[i];
        
        // Company is required
        if (!contact.company || !contact.company.trim()) {
          errors.push(`Row ${i + 1}: Company name is required`);
          continue;
        }

        // Generate unique ID
        const contactId = `contact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}_${i}`;

        validContacts.push({
          id: contactId,
          userId,
          company: contact.company.trim(),
          firstName: contact.firstName?.trim() || null,
          lastName: contact.lastName?.trim() || null,
          phone: contact.phone?.trim() || null,
          email: contact.email?.trim() || null,
          notes: contact.notes?.trim() || null,
        });
      }

      if (validContacts.length === 0) {
        return res.status(400).json({ 
          error: 'No valid contacts found', 
          details: errors 
        });
      }

      // Batch insert
      await db.insert(contacts).values(validContacts);

      logger.info('[CONTACTS] Bulk import successful:', {
        userId,
        imported: validContacts.length,
        skipped: errors.length
      });

      res.json({ 
        success: true, 
        imported: validContacts.length,
        skipped: errors.length,
        errors: errors.length > 0 ? errors.slice(0, 10) : [] // Return max 10 errors
      });
    } catch (error: any) {
      logger.error('[CONTACTS] Error bulk importing contacts:', error);
      res.status(500).json({ error: 'Failed to import contacts' });
    }
  });

  // ══════════════════════════════════════════════════════════════════════
  // E-408 (20.10.2026): ARAS — der KI-Kollege am Telefon (server/lib/fiaon-aras-start.ts)
  //   · Twilio-Rückrufe + Ton-Strom (WebSocket am HTTP-Server, Pfad /api/fiaon/aras/stream)
  //   · arasAnbinden(…) — der KI-Raum (E-409, /chef/ki, /chef/s/aras) zeigt ab jetzt den echten Kern
  //   · Takte aras_plan_fuellen / aras_waehler / aras_nachbereitung (Standard AUS: aras_an = aus, Stufe 0 → kein Kunde)
  // ══════════════════════════════════════════════════════════════════════
  try {
    await (await import('./lib/fiaon-aras-start')).arasStarten(app, httpServer);
  } catch (e) {
    console.error('[ARAS] Start fehlgeschlagen:', String((e as Error)?.message ?? e).slice(0, 300));
  }

  return httpServer;
}

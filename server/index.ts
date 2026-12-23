import express, { type Request, Response, NextFunction } from "express";
import cookieParser from "cookie-parser";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { db, client } from "./db";
import { subscriptionPlans } from "@shared/schema";
import { sql } from "drizzle-orm";
import { kiNetzAbsichern } from "./lib/fiaon-ki-pause";
import { renderAdresseWeiche } from "./lib/fiaon-render-adresse";

console.log("[BUILD]", { mailFix: "ae196b1", at: new Date().toISOString() });

// ⏸ KI-Pause (27.09.2026, E-246): Das Netz unter allem — jeder fetch an die OpenAI-Schnittstelle läuft durch
// dieselbe Wand wie openaiFetch (pausiert = kein Aufruf; Abrechnungsfehler = Pause + einmal Alarm).
// Vor allen Routen und Takten, damit auch eine vergessene oder künftige Stelle erfasst ist.
kiNetzAbsichern();

const app = express();
// E-530 (25.11.2026, Prüfung A16): Der Kopf „X-Powered-By: Express“ verrät jedem Abrufer die Technik — er bringt nichts.
app.disable("x-powered-by");

// ============================================================================
// CRITICAL: Trust proxy + Canonical Host Redirect MUST be FIRST
// ============================================================================
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

app.set("trust proxy", 1);

// E-530 A16 (25.11.2026): Aufrufe über eine Render-Adresse (*.onrender.com) → 301 auf fiaon.com, gleicher Pfad und gleiche
// Abfrage; /api und /healthz bleiben. Regel und Grenzen: server/lib/fiaon-render-adresse.ts.
// Nur der Host-Kopf zählt (nie X-Forwarded-Host — den setzt jeder Aufrufer selbst, sonst Schleife auf fiaon.com).
app.use(renderAdresseWeiche(() => IS_PRODUCTION));

// `rawBody` für Webhook-Signaturen: Eine Signatur gilt über die Bytes, wie sie ankamen —
// ein neu serialisiertes JSON wäre ein anderer Text. (Eingebaut für GoCardless, das seit
// 19.09.2026 beendet ist, E-194; bleibt für künftige Signaturprüfungen stehen.)
app.use(express.json({ limit: "50mb", verify: (req: any, _res, buf) => { req.rawBody = buf.toString("utf8"); } }));
app.use(express.urlencoded({ extended: true, limit: "50mb" })); // CloudMailin compatibility
app.use(cookieParser());

// ============================================================================
// HEALTH CHECK - Must be early to verify API is responding
// ============================================================================
app.get('/api/_health', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.json({
    ok: true,
    service: 'aras-api',
    time: new Date().toISOString(),
  });
});

// Serve static files from attached_assets
app.use('/attached_assets', express.static('attached_assets'));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      // E-185: signierte Links (Abschluss, Zustimmung) nie mit Token ins Log.
      // E-188: dasselbe für den Global-Auftrag — dort ist die Antragsnummer Teil des Schlüssels
      // (das Token reist als ?t=… und steht ohnehin nicht in req.path). Und weil die Antwort auf
      // POST /global/auftrag Nummer UND Token trägt, wird für diese Pfade keine Antwort mitgeschrieben.
      const pfadOhneToken = path
        .replace(/\/(abschluss|zustimmung)\/[^/?]+/, "/$1/…")
        // 25.09.2026 (E-241): die Auftragsbestätigung der Bonitätsauskunft (Token im Pfad, fiaon-auskunft-kauf.ts).
        .replace(/\/auskunft\/auftrag\/[^/?]+/, "/auskunft/auftrag/…")
        // E-IT-D (08.10.2026, 4c): der Upload-Link ohne Anmeldung (Token im Pfad, fiaon-unterlagen-link.ts).
        .replace(/\/unterlagen\/\d+\.\d+\.[^/?]+/, "/unterlagen/…")
        // E-487 (09.11.2026): der persönliche Vorsorge-Link (Token im Pfad, server/routes/fiaon-koop.ts).
        .replace(/\/koop\/vorsorge\/[^/?]+/, "/koop/vorsorge/…")
        // E-617: der Partnerbereich — der Link ohne Ablauf ist der Schlüssel zu Namen und Nummern seiner Kunden.
        .replace(/\/koop\/partner\/[^/?]+/, "/koop/partner/…")
        // „Mein Auftrag" (Kunde) und die Office-/Leitungsrouten dazu: dieselbe Nummer, derselbe Schutz.
        .replace(/\/global\/(auftrag|mein-auftrag|auftraege|angebot)\/[^/?]+/, "/global/$1/…")
        // E-526 (17.11.2026): der Gründungsbogen — gemeinsamer UND persönlicher Link im Pfad.
        .replace(/\/global\/gruendung\/[^/?]+(\/m\/[^/?]+)?/, "/global/gruendung/…");
      // Die Antworten der Office- und Leitungsrouten tragen den Kundenlink mit frischem Token — auch sie bleiben draußen.
      // 08.10.2026: Zugang übergeben — die Antworten tragen Link und Code (Chefbüro) oder das Start-Passwort
      // (Empfängerseite). Für diese Pfade steht nur die Anfrage-Zeile im Protokoll, nie die Antwort.
      // E-423: auch die Chefbüro-Wege (/chef/global/…) — „Nur Link erzeugen“ antwortet mit dem Einladungslink.
      // E-487: die Vorsorge-Seite antwortet mit Name und Terminen des Kunden — nur die Anfrage-Zeile ins Protokoll.
      const ohneAntwort = /\/api\/fiaon\/((agent|admin|chef)\/)?global\//.test(path) || /\/zugang-uebergabe(\/|$)/i.test(path)
        || /\/api\/fiaon\/koop\/(vorsorge|partner)\//.test(path);
      let logLine = `${req.method} ${pfadOhneToken} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse && !ohneAntwort) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// 🔥 Migrate AI Profile columns on startup
async function migrateAIProfile() {
  try {
    log('🔍 Checking AI Profile columns...');
    
    // Add all columns in one statement
    await db.execute(sql`
      DO $$ 
      BEGIN
        -- Add Business Intelligence columns
        ALTER TABLE users ADD COLUMN IF NOT EXISTS company VARCHAR(255);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS website VARCHAR(500);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS industry VARCHAR(100);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(100);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(50);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS language VARCHAR(10) DEFAULT 'de';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS primary_goal VARCHAR(255);
        
        -- Add AI Profile JSONB column
        ALTER TABLE users ADD COLUMN IF NOT EXISTS ai_profile JSONB;
        
        -- Add enrichment tracking
        ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_enriched BOOLEAN DEFAULT FALSE;
        ALTER TABLE users ADD COLUMN IF NOT EXISTS last_enrichment_date TIMESTAMP;
        
        -- Create indexes if they don't exist
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_company') THEN
          CREATE INDEX idx_users_company ON users(company);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_industry') THEN
          CREATE INDEX idx_users_industry ON users(industry);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_profile_enriched') THEN
          CREATE INDEX idx_users_profile_enriched ON users(profile_enriched);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_language') THEN
          CREATE INDEX idx_users_language ON users(language);
        END IF;
        
        IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'idx_users_ai_profile') THEN
          CREATE INDEX idx_users_ai_profile ON users USING GIN(ai_profile);
        END IF;
      END $$;
    `);
    
    log('✅ AI Profile columns ready');
  } catch (error) {
    log('⚠️ AI Profile migration error (might already exist):', String(error));
  }
}

// Seed subscription plans on startup
async function seedSubscriptionPlans() {
  try {
    const PLANS = [
      {
        id: "free",
        name: "ARAS Free – Discover Mode",
        price: 0,
        aiMessagesLimit: 10,
        voiceCallsLimit: 2,
        leadsLimit: 50,
        campaignsLimit: 1,
        features: [
          "2 kostenlose Outbound Calls",
          "10 freie Chatnachrichten",
          "Zugriff auf die ARAS-Konsole (Basic)",
          "Basis-Statistiken zu Gesprächsdauer und Erfolgsquote",
          "Dauerhaft kostenlos, keine Zahlungsdaten erforderlich"
        ],
        stripePriceId: null,
        stripeProductId: null,
        isActive: true
      },
      {
        id: "pro",
        name: "ARAS Pro – Growth Mode",
        price: 5900, // €59.00
        aiMessagesLimit: 500,
        voiceCallsLimit: 100,
        leadsLimit: 500,
        campaignsLimit: 10,
        features: [
          "100 Outbound Calls pro Monat",
          "500 Chatnachrichten pro Monat",
          "Integration mit Make, Zapier oder n8n",
          "Live-Dashboard mit Erfolgsquote und Performance-Daten",
          "E-Mail-Support (Antwort innerhalb von 24 Stunden)"
        ],
        stripePriceId: process.env.STRIPE_PRICE_ID_PRO || null,
        stripeProductId: process.env.STRIPE_PRODUCT_ID_PRO || null,
        isActive: true
      },
      {
        id: "ultra",
        name: "ARAS Ultra – Performance Mode",
        price: 24900, // €249.00
        aiMessagesLimit: 10000,
        voiceCallsLimit: 1000,
        leadsLimit: 5000,
        campaignsLimit: 50,
        features: [
          "1.000 Outbound Calls pro Monat",
          "10.000 Chatnachrichten pro Monat",
          "Zugriff auf das erweiterte ARAS Voice Model",
          "Mehrbenutzerzugang (bis zu 5 Teammitglieder)",
          "Erweiterte Analysen (Emotion, Conversion, KPI-Tracking)",
          "Priorisierter Support (Antwort innerhalb von 6 Stunden)",
          "Zugang zum ARAS Partner-Netzwerk"
        ],
        stripePriceId: process.env.STRIPE_PRICE_ID_ULTRA || null,
        stripeProductId: process.env.STRIPE_PRODUCT_ID_ULTRA || null,
        isActive: true
      },
      {
        id: "ultimate",
        name: "ARAS Ultimate – Enterprise Mode",
        price: 199000, // €1990.00
        aiMessagesLimit: null, // unlimited
        voiceCallsLimit: 10000,
        leadsLimit: null,
        campaignsLimit: null,
        features: [
          "10.000 Outbound Calls pro Monat",
          "Unbegrenzte Chatnachrichten",
          "Zugriff auf das dedizierte ARAS Enterprise-LLM",
          "API- und CRM-Integrationen (Salesforce, HubSpot, Bitrix24 u.a.)",
          "Swiss Data Hosting – DSGVO-, ISO- und SOC2-zertifiziert",
          "24/7 Premium-Support mit persönlichem Account Manager",
          "Early Access zu neuen Modulen (Voice2Action, Memory, Multi-LLM)"
        ],
        stripePriceId: process.env.STRIPE_PRICE_ID_ULTIMATE || null,
        stripeProductId: process.env.STRIPE_PRODUCT_ID_ULTIMATE || null,
        isActive: true
      }
    ];

    for (const plan of PLANS) {
      await db
        .insert(subscriptionPlans)
        .values(plan)
        .onConflictDoUpdate({
          target: subscriptionPlans.id,
          set: {
            name: plan.name,
            price: plan.price,
            aiMessagesLimit: plan.aiMessagesLimit,
            voiceCallsLimit: plan.voiceCallsLimit,
            leadsLimit: plan.leadsLimit,
            campaignsLimit: plan.campaignsLimit,
            features: plan.features,
            stripePriceId: plan.stripePriceId,
            stripeProductId: plan.stripeProductId,
            isActive: plan.isActive
          }
        });
    }
    
    log("✅ Subscription plans seeded successfully");
  } catch (error: any) {
    log("⚠️  Error seeding plans (table may not exist yet):", error);
  }
}

(async () => {
  // 🩺 FIAON System-Diagnose (Phase 5) — Console→Ring-Puffer + Prozess-Handler.
  // So früh wie möglich, damit ab jetzt jede Log-Zeile (maskiert) erfasst wird.
  try {
    const { installDiagnostics } = await import("./lib/fiaon-diagnostics");
    installDiagnostics();
  } catch (e) { log("⚠️ Diagnose-Init übersprungen:", String(e)); }

  // 🔥 Migrate AI Profile columns first
  await migrateAIProfile();
  
  // Seed subscription plans
  await seedSubscriptionPlans();
  
  // Add migration endpoint (temporary - can be removed after migration)
  // Support both GET and POST since browsers default to GET
  const migrationHandler = async (req: any, res: Response) => {
    try {
      log('[ADMIN] Starting plan migration...');
      
      // First, check how many users need migration
      const usersToMigrate = await client`
        SELECT id, username, subscription_plan 
        FROM users 
        WHERE subscription_plan IN ('starter', 'enterprise')
      `;
      
      log(`[ADMIN] Found ${usersToMigrate.length} users to migrate`);
      
      if (usersToMigrate.length === 0) {
        return res.json({
          success: true,
          message: 'No users need migration',
          users: []
        });
      }
      
      // Perform the migration
      const result = await client`
        UPDATE users
        SET subscription_plan = 
          CASE subscription_plan
            WHEN 'starter' THEN 'free'
            WHEN 'enterprise' THEN 'ultimate'
            ELSE subscription_plan
          END,
          updated_at = NOW()
        WHERE subscription_plan IN ('starter', 'enterprise')
        RETURNING id, username, subscription_plan
      `;
      
      log(`[ADMIN] Successfully migrated ${result.length} users`);
      
      res.json({
        success: true,
        message: `Successfully migrated ${result.length} users from old plans to new plans`,
        users: result.map((u: any) => ({
          id: u.id,
          username: u.username,
          newPlan: u.subscription_plan
        }))
      });
    } catch (error: any) {
      log('[ADMIN] Error migrating plans:', error);
      res.status(500).json({ 
        error: 'Migration failed',
        details: error.message 
      });
    }
  };
  
  // Register for both GET and POST
  app.get('/api/admin/migrate-plans-now', migrationHandler);
  app.post('/api/admin/migrate-plans-now', migrationHandler);
  
  // Delete old subscription plans from database
  const deleteOldPlansHandler = async (req: any, res: Response) => {
    try {
      log('[ADMIN] Deleting old subscription plans...');
      
      // Check which old plans exist
      const oldPlans = await client`
        SELECT id, name, price 
        FROM subscription_plans 
        WHERE id IN ('starter', 'professional', 'enterprise')
      `;
      
      log(`[ADMIN] Found ${oldPlans.length} old plans to delete: ${oldPlans.map((p: any) => p.id).join(', ')}`);
      
      if (oldPlans.length === 0) {
        return res.json({
          success: true,
          message: 'No old plans to delete',
          deletedPlans: []
        });
      }
      
      // Delete the old plans
      const result = await client`
        DELETE FROM subscription_plans
        WHERE id IN ('starter', 'professional', 'enterprise')
        RETURNING id, name
      `;
      
      log(`[ADMIN] Successfully deleted ${result.length} old plans`);
      
      res.json({
        success: true,
        message: `Successfully deleted ${result.length} old subscription plans`,
        deletedPlans: result.map((p: any) => ({
          id: p.id,
          name: p.name
        }))
      });
    } catch (error: any) {
      log('[ADMIN] Error deleting old plans:', error);
      res.status(500).json({ 
        error: 'Failed to delete old plans',
        details: error.message 
      });
    }
  };
  
  app.get('/api/admin/delete-old-plans', deleteOldPlansHandler);
  app.post('/api/admin/delete-old-plans', deleteOldPlansHandler);
  
  // ============================================================================
  // RUN AI TASKS MIGRATION - Ensure columns exist
  // ============================================================================
  try {
    log('🔄 Running AI Tasks migration...');
    await client`
      ALTER TABLE team_todos 
        ADD COLUMN IF NOT EXISTS client_name VARCHAR,
        ADD COLUMN IF NOT EXISTS client_package VARCHAR CHECK (client_package IN ('Starter', 'Pro', 'Ultra', 'High End')),
        ADD COLUMN IF NOT EXISTS task_type VARCHAR CHECK (task_type IN ('Limit-Erhöhung', 'Schufa-Klärung', 'Strategie-Call', 'System')),
        ADD COLUMN IF NOT EXISTS urgency_score INTEGER DEFAULT 50 CHECK (urgency_score >= 0 AND urgency_score <= 100),
        ADD COLUMN IF NOT EXISTS assigned_director_id VARCHAR REFERENCES users(id) ON DELETE SET NULL
    `;
    
    // Update status check constraint
    // E-254 (28.09.2026): nur neu setzen, wenn er fehlt oder andere Werte hat.
    // DROP + ADD CONSTRAINT bei JEDEM Start hieß jedes Mal ACCESS EXCLUSIVE auf
    // team_todos und ein Durchlesen der ganzen Tabelle unter dieser Sperre.
    const STATUS_SOLL = ['pending', 'in_progress', 'done', 'cancelled', 'open', 'waiting_for_client', 'resolved'];
    const [statusCheck] = await client`
      SELECT pg_get_constraintdef(oid) AS def FROM pg_constraint
       WHERE conrelid = to_regclass('team_todos') AND conname = 'team_todos_status_check'
    `;
    const statusIst = new Set(Array.from(String(statusCheck?.def ?? '').matchAll(/'([^']*)'/g), (m) => m[1]));
    if (!statusCheck || statusIst.size !== STATUS_SOLL.length || !STATUS_SOLL.every((w) => statusIst.has(w))) {
      await client`
        ALTER TABLE team_todos 
          DROP CONSTRAINT IF EXISTS team_todos_status_check
      `;
      
      await client`
        ALTER TABLE team_todos 
          ADD CONSTRAINT team_todos_status_check 
          CHECK (status IN ('pending', 'in_progress', 'done', 'cancelled', 'open', 'waiting_for_client', 'resolved'))
      `;
    }
    
    // Add indexes
    await client`CREATE INDEX IF NOT EXISTS team_todos_urgency_idx ON team_todos(urgency_score DESC)`;
    await client`CREATE INDEX IF NOT EXISTS team_todos_client_package_idx ON team_todos(client_package)`;
    await client`CREATE INDEX IF NOT EXISTS team_todos_task_type_idx ON team_todos(task_type)`;
    
    log('✅ AI Tasks migration completed');
  } catch (error: any) {
    if (error.code === '42701') {
      log('⚠️ AI Tasks columns already exist, skipping migration');
    } else {
      log('❌ AI Tasks migration error:', error.message);
    }
  }

  // ============================================================================
  // CEO MIND-OS — ceo_strategies table (idempotent, safe in dev & prod)
  // ============================================================================
  try {
    log('🧠 Running CEO Mind-OS migration...');
    await client`
      CREATE TABLE IF NOT EXISTS ceo_strategies (
        id              VARCHAR PRIMARY KEY,
        user_id         VARCHAR REFERENCES users(id) ON DELETE SET NULL,
        user_thought    TEXT NOT NULL,
        ai_analysis     JSONB,
        category        VARCHAR,
        status          VARCHAR NOT NULL DEFAULT 'active'
                          CHECK (status IN ('active','done','failed','archived')),
        failure_reason  TEXT,
        resources       JSONB,
        created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `;
    await client`CREATE INDEX IF NOT EXISTS ceo_strategies_status_idx      ON ceo_strategies(status)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_strategies_category_idx    ON ceo_strategies(category)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_strategies_created_at_idx  ON ceo_strategies(created_at DESC)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_strategies_user_id_idx     ON ceo_strategies(user_id)`;
    log('✅ CEO Mind-OS migration completed');
  } catch (error: any) {
    log('⚠️ CEO Mind-OS migration error:', error?.message || String(error));
  }

  // ============================================================================
  // JARVIS BRAIN-LINK — Knowledge Base with pgvector
  // ============================================================================
  try {
    log('🧠 Running JARVIS Brain-Link migration...');
    
    // Enable pgvector extension
    await client`CREATE EXTENSION IF NOT EXISTS vector`;
    
    // Create knowledge_base table (384 dimensions for all-MiniLM-L6-v2)
    await client`
      CREATE TABLE IF NOT EXISTS knowledge_base (
        id SERIAL PRIMARY KEY,
        content TEXT NOT NULL,
        embedding vector(384),
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `;
    
    // Create indexes
    await client`CREATE INDEX IF NOT EXISTS knowledge_base_created_at_idx ON knowledge_base(created_at DESC)`;
    await client`CREATE INDEX IF NOT EXISTS knowledge_base_metadata_idx ON knowledge_base USING gin(metadata)`;
    
    // Create vector index (ivfflat for cosine similarity)
    try {
      await client`CREATE INDEX IF NOT EXISTS knowledge_base_embedding_idx ON knowledge_base USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100)`;
    } catch (vecError: any) {
      // Vector index might fail if table is empty, that's ok
      if (vecError.code !== '42P17') { // ignore "index already exists"
        log('⚠️ Vector index creation skipped (will be created after first insert)');
      }
    }
    
    // Create trigger function for updated_at
    await client`
      CREATE OR REPLACE FUNCTION update_knowledge_base_updated_at()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = NOW();
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql
    `;
    
    // Create trigger
    await client`DROP TRIGGER IF EXISTS knowledge_base_updated_at_trigger ON knowledge_base`;
    await client`
      CREATE TRIGGER knowledge_base_updated_at_trigger
        BEFORE UPDATE ON knowledge_base
        FOR EACH ROW
        EXECUTE FUNCTION update_knowledge_base_updated_at()
    `;
    
    log('✅ JARVIS Brain-Link migration completed');
  } catch (error: any) {
    log('⚠️ JARVIS Brain-Link migration error:', error?.message || String(error));
  }

  // ============================================================================
  // CEO MIND-OS "STARK EDITION" — Shadow Inbox (E-Mail Inbound Processing)
  // ============================================================================
  try {
    log('📧 Running CEO Inbound Mails migration...');
    await client`
      CREATE TABLE IF NOT EXISTS ceo_inbound_mails (
        id                VARCHAR PRIMARY KEY,
        sender            VARCHAR NOT NULL,
        sender_email      VARCHAR,
        subject           VARCHAR NOT NULL,
        content_summary   TEXT,
        full_body         TEXT,
        ai_action_taken   VARCHAR CHECK (ai_action_taken IN ('invoice','lead','info','todo_created','strategy_created','archived')),
        priority_level    VARCHAR DEFAULT 'normal' CHECK (priority_level IN ('low','normal','high','critical')),
        status            VARCHAR NOT NULL DEFAULT 'new' CHECK (status IN ('new','processing','processed','archived')),
        linked_strategy_id VARCHAR REFERENCES ceo_strategies(id) ON DELETE SET NULL,
        linked_todo_id    VARCHAR,
        metadata          JSONB,
        created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        processed_at      TIMESTAMPTZ
      )
    `;
    await client`CREATE INDEX IF NOT EXISTS ceo_inbound_mails_status_idx       ON ceo_inbound_mails(status)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_inbound_mails_priority_idx     ON ceo_inbound_mails(priority_level)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_inbound_mails_action_idx       ON ceo_inbound_mails(ai_action_taken)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_inbound_mails_created_at_idx   ON ceo_inbound_mails(created_at DESC)`;
    await client`CREATE INDEX IF NOT EXISTS ceo_inbound_mails_sender_email_idx ON ceo_inbound_mails(sender_email)`;
    log('✅ CEO Inbound Mails migration completed');
  } catch (error: any) {
    log('⚠️ CEO Inbound Mails migration error:', error?.message || String(error));
  }

  // ============================================================================
  // 🏦 SCHWARZOTT GROUP INVESTOR BANKING — ensure tables exist (idempotent)
  // ============================================================================
  try {
    log('🏦 Ensuring Investor Banking tables...');
    const { ensureInvestorTables } = await import('./routes/investor-auth');
    await ensureInvestorTables();
    log('✅ Investor Banking tables ready');
    const { ensureDemoInvestor } = await import('./routes/investor-demo-seed');
    await ensureDemoInvestor();
    log('✅ Demo investor ready (demo@schwarzott-capital.com)');
  } catch (error: any) {
    log('⚠️ Investor Banking table setup error:', error?.message || String(error));
  }

  // ============================================================================
  // 📒 SCHWARZOTT GROUP ACCOUNTING LEDGER — ensure tables + seed
  // ============================================================================
  try {
    log('📒 Ensuring Accounting Ledger tables...');
    const { ensureLedgerTables } = await import('./routes/admin-ledger');
    await ensureLedgerTables();
    const ledgerRouter = (await import('./routes/admin-ledger')).default;
    app.use('/api/admin/ledger', ledgerRouter);
    log('✅ Accounting Ledger ready at /api/admin/ledger');
  } catch (error: any) {
    log('⚠️ Accounting Ledger setup error:', error?.message || String(error));
  }

  // ============================================================================
  // 💶 E-469: Teilzahlungen einer Global-Rechnung — die Umsatz-Quelle (UMSATZ_QUELLE_SQL) liest fiaon_teilzahlungen,
  // also muss die Tabelle VOR der ersten Anfrage stehen (Migration 127, gleiche DDL). Nur im Produktionsbetrieb und
  // gegen eine lokale Prüf-Datenbank — ein Entwicklungsserver gegen die Produktion legt beim Hochfahren nichts an.
  // ============================================================================
  if (process.env.NODE_ENV === 'production' || /@(127\.0\.0\.1|localhost)[:/]/.test(String(process.env.DATABASE_URL || ''))) {
    try {
      const { ensureTeilzahlungen } = await import('./lib/fiaon-teilzahlung');
      await ensureTeilzahlungen();
      log('✅ Teilzahlungen (fiaon_teilzahlungen) bereit');
    } catch (error: any) {
      log('⚠️ Teilzahlungen: Tabelle nicht angelegt:', error?.message || String(error));
    }
  }

  // ============================================================================
  // CRITICAL: registerRoutes MUST run FIRST (sets up passport session)
  // Internal routes MUST be mounted AFTER so req.isAuthenticated() works
  // ============================================================================
  const server = await registerRoutes(app);
  
  // ============================================================================
  // 🔐 ADMIN BOOTSTRAP - Ensure at least one admin exists
  // ============================================================================
  const { bootstrapFirstAdmin } = await import('./middleware/admin');
  await bootstrapFirstAdmin();
  
  // ============================================================================
  // 🗄️ DATABASE DIMENSION CHECK - Verify knowledge_base dimension (NO RESET)
  // ============================================================================
  // IMPORTANT: Only verify, DO NOT reset on every startup!
  // Knowledge base should persist across deploys
  const { verifyKnowledgeBaseDimension } = await import('./scripts/force-db-reset');
  await verifyKnowledgeBaseDimension();
  
  // ============================================================================
  // 🎯 ARAS COMMAND CENTER - INTERNAL CRM ROUTES
  // ============================================================================
  // MUST be AFTER registerRoutes (passport session must be initialized first)
  const internalRoutes = await import('./routes/internal/index');
  app.use('/api/internal', internalRoutes.default);
  log('✅ ARAS Command Center routes registered at /api/internal/* (after passport init)');

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on port 5000
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000');
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);

    // ══════════════════════════════════════════════════════════════════════
    // DIE PDF-WACHE (21.08.2026)
    //
    // Am 21.08. fehlte Chromium auf Render. Aufgefallen ist es beim AUSZAHLEN:
    // Zwei Abrechnungen (FIAON-COM-2026-0012 über 120,00 € und 0013 über
    // 60,00 €) waren als überwiesen gebucht und hatten keinen Beleg — und
    // „Neu erzeugen" lief in denselben Fehler.
    //
    // Diese Wache startet 20 Sekunden nach dem Hochlauf einmal einen leeren
    // Browser. Geht das nicht, steht es im Protokoll und als rote Karte auf
    // dem Dashboard — VOR der nächsten Auszahlung, nicht danach.
    // ══════════════════════════════════════════════════════════════════════
    void import("./lib/fiaon-pdf-wache")
      .then((m) => m.pdfWacheStarten())
      .catch((e) => console.error("[PDF-WACHE] konnte nicht starten:", e));
    // Die eigene Ausgangsadresse ermitteln und vormerken. Sie ist der Grund,
    // warum Brevo Mails ablehnt („IP nicht auf der Freigabeliste") — und auf
    // dieser Plattform wechselt sie bei jedem Neustart. Wer sie sammelt, kann
    // sie eintragen; wer sieht, dass es viele sind, schaltet die Sperre ab.
    void import("./lib/fiaon-server-ip")
      .then((m) => m.eigeneIPMerken())
      .then((ip) => { if (ip) log(`Ausgangsadresse: ${ip}`); })
      .catch(() => {});
    // Die Preis-Abschrift für die Katalogpreis-Wand (Migration 065)
    // nachziehen. Die eine Quelle bleibt shared/fiaon-pakete.ts; die Tabelle
    // ist nur die Fassung, die ein Trigger lesen kann.
    void import("./lib/fiaon-katalogpreise")
      .then((m) => m.katalogpreiseEinmalSyncen())
      .catch(() => {});
  });

  // ══════════════════════════════════════════════════════════════════════════
  // GEORDNET HERUNTERFAHREN (28.09.2026, E-253)
  //
  // Render schickt beim Deploy 60 s NACH dem Umschalten des Verkehrs SIGTERM
  // an den alten Prozess, 30 s später SIGKILL. Bis heute gab es hier keinen
  // Handler: Node endete sofort — mitten in einer WhatsApp —, oder (sobald die
  // PDF-Wache einen Chromium offen hielt, dessen Handler ohne exit) lebte der
  // Prozess bis zum SIGKILL weiter. Ein Versand der WA-Zentrale brach dabei ohne
  // Spur ab. Jetzt: Lauf übergeben (fiaon-wa-zentrale.ts, laufUebergeben —
  // die laufende Nachricht wird zu Ende gesendet, die nächste Instanz setzt
  // fort), dann selbst beenden. Notaus nach 20 s, sicher unter Renders 30 s.
  // Die Log-Zeile beweist beim nächsten Deploy, dass das Signal durch
  // „npm run start → sh → node" ankommt.
  // ══════════════════════════════════════════════════════════════════════════
  process.once("SIGTERM", () => {
    console.log(`[HERUNTERFAHREN] SIGTERM ${new Date().toISOString()} — WhatsApp-Versand wird übergeben`);
    const notaus = setTimeout(() => process.exit(0), 20_000);
    notaus.unref();
    // E-408 (20.10.2026): laufende Aras-Gespräche enden mit einem Abschiedssatz statt mitten im Wort (höchstens ~9 s).
    const aras = import("./lib/fiaon-aras-start").then((m) => m.arasHerunterfahren()).catch(() => 0);
    void import("./lib/fiaon-wa-zentrale")
      .then(async (m) => { const [r] = await Promise.all([m.laufUebergeben(15_000), aras]); return r; })
      .then((r) => console.log(`[HERUNTERFAHREN] ${r.uebergeben ? `${r.uebergeben} Versand übergeben` : "kein Versand offen"} — Ende.`))
      .catch((e) => console.error("[HERUNTERFAHREN]", e))
      .finally(() => { clearTimeout(notaus); process.exit(0); });
  });

  // E-254 (28.09.2026): Wer hat uns gestartet? Steht hier „sh"/„bash", endet
  // SIGTERM in der Shell und erreicht den Handler oben nie. package.json
  // startet node deshalb per `exec` — diese Zeile belegt es in jedem Render-Log.
  try {
    const { readFileSync } = await import("node:fs");
    let eltern = "?";
    try { eltern = readFileSync(`/proc/${process.ppid}/comm`, "utf8").trim(); } catch { /* kein Linux */ }
    console.log(`[START] pid ${process.pid} · Elternprozess ${process.ppid} (${eltern})`);
  } catch { /* nur eine Log-Zeile */ }
})();

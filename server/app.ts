import express, { type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import path from "path";
import { and, eq, isNull, sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { db, getDatabaseUrl } from "./db";
import { users, sellers } from "@shared/schema";
import { registerRoutes } from "./routes";
import { registerUploadRoutes } from "./services/file-storage";
import { seedDatabase } from "./seed";
import { seedDemoData } from "./seed-demo";

// Augment the http.IncomingMessage type for rawBody access in JSON verify
declare global {
  namespace Express {
    // Merged with auth.ts middleware augmentation
  }
}
declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

if (!process.env.JWT_SECRET && !process.env.VERCEL) {
  throw new Error("JWT_SECRET environment variable is required");
}

const app = express();

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: false }));

// Request logging for /api/* paths
app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    if (req.path.startsWith("/api")) {
      const duration = Date.now() - start;
      console.log(`${req.method} ${req.path} ${res.statusCode} in ${duration}ms`);
    }
  });
  next();
});

// Health check endpoint (before DB bootstrap so env/DB status is always diagnosable)
app.get("/api/health", async (_req, res) => {
  const hasDatabaseUrl = Boolean(getDatabaseUrl());
  const hasJwtSecret = Boolean(process.env.JWT_SECRET);
  if (!hasDatabaseUrl || !hasJwtSecret) {
    return res.status(500).json({
      ok: false,
      hasDatabaseUrl,
      hasJwtSecret,
      error: "Missing required environment variables",
    });
  }
  try {
    const probe = await db.execute(
      sql`SELECT 1 AS alive, to_regclass('public.users') IS NOT NULL AS schema_ready`,
    );
    const row = probe.rows[0] as { schema_ready?: boolean } | undefined;
    return res.json({
      ok: true,
      hasDatabaseUrl,
      hasJwtSecret,
      schemaReady: Boolean(row?.schema_ready),
    });
  } catch (err: any) {
    return res.status(500).json({
      ok: false,
      hasDatabaseUrl,
      hasJwtSecret,
      error: err?.message || "Database connection failed",
    });
  }
});

// File upload/serve routes (local filesystem in dev, Vercel Blob in production)
registerUploadRoutes(app);

async function ensureSchemaMigrated(): Promise<void> {
  const migrationsFolder = path.resolve(process.cwd(), "migrations");
  if (!fs.existsSync(migrationsFolder)) {
    return;
  }

  const check = await db.execute(sql`
    SELECT
      to_regclass('public.users') AS users_table,
      to_regclass('drizzle.__drizzle_migrations') AS migrations_table
  `);
  const row = check.rows[0] as
    | { users_table?: string | null; migrations_table?: string | null }
    | undefined;

  // Run SQL migrations automatically on fresh databases or Drizzle-tracked schemas;
  // skip if tables were provisioned outside Drizzle migrations (e.g. db:push).
  if (!row?.users_table || row?.migrations_table) {
    await migrate(db, { migrationsFolder });
  }
}

// Seed once per container lifetime — idempotent, safe on repeated cold starts
async function bootstrapOnStart(): Promise<void> {
  if (!getDatabaseUrl() || !process.env.JWT_SECRET) {
    throw new Error("Missing DATABASE_URL or JWT_SECRET environment variable");
  }
  await ensureSchemaMigrated();
  await seedDatabase();
  const [hasExpandedSeed] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, "baalbek.calligraphy@souqartisan.lb"))
    .limit(1);

  if (!hasExpandedSeed) {
    const approvedSellers = await db
      .select({ id: sellers.id })
      .from(sellers)
      .where(and(eq(sellers.status, "approved"), isNull(sellers.deletedAt)))
      .limit(10);
    if (approvedSellers.length < 10) {
      await seedDemoData();
    }
  }
}

let seedPromise: Promise<void> | null = null;
app.use(async (_req, _res, next) => {
  try {
    if (!seedPromise) {
      seedPromise = bootstrapOnStart();
    }
    await seedPromise;
    next();
  } catch (err) {
    seedPromise = null;
    next(err);
  }
});

// All API routes — registered synchronously at import time
registerRoutes(app);

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  console.error("Unhandled error:", err);
  if (!res.headersSent) {
    res.status(status).json({ message });
  }
});

export default app;

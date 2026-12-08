import express, { type Request, type Response, type NextFunction } from "express";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "./db";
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
  const hasDatabaseUrl = Boolean(process.env.DATABASE_URL);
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
    await db.select({ id: users.id }).from(users).limit(1);
    return res.json({ ok: true, hasDatabaseUrl, hasJwtSecret });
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

// Seed once per container lifetime — idempotent, safe on repeated cold starts
async function bootstrapOnStart(): Promise<void> {
  if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    throw new Error("Missing DATABASE_URL or JWT_SECRET environment variable");
  }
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

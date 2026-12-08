import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

const { Pool } = pg;

export function getDatabaseUrl(): string | undefined {
  return process.env.DATABASE_URL || process.env.POSTGRES_URL;
}

const databaseUrl = getDatabaseUrl();

if (!databaseUrl && !process.env.VERCEL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({
  connectionString:
    databaseUrl || "postgresql://missing:missing@127.0.0.1:5432/missing",
});
export const db = drizzle(pool, { schema });

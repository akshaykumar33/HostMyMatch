import "server-only";
import { createHash } from "node:crypto";
import pg from "pg";

/** Where sealed sessions live, by random id. The id itself is never stored, only its hash. */
export interface SessionStore {
  get(id: string): Promise<string | null>;
  set(id: string, sealed: string, maxAgeSeconds: number): Promise<void>;
  delete(id: string): Promise<void>;
}

const hash = (id: string) => createHash("sha256").update(id).digest();

/** One server on this computer: sessions end when it restarts. Shared across route bundles through globalThis. */
function inMemory(): SessionStore {
  const g = globalThis as typeof globalThis & { __hmmSessions?: Map<string, { sealed: string; until: number }> };
  const all = (g.__hmmSessions ??= new Map());
  return {
    async get(id) { const s = all.get(id); return s && s.until > Date.now() ? s.sealed : null; },
    async set(id, sealed, maxAge) { all.set(id, { sealed, until: Date.now() + maxAge * 1000 }); },
    async delete(id) { all.delete(id); },
  };
}

/** A hosted copy, where each request may reach another server: the web_sessions table (migration 0004). */
function inDatabase(host: string): SessionStore {
  const pool = new pg.Pool({ host, database: process.env.SESSION_DB_NAME ?? "hostmymatch", user: "hmm_web", password: process.env.HMM_WEB_PASSWORD, ssl: host === "127.0.0.1" ? false : true, port: Number(process.env.SESSION_DB_PORT ?? "5432"), max: 2, idleTimeoutMillis: 5_000 });
  return {
    async get(id) {
      return (await pool.query("SELECT payload FROM web_sessions WHERE id_hash = $1 AND expires_at > now()", [hash(id)])).rows[0]?.payload ?? null;
    },
    async set(id, sealed, maxAge) {
      await pool.query("DELETE FROM web_sessions WHERE expires_at < now()");
      await pool.query("INSERT INTO web_sessions (id_hash, payload, expires_at) VALUES ($1, $2, now() + make_interval(secs => $3))", [hash(id), sealed, maxAge]);
    },
    async delete(id) { await pool.query("DELETE FROM web_sessions WHERE id_hash = $1", [hash(id)]); },
  };
}

export const sessionStore = process.env.SESSION_DB_HOST ? inDatabase(process.env.SESSION_DB_HOST) : inMemory();

// Applies data/migrations/*.sql in order, once each.
// Step 1 (as the bootstrap superuser): create the two roles if missing.
//   hmm_migrator  owns the schema, runs migrations and the few SECURITY DEFINER entry points;
//                 BYPASSRLS so those functions work under FORCE ROW LEVEL SECURITY. Never used by the API.
//   hmm_app       what the API connects as: not an owner, NOBYPASSRLS
//   hmm_web       what the website keeps sign-in sessions with: reaches that one table only
// Step 2 (as hmm_migrator): apply pending migrations in a transaction each, recording them.
// No passwords live in this repository. Locally, PostgreSQL trusts loopback connections only
// (its port is bound to 127.0.0.1). Any other environment must set the *_PASSWORD variables.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const here = dirname(fileURLToPath(import.meta.url));
const env = (k, d) => process.env[k] ?? d;
const host = env("PGHOST", "127.0.0.1");
const port = Number(env("POSTGRES_PORT", "55432"));
const database = env("PGDATABASE", "hostmymatch");
const local = ["127.0.0.1", "localhost", "::1"].includes(host);
const ssl = local ? false : true; // verified TLS everywhere but this computer

export const connections = {
  admin: { host, port, database, ssl, user: env("POSTGRES_SUPERUSER", "hmm_admin"), password: process.env.POSTGRES_SUPERUSER_PASSWORD },
  migrator: { host, port, database, ssl, user: "hmm_migrator", password: process.env.HMM_MIGRATOR_PASSWORD },
  app: { host, port, database, ssl, user: "hmm_app", password: process.env.HMM_APP_PASSWORD },
  web: { host, port, database, ssl, user: "hmm_web", password: process.env.HMM_WEB_PASSWORD },
};

export async function migrate({ log = console.log } = {}) {
  const admin = new pg.Client(connections.admin);
  await admin.connect();
  try {
    for (const [role, opts] of [["hmm_migrator", "LOGIN NOSUPERUSER BYPASSRLS"], ["hmm_app", "LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE"], ["hmm_web", "LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE"]]) {
      const pw = connections[role.slice(4)].password;
      const password = pw ? ` PASSWORD ${pg.escapeLiteral(pw)}` : "";
      const exists = await admin.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [role]);
      if (!local && !pw && (!exists.rowCount || role === "hmm_migrator")) throw new Error(`Set HMM_${role.slice(4).toUpperCase()}_PASSWORD: ${role} needs a password on any database that is not on this computer`);
      const verb = exists.rowCount ? "ALTER" : "CREATE";
      // A hosted database's owner is not a superuser, and only a superuser may restate NOSUPERUSER.
      await admin.query(`${verb} ROLE ${role} WITH ${local ? opts : opts.replace("NOSUPERUSER ", "")}${password}`);
    }
    if (!local) await admin.query(`GRANT hmm_migrator TO CURRENT_USER`); // needed to hand the schema over
    await admin.query(`GRANT ALL ON SCHEMA public TO hmm_migrator`);
    await admin.query(`ALTER SCHEMA public OWNER TO hmm_migrator`);
  } finally {
    await admin.end();
  }

  const db = new pg.Client(connections.migrator);
  await db.connect();
  try {
    await db.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
    const done = new Set((await db.query("SELECT name FROM schema_migrations")).rows.map((r) => r.name));
    const files = readdirSync(join(here, "migrations")).filter((f) => /^\d{4}_.+\.sql$/.test(f)).sort();
    for (const file of files) {
      if (done.has(file)) continue;
      await db.query("BEGIN");
      try {
        await db.query(readFileSync(join(here, "migrations", file), "utf8"));
        await db.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
        await db.query("COMMIT");
        log(`applied ${file}`);
      } catch (e) {
        await db.query("ROLLBACK");
        throw new Error(`${file} failed: ${e.message}`);
      }
    }
  } finally {
    await db.end();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrate().then(() => console.log("migrations up to date"), (e) => { console.error(e.message); process.exit(1); });
}

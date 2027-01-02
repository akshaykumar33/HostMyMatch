// Tenant isolation, proven against a real PostgreSQL as the API's own role (hmm_app).
// Each test names the threat it covers in docs/security/threat-models/tenancy-and-identity.md.
// Needs the local database: pnpm --filter @hostmymatch/db db:up
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import pg from "pg";
// @ts-expect-error plain ESM module without type declarations
import { connections, migrate } from "../migrate.mjs";

const app = new pg.Client(connections.app);
const run = randomUUID().slice(0, 8);
let alice = "", bob = "", orgA = "", orgB = "", bobTournament = "";

/** Runs fn in a transaction with the given tenant and user set locally, then rolls back or commits. */
async function as<T>(ctx: { user?: string; tenant?: string }, fn: (c: pg.Client) => Promise<T>, commit = true): Promise<T> {
  await app.query("BEGIN");
  try {
    if (ctx.user) await app.query("SELECT set_config('app.user_id', $1, true)", [ctx.user]);
    if (ctx.tenant) await app.query("SELECT set_config('app.tenant_id', $1, true)", [ctx.tenant]);
    const out = await fn(app);
    await app.query(commit ? "COMMIT" : "ROLLBACK");
    return out;
  } catch (e) {
    await app.query("ROLLBACK");
    throw e;
  }
}

const code = (e: unknown) => (e as { code?: string }).code;

beforeAll(async () => {
  await migrate({ log: () => {} });
  await app.connect();
  alice = (await as({}, (c) => c.query("SELECT ensure_user($1, $2, $3) AS id", [`alice-${run}`, "alice@example.test", "Alice"]))).rows[0].id;
  bob = (await as({}, (c) => c.query("SELECT ensure_user($1, $2, $3) AS id", [`bob-${run}`, "bob@example.test", "Bob"]))).rows[0].id;
  orgA = (await as({ user: alice }, (c) => c.query("SELECT create_organization($1, $2) AS id", ["Alice Club", `alice-${run}`]))).rows[0].id;
  orgB = (await as({ user: bob }, (c) => c.query("SELECT create_organization($1, $2) AS id", ["Bob Club", `bob-${run}`]))).rows[0].id;
  bobTournament = (await as({ user: bob, tenant: orgB }, (c) =>
    c.query("INSERT INTO tournaments (tenant_id, name, format, created_by) VALUES ($1, 'Bob Cup', 'single', $2) RETURNING id", [orgB, bob]))).rows[0].id;
  await as({ user: alice, tenant: orgA }, (c) =>
    c.query("INSERT INTO tournaments (tenant_id, name, format, created_by) VALUES ($1, 'Alice Cup', 'single', $2)", [orgA, alice]));
});

afterAll(async () => {
  await app.end();
});

describe("tenant isolation (row-level security)", () => {
  it("a member sees their own organization's tournaments", async () => {
    const rows = await as({ user: alice, tenant: orgA }, (c) => c.query("SELECT name FROM tournaments"));
    expect(rows.rows.map((r) => r.name)).toEqual(["Alice Cup"]);
  });

  it("#1 cannot read another tenant's rows, even by exact id", async () => {
    const rows = await as({ user: alice, tenant: orgA }, (c) => c.query("SELECT id FROM tournaments WHERE id = $1", [bobTournament]));
    expect(rows.rowCount).toBe(0);
  });

  it("#1 a non-member who sets another tenant's id still sees nothing", async () => {
    const t = await as({ user: alice, tenant: orgB }, (c) => c.query("SELECT id FROM tournaments"));
    const o = await as({ user: alice, tenant: orgB }, (c) => c.query("SELECT id FROM organizations"));
    expect(t.rowCount).toBe(0);
    expect(o.rowCount).toBe(0);
  });

  it("#2 with no tenant set, every tenant table returns zero rows", async () => {
    for (const table of ["organizations", "memberships", "invitations", "tournaments", "entrants", "results"]) {
      const rows = await as({ user: alice }, (c) => c.query(`SELECT 1 FROM ${table}`));
      expect(rows.rowCount, table).toBe(0);
    }
  });

  it("#3 cannot write a row into another tenant", async () => {
    await expect(as({ user: alice, tenant: orgA }, (c) =>
      c.query("INSERT INTO tournaments (tenant_id, name, format, created_by) VALUES ($1, 'Sneaky', 'single', $2)", [orgB, alice]))).rejects.toSatisfy((e) => code(e) === "42501");
  });

  it("#3 a non-member cannot write into a tenant by setting its id", async () => {
    await expect(as({ user: alice, tenant: orgB }, (c) =>
      c.query("INSERT INTO tournaments (tenant_id, name, format, created_by) VALUES ($1, 'Sneaky', 'single', $2)", [orgB, alice]))).rejects.toSatisfy((e) => code(e) === "42501");
  });

  it("#3 cannot move a row to another tenant with an update", async () => {
    const updated = await as({ user: alice, tenant: orgA }, (c) =>
      c.query("UPDATE tournaments SET tenant_id = $1 WHERE tenant_id = $2", [orgB, orgA]).catch((e) => e), false);
    expect(code(updated)).toBe("42501");
  });
});

describe("the app role cannot weaken the rules", () => {
  it("#4 is not a superuser and cannot bypass RLS", async () => {
    const r = await app.query("SELECT rolsuper, rolbypassrls FROM pg_roles WHERE rolname = current_user");
    expect(r.rows[0]).toEqual({ rolsuper: false, rolbypassrls: false });
  });

  it("#4 turning row security off makes queries fail instead of leaking", async () => {
    await expect(as({ user: alice, tenant: orgA }, async (c) => {
      await c.query("SET LOCAL row_security = off");
      return c.query("SELECT 1 FROM tournaments");
    })).rejects.toSatisfy((e) => code(e) === "42501");
  });

  it("#4 cannot drop or alter the tables", async () => {
    await expect(app.query("ALTER TABLE tournaments DISABLE ROW LEVEL SECURITY")).rejects.toSatisfy((e) => code(e) === "42501");
  });
});

describe("results are append-only and attributed", () => {
  it("#8 #9 results can be added but never updated or deleted", async () => {
    await as({ user: alice, tenant: orgA }, async (c) => {
      const t = (await c.query("SELECT id FROM tournaments LIMIT 1")).rows[0].id;
      await c.query("INSERT INTO results (tenant_id, tournament_id, match_key, payload, reported_by) VALUES ($1, $2, 'R1M1', '{\"home\":2,\"away\":0}', $3)", [orgA, t, alice]);
    });
    await expect(as({ user: alice, tenant: orgA }, (c) => c.query("UPDATE results SET payload = '{}'"))).rejects.toSatisfy((e) => code(e) === "42501");
    await expect(as({ user: alice, tenant: orgA }, (c) => c.query("DELETE FROM results"))).rejects.toSatisfy((e) => code(e) === "42501");
  });
});

describe("organizations", () => {
  it("the creator becomes owner, and only sees organizations they belong to", async () => {
    const mine = await as({ user: alice }, (c) => c.query("SELECT name, role FROM my_organizations()"));
    expect(mine.rows).toEqual([{ name: "Alice Club", role: "owner" }]);
  });

  it("creating an organization requires a user in context", async () => {
    await expect(as({}, (c) => c.query("SELECT create_organization('Ghost', $1)", [`ghost-${run}`]))).rejects.toSatisfy((e) => code(e) === "42501");
  });
});

describe("website sessions (migration 0004)", () => {
  const web = new pg.Client(connections.web);
  beforeAll(() => web.connect());
  afterAll(() => web.end());

  it("the website's role can keep a session", async () => {
    await web.query("INSERT INTO web_sessions VALUES (sha256($1::bytea), 'sealed', now() + interval '1 minute')", [run]);
    expect((await web.query("DELETE FROM web_sessions WHERE id_hash = sha256($1::bytea)", [run])).rowCount).toBe(1);
  });

  it("the website's role reaches no club data and no account functions", async () => {
    for (const sql of ["SELECT * FROM users", "SELECT * FROM organizations", "SELECT * FROM tournaments", "SELECT * FROM results", "SELECT ensure_user('x', 'x@example.test', 'X')", "SELECT * FROM my_organizations()"]) {
      await expect(web.query(sql), sql).rejects.toSatisfy((e) => code(e) === "42501");
    }
  });

  it("the API's role cannot read sessions", async () => {
    await expect(app.query("SELECT * FROM web_sessions")).rejects.toSatisfy((e) => code(e) === "42501");
  });
});

// The example data goes in through the API's own role, and running it again changes nothing.
import { afterAll, beforeAll, expect, it } from "vitest";
import pg from "pg";
import { CLUBS, PEOPLE } from "@hostmymatch/demo-data";
// @ts-expect-error plain ESM module without type declarations
import { connections } from "../migrate.mjs";
// @ts-expect-error plain ESM module without type declarations
import { assertLocal, seedDemo } from "../seed-demo.mjs";

const db = new pg.Client(connections.migrator);
const counts = async () => (await db.query(
  `SELECT (SELECT count(*)::int FROM organizations WHERE slug LIKE 'demo-%') clubs,
          (SELECT count(*)::int FROM tournaments t JOIN organizations o ON o.id = t.tenant_id WHERE o.slug LIKE 'demo-%') tournaments,
          (SELECT count(*)::int FROM results r JOIN organizations o ON o.id = r.tenant_id WHERE o.slug LIKE 'demo-%') results`)).rows[0];

beforeAll(async () => { await seedDemo({ log: () => {} }); await db.connect(); });
afterAll(() => db.end());

it("adds every club and tournament, and a second run adds nothing", async () => {
  const before = await counts();
  expect(before.clubs).toBe(CLUBS.length);
  // People can add their own tournaments to an example club, so there may be more than were seeded.
  expect(before.tournaments).toBeGreaterThanOrEqual(CLUBS.flatMap((c) => c.tournaments).length);
  expect(before.results).toBeGreaterThan(200);
  expect(await seedDemo({ log: () => {} })).toEqual({ clubs: 0, tournaments: 0, results: 0 });
  expect(await counts()).toEqual(before);
});

it("gives each role account its role in every club", async () => {
  const rows = (await db.query(
    `SELECT u.email, m.role, count(*)::int n FROM memberships m JOIN users u ON u.id = m.user_id JOIN organizations o ON o.id = m.tenant_id
     WHERE o.slug LIKE 'demo-%' AND u.subject = ANY($1) GROUP BY 1, 2`, [PEOPLE.slice(0, 4).map((p) => p.id)])).rows;
  expect(rows).toHaveLength(4);
  for (const r of rows) expect(r).toEqual({ email: `${r.role}@example.test`, role: r.role, n: CLUBS.length });
});

it("refuses any database that is not on this computer", () => {
  expect(() => assertLocal("db.example.com")).toThrow(/this computer only/);
});

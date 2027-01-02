// Fills a local database with the invented clubs, people and tournaments of @hostmymatch/demo-data.
// Runs as hmm_app, the API's own role, acting as the right person each time, so row-level security
// checks every row just as it does for real use. Safe to run again: a club that exists is left alone.
import { pathToFileURL } from "node:url";
import pg from "pg";
import { CLUBS, PEOPLE, TOURNAMENTS, play, recordedOf } from "@hostmymatch/demo-data";
import { connections, migrate } from "./migrate.mjs";

const PALETTE = ["#4f7dff", "#ff5c5c", "#2fbf71", "#b86bff", "#ff9f1c", "#18c2c9", "#ff4fa3", "#9aa7bd"];
const code = (name, i) => name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase() || `T${i + 1}`;

/** Example data stays on this computer unless the owner says otherwise. It is invented, and it has no passwords: nobody can sign in with it. */
export function assertLocal(host) {
  if (!["127.0.0.1", "localhost", "::1"].includes(host)) throw new Error(`Example data is for this computer only, not ${host}`);
}

export async function seedDemo({ log = console.log, online = false } = {}) {
  if (!online) assertLocal(connections.app.host);
  await migrate({ log });
  const db = new pg.Client(connections.app);
  await db.connect();
  const actAs = (user, tenant = "") => db.query("SELECT set_config('app.user_id', $1, true), set_config('app.tenant_id', $2, true)", [user, tenant]);
  const addResults = async (org, id, spec, entrants, by) => {
    const rows = Object.entries(recordedOf(play(spec, entrants)));
    // One statement per tournament: an online database is a long round trip away.
    await db.query(
      "INSERT INTO results (tenant_id, tournament_id, match_key, payload, reported_by) SELECT $1::uuid, $2::uuid, r->>0, r->1, $4::uuid FROM jsonb_array_elements($3::jsonb) WITH ORDINALITY AS x(r, n) ORDER BY n",
      [org, id, JSON.stringify(rows), by]);
    return rows.length;
  };
  const added = { clubs: 0, tournaments: 0, results: 0 };
  try {
    const users = new Map();
    for (const p of PEOPLE) {
      users.set(p.email, (await db.query("SELECT ensure_user($1, $2, $3) AS id", [p.id, p.email, `${p.first} ${p.last}`])).rows[0].id);
    }
    for (const club of CLUBS) {
      const who = (role) => users.get(club.members.find((m) => m.role === role).email);
      await db.query("BEGIN"); // a club arrives whole or not at all
      try {
        await actAs(who("owner"));
        const mine = (await db.query("SELECT slug FROM my_organizations()")).rows;
        if (mine.some((o) => o.slug === club.slug)) {
          // Copies seeded before groups and Swiss results could be kept get those results now.
          const org = (await db.query("SELECT id FROM my_organizations() WHERE slug = $1", [club.slug])).rows[0].id;
          await actAs(who("scorer"), org);
          let late = 0;
          for (const spec of club.tournaments.map((id) => TOURNAMENTS.find((t) => t.id === id)).filter((t) => ["groups", "swiss"].includes(t.format))) {
            const row = (await db.query("SELECT id FROM tournaments t WHERE name = $1 AND NOT EXISTS (SELECT 1 FROM results r WHERE r.tournament_id = t.id) ORDER BY created_at LIMIT 1", [spec.name])).rows[0];
            if (row) late += await addResults(org, row.id, spec, (await db.query("SELECT id, name FROM entrants WHERE tournament_id = $1 ORDER BY seed", [row.id])).rows, who("scorer"));
          }
          await db.query("COMMIT");
          added.results += late;
          log(`${club.name}: already there${late ? `, ${late} results added` : ""}`);
          continue;
        }
        const org = (await db.query("SELECT create_organization($1, $2) AS id", [club.name, club.slug])).rows[0].id;
        await actAs(who("owner"), org);
        for (const m of club.members.filter((x) => x.role !== "owner")) {
          await db.query("INSERT INTO memberships (tenant_id, user_id, role) VALUES ($1, $2, $3)", [org, users.get(m.email), m.role]);
        }
        let results = 0;
        for (const spec of club.tournaments.map((id) => TOURNAMENTS.find((t) => t.id === id))) {
          await actAs(who("organizer"), org);
          const settings = { ...(spec.bestOf ? { bestOf: spec.bestOf } : {}), ...(spec.groupCount ? { groupCount: spec.groupCount, qualifyPerGroup: 2 } : {}), ...(spec.swissRounds ? { swissRounds: spec.swissRounds } : {}) };
          const id = (await db.query(
            "INSERT INTO tournaments (tenant_id, name, game, format, sport, settings, created_by, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, now() - make_interval(days => $8)) RETURNING id",
            [org, spec.name, spec.game, spec.format, spec.sport, settings, who("organizer"), spec.daysAgo])).rows[0].id;
          const sides = spec.entrants.map((name, i) => ({ seed: i + 1, name, code: code(name, i), color: PALETTE[i % PALETTE.length] }));
          const ids = new Map((await db.query(
            "INSERT INTO entrants (tenant_id, tournament_id, seed, name, code, color) SELECT $1::uuid, $2::uuid, e.seed, e.name, e.code, e.color FROM jsonb_to_recordset($3::jsonb) AS e(seed int, name text, code text, color text) RETURNING id, seed",
            [org, id, JSON.stringify(sides)])).rows.map((e) => [e.seed, e.id]));
          const entrants = sides.map(({ seed, ...side }) => ({ ...side, id: ids.get(seed) }));
          await actAs(who("scorer"), org);
          results += await addResults(org, id, spec, entrants, who("scorer"));
        }
        await db.query("COMMIT");
        added.clubs++; added.tournaments += club.tournaments.length; added.results += results;
        log(`${club.name}: ${club.members.length} people, ${club.tournaments.length} tournaments, ${results} results`);
      } catch (e) {
        await db.query("ROLLBACK");
        throw e;
      }
    }
  } finally {
    await db.end();
  }
  return added;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDemo({ online: process.argv.includes("--online") }).catch((e) => { console.error(e.message); process.exit(1); });
}

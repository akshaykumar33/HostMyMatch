// The API end to end: real NestJS app, real PostgreSQL (RLS on), real signed tokens.
// A local signing key stands in for Keycloak's; a second key plays the attacker.
// Needs the local database: pnpm --filter @hostmymatch/db db:up
import "reflect-metadata";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NestFactory } from "@nestjs/core";
import type { INestApplication } from "@nestjs/common";
import request from "supertest";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";
import { randomUUID } from "node:crypto";
import { AppModule } from "../src/app.module.ts";
// @ts-expect-error plain ESM module without type declarations
import { connections, migrate } from "../../../data/migrate.mjs";

const ISSUER = "https://id.hostmymatch.test/realms/hostmymatch";
const AUDIENCE = "hostmymatch-api";
const run = randomUUID().slice(0, 8);
let app: INestApplication;
let prefixed: INestApplication; // the same API behind a provider that prefixes its claims
let sign: (sub: string, email: string, opts?: { aud?: string; key?: CryptoKey; claims?: Record<string, unknown> }) => Promise<string>;
let attackerKey: CryptoKey;

const http = () => request(app.getHttpServer());
const as = (token: string) => ({
  get: (url: string) => http().get(url).set("Authorization", `Bearer ${token}`),
  post: (url: string, body?: object) => http().post(url).set("Authorization", `Bearer ${token}`).send(body ?? {}),
});

let alice = "", bob = "", carol = "", dave = "";
let aliceOrg = "", bobOrg = "", aliceTournament = "";

beforeAll(async () => {
  await migrate({ log: () => {} });
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  attackerKey = (await generateKeyPair("RS256")).privateKey;
  const jwk = { ...(await exportJWK(publicKey)), kid: "test", alg: "RS256" };
  sign = (sub, email, opts = {}) =>
    new SignJWT(opts.claims ?? { email, email_verified: true, name: email.split("@")[0] })
      .setProtectedHeader({ alg: "RS256", kid: "test" })
      .setSubject(sub).setIssuer(ISSUER).setAudience(opts.aud ?? AUDIENCE).setIssuedAt().setExpirationTime("5m")
      .sign(opts.key ?? privateKey);

  app = await NestFactory.create(
    AppModule.configure({ db: connections.app, auth: { issuer: ISSUER, audience: AUDIENCE, keys: createLocalJWKSet({ keys: [jwk] }) } }),
    { logger: false },
  );
  await app.init();
  prefixed = await NestFactory.create(
    AppModule.configure({ db: connections.app, auth: { issuer: ISSUER, audience: AUDIENCE, keys: createLocalJWKSet({ keys: [jwk] }), claimPrefix: "https://hostmymatch.test/" } }),
    { logger: false },
  );
  await prefixed.init();

  alice = await sign(`alice-${run}`, `alice-${run}@example.test`);
  bob = await sign(`bob-${run}`, `bob-${run}@example.test`);
  carol = await sign(`carol-${run}`, `carol-${run}@example.test`);
  dave = await sign(`dave-${run}`, `dave-${run}@example.test`);
  aliceOrg = (await as(alice).post("/orgs", { name: "Alice Club", slug: `alice-${run}` }).expect(201)).body.id;
  bobOrg = (await as(bob).post("/orgs", { name: "Bob Club", slug: `bob-${run}` }).expect(201)).body.id;
  aliceTournament = (await as(alice).post(`/orgs/${aliceOrg}/tournaments`, {
    name: "Alice Cup", game: "Football", format: "single", entrants: ["Ants", "Bees", "Cats", "Dogs"],
  }).expect(201)).body.id;
});

afterAll(async () => {
  await app?.close();
  await prefixed?.close();
});

describe("sign-in (threat model #5)", () => {
  it("rejects requests without a token", () => http().get("/me").expect(401));
  it("rejects a token signed by someone else's key", async () => {
    await as(await sign(`eve-${run}`, "eve@example.test", { key: attackerKey })).get("/me").expect(401);
  });
  it("rejects a token issued for a different audience", async () => {
    await as(await sign(`eve-${run}`, "eve@example.test", { aud: "some-other-app" })).get("/me").expect(401);
  });
  it("rejects an email address nobody has confirmed", async () => {
    await as(await sign(`eve-${run}`, "", { claims: { email: "eve@example.test", email_verified: false } })).get("/me").expect(403);
    await as(await sign(`eve-${run}`, "", { claims: { email: "eve@example.test" } })).get("/me").expect(403);
  });
  it("reads prefixed claims, and only those, when the provider uses them", async () => {
    const me = (token: string) => request(prefixed.getHttpServer()).get("/me").set("Authorization", `Bearer ${token}`);
    const p = "https://hostmymatch.test/";
    await me(await sign(`fay-${run}`, "", { claims: { [`${p}email`]: `fay-${run}@example.test`, [`${p}email_verified`]: true } })).expect(200);
    await me(await sign(`fay-${run}`, "", { claims: { [`${p}email`]: `fay-${run}@example.test`, [`${p}email_verified`]: false } })).expect(403);
    await me(alice).expect(401);
  });
  it("a valid token maps to a user and lists their organizations", async () => {
    const r = await as(alice).get("/me").expect(200);
    expect(r.body.organizations).toEqual([{ id: aliceOrg, name: "Alice Club", slug: `alice-${run}`, role: "owner" }]);
  });
});

describe("tenant isolation through the API (threat model #1)", () => {
  it("another organization's tournaments are not found, not forbidden", async () => {
    await as(bob).get(`/orgs/${aliceOrg}/tournaments`).expect(404);
  });
  it("an exact tournament id from another organization is not found", async () => {
    await as(bob).get(`/orgs/${bobOrg}/tournaments/${aliceTournament}`).expect(404);
    await as(bob).get(`/orgs/${aliceOrg}/tournaments/${aliceTournament}`).expect(404);
  });
  it("cannot report a result into another organization's tournament", async () => {
    await as(bob).post(`/orgs/${aliceOrg}/tournaments/${aliceTournament}/results`, { matchKey: "R1M1", home: 1, away: 0 }).expect(404);
  });
  it("a malformed organization id is a 404, not an error", () => as(alice).get("/orgs/not-a-uuid/tournaments").expect(404));
});

describe("invitations and roles (threat model #6, #7)", () => {
  let token = "";

  it("an owner invites a scorer; the token is returned once", async () => {
    const r = await as(alice).post(`/orgs/${aliceOrg}/invitations`, { email: `carol-${run}@example.test`, role: "scorer" }).expect(201);
    token = r.body.token;
    expect(token.length).toBeGreaterThan(30);
  });

  it("the invitation only works for the invited email", async () => {
    await as(dave).post("/invitations/accept", { token }).expect(404);
  });

  it("the invited person joins with the invited role, once", async () => {
    const r = await as(carol).post("/invitations/accept", { token }).expect(200);
    expect(r.body).toEqual({ organizationId: aliceOrg, role: "scorer" });
    await as(carol).post("/invitations/accept", { token }).expect(404);
  });

  it("a scorer can read and report, but cannot create tournaments or invite", async () => {
    await as(carol).get(`/orgs/${aliceOrg}/tournaments`).expect(200);
    await as(carol).post(`/orgs/${aliceOrg}/tournaments`, { name: "Nope", format: "single", entrants: ["a", "b"] }).expect(403);
    await as(carol).post(`/orgs/${aliceOrg}/invitations`, { email: "x@example.test", role: "scorer" }).expect(403);
  });

  it("nobody can be invited as owner", async () => {
    await as(alice).post(`/orgs/${aliceOrg}/invitations`, { email: "x@example.test", role: "owner" }).expect(400);
  });
});

describe("results go through the engine and are append-only (threat model #8, #9)", () => {
  const url = () => `/orgs/${aliceOrg}/tournaments/${aliceTournament}/results`;

  it("a scorer reports a valid result", async () => {
    const r = await as(carol).post(url(), { matchKey: "R1M1", home: 2, away: 0 }).expect(201);
    expect(r.body.supersedes).toBeNull();
  });

  it("a level knockout score without penalties is refused by the engine", async () => {
    await as(alice).post(url(), { matchKey: "R1M2", home: 1, away: 1 }).expect(422);
  });

  it("a result for a match whose opponents are not known yet is refused", async () => {
    await as(alice).post(url(), { matchKey: "R2M1", home: 1, away: 0 }).expect(422);
  });

  it("a correction needs a reason, and supersedes instead of overwriting", async () => {
    await as(alice).post(url(), { matchKey: "R1M1", home: 0, away: 3 }).expect(400);
    const r = await as(alice).post(url(), { matchKey: "R1M1", home: 0, away: 3, reason: "Scores were swapped" }).expect(201);
    expect(r.body.supersedes).not.toBeNull();
    const t = await as(alice).get(`/orgs/${aliceOrg}/tournaments/${aliceTournament}`).expect(200);
    expect(t.body.results.find((x: { matchKey: string }) => x.matchKey === "R1M1").payload).toEqual({ home: 0, away: 3 });
  });

  it("unknown fields are rejected (mass assignment)", async () => {
    await as(alice).post(url(), { matchKey: "R1M2", home: 2, away: 0, reported_by: "someone-else" }).expect(400);
  });
});

describe("sport profiles are enforced on the server (ADR-0008)", () => {
  const create = (body: object) => as(alice).post(`/orgs/${aliceOrg}/tournaments`, body);

  it("a tournament records its sport and the sport's default best-of", async () => {
    const id = (await create({ name: "Club open", sport: "tennis", format: "single", entrants: ["Asha", "Ben"] }).expect(201)).body.id;
    const t = await as(alice).get(`/orgs/${aliceOrg}/tournaments/${id}`).expect(200);
    expect(t.body.sport).toBe("tennis");
    expect(t.body.settings.bestOf).toBe(3);
  });

  it("an unknown sport and a best-of the sport does not play are refused", async () => {
    await create({ name: "x", sport: "quidditch", format: "single", entrants: ["a", "b"] }).expect(400);
    await create({ name: "x", sport: "tennis", format: "single", settings: { bestOf: 4 }, entrants: ["a", "b"] }).expect(400);
  });

  it("tennis sets: 2-2 is refused, 2-1 is accepted", async () => {
    const id = (await create({ name: "Sets", sport: "tennis", format: "single", entrants: ["Asha", "Ben"] }).expect(201)).body.id;
    const url = `/orgs/${aliceOrg}/tournaments/${id}/results`;
    await as(alice).post(url, { matchKey: "R1M1", home: 2, away: 2 }).expect(422);
    await as(alice).post(url, { matchKey: "R1M1", home: 2, away: 1 }).expect(201);
  });

  it("cricket: a tied knockout needs a super over", async () => {
    const id = (await create({ name: "Tape ball", sport: "cricket", format: "single", entrants: ["Strikers", "Warriors"] }).expect(201)).body.id;
    const url = `/orgs/${aliceOrg}/tournaments/${id}/results`;
    const refused = await as(alice).post(url, { matchKey: "R1M1", home: 150, away: 150 }).expect(422);
    expect(refused.body.message).toMatch(/super over/i);
    await as(alice).post(url, { matchKey: "R1M1", home: 150, away: 150, penalties: { home: 12, away: 8 } }).expect(201);
  });

  it("basketball league games cannot be drawn", async () => {
    const id = (await create({ name: "Hoops", sport: "basketball", format: "roundRobin", entrants: ["Ants", "Bees", "Cats"] }).expect(201)).body.id;
    const t = await as(alice).get(`/orgs/${aliceOrg}/tournaments/${id}`).expect(200);
    const [a, b] = t.body.entrants;
    const url = `/orgs/${aliceOrg}/tournaments/${id}/results`;
    await as(alice).post(url, { matchKey: `${a.id}:${b.id}`, home: 80, away: 80 }).expect(422);
    await as(alice).post(url, { matchKey: `${a.id}:${b.id}`, home: 82, away: 80 }).expect(201);
  });

  it("volleyball and table tennis league matches are recorded in sets", async () => {
    for (const [sport, settings, good, bad] of [["volleyball", {}, 3, 2], ["volleyball", { bestOf: 3 }, 2, 3], ["table-tennis", {}, 3, 4]] as const) {
      const id = (await create({ name: "Sets league", sport, settings, format: "roundRobin", entrants: ["Ants", "Bees", "Cats"] }).expect(201)).body.id;
      const [a, b] = (await as(alice).get(`/orgs/${aliceOrg}/tournaments/${id}`).expect(200)).body.entrants;
      const url = `/orgs/${aliceOrg}/tournaments/${id}/results`;
      await as(alice).post(url, { matchKey: `${a.id}:${b.id}`, home: bad, away: 1 }).expect(422);
      await as(alice).post(url, { matchKey: `${a.id}:${b.id}`, home: good, away: 1 }).expect(201);
    }
  });

  it("another organization cannot see a sport tournament", async () => {
    const id = (await create({ name: "Private", sport: "chess", format: "roundRobin", entrants: ["Kiran", "Leela"] }).expect(201)).body.id;
    await as(bob).get(`/orgs/${bobOrg}/tournaments/${id}`).expect(404);
  });
});

describe("every format can be run through the API", () => {
  type T = { id: string; entrants: { id: string; name: string }[]; results: { matchKey: string; payload: unknown }[]; role: string; organization: { name: string } };
  const base = () => `/orgs/${aliceOrg}/tournaments`;
  const create = async (body: object): Promise<T> => {
    const id = (await as(alice).post(base(), body).expect(201)).body.id;
    return (await as(alice).get(`${base()}/${id}`).expect(200)).body;
  };
  const send = (t: T, matchKey: string, home: number, away: number, more = {}) => as(carol).post(`${base()}/${t.id}/results`, { matchKey, home, away, ...more });

  it("groups: only pairs from one group meet, and the knockout waits for every group match", async () => {
    const t = await create({ name: "Groups", sport: "football", format: "groups", settings: { groupCount: 2, qualifyPerGroup: 1 }, entrants: ["A", "B", "C", "D"] });
    const [a, b, c, d] = t.entrants.map((e) => e.id);
    await send(t, `${a}:${b}`, 1, 0).expect(422);
    await send(t, "R1M1", 1, 0).expect(422);
    await send(t, `${a}:${d}`, 2, 0).expect(201);
    await send(t, `${b}:${c}`, 0, 1).expect(201);
    await send(t, "R1M1", 1, 0).expect(201);
    // The final is played: turning a group match round would change who was in it.
    const late = await send(t, `${a}:${d}`, 0, 2, { reason: "Swapped" }).expect(422);
    expect(late.body.message).toContain("Clear the later match first");
  });

  it("Swiss: results are taken for the current round only", async () => {
    const t = await create({ name: "Open", sport: "chess", format: "swiss", settings: { swissRounds: 2 }, entrants: ["A", "B", "C", "D"] });
    const ids = t.entrants.map((e) => e.id);
    const pairs = ids.flatMap((x) => ids.filter((y) => y !== x).map((y) => `S1:${x}:${y}`));
    const codes = [];
    for (const k of pairs) codes.push((await send(t, k, 1, 1)).status);
    // Each accepted pair closes the round; the same keys again would be corrections without a reason.
    expect(codes.filter((x) => x === 201)).toHaveLength(2);
    await send(t, "S1:x:y", 1, 0).expect(422);
  });

  it("a league match reported the other way round is the same match", async () => {
    const t = await create({ name: "League", sport: "football", format: "roundRobin", entrants: ["A", "B"] });
    const [a, b] = t.entrants.map((e) => e.id);
    const first = (await send(t, `${a}:${b}`, 3, 1).expect(201)).body;
    await send(t, `${b}:${a}`, 0, 2).expect(400);
    const fixed = (await send(t, `${b}:${a}`, 0, 2, { reason: "Typed the wrong score" }).expect(201)).body;
    expect(fixed.matchKey).toBe(first.matchKey);
    expect(fixed.supersedes).toBe(first.id);
  });

  it("clearing needs a reason, keeps the history, and lets the match be reported again", async () => {
    const t = await create({ name: "Cup", sport: "football", format: "single", entrants: ["A", "B"] });
    const url = `${base()}/${t.id}`;
    await as(carol).post(`${url}/results/clear`, { matchKey: "R1M1", reason: "Nothing there" }).expect(422);
    await send(t, "R1M1", 1, 0).expect(201);
    await as(carol).post(`${url}/results/clear`, { matchKey: "R1M1" }).expect(400);
    await as(bob).post(`${url}/results/clear`, { matchKey: "R1M1", reason: "Mine now" }).expect(404);
    await as(carol).post(`${url}/results/clear`, { matchKey: "R1M1", reason: "Wrong court" }).expect(201);
    expect((await as(alice).get(url).expect(200)).body.results).toEqual([]);
    await send(t, "R1M1", 0, 1).expect(201);
    const log = (await as(carol).get(`${url}/activity`).expect(200)).body;
    expect(log.map((x: { payload: unknown }) => x.payload)).toEqual([{ home: 0, away: 1 }, { cleared: true }, { home: 1, away: 0 }]);
    expect(log[1].reason).toBe("Wrong court");
    await as(bob).get(`${url}/activity`).expect(404);
  });

  it("two people reporting the same match at once: one is saved, the other must give a reason", async () => {
    const t = await create({ name: "Race", sport: "football", format: "single", entrants: ["A", "B"] });
    const both = await Promise.all([send(t, "R1M1", 1, 0), send(t, "R1M1", 0, 1)]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 400]);
  });

  it("the list counts matches, and a tournament says who may do what", async () => {
    const t = await create({ name: "Counted", sport: "football", format: "roundRobin", entrants: ["A", "B", "C"] });
    const [a, b] = t.entrants.map((e) => e.id);
    await send(t, `${a}:${b}`, 1, 0).expect(201);
    const row = (await as(carol).get(base()).expect(200)).body.find((x: { id: string }) => x.id === t.id);
    expect(row).toMatchObject({ entrants: 3, played: 1, total: 3 });
    const seen = (await as(carol).get(`${base()}/${t.id}`).expect(200)).body;
    expect(seen.role).toBe("scorer");
    expect(seen.organization.name).toBe("Alice Club");
  });

  it("a retirement and a walkover send the other side through, and bad ones are refused", async () => {
    const t = await create({ name: "Hurt", sport: "badminton", format: "single", settings: { bestOf: 3 }, entrants: ["A", "B", "C", "D"] });
    await send(t, "R1M1", 2, 0, { retired: "away" }).expect(422);
    await send(t, "R1M1", 0, 0, { walkover: true }).expect(422);
    await send(t, "R1M1", 1, 0, { retired: "nobody" }).expect(400);
    expect((await send(t, "R1M1", 1, 0, { retired: "home" }).expect(201)).body.result).toEqual({ home: 1, away: 0, retired: "home" });
    await send(t, "R1M2", 0, 0, { retired: "away", walkover: true }).expect(201);
    await send(t, "R2M1", 2, 1).expect(201);
  });

  it("refuses a setup that could never be played", async () => {
    await as(alice).post(base(), { name: "Too few", format: "groups", settings: { groupCount: 4 }, entrants: ["A", "B"] }).expect(400);
    await as(alice).post(base(), { name: "Twins", format: "single", entrants: ["Ana", "ana"] }).expect(400);
  });
});

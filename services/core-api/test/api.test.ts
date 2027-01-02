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
let sign: (sub: string, email: string, opts?: { aud?: string; key?: CryptoKey }) => Promise<string>;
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
    new SignJWT({ email, name: email.split("@")[0] })
      .setProtectedHeader({ alg: "RS256", kid: "test" })
      .setSubject(sub).setIssuer(ISSUER).setAudience(opts.aud ?? AUDIENCE).setIssuedAt().setExpirationTime("5m")
      .sign(opts.key ?? privateKey);

  app = await NestFactory.create(
    AppModule.configure({ db: connections.app, auth: { issuer: ISSUER, audience: AUDIENCE, keys: createLocalJWKSet({ keys: [jwk] }) } }),
    { logger: false },
  );
  await app.init();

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
});

describe("sign-in (threat model #5)", () => {
  it("rejects requests without a token", () => http().get("/me").expect(401));
  it("rejects a token signed by someone else's key", async () => {
    await as(await sign(`eve-${run}`, "eve@example.test", { key: attackerKey })).get("/me").expect(401);
  });
  it("rejects a token issued for a different audience", async () => {
    await as(await sign(`eve-${run}`, "eve@example.test", { aud: "some-other-app" })).get("/me").expect(401);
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

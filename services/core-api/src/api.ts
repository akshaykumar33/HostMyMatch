import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  UnprocessableEntityException,
  UseGuards,
} from "@nestjs/common";
import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import { can, canGrant, isRole, type Action, type Role } from "@hostmymatch/authorization";
import {
  DEFAULT_SETTINGS,
  InvalidFixtureError,
  InvalidResultError,
  InvalidSportResultError,
  MAX_ENTRANTS,
  SPORTS,
  matchTotal,
  record,
  setupProblem,
  sportById,
  type FormatId,
  type MatchResult,
  type Participant,
  type TournamentSettings,
  type TournamentSetup,
} from "@hostmymatch/competition-engine";
import { AuthGuard, User, type CurrentUser } from "./auth.ts";
import { Db } from "./db.ts";

const parse = <T>(schema: z.ZodType<T>, body: unknown): T => {
  const r = schema.safeParse(body);
  if (!r.success) throw new BadRequestException(r.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
  return r.data;
};

const uuid = new ParseUUIDPipe({ version: "7", errorHttpStatusCode: 404 });
const PALETTE = ["#4f7dff", "#ff5c5c", "#2fbf71", "#b86bff", "#ff9f1c", "#18c2c9", "#ff4fa3", "#9aa7bd", "#e5d24b", "#5ad2ff", "#ff7a45", "#8bd450"];

/** Opens a tenant-scoped transaction, resolves the caller's role, and enforces one action. */
async function asMember<T>(db: Db, user: CurrentUser, orgId: string, action: Action, fn: (c: import("pg").PoolClient, role: Role) => Promise<T>) {
  return db.tx({ userId: user.id, tenantId: orgId }, async (c) => {
    const role = await db.roleIn(c, user.id);
    if (!isRole(role) || !can(role, action)) throw new ForbiddenException("Your role does not allow this");
    return fn(c, role);
  });
}

@Controller()
@UseGuards(AuthGuard)
export class MeController {
  constructor(@Inject(Db) private readonly db: Db) {}

  @Get("me")
  async me(@User() user: CurrentUser) {
    const orgs = await this.db.tx({ userId: user.id }, async (c) => (await c.query("SELECT id, name, slug, role FROM my_organizations()")).rows);
    return { user: { id: user.id, email: user.email, name: user.name }, organizations: orgs };
  }
}

const CreateOrg = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z.string().regex(/^[a-z0-9](?:[a-z0-9-]{0,48}[a-z0-9])?$/, "lowercase letters, digits and dashes"),
}).strict();

const Invite = z.object({ email: z.email(), role: z.enum(["admin", "organizer", "scorer"]) }).strict();
const Accept = z.object({ token: z.string().min(20).max(200) }).strict();

@Controller("orgs")
@UseGuards(AuthGuard)
export class OrgsController {
  constructor(@Inject(Db) private readonly db: Db) {}

  @Post()
  async create(@User() user: CurrentUser, @Body() body: unknown) {
    const { name, slug } = parse(CreateOrg, body);
    try {
      const id = await this.db.tx({ userId: user.id }, async (c) => (await c.query("SELECT create_organization($1, $2) AS id", [name, slug])).rows[0].id);
      return { id, name, slug, role: "owner" };
    } catch (e) {
      if ((e as { code?: string }).code === "23505") throw new BadRequestException("That address is taken. Choose another slug.");
      throw e;
    }
  }

  @Get(":org/members")
  members(@User() user: CurrentUser, @Param("org", uuid) org: string) {
    return asMember(this.db, user, org, "member.list", async (c) =>
      (await c.query("SELECT u.id, u.display_name AS name, u.email, m.role FROM memberships m JOIN users u ON u.id = m.user_id ORDER BY m.created_at")).rows);
  }

  /** Creates an invitation. The token is returned once and only its hash is stored (threat model #7). */
  @Post(":org/invitations")
  invite(@User() user: CurrentUser, @Param("org", uuid) org: string, @Body() body: unknown) {
    const { email, role } = parse(Invite, body);
    return asMember(this.db, user, org, "invite.create", async (c, actor) => {
      if (!canGrant(actor, role)) throw new ForbiddenException(`A ${actor} cannot invite a ${role}`);
      const token = randomBytes(32).toString("base64url");
      const hash = createHash("sha256").update(token).digest();
      await c.query(
        "INSERT INTO invitations (tenant_id, email, role, token_hash, invited_by, expires_at) VALUES ($1, lower($2), $3, $4, $5, now() + interval '7 days')",
        [org, email, role, hash, user.id],
      );
      return { email: email.toLowerCase(), role, token, expiresInDays: 7 };
    });
  }
}

@Controller("invitations")
@UseGuards(AuthGuard)
export class InvitationsController {
  constructor(@Inject(Db) private readonly db: Db) {}

  /** Accepting is bound to the invited email, single use and time-limited. */
  @Post("accept")
  @HttpCode(200)
  async accept(@User() user: CurrentUser, @Body() body: unknown) {
    const { token } = parse(Accept, body);
    const hash = createHash("sha256").update(token).digest();
    const result = await this.db.tx({ userId: user.id }, async (c) =>
      (await c.query("SELECT tenant_id, role FROM accept_invitation($1, $2)", [hash, user.email])).rows[0] ?? null);
    if (!result) throw new NotFoundException("This invitation is invalid, used or expired, or was sent to a different email");
    return { organizationId: result.tenant_id, role: result.role };
  }
}

const CreateTournament = z.object({
  name: z.string().trim().min(1).max(160),
  game: z.string().trim().max(80).default(""),
  format: z.enum(["single", "double", "roundRobin", "groups", "swiss"]),
  /** Sport profile id (ADR-0008). Optional so older clients keep working with the generic rules. */
  sport: z.enum(SPORTS.map((s) => s.id) as [string, ...string[]]).optional(),
  settings: z.record(z.string(), z.union([z.number(), z.boolean()])).default({}),
  entrants: z.array(z.string().trim().min(1).max(80)).min(2).max(MAX_ENTRANTS),
}).strict();

const ReportResult = z.object({
  matchKey: z.string().min(2).max(80), // league keys are "<uuid>:<uuid>" (73 chars)
  home: z.number().int().min(0).max(999),
  away: z.number().int().min(0).max(999),
  penalties: z.object({ home: z.number().int().min(0), away: z.number().int().min(0) }).strict().optional(),
  /** The side that could not finish; with `walkover`, the side that never started. Knockout matches only. */
  retired: z.enum(["home", "away"]).optional(),
  walkover: z.literal(true).optional(),
  reason: z.string().trim().max(300).optional(),
}).strict();

const ClearResult = z.object({ matchKey: z.string().min(2).max(80), reason: z.string().trim().min(1).max(300) }).strict();

/** Known settings over the defaults; anything of the wrong kind falls back to the default. */
function settingsOf(raw: Record<string, unknown>): TournamentSettings {
  const known = Object.entries(DEFAULT_SETTINGS).map(([k, v]) => [k, typeof raw[k] === typeof v ? raw[k] : v]);
  return Object.fromEntries(known) as TournamentSettings;
}

@Controller("orgs/:org/tournaments")
@UseGuards(AuthGuard)
export class TournamentsController {
  constructor(@Inject(Db) private readonly db: Db) {}

  @Get()
  list(@User() user: CurrentUser, @Param("org", uuid) org: string) {
    return asMember(this.db, user, org, "tournament.read", async (c) =>
      (await c.query(
        `SELECT t.id, t.name, t.game, t.format, t.sport, t.settings, t.created_at,
           (SELECT count(*)::int FROM entrants e WHERE e.tournament_id = t.id) AS entrants,
           (SELECT count(*)::int FROM (SELECT DISTINCT ON (r.match_key) r.payload FROM results r WHERE r.tournament_id = t.id
              ORDER BY r.match_key, r.reported_at DESC, r.id DESC) latest WHERE NOT latest.payload ? 'cleared') AS played
         FROM tournaments t ORDER BY t.created_at DESC`)).rows.map(({ settings, ...t }) => ({
        ...t, total: matchTotal({ format: t.format, settings: settingsOf(settings) }, t.entrants),
      })));
  }

  @Post()
  create(@User() user: CurrentUser, @Param("org", uuid) org: string, @Body() body: unknown) {
    const t = parse(CreateTournament, body);
    const lower = t.entrants.map((e) => e.toLowerCase());
    if (new Set(lower).size !== lower.length) throw new BadRequestException("Entrant names must be unique");
    if (t.sport) {
      const sport = sportById(t.sport);
      const bestOf = Number(t.settings.bestOf ?? sport.defaultBestOf);
      if (!sport.bestOf.includes(bestOf)) throw new BadRequestException(`${sport.name} does not play best of ${bestOf}`);
      t.settings = { ...t.settings, bestOf };
    }
    const problem = setupProblem({ format: t.format, settings: settingsOf(t.settings) }, t.entrants);
    if (problem) throw new BadRequestException(problem);
    return asMember(this.db, user, org, "tournament.create", async (c) => {
      const id = (await c.query(
        "INSERT INTO tournaments (tenant_id, name, game, format, sport, settings, created_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
        [org, t.name, t.game, t.format, t.sport ?? null, t.settings, user.id],
      )).rows[0].id;
      for (const [i, name] of t.entrants.entries()) {
        const code = name.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3).toUpperCase() || `T${i + 1}`;
        await c.query("INSERT INTO entrants (tenant_id, tournament_id, seed, name, code, color) VALUES ($1, $2, $3, $4, $5, $6)",
          [org, id, i + 1, name, code, PALETTE[i % PALETTE.length]]);
      }
      return { id };
    });
  }

  @Get(":id")
  get(@User() user: CurrentUser, @Param("org", uuid) org: string, @Param("id", uuid) id: string) {
    return asMember(this.db, user, org, "tournament.read", async (c, role) => {
      const t = await load(c, id);
      const organization = (await c.query("SELECT id, name FROM organizations WHERE id = $1", [org])).rows[0];
      return { ...t, results: t.results.filter(live), organization, role };
    });
  }

  /** What an organizer needs to see first: every figure is counted from recorded results. */
  @Get(":id/activity")
  activity(@User() user: CurrentUser, @Param("org", uuid) org: string, @Param("id", uuid) id: string) {
    return asMember(this.db, user, org, "tournament.read", async (c) => {
      await load(c, id);
      return (await c.query(
        `SELECT r.id, r.match_key AS "matchKey", r.payload, r.reason, r.supersedes IS NOT NULL AS "corrected", r.reported_at AS "at", u.display_name AS "by"
         FROM results r JOIN users u ON u.id = r.reported_by WHERE r.tournament_id = $1 ORDER BY r.reported_at DESC, r.id DESC LIMIT 50`, [id])).rows;
    });
  }

  /** Appends a result after the engine accepts it; a correction supersedes the previous one. */
  @Post(":id/results")
  report(@User() user: CurrentUser, @Param("org", uuid) org: string, @Param("id", uuid) id: string, @Body() body: unknown) {
    const r = parse(ReportResult, body);
    return asMember(this.db, user, org, "result.report", async (c) => {
      const t = await load(c, id, true);
      const score: MatchResult = { home: r.home, away: r.away, ...(r.penalties ? { penalties: r.penalties } : {}), ...(r.retired ? { retired: r.retired } : {}), ...(r.walkover ? { walkover: true } : {}) };
      const { key, result } = accept(t, r.matchKey, score);
      const previous = t.results.find((x) => x.matchKey === key);
      if (previous && live(previous) && !r.reason) throw new BadRequestException("Correcting a result needs a reason");
      const row = await append(c, { org, id, key, payload: result, supersedes: previous?.id ?? null, reason: r.reason ?? null, by: user.id });
      return { id: row.id, matchKey: key, result, reportedAt: row.reported_at, supersedes: previous?.id ?? null };
    });
  }

  /** Takes a result back, so the match can be played or entered again. The old row and the reason stay on record. */
  @Post(":id/results/clear")
  clear(@User() user: CurrentUser, @Param("org", uuid) org: string, @Param("id", uuid) id: string, @Body() body: unknown) {
    const { matchKey, reason } = parse(ClearResult, body);
    return asMember(this.db, user, org, "result.report", async (c) => {
      const t = await load(c, id, true);
      const { key } = accept(t, matchKey, null);
      const previous = t.results.find((x) => x.matchKey === key)!;
      const row = await append(c, { org, id, key, payload: { cleared: true }, supersedes: previous.id, reason, by: user.id });
      return { id: row.id, matchKey: key, result: null, reportedAt: row.reported_at, supersedes: previous.id };
    });
  }
}

type Row = { id: string; matchKey: string; payload: MatchResult | { cleared: true } };
type Loaded = { id: string; name: string; game: string; format: FormatId; sport: string | null; settings: Record<string, unknown>; created_at: string; entrants: Participant[]; results: Row[] };

const live = (r: Row): r is Row & { payload: MatchResult } => !("cleared" in r.payload);

/** `lock` makes two people reporting at once take turns, so each is checked against the other's result. */
async function load(c: import("pg").PoolClient, id: string, lock = false): Promise<Loaded> {
  const t = (await c.query(`SELECT id, name, game, format, sport, settings, created_at FROM tournaments WHERE id = $1${lock ? " FOR UPDATE" : ""}`, [id])).rows[0];
  if (!t) throw new NotFoundException("Tournament not found");
  const entrants = (await c.query("SELECT id, name, code, color FROM entrants WHERE tournament_id = $1 ORDER BY seed", [id])).rows;
  // Latest row per match wins: corrections supersede, nothing is overwritten.
  const results = (await c.query(
    `SELECT DISTINCT ON (match_key) id, match_key AS "matchKey", payload FROM results WHERE tournament_id = $1 ORDER BY match_key, reported_at DESC, id DESC`,
    [id])).rows;
  return { ...t, entrants, results };
}

async function append(c: import("pg").PoolClient, r: { org: string; id: string; key: string; payload: unknown; supersedes: string | null; reason: string | null; by: string }) {
  // clock_timestamp, not now(): after waiting for the lock, this row must still sort after the one it replaces.
  return (await c.query(
    "INSERT INTO results (tenant_id, tournament_id, match_key, payload, supersedes, reason, reported_by, reported_at) VALUES ($1, $2, $3, $4, $5, $6, $7, clock_timestamp()) RETURNING id, reported_at",
    [r.org, r.id, r.key, r.payload, r.supersedes, r.reason, r.by])).rows[0] as { id: string; reported_at: string };
}

/** The engine decides: the sport's rules, the format's structure, and no quiet change to later matches. */
function accept(t: Loaded, matchKey: string, score: MatchResult | null): { key: string; result: MatchResult | null } {
  const setup: TournamentSetup = { format: t.format, ...(t.sport ? { sport: t.sport } : {}), settings: settingsOf(t.settings), participants: t.entrants };
  try {
    return record(setup, Object.fromEntries(t.results.filter(live).map((x) => [x.matchKey, x.payload])), matchKey, score);
  } catch (e) {
    if (e instanceof InvalidResultError || e instanceof InvalidFixtureError || e instanceof InvalidSportResultError || e instanceof RangeError) throw new UnprocessableEntityException(e.message);
    throw e;
  }
}

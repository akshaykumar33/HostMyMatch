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
  InvalidFixtureError,
  InvalidResultError,
  assertBestOf,
  drawFromSeeds,
  resolveDoubleElimination,
  resolveKnockout,
  standings,
  SPORTS,
  sportById,
  leagueBestOf,
  validateSportResult,
  InvalidSportResultError,
  type MatchResult,
  type Participant,
  type RoundRobinResult,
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
  entrants: z.array(z.string().trim().min(1).max(80)).min(2).max(128),
}).strict();

const ReportResult = z.object({
  matchKey: z.string().min(2).max(80), // league keys are "<uuid>:<uuid>" (73 chars)
  home: z.number().int().min(0).max(999),
  away: z.number().int().min(0).max(999),
  penalties: z.object({ home: z.number().int().min(0), away: z.number().int().min(0) }).strict().optional(),
  reason: z.string().trim().max(300).optional(),
}).strict();

@Controller("orgs/:org/tournaments")
@UseGuards(AuthGuard)
export class TournamentsController {
  constructor(@Inject(Db) private readonly db: Db) {}

  @Get()
  list(@User() user: CurrentUser, @Param("org", uuid) org: string) {
    return asMember(this.db, user, org, "tournament.read", async (c) =>
      (await c.query("SELECT id, name, game, format, sport, created_at FROM tournaments ORDER BY created_at DESC")).rows);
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
    return asMember(this.db, user, org, "tournament.read", (c) => load(c, id));
  }

  /** Appends a result after the engine accepts it; a correction supersedes the previous one. */
  @Post(":id/results")
  report(@User() user: CurrentUser, @Param("org", uuid) org: string, @Param("id", uuid) id: string, @Body() body: unknown) {
    const r = parse(ReportResult, body);
    return asMember(this.db, user, org, "result.report", async (c) => {
      const t = await load(c, id);
      const previous = t.results.find((x) => x.matchKey === r.matchKey);
      if (previous && !r.reason) throw new BadRequestException("Correcting a result needs a reason");
      const result: MatchResult = { home: r.home, away: r.away, ...(r.penalties ? { penalties: r.penalties } : {}) };
      validate(t, r.matchKey, result);
      const row = (await c.query(
        "INSERT INTO results (tenant_id, tournament_id, match_key, payload, supersedes, reason, reported_by) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, reported_at",
        [org, id, r.matchKey, result, previous?.id ?? null, r.reason ?? null, user.id],
      )).rows[0];
      return { id: row.id, matchKey: r.matchKey, result, reportedAt: row.reported_at, supersedes: previous?.id ?? null };
    });
  }
}

type Loaded = {
  id: string; name: string; game: string; format: string; sport: string | null; settings: Record<string, unknown>;
  entrants: Participant[]; results: { id: string; matchKey: string; payload: MatchResult }[];
};

async function load(c: import("pg").PoolClient, id: string): Promise<Loaded> {
  const t = (await c.query("SELECT id, name, game, format, sport, settings FROM tournaments WHERE id = $1", [id])).rows[0];
  if (!t) throw new NotFoundException("Tournament not found");
  const entrants = (await c.query("SELECT id, name, code, color FROM entrants WHERE tournament_id = $1 ORDER BY seed", [id])).rows;
  // Latest row per match wins: corrections supersede, nothing is overwritten.
  const results = (await c.query(
    `SELECT DISTINCT ON (match_key) id, match_key AS "matchKey", payload FROM results WHERE tournament_id = $1 ORDER BY match_key, reported_at DESC, id DESC`,
    [id])).rows;
  return { ...t, entrants, results };
}

function validate(t: Loaded, matchKey: string, result: MatchResult) {
  const byKey: Record<string, MatchResult> = Object.fromEntries(t.results.filter((x) => x.matchKey !== matchKey).map((x) => [x.matchKey, x.payload]));
  byKey[matchKey] = result;
  try {
    const bestOf = Number(t.settings.bestOf ?? 1);
    const knockout = t.format === "single" || t.format === "double";
    // The sport's rules first (draws, deciders, sets), then the format's structure.
    if (t.sport) {
      const sport = sportById(t.sport);
      validateSportResult(sport, result, { knockout, bestOf: knockout ? bestOf : leagueBestOf(sport, bestOf) });
    }
    else if (knockout && bestOf > 1) assertBestOf(result, bestOf);
    if (t.format === "single") resolveKnockout(drawFromSeeds(t.entrants), byKey);
    else if (t.format === "double") resolveDoubleElimination(drawFromSeeds(t.entrants), byKey, { grandFinalReset: t.settings.grandFinalReset !== false });
    else if (t.format === "roundRobin") {
      // match keys for a league are "<homeEntrantId>:<awayEntrantId>"
      const league: RoundRobinResult[] = Object.entries(byKey).map(([k, v]) => {
        const [home, away] = k.split(":");
        if (!home || !away) throw new InvalidFixtureError(`league results are keyed home:away, got ${k}`);
        return { home, away, homeScore: v.home, awayScore: v.away };
      });
      const sport = t.sport ? sportById(t.sport) : null;
      standings(t.entrants, league, sport ? { points: sport.points, tieBreakers: sport.tieBreakers } : undefined);
    } else {
      throw new UnprocessableEntityException(`Recording ${t.format} results through the API arrives with the next release`);
    }
  } catch (e) {
    if (e instanceof InvalidResultError || e instanceof InvalidFixtureError || e instanceof InvalidSportResultError || e instanceof RangeError) throw new UnprocessableEntityException(e.message);
    throw e;
  }
}

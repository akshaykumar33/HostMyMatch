import {
  createParamDecorator,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from "@nestjs/common";
import { jwtVerify, type JWTVerifyGetKey } from "jose";
import { Db } from "./db.ts";

export const AUTH_CONFIG = Symbol("AUTH_CONFIG");
export interface AuthConfig {
  issuer: string;
  audience: string;
  /** Resolves signing keys: the issuer's JWKS in production, a local key set in tests. */
  keys: JWTVerifyGetKey;
  /** Some providers (Auth0) only allow extra claims under a name that is a web address. */
  claimPrefix?: string;
  /** Only for a sign-in service on this computer, which cannot send the confirmation email. */
  allowUnconfirmedEmail?: boolean;
}

export interface CurrentUser {
  id: string;
  subject: string;
  email: string;
  name: string;
}

/**
 * Verifies the bearer token (signature, issuer, audience, expiry) and maps its subject to a
 * HostMyMatch user. Identity always comes from the verified token, never from the request body
 * or headers the client controls (threat model #5).
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(AUTH_CONFIG) private readonly config: AuthConfig, @Inject(Db) private readonly db: Db) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest();
    const header: string | undefined = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Sign in required");
    let payload;
    try {
      ({ payload } = await jwtVerify(header.slice(7), this.config.keys, {
        issuer: this.config.issuer,
        audience: this.config.audience,
        algorithms: ["RS256", "ES256"],
      }));
    } catch {
      throw new UnauthorizedException("Sign in required");
    }
    const subject = String(payload.sub ?? "");
    const claim = (k: string) => payload[`${this.config.claimPrefix ?? ""}${k}`];
    const email = String(claim("email") ?? "");
    const name = String(claim("name") ?? payload.preferred_username ?? email);
    if (!subject || !email) throw new UnauthorizedException("Token is missing subject or email");
    // Invitations go to an email address, so an address nobody has proved they own does not count.
    // 403, not 401: signing in again would not help, confirming the address does.
    if (!this.config.allowUnconfirmedEmail && claim("email_verified") !== true) throw new ForbiddenException("Confirm your email address first");
    const id = await this.db.tx({}, async (c) =>
      (await c.query("SELECT ensure_user($1, $2, $3) AS id", [subject, email, name])).rows[0].id as string);
    req.user = { id, subject, email, name } satisfies CurrentUser;
    return true;
  }
}

export const User = createParamDecorator((_: unknown, ctx: ExecutionContext): CurrentUser => ctx.switchToHttp().getRequest().user);

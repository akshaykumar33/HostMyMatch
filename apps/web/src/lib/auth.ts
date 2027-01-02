import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { EncryptJWT, jwtDecrypt, base64url } from "jose";
import * as oidc from "openid-client";
import { sessionStore } from "./session-store";

// Backend-for-frontend sign-in (ADR-0006, threat model #5 and #10).
// The Next.js server runs the OIDC authorization-code flow with PKCE (Keycloak locally, Auth0 online: ADR-0015) and keeps
// the tokens server-side. The browser holds only a random session id in an HttpOnly, SameSite=Lax
// cookie (tokens together exceed the 4 KB cookie limit, and keeping them off the client is safer).
// Pages call the API from the server with the token.

const ISSUER = process.env.OIDC_ISSUER ?? "http://localhost:8180/realms/hostmymatch";
const CLIENT_ID = process.env.OIDC_CLIENT_ID ?? "hostmymatch-web";
export const APP_URL = process.env.APP_URL ?? "http://localhost:3100";
export const API_URL = process.env.API_URL ?? "http://127.0.0.1:4100";
/** A hosted copy without a sign-in service says so instead of sending people to an address that is not there. */
export const SIGN_IN_READY = Boolean(process.env.OIDC_ISSUER) || !process.env.VERCEL;
const SESSION = "hmm_session";
const FLOW = "hmm_oidc_flow";
const secure = APP_URL.startsWith("https://");

// The session key: SESSION_SECRET (32 bytes, base64url) in any real environment. Locally, one random
// key per server start, shared through globalThis because pages and route handlers each load their
// own copy of this file. Sessions then end when the server restarts. Nothing is committed.
function sessionKey(): Uint8Array {
  if (process.env.SESSION_SECRET) return base64url.decode(process.env.SESSION_SECRET);
  if (process.env.SESSION_DB_HOST) throw new Error("Set SESSION_SECRET: sessions in a database need one key that every server shares");
  const g = globalThis as typeof globalThis & { __hmmSessionKey?: Uint8Array };
  return (g.__hmmSessionKey ??= crypto.getRandomValues(new Uint8Array(32)));
}

let configPromise: Promise<oidc.Configuration> | null = null;
export function oidcConfig() {
  configPromise ??= oidc.discovery(new URL(ISSUER), CLIENT_ID, undefined, process.env.OIDC_CLIENT_SECRET ? oidc.ClientSecretPost(process.env.OIDC_CLIENT_SECRET) : oidc.None(), {
    // Local Keycloak is plain http on loopback; never allow this for a non-local issuer.
    execute: ISSUER.startsWith("http://localhost") ? [oidc.allowInsecureRequests] : [],
  });
  return configPromise;
}

export interface Session {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  expiresAt: number; // epoch seconds
  name: string;
  email: string;
}

const SESSION_SECONDS = 8 * 3600;
const readSession = async (id: string | undefined) => (id ? open<{ s: Session }>((await sessionStore.get(id)) ?? undefined).then((p) => p?.s ?? null) : null);
const newSessionId = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");

const cookieOptions = { httpOnly: true, sameSite: "lax" as const, secure, path: "/" };

async function seal(payload: object, maxAgeSeconds: number) {
  return new EncryptJWT({ ...payload }).setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt().setExpirationTime(`${maxAgeSeconds}s`).encrypt(sessionKey());
}
async function open<T>(value: string | undefined): Promise<T | null> {
  if (!value) return null;
  try { return (await jwtDecrypt(value, sessionKey())).payload as T; } catch { return null; }
}

/** Starts sign-in: returns the Keycloak URL and stores state + PKCE verifier in a short-lived cookie. */
export async function beginSignIn(next: string) {
  const config = await oidcConfig();
  const verifier = oidc.randomPKCECodeVerifier();
  const state = oidc.randomState();
  const store = await cookies();
  store.set(FLOW, await seal({ verifier, state, next }, 600), { ...cookieOptions, maxAge: 600 });
  return oidc.buildAuthorizationUrl(config, {
    redirect_uri: `${APP_URL}/auth/callback`,
    scope: process.env.OIDC_SCOPE ?? "openid profile email",
    ...(process.env.OIDC_AUDIENCE ? { audience: process.env.OIDC_AUDIENCE } : {}),
    code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    code_challenge_method: "S256",
    state,
  });
}

/** Completes sign-in from the callback URL; returns where to go next. */
export async function completeSignIn(currentUrl: URL): Promise<string> {
  const store = await cookies();
  const flow = await open<{ verifier: string; state: string; next: string }>(store.get(FLOW)?.value);
  store.delete(FLOW);
  if (!flow) throw new Error("Sign-in expired. Please try again.");
  const tokens = await oidc.authorizationCodeGrant(await oidcConfig(), currentUrl, {
    pkceCodeVerifier: flow.verifier,
    expectedState: flow.state,
  });
  await saveTokens(tokens);
  return safeNext(flow.next);
}

async function saveTokens(tokens: oidc.TokenEndpointResponse & oidc.TokenEndpointResponseHelpers) {
  const claims = tokens.claims();
  const session: Session = {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    idToken: tokens.id_token,
    expiresAt: Math.floor(Date.now() / 1000) + (tokens.expiresIn() ?? 300),
    name: String(claims?.name ?? claims?.email ?? "You"),
    email: String(claims?.email ?? ""),
  };
  const store = await cookies();
  const existing = store.get(SESSION)?.value;
  if (existing) await sessionStore.delete(existing);
  const id = newSessionId();
  await sessionStore.set(id, await seal({ s: session }, SESSION_SECONDS), SESSION_SECONDS);
  store.set(SESSION, id, { ...cookieOptions, maxAge: SESSION_SECONDS });
}

/** Refreshes an expired access token. Only callable where cookies can be written. */
export async function refreshSession(): Promise<boolean> {
  const s = await getSession({ allowExpired: true });
  if (!s?.refreshToken) return false;
  try {
    await saveTokens(await oidc.refreshTokenGrant(await oidcConfig(), s.refreshToken));
    return true;
  } catch {
    const store = await cookies();
    const id = store.get(SESSION)?.value;
    if (id) await sessionStore.delete(id);
    store.delete(SESSION);
    return false;
  }
}

export async function getSession(opts: { allowExpired?: boolean } = {}): Promise<Session | null> {
  const id = (await cookies()).get(SESSION)?.value;
  if (!id) return null;
  await connection(); // the store and the clock belong to this request, never to a prerender
  const s = await readSession(id);
  if (!s) return null;
  if (!opts.allowExpired && s.expiresAt - 15 < Date.now() / 1000) return null;
  return s;
}

export async function hasExpiredSession() {
  return !(await getSession()) && !!(await getSession({ allowExpired: true }));
}

export async function endSession(): Promise<string> {
  const s = await getSession({ allowExpired: true });
  const store = await cookies();
  const id = store.get(SESSION)?.value;
  if (id) await sessionStore.delete(id);
  store.delete(SESSION);
  const config = await oidcConfig();
  return oidc.buildEndSessionUrl(config, {
    post_logout_redirect_uri: `${APP_URL}/`,
    ...(s?.idToken ? { id_token_hint: s.idToken } : {}),
  }).href;
}

/** Only same-site relative paths, so a crafted `next` cannot bounce people to another site. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

/** Calls the core API as the signed-in user. */
export async function api<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const s = await getSession();
  if (!s) throw new ApiError(401, "Sign in required");
  const res = await fetch(`${API_URL}${path}`, {
    method: init.method ?? "GET",
    headers: { Authorization: `Bearer ${s.accessToken}`, ...(init.body ? { "Content-Type": "application/json" } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, Array.isArray(body.message) ? body.message.join("; ") : body.message ?? res.statusText);
  }
  return res.json() as Promise<T>;
}

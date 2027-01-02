import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.ts";

// Local defaults match infrastructure/local (PostgreSQL on 55432, Keycloak on 8180). Any other
// environment sets these explicitly; there are no secrets in this file.
const env = (k: string, d: string) => process.env[k] ?? d;

/** The API with its settings read from the environment, ready to listen or to serve as a function. */
export async function createApi() {
  const host = env("PGHOST", "127.0.0.1");
  const local = host === "127.0.0.1" || host === "localhost";
  const issuer = env("OIDC_ISSUER", "http://localhost:8180/realms/hostmymatch");
  const app = await NestFactory.create(
    AppModule.configure({
      db: {
        host,
        port: Number(env("POSTGRES_PORT", local ? "55432" : "5432")),
        database: env("PGDATABASE", "hostmymatch"),
        user: "hmm_app",
        password: process.env.HMM_APP_PASSWORD,
        ssl: local ? false : true, // verified TLS everywhere but this computer
        ...(process.env.VERCEL ? { max: 3, idleTimeoutMillis: 5_000 } : {}),
      },
      auth: {
        issuer,
        allowUnconfirmedEmail: new URL(issuer).hostname === "localhost" && !process.env.VERCEL,
        audience: env("OIDC_AUDIENCE", "hostmymatch-api"),
        jwksUri: process.env.OIDC_JWKS_URI,
        claimPrefix: process.env.OIDC_CLAIM_PREFIX,
      },
    }),
  );
  // Only the web app's server calls the API (backend-for-frontend); browsers never do directly.
  app.enableCors({ origin: false });
  return app;
}

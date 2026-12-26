import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module.ts";

// Local defaults match infrastructure/local (PostgreSQL on 55432, Keycloak on 8180). Any other
// environment sets these explicitly; there are no secrets in this file.
const env = (k: string, d: string) => process.env[k] ?? d;

const app = await NestFactory.create(
  AppModule.configure({
    db: {
      host: env("PGHOST", "127.0.0.1"),
      port: Number(env("POSTGRES_PORT", "55432")),
      database: "hostmymatch",
      user: "hmm_app",
      password: process.env.HMM_APP_PASSWORD,
    },
    auth: {
      issuer: env("OIDC_ISSUER", "http://localhost:8180/realms/hostmymatch"),
      audience: env("OIDC_AUDIENCE", "hostmymatch-api"),
    },
  }),
);
// Only the web app's server calls the API (backend-for-frontend); browsers never do directly.
app.enableCors({ origin: false });
app.enableShutdownHooks();
const port = Number(env("PORT", "4100"));
await app.listen(port, "127.0.0.1");
console.log(`core-api listening on http://127.0.0.1:${port}`);

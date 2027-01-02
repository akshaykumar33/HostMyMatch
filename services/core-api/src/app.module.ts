import "reflect-metadata";
import { Module, type DynamicModule } from "@nestjs/common";
import { createRemoteJWKSet, type JWTVerifyGetKey } from "jose";
import type pg from "pg";
import { InvitationsController, MeController, OrgsController, TournamentsController } from "./api.ts";
import { AUTH_CONFIG, AuthGuard, type AuthConfig } from "./auth.ts";
import { DB_CONFIG, Db } from "./db.ts";

export interface AppOptions {
  db: pg.PoolConfig;
  auth: { issuer: string; audience: string; keys?: JWTVerifyGetKey; jwksUri?: string; claimPrefix?: string; allowUnconfirmedEmail?: boolean };
}

@Module({})
export class AppModule {
  /** Keys come from `jwksUri`, or from the path Keycloak publishes them on. */
  static configure(options: AppOptions): DynamicModule {
    const auth: AuthConfig = {
      issuer: options.auth.issuer,
      audience: options.auth.audience,
      claimPrefix: options.auth.claimPrefix,
      allowUnconfirmedEmail: options.auth.allowUnconfirmedEmail,
      keys: options.auth.keys ?? createRemoteJWKSet(new URL(options.auth.jwksUri ?? `${options.auth.issuer}/protocol/openid-connect/certs`)),
    };
    return {
      module: AppModule,
      controllers: [MeController, OrgsController, InvitationsController, TournamentsController],
      providers: [
        { provide: DB_CONFIG, useValue: options.db },
        { provide: AUTH_CONFIG, useValue: auth },
        Db,
        AuthGuard,
      ],
    };
  }
}

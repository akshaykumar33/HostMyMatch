import "reflect-metadata";
import { Module, type DynamicModule } from "@nestjs/common";
import { createRemoteJWKSet, type JWTVerifyGetKey } from "jose";
import type pg from "pg";
import { InvitationsController, MeController, OrgsController, TournamentsController } from "./api.ts";
import { AUTH_CONFIG, AuthGuard, type AuthConfig } from "./auth.ts";
import { DB_CONFIG, Db } from "./db.ts";

export interface AppOptions {
  db: pg.PoolConfig;
  auth: { issuer: string; audience: string; keys?: JWTVerifyGetKey };
}

@Module({})
export class AppModule {
  /** Keys default to the issuer's published JWKS (OIDC discovery path used by Keycloak). */
  static configure(options: AppOptions): DynamicModule {
    const auth: AuthConfig = {
      issuer: options.auth.issuer,
      audience: options.auth.audience,
      keys: options.auth.keys ?? createRemoteJWKSet(new URL(`${options.auth.issuer}/protocol/openid-connect/certs`)),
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

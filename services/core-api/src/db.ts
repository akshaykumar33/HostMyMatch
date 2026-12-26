import { Inject, Injectable, NotFoundException, type OnModuleDestroy } from "@nestjs/common";
import pg from "pg";

export const DB_CONFIG = Symbol("DB_CONFIG");

/**
 * Every query runs inside a transaction with the acting user and organization set locally, so
 * PostgreSQL row-level security (migration 0001) applies to all of it. The API connects as
 * hmm_app, which cannot bypass RLS. There is no un-scoped query path.
 */
@Injectable()
export class Db implements OnModuleDestroy {
  private readonly pool: pg.Pool;

  constructor(@Inject(DB_CONFIG) config: pg.PoolConfig) {
    this.pool = new pg.Pool({ max: 10, ...config });
  }

  async tx<T>(ctx: { userId?: string; tenantId?: string }, fn: (c: pg.PoolClient) => Promise<T>): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      if (ctx.userId) await client.query("SELECT set_config('app.user_id', $1, true)", [ctx.userId]);
      if (ctx.tenantId) await client.query("SELECT set_config('app.tenant_id', $1, true)", [ctx.tenantId]);
      const out = await fn(client);
      await client.query("COMMIT");
      return out;
    } catch (e) {
      await client.query("ROLLBACK");
      throw e;
    } finally {
      client.release();
    }
  }

  /** The caller's role in an organization, or a 404 that does not reveal whether it exists. */
  async roleIn(c: pg.PoolClient, userId: string): Promise<string> {
    const r = await c.query("SELECT role FROM memberships WHERE user_id = $1", [userId]);
    if (r.rowCount === 0) throw new NotFoundException("Organization not found");
    return r.rows[0].role;
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}

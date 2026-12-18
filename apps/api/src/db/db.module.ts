import { Global, Inject, Injectable, Module, type OnModuleDestroy } from '@nestjs/common';
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import { CONFIG, carregarConfig, type Config } from '../config/config.js';
import * as schema from './schema.js';

export type Db = NodePgDatabase<typeof schema>;
export const DB = Symbol('DB');

@Injectable()
class PoolHolder implements OnModuleDestroy {
  readonly pool: pg.Pool;
  constructor(@Inject(CONFIG) config: Config) {
    this.pool = new pg.Pool({ connectionString: config.DATABASE_URL, max: 10 });
  }
  async onModuleDestroy() {
    await this.pool.end();
  }
}

/** Configuração e banco, disponíveis para todos os módulos. */
@Global()
@Module({
  providers: [
    { provide: CONFIG, useFactory: () => carregarConfig() },
    PoolHolder,
    {
      provide: DB,
      inject: [PoolHolder],
      useFactory: (h: PoolHolder): Db => drizzle(h.pool, { schema }),
    },
  ],
  exports: [CONFIG, DB],
})
export class DbModule {}

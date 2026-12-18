import {
  Inject,
  Injectable,
  Logger,
  Module,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import { SchedulerRegistry, ScheduleModule } from '@nestjs/schedule';
import { desc, eq } from 'drizzle-orm';
import { CONFIG, type Config } from '../config/config.js';
import { DB, type Db } from '../db/db.module.js';
import { syncRuns } from '../db/schema.js';
import { PncpModule } from '../pncp/pncp.module.js';
import { ItensService } from './itens.service.js';
import { MotorService } from './motor.service.js';
import { SyncService } from './sync.service.js';

/** Agenda a sincronização a cada SYNC_INTERVALO_MIN e, se preciso, roda uma na subida. */
@Injectable()
class Agendador implements OnApplicationBootstrap {
  private readonly log = new Logger('Agendador');

  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(DB) private readonly db: Db,
    private readonly registro: SchedulerRegistry,
    private readonly sync: SyncService,
  ) {}

  async onApplicationBootstrap() {
    const minutos = this.config.SYNC_INTERVALO_MIN;
    if (!minutos || process.env.VITEST) return;

    const rodar = () => void this.sync.sincronizar().catch((e) => this.log.error(e));
    this.registro.addInterval('sync-pncp', setInterval(rodar, minutos * 60_000));
    this.log.log(`Sincronização com o PNCP a cada ${minutos} min`);

    if (this.config.SYNC_AO_INICIAR) {
      const [ultima] = await this.db
        .select({ inicio: syncRuns.startedAt })
        .from(syncRuns)
        .where(eq(syncRuns.status, 'ok'))
        .orderBy(desc(syncRuns.startedAt))
        .limit(1);
      if (!ultima || Date.now() - ultima.inicio.getTime() > minutos * 60_000) rodar();
    }
  }
}

@Module({
  imports: [ScheduleModule.forRoot(), PncpModule],
  providers: [ItensService, MotorService, SyncService, Agendador],
  exports: [ItensService, MotorService, SyncService],
})
export class SyncModule {}

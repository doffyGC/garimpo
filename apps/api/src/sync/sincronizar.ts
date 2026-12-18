// Roda uma sincronização com o PNCP e sai. Uso: npm run sync -w @garimpo/api
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { carregarEnvLocal } from '../config/config.js';
import { SyncService } from './sync.service.js';

// Só sincroniza e sai: sem agendamento neste processo.
process.env.SYNC_INTERVALO_MIN = '0';
carregarEnvLocal();
const app = await NestFactory.createApplicationContext(AppModule);
const resumo = await app.get(SyncService).sincronizar();
console.log(resumo);
await app.close();
process.exit(resumo?.status === 'ok' ? 0 : 1);

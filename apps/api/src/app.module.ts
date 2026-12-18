import { Module } from '@nestjs/common';
import { HealthController } from './health/health.controller.js';
import { PncpModule } from './pncp/pncp.module.js';

@Module({
  imports: [PncpModule],
  controllers: [HealthController],
})
export class AppModule {}

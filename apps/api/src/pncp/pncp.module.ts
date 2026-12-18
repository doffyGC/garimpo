import { Module } from '@nestjs/common';
import { CONFIG, type Config } from '../config/config.js';
import { PncpClient } from './pncp.client.js';

@Module({
  providers: [
    {
      provide: PncpClient,
      inject: [CONFIG],
      useFactory: (config: Config) =>
        new PncpClient({ baseUrl: config.PNCP_BASE_URL, timeoutMs: config.PNCP_TIMEOUT_MS }),
    },
  ],
  exports: [PncpClient],
})
export class PncpModule {}

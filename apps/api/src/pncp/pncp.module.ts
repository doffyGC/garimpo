import { Module } from '@nestjs/common';
import { PncpClient } from './pncp.client.js';

@Module({
  providers: [
    {
      provide: PncpClient,
      useFactory: () =>
        new PncpClient({
          baseUrl: process.env.PNCP_BASE_URL,
          timeoutMs: Number(process.env.PNCP_TIMEOUT_MS ?? 30_000),
        }),
    },
  ],
  exports: [PncpClient],
})
export class PncpModule {}

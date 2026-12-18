import { BadRequestException, Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_GUARD, APP_PIPE } from '@nestjs/core';
import { AuthController } from './auth/auth.controller.js';
import { AuthGuard } from './auth/auth.guard.js';
import { AuthService } from './auth/auth.service.js';
import { ContaController } from './conta/conta.controller.js';
import { DbModule } from './db/db.module.js';
import { GarimposController } from './garimpos/garimpos.controller.js';
import { GarimposService } from './garimpos/garimpos.service.js';
import { HealthController } from './health/health.controller.js';
import { LicitacoesController } from './licitacoes/licitacoes.controller.js';
import { NotificacoesController } from './notificacoes/notificacoes.controller.js';
import { PncpModule } from './pncp/pncp.module.js';
import { SyncModule } from './sync/sync.module.js';

@Module({
  imports: [DbModule, PncpModule, SyncModule],
  controllers: [
    HealthController,
    AuthController,
    GarimposController,
    LicitacoesController,
    NotificacoesController,
    ContaController,
  ],
  providers: [
    AuthService,
    GarimposService,
    { provide: APP_GUARD, useClass: AuthGuard },
    {
      // Valida os parâmetros declarados com { schema } (zod). A primeira mensagem vai
      // em `message`, já escrita para quem usa; a lista completa fica em `erros`.
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: (issues) =>
          new BadRequestException({
            statusCode: 400,
            message: issues[0]?.message ?? 'Dados inválidos.',
            erros: issues.map((i) => ({
              campo: (i.path ?? []).map((p) => (typeof p === 'object' ? p.key : p)).join('.'),
              mensagem: i.message,
            })),
          }),
      }),
    },
  ],
})
export class AppModule {}

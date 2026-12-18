import { Controller, Get, HttpCode, Inject, Post } from '@nestjs/common';
import { and, count, desc, eq, gt, isNull, or, sql } from 'drizzle-orm';
import { Publico, SessaoAtual } from '../auth/auth.guard.js';
import type { Sessao } from '../auth/auth.service.js';
import { CONFIG, type Config } from '../config/config.js';
import { NOTIFICACAO_API, type Notificacao, type StatusPncp } from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { notifications, syncRuns, tenders } from '../db/schema.js';

@Controller()
export class NotificacoesController {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  private daPessoa(s: Sessao) {
    return and(
      eq(notifications.organizationId, s.organizationId),
      or(isNull(notifications.userId), eq(notifications.userId, s.userId)),
    );
  }

  @Get('notificacoes')
  async listar(@SessaoAtual() s: Sessao): Promise<Notificacao[]> {
    const linhas = await this.db
      .select()
      .from(notifications)
      .where(this.daPessoa(s))
      .orderBy(desc(notifications.createdAt))
      .limit(100);
    return linhas.map((n) => ({
      id: n.id,
      tipo: NOTIFICACAO_API[n.kind],
      titulo: n.title,
      corpo: n.body ?? '',
      garimpoId: n.searchId,
      criadaEm: n.createdAt.toISOString(),
      lida: n.readAt !== null,
    }));
  }

  /**
   * Marca todas como lidas. As que valem para a empresa inteira (userId null)
   * ficam lidas para todos: é o limite de não ter uma tabela de leitura por pessoa.
   */
  @Post('notificacoes/lidas')
  @HttpCode(204)
  async marcarLidas(@SessaoAtual() s: Sessao) {
    await this.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(and(this.daPessoa(s), isNull(notifications.readAt)));
  }

  /** Saúde da fonte de dados, derivada do histórico da sincronização. */
  @Get('pncp/status')
  @Publico()
  async status(): Promise<StatusPncp> {
    const [[ultimo], [ultimoOk], [{ abertas }]] = await Promise.all([
      this.db
        .select()
        .from(syncRuns)
        .where(sql`${syncRuns.status} <> 'running'`)
        .orderBy(desc(syncRuns.startedAt))
        .limit(1),
      this.db
        .select()
        .from(syncRuns)
        .where(eq(syncRuns.status, 'ok'))
        .orderBy(desc(syncRuns.startedAt))
        .limit(1),
      this.db
        .select({ abertas: count() })
        .from(tenders)
        .where(gt(tenders.encerramentoPropostaEm, sql`now()`)),
    ]);
    const ultimaSincronizacao = ultimoOk?.finishedAt?.toISOString() ?? null;

    if (!ultimo) {
      return {
        estado: 'lento',
        ultimaSincronizacao,
        mensagem: 'A primeira sincronização com o PNCP ainda não terminou.',
        abertas,
      };
    }
    if (ultimo.status === 'error') {
      return {
        estado: 'fora',
        ultimaSincronizacao,
        mensagem:
          'O PNCP não está respondendo. Mostramos o que já tínhamos; novas licitações entram quando ele voltar.',
        abertas,
      };
    }
    const atrasoMin = ultimoOk?.finishedAt ? (Date.now() - ultimoOk.finishedAt.getTime()) / 60_000 : Infinity;
    const intervalo = this.config.SYNC_INTERVALO_MIN || 60;
    if (atrasoMin > intervalo * 3) {
      return {
        estado: 'lento',
        ultimaSincronizacao,
        mensagem: 'A última atualização com o PNCP está atrasada. Alguns resultados podem faltar.',
        abertas,
      };
    }
    return { estado: 'ok', ultimaSincronizacao, mensagem: null, abertas };
  }
}

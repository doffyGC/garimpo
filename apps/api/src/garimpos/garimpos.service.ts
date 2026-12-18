import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { and, count, eq, gt, inArray, sql } from 'drizzle-orm';
import {
  ORDEM_API,
  ORDEM_DB,
  STATUS_API,
  STATUS_DB,
  type Garimpo,
  type GarimpoResumo,
  type MatchStatus,
  type Resultado,
  type ResultadoComGarimpo,
} from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { savedSearches, searchMatches, tenderItems, tenders } from '../db/schema.js';
import { mapearLicitacao, termosQueCombinam } from '../licitacoes/mapear.js';
import { MotorService } from '../sync/motor.service.js';

type Search = typeof savedSearches.$inferSelect;
export type DadosGarimpo = Omit<Garimpo, 'id' | 'ultimaExecucao'>;

function paraGarimpo(s: Search): Garimpo {
  return {
    id: s.id,
    nome: s.name,
    descricao: s.description ?? '',
    palavrasChave: s.keywords,
    palavrasExcluidas: s.excludedKeywords,
    ufs: s.ufs,
    modalidades: s.modalidadeIds,
    minItens: s.minItems,
    valorMin: s.minValue === null ? null : Number(s.minValue),
    valorMax: s.maxValue === null ? null : Number(s.maxValue),
    frequenciaMinutos: s.frequencyMinutes,
    notificarApp: s.notifyInApp,
    notificarEmail: s.notifyEmail,
    ordenacao: ORDEM_API[s.sort],
    ativo: s.active,
    ultimaExecucao: s.lastRunAt?.toISOString() ?? null,
  };
}

function paraLinha(d: DadosGarimpo) {
  return {
    name: d.nome.trim(),
    description: d.descricao.trim() || null,
    keywords: d.palavrasChave,
    excludedKeywords: d.palavrasExcluidas,
    ufs: d.ufs,
    modalidadeIds: d.modalidades,
    minItems: d.minItens,
    minValue: d.valorMin === null ? null : String(d.valorMin),
    maxValue: d.valorMax === null ? null : String(d.valorMax),
    frequencyMinutes: d.frequenciaMinutos,
    notifyInApp: d.notificarApp,
    notifyEmail: d.notificarEmail,
    sort: ORDEM_DB[d.ordenacao],
    active: d.ativo,
  };
}

@Injectable()
export class GarimposService {
  private readonly log = new Logger(GarimposService.name);

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly motor: MotorService,
  ) {}

  private async contagens(ids: string[]) {
    if (!ids.length) return new Map<string, { novas: number; total: number }>();
    const linhas = await this.db
      .select({
        searchId: searchMatches.searchId,
        total: count(),
        novas: sql<number>`count(*) filter (where ${searchMatches.status} = 'new')`.mapWith(Number),
      })
      .from(searchMatches)
      .where(inArray(searchMatches.searchId, ids))
      .groupBy(searchMatches.searchId);
    return new Map(linhas.map((l) => [l.searchId, { novas: l.novas, total: l.total }]));
  }

  async listar(orgId: string): Promise<GarimpoResumo[]> {
    const lista = await this.db
      .select()
      .from(savedSearches)
      .where(eq(savedSearches.organizationId, orgId))
      .orderBy(savedSearches.createdAt);
    const c = await this.contagens(lista.map((s) => s.id));
    return lista.map((s) => ({ ...paraGarimpo(s), ...(c.get(s.id) ?? { novas: 0, total: 0 }) }));
  }

  private async buscar(orgId: string, id: string): Promise<Search> {
    const [s] = await this.db
      .select()
      .from(savedSearches)
      .where(and(eq(savedSearches.id, id), eq(savedSearches.organizationId, orgId)));
    if (!s) throw new NotFoundException('Garimpo não encontrado.');
    return s;
  }

  async obter(orgId: string, id: string): Promise<GarimpoResumo> {
    const s = await this.buscar(orgId, id);
    const c = await this.contagens([id]);
    return { ...paraGarimpo(s), ...(c.get(id) ?? { novas: 0, total: 0 }) };
  }

  /** Cria e já roda o garimpo, para os primeiros resultados aparecerem logo. */
  async criar(orgId: string, userId: string, d: DadosGarimpo): Promise<GarimpoResumo> {
    const [s] = await this.db
      .insert(savedSearches)
      .values({ ...paraLinha(d), organizationId: orgId, createdBy: userId })
      .returning();
    await this.rodarSemNotificar(s.id);
    return this.obter(orgId, s.id);
  }

  /** Salva e roda de novo se o que ele procura mudou. Resultados antigos ficam no histórico. */
  async atualizar(orgId: string, id: string, d: DadosGarimpo): Promise<GarimpoResumo> {
    await this.buscar(orgId, id);
    await this.db.update(savedSearches).set(paraLinha(d)).where(eq(savedSearches.id, id));
    if (d.ativo) await this.rodarSemNotificar(id);
    return this.obter(orgId, id);
  }

  async excluir(orgId: string, id: string) {
    await this.buscar(orgId, id);
    await this.db.delete(savedSearches).where(eq(savedSearches.id, id));
  }

  /** Quem acabou de criar ou editar está olhando a tela: não precisa de notificação. */
  private async rodarSemNotificar(id: string) {
    const [s] = await this.db.select().from(savedSearches).where(eq(savedSearches.id, id));
    if (!s?.active) return;
    const avisar = s.notifyInApp;
    if (avisar) await this.db.update(savedSearches).set({ notifyInApp: false }).where(eq(savedSearches.id, id));
    try {
      await this.motor.rodar(id);
    } catch (erro) {
      this.log.error(`Primeira busca de "${s.name}" falhou: ${(erro as Error).message}`);
    } finally {
      if (avisar) await this.db.update(savedSearches).set({ notifyInApp: true }).where(eq(savedSearches.id, id));
    }
  }

  // ---------------------------------------------------------------- resultados

  private async montar(
    linhas: { match: typeof searchMatches.$inferSelect; tender: typeof tenders.$inferSelect; search: Search }[],
  ): Promise<ResultadoComGarimpo[]> {
    const ids = [...new Set(linhas.map((l) => l.tender.id))];
    const itens = ids.length
      ? await this.db.select().from(tenderItems).where(inArray(tenderItems.tenderId, ids))
      : [];
    const porTender = new Map<string, (typeof itens)[number][]>();
    for (const i of itens) porTender.set(i.tenderId, [...(porTender.get(i.tenderId) ?? []), i]);

    return linhas.map(({ match, tender, search }) => {
      const its = porTender.get(tender.id) ?? [];
      return {
        garimpoId: search.id,
        garimpoNome: search.name,
        licitacao: mapearLicitacao(tender, its, search.keywords),
        status: STATUS_API[match.status],
        termos: termosQueCombinam(search.keywords, tender, its),
        encontradaEm: match.matchedAt.toISOString(),
      };
    });
  }

  async resultados(orgId: string, id: string): Promise<Resultado[]> {
    await this.buscar(orgId, id);
    const linhas = await this.db
      .select({ match: searchMatches, tender: tenders, search: savedSearches })
      .from(searchMatches)
      .innerJoin(tenders, eq(tenders.id, searchMatches.tenderId))
      .innerJoin(savedSearches, eq(savedSearches.id, searchMatches.searchId))
      .where(eq(searchMatches.searchId, id));
    return this.montar(linhas);
  }

  /** Resultados ainda abertos de todos os garimpos ativos (tela Hoje). */
  async todosResultados(orgId: string): Promise<ResultadoComGarimpo[]> {
    const linhas = await this.db
      .select({ match: searchMatches, tender: tenders, search: savedSearches })
      .from(searchMatches)
      .innerJoin(tenders, eq(tenders.id, searchMatches.tenderId))
      .innerJoin(savedSearches, eq(savedSearches.id, searchMatches.searchId))
      .where(
        and(
          eq(savedSearches.organizationId, orgId),
          eq(savedSearches.active, true),
          gt(tenders.encerramentoPropostaEm, sql`now()`),
          inArray(searchMatches.status, ['new', 'interesting', 'seen']),
        ),
      );
    return this.montar(linhas);
  }

  async marcar(orgId: string, id: string, licitacaoId: string, status: MatchStatus) {
    await this.buscar(orgId, id);
    const r = await this.db
      .update(searchMatches)
      .set({ status: STATUS_DB[status] })
      .where(and(eq(searchMatches.searchId, id), eq(searchMatches.tenderId, licitacaoId)))
      .returning({ id: searchMatches.id });
    if (!r.length) throw new NotFoundException('Essa licitação não está neste garimpo.');
  }
}

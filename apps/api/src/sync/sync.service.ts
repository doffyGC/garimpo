import { Inject, Injectable, Logger } from '@nestjs/common';
import { desc, getTableColumns, isNotNull, sql } from 'drizzle-orm';
import { CONFIG, type Config } from '../config/config.js';
import { DB, type Db } from '../db/db.module.js';
import { notifications, organizations, syncRuns, tenders } from '../db/schema.js';
import {
  PncpClient,
  PncpUnavailableError,
  parsePncpDate,
} from '../pncp/pncp.client.js';
import type { PncpContratacao } from '../pncp/pncp.types.js';
import { MotorService } from './motor.service.js';
import { comRetentativa, emParalelo } from './paralelo.js';

export interface ResumoSync {
  status: 'ok' | 'error';
  paginas: number;
  contratacoes: number;
  erro?: string;
}

/** Converte um registro do PNCP numa linha de `tenders`. Exportada para teste. */
export function paraTender(c: PncpContratacao): typeof tenders.$inferInsert {
  const publicado = parsePncpDate(c.dataPublicacaoPncp) ?? new Date();
  return {
    id: c.numeroControlePNCP,
    orgaoCnpj: c.orgaoEntidade.cnpj,
    orgaoNome: c.orgaoEntidade.razaoSocial,
    ano: c.anoCompra,
    sequencial: c.sequencialCompra,
    numeroCompra: c.numeroCompra ?? null,
    objeto: c.objetoCompra ?? '',
    informacaoComplementar: c.informacaoComplementar ?? null,
    modalidadeId: c.modalidadeId,
    modalidadeNome: c.modalidadeNome,
    situacao: c.situacaoCompraNome,
    uf: c.unidadeOrgao?.ufSigla ?? '',
    municipio: c.unidadeOrgao?.municipioNome ?? null,
    codigoIbge: c.unidadeOrgao?.codigoIbge ?? null,
    valorEstimado: c.valorTotalEstimado == null ? null : String(c.valorTotalEstimado),
    srp: !!c.srp,
    publicadoEm: publicado,
    aberturaPropostaEm: parsePncpDate(c.dataAberturaProposta),
    encerramentoPropostaEm: parsePncpDate(c.dataEncerramentoProposta),
    atualizadoNoPncpEm:
      parsePncpDate(c.dataAtualizacaoGlobal) ?? parsePncpDate(c.dataAtualizacao) ?? publicado,
    linkSistemaOrigem: c.linkSistemaOrigem ?? null,
    raw: c,
  };
}

const ATUALIZAVEIS = [
  'orgaoNome',
  'numeroCompra',
  'objeto',
  'informacaoComplementar',
  'modalidadeId',
  'modalidadeNome',
  'situacao',
  'uf',
  'municipio',
  'codigoIbge',
  'valorEstimado',
  'srp',
  'aberturaPropostaEm',
  'encerramentoPropostaEm',
  'atualizadoNoPncpEm',
  'linkSistemaOrigem',
  'raw',
] as const satisfies (keyof typeof tenders.$inferInsert)[];

const colunas = getTableColumns(tenders);
/** `SET coluna = excluded.coluna` para o upsert. */
const ATUALIZAR = Object.fromEntries([
  ...ATUALIZAVEIS.map((k) => [k, sql.raw(`excluded.${colunas[k].name}`)]),
  ['syncedAt', sql`now()`],
]);

/**
 * Sincroniza as contratações com proposta aberta do PNCP para o banco local.
 * Depois de cada sincronização, roda os garimpos que estão na hora.
 */
@Injectable()
export class SyncService {
  private readonly log = new Logger(SyncService.name);
  private rodando = false;

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    private readonly pncp: PncpClient,
    private readonly motor: MotorService,
  ) {}

  get emAndamento() {
    return this.rodando;
  }

  async sincronizar(): Promise<ResumoSync | null> {
    if (this.rodando) return null;
    this.rodando = true;
    try {
      const resumo = await this.executar();
      await this.avisarMudancaDeEstado(resumo);
      await this.motor.rodarPendentes();
      return resumo;
    } finally {
      this.rodando = false;
    }
  }

  private async executar(): Promise<ResumoSync> {
    const [run] = await this.db.insert(syncRuns).values({}).returning({ id: syncRuns.id });
    const dataFinal = new Date(Date.now() + this.config.SYNC_JANELA_DIAS * 86_400_000);
    let paginas = 0;
    let contratacoes = 0;

    const buscar = (pagina: number) =>
      comRetentativa(
        () => this.pncp.listOpenProposals({ dataFinal, pagina }),
        (e) => e instanceof PncpUnavailableError,
        5,
        2000,
      );
    const gravar = async (lista: PncpContratacao[]) => {
      if (!lista.length) return;
      // A mesma contratação pode vir em duas páginas se o PNCP mudar a ordem no meio.
      const unicas = [...new Map(lista.map((c) => [c.numeroControlePNCP, c])).values()];
      await this.db
        .insert(tenders)
        .values(unicas.map(paraTender))
        .onConflictDoUpdate({
          target: tenders.id,
          set: ATUALIZAR,
        });
      paginas++;
      contratacoes += unicas.length;
    };

    try {
      const primeira = await buscar(1);
      await gravar(primeira.data);
      let total = primeira.totalPaginas;
      if (this.config.SYNC_MAX_PAGINAS) total = Math.min(total, this.config.SYNC_MAX_PAGINAS);
      this.log.log(`PNCP: ${primeira.totalRegistros} contratações em ${primeira.totalPaginas} páginas`);

      const restantes = Array.from({ length: Math.max(total - 1, 0) }, (_, i) => i + 2);
      const falhas: number[] = [];
      await emParalelo(restantes, this.config.SYNC_CONCORRENCIA, async (pagina) => {
        try {
          await gravar((await buscar(pagina)).data);
        } catch (erro) {
          falhas.push(pagina);
          this.log.warn(`Página ${pagina} falhou: ${(erro as Error).message}`);
        }
      });

      const erro = falhas.length
        ? `${falhas.length} de ${total} páginas falharam depois de 5 tentativas.`
        : undefined;
      // Mais da metade das páginas falhando = o PNCP está fora, não é azar.
      const status = falhas.length > total / 2 ? 'error' : 'ok';
      await this.db
        .update(syncRuns)
        .set({
          finishedAt: new Date(),
          status,
          pagesFetched: paginas,
          tendersUpserted: contratacoes,
          error: erro ?? null,
        })
        .where(sql`${syncRuns.id} = ${run.id}`);
      this.log.log(`Sincronização ${status}: ${contratacoes} contratações, ${paginas} páginas`);
      return { status, paginas, contratacoes, erro };
    } catch (erro) {
      const mensagem = (erro as Error).message;
      await this.db
        .update(syncRuns)
        .set({
          finishedAt: new Date(),
          status: 'error',
          pagesFetched: paginas,
          tendersUpserted: contratacoes,
          error: mensagem,
        })
        .where(sql`${syncRuns.id} = ${run.id}`);
      this.log.error(`Sincronização falhou: ${mensagem}`);
      return { status: 'error', paginas, contratacoes, erro: mensagem };
    }
  }

  /** Avisa as empresas quando o PNCP cai e quando volta (só na mudança, sem repetir). */
  private async avisarMudancaDeEstado(atual: ResumoSync) {
    const [, anterior] = await this.db
      .select({ status: syncRuns.status })
      .from(syncRuns)
      .where(isNotNull(syncRuns.finishedAt))
      .orderBy(desc(syncRuns.startedAt))
      .limit(2);
    if (!anterior || anterior.status === atual.status) return;

    const orgs = await this.db.select({ id: organizations.id }).from(organizations);
    if (!orgs.length) return;
    const caiu = atual.status === 'error';
    await this.db.insert(notifications).values(
      orgs.map((o) => ({
        organizationId: o.id,
        kind: caiu ? ('pncp_unavailable' as const) : ('pncp_recovered' as const),
        title: caiu ? 'PNCP fora do ar' : 'PNCP voltou ao normal',
        body: caiu
          ? 'A sincronização com o PNCP falhou. Os resultados podem ficar atrasados; vamos tentar de novo no próximo ciclo.'
          : 'A sincronização voltou a funcionar e os garimpos já rodaram com os dados novos.',
      })),
    );
  }
}

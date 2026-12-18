import { Controller, Get, Inject, Logger, NotFoundException, Param } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { SessaoAtual } from '../auth/auth.guard.js';
import type { Sessao } from '../auth/auth.service.js';
import { STATUS_API, type ArquivoLicitacao, type Licitacao, type Resultado } from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { savedSearches, searchMatches, tenderItems, tenders } from '../db/schema.js';
import { PncpClient } from '../pncp/pncp.client.js';
import { ItensService } from '../sync/itens.service.js';
import { mapearLicitacao, termosQueCombinam } from './mapear.js';

const CACHE_ARQUIVOS_MS = 60 * 60_000;

@Controller('licitacoes')
export class LicitacoesController {
  private readonly log = new Logger(LicitacoesController.name);
  /** Arquivos não ficam no banco: busca no PNCP na hora e guarda por uma hora. */
  private readonly arquivos = new Map<string, { em: number; lista: ArquivoLicitacao[] }>();

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly pncp: PncpClient,
    private readonly itens: ItensService,
  ) {}

  /** O id é o numeroControlePNCP, que tem "/": o front manda codificado. */
  @Get(':id')
  async obter(
    @SessaoAtual() s: Sessao,
    @Param('id') id: string,
  ): Promise<{ licitacao: Licitacao; resultados: Resultado[] }> {
    let [t] = await this.db.select().from(tenders).where(eq(tenders.id, id));
    if (!t) throw new NotFoundException('Licitação não encontrada.');
    if (t.itemCount === null) {
      await this.itens.garantir([id], 1).catch((e: Error) => this.log.warn(`Itens de ${id}: ${e.message}`));
      [t] = await this.db.select().from(tenders).where(eq(tenders.id, id));
    }
    const itens = await this.db.select().from(tenderItems).where(eq(tenderItems.tenderId, id));

    const matches = await this.db
      .select({ match: searchMatches, search: savedSearches })
      .from(searchMatches)
      .innerJoin(savedSearches, eq(savedSearches.id, searchMatches.searchId))
      .where(and(eq(searchMatches.tenderId, id), eq(savedSearches.organizationId, s.organizationId)));

    // Destaca os itens pelas palavras de todos os garimpos da empresa que a encontraram.
    const palavras = [...new Set(matches.flatMap((m) => m.search.keywords))];
    const licitacao = mapearLicitacao(t, itens, palavras);
    licitacao.arquivos = await this.listarArquivos(t);

    const resultados: Resultado[] = matches.map(({ match, search }) => ({
      garimpoId: search.id,
      licitacao: mapearLicitacao(t, itens, search.keywords),
      status: STATUS_API[match.status],
      termos: termosQueCombinam(search.keywords, t, itens),
      encontradaEm: match.matchedAt.toISOString(),
    }));
    return { licitacao, resultados };
  }

  private async listarArquivos(t: typeof tenders.$inferSelect): Promise<ArquivoLicitacao[]> {
    const cache = this.arquivos.get(t.id);
    if (cache && Date.now() - cache.em < CACHE_ARQUIVOS_MS) return cache.lista;
    try {
      const lista = (await this.pncp.listFiles({ cnpj: t.orgaoCnpj, ano: t.ano, sequencial: t.sequencial }))
        .filter((a) => a.statusAtivo)
        .map((a) => ({
          titulo: a.titulo,
          tipo: a.tipoDocumentoNome ?? a.tipoDocumentoDescricao ?? 'Documento',
          url: a.url ?? a.uri,
        }));
      this.arquivos.set(t.id, { em: Date.now(), lista });
      if (this.arquivos.size > 2000) this.arquivos.delete(this.arquivos.keys().next().value!);
      return lista;
    } catch (e) {
      // PNCP fora não pode derrubar a tela: mostra a licitação sem os arquivos.
      this.log.warn(`Arquivos de ${t.id}: ${(e as Error).message}`);
      return cache?.lista ?? [];
    }
  }
}

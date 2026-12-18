import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, asc, count, eq, gt, gte, inArray, isNull, lte, or, sql, type SQL } from 'drizzle-orm';
import { combina } from '../aderencia/aderencia.js';
import type { Previa } from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { notifications, savedSearches, searchMatches, tenderItems, tenders } from '../db/schema.js';
import { mapearLicitacao, termosQueCombinam } from '../licitacoes/mapear.js';
import { ItensService } from './itens.service.js';

/** O que define o que um garimpo encontra (o resto da pesquisa salva é apresentação). */
export interface Filtros {
  keywords: string[];
  excludedKeywords: string[];
  ufs: string[];
  modalidadeIds: number[];
  minValue: number | null;
  maxValue: number | null;
  minItems: number | null;
}

interface Candidato {
  id: string;
  objeto: string;
  informacaoComplementar: string | null;
  itens: string[];
}

/** Decide se uma contratação entra no garimpo e por quais termos. Função pura, testada à parte. */
export function avaliar(f: Pick<Filtros, 'keywords' | 'excludedKeywords'>, c: Candidato): string[] {
  const textos = [c.objeto, c.informacaoComplementar ?? '', ...c.itens];
  if (f.excludedKeywords.some((x) => textos.some((t) => combina(t, x)))) return [];
  return f.keywords.filter((k) => textos.some((t) => combina(t, k)));
}

/**
 * O motor de matching. Roda cada garimpo contra as contratações abertas do
 * banco local (o PNCP não tem busca por palavra-chave) e grava os resultados.
 */
@Injectable()
export class MotorService {
  private readonly log = new Logger(MotorService.name);

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly itens: ItensService,
  ) {}

  private filtroSql(f: Filtros): SQL {
    const conds: (SQL | undefined)[] = [gt(tenders.encerramentoPropostaEm, sql`now()`)];
    if (f.ufs.length) conds.push(inArray(tenders.uf, f.ufs));
    if (f.modalidadeIds.length) conds.push(inArray(tenders.modalidadeId, f.modalidadeIds));
    if (f.minValue != null) conds.push(gte(tenders.valorEstimado, String(f.minValue)));
    if (f.maxValue != null) conds.push(lte(tenders.valorEstimado, String(f.maxValue)));
    return and(...conds)!;
  }

  /** Contratações abertas que passam nos filtros estruturados, com os itens já conhecidos. */
  private async candidatos(f: Filtros): Promise<Candidato[]> {
    const where = this.filtroSql(f);
    const linhas = await this.db
      .select({
        id: tenders.id,
        objeto: tenders.objeto,
        informacaoComplementar: tenders.informacaoComplementar,
      })
      .from(tenders)
      .where(where);
    const itens = await this.db
      .select({ tenderId: tenderItems.tenderId, descricao: tenderItems.descricao })
      .from(tenderItems)
      .innerJoin(tenders, eq(tenders.id, tenderItems.tenderId))
      .where(where);
    const porTender = new Map<string, string[]>();
    for (const i of itens) {
      const lista = porTender.get(i.tenderId) ?? [];
      lista.push(i.descricao);
      porTender.set(i.tenderId, lista);
    }
    return linhas.map((l) => ({ ...l, itens: porTender.get(l.id) ?? [] }));
  }

  private async encontrar(f: Filtros) {
    const termos = f.keywords.map((k) => k.trim()).filter(Boolean);
    if (!termos.length) return [];
    const filtros = { ...f, keywords: termos };
    return (await this.candidatos(filtros))
      .map((c) => ({ c, termos: avaliar(filtros, c) }))
      .filter((x) => x.termos.length > 0);
  }

  /** Roda um garimpo agora: grava os resultados novos e avisa a empresa. Devolve quantos são novos. */
  async rodar(searchId: string): Promise<number> {
    const [s] = await this.db.select().from(savedSearches).where(eq(savedSearches.id, searchId));
    if (!s) return 0;
    const f = filtrosDe(s);
    const achados = await this.encontrar(f);
    let ids = achados.map((a) => a.c.id);

    await this.itens.garantir(ids);
    if (f.minItems) {
      const comItens = await this.db
        .select({ id: tenders.id })
        .from(tenders)
        .where(and(inArray(tenders.id, ids), gte(tenders.itemCount, f.minItems)));
      const ok = new Set(comItens.map((x) => x.id));
      ids = ids.filter((id) => ok.has(id));
    }

    const novos = ids.length
      ? await this.db
          .insert(searchMatches)
          .values(ids.map((tenderId) => ({ searchId: s.id, tenderId })))
          .onConflictDoNothing()
          .returning({ tenderId: searchMatches.tenderId })
      : [];
    await this.db.update(savedSearches).set({ lastRunAt: new Date() }).where(eq(savedSearches.id, s.id));

    if (novos.length && s.notifyInApp) {
      const exemplos = await this.db
        .select({ orgao: tenders.orgaoNome })
        .from(tenders)
        .where(inArray(tenders.id, novos.slice(0, 2).map((n) => n.tenderId)));
      const n = novos.length;
      await this.db.insert(notifications).values({
        organizationId: s.organizationId,
        kind: 'new_matches',
        searchId: s.id,
        title: `${n} ${n === 1 ? 'licitação nova' : 'licitações novas'} em ${s.name}`,
        body:
          exemplos.map((e) => e.orgao).join(' e ') +
          (n > exemplos.length ? ` e mais ${n - exemplos.length}.` : '.'),
      });
    }
    this.log.log(`Garimpo "${s.name}": ${ids.length} encontradas, ${novos.length} novas`);
    return novos.length;
  }

  /** Roda os garimpos ativos cuja frequência já venceu. Chamado depois de cada sincronização. */
  async rodarPendentes(): Promise<void> {
    const vencidos = await this.db
      .select({ id: savedSearches.id })
      .from(savedSearches)
      .where(
        and(
          eq(savedSearches.active, true),
          or(
            isNull(savedSearches.lastRunAt),
            lte(
              savedSearches.lastRunAt,
              sql`now() - make_interval(mins => ${savedSearches.frequencyMinutes})`,
            ),
          ),
        ),
      );
    for (const { id } of vencidos) {
      try {
        await this.rodar(id);
      } catch (erro) {
        this.log.error(`Falha ao rodar o garimpo ${id}: ${(erro as Error).message}`);
      }
    }
  }

  /** O que um garimpo encontraria agora, sem gravar nada (prévia do editor). */
  async previa(f: Filtros, limite = 12): Promise<Previa> {
    const [{ base }] = await this.db
      .select({ base: count() })
      .from(tenders)
      .where(gt(tenders.encerramentoPropostaEm, sql`now()`));
    let achados = await this.encontrar(f);
    if (f.minItems) {
      const minimo = f.minItems;
      achados = achados.filter((a) => a.c.itens.length === 0 || a.c.itens.length >= minimo);
    }
    const ids = achados.map((a) => a.c.id);
    const topo = ids.length
      ? await this.db
          .select()
          .from(tenders)
          .where(inArray(tenders.id, ids))
          .orderBy(asc(tenders.encerramentoPropostaEm))
          .limit(limite)
      : [];
    const itensTopo = topo.length
      ? await this.db
          .select()
          .from(tenderItems)
          .where(inArray(tenderItems.tenderId, topo.map((t) => t.id)))
      : [];
    return {
      base,
      total: achados.length,
      encontradas: topo.map((t) => {
        const itens = itensTopo.filter((i) => i.tenderId === t.id);
        const licitacao = mapearLicitacao(t, itens, f.keywords);
        return {
          licitacao,
          termos: termosQueCombinam(f.keywords, t, itens),
          itensCombinam: licitacao.itens.filter((i) => i.combina).length,
        };
      }),
    };
  }
}

export function filtrosDe(s: typeof savedSearches.$inferSelect): Filtros {
  return {
    keywords: s.keywords,
    excludedKeywords: s.excludedKeywords,
    ufs: s.ufs,
    modalidadeIds: s.modalidadeIds,
    minValue: s.minValue === null ? null : Number(s.minValue),
    maxValue: s.maxValue === null ? null : Number(s.maxValue),
    minItems: s.minItems,
  };
}

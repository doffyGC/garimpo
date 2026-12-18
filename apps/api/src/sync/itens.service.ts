import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, eq, inArray, isNull } from 'drizzle-orm';
import { DB, type Db } from '../db/db.module.js';
import { tenderItems, tenders } from '../db/schema.js';
import {
  PncpClient,
  PncpRequestError,
  PncpUnavailableError,
  parseNumeroControle,
} from '../pncp/pncp.client.js';
import { comRetentativa, emParalelo } from './paralelo.js';

/**
 * Os itens de uma contratação vêm de um endpoint separado do PNCP. Buscamos só
 * os das contratações que interessam a algum garimpo e guardamos em `tender_items`.
 */
@Injectable()
export class ItensService {
  private readonly log = new Logger(ItensService.name);

  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly pncp: PncpClient,
  ) {}

  /** Garante que os itens destas contratações estão no banco. Falhas ficam para a próxima vez. */
  async garantir(ids: string[], concorrencia = 4): Promise<void> {
    if (!ids.length) return;
    const faltando = await this.db
      .select({ id: tenders.id })
      .from(tenders)
      .where(and(inArray(tenders.id, ids), isNull(tenders.itemCount)));

    await emParalelo(faltando, concorrencia, async ({ id }) => {
      try {
        const itens = await comRetentativa(
          () => this.pncp.listItems(parseNumeroControle(id)),
          (e) => e instanceof PncpUnavailableError,
        );
        await this.db.transaction(async (tx) => {
          if (itens.length) {
            await tx
              .insert(tenderItems)
              .values(
                itens.map((i) => ({
                  tenderId: id,
                  numeroItem: i.numeroItem,
                  descricao: i.descricao ?? '',
                  materialOuServico: i.materialOuServico ?? null,
                  quantidade: i.quantidade == null ? null : String(i.quantidade),
                  unidadeMedida: i.unidadeMedida ?? null,
                  valorUnitarioEstimado:
                    i.valorUnitarioEstimado == null ? null : String(i.valorUnitarioEstimado),
                  valorTotal: i.valorTotal == null ? null : String(i.valorTotal),
                })),
              )
              .onConflictDoNothing();
          }
          await tx.update(tenders).set({ itemCount: itens.length }).where(eq(tenders.id, id));
        });
      } catch (erro) {
        if (erro instanceof PncpRequestError && erro.status === 404) {
          await this.db.update(tenders).set({ itemCount: 0 }).where(eq(tenders.id, id));
          return;
        }
        this.log.warn(`Itens de ${id} ficaram para depois: ${(erro as Error).message}`);
      }
    });
  }
}

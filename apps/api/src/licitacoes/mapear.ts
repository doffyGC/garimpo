import { combina } from '../aderencia/aderencia.js';
import type { Licitacao } from '../contrato.js';
import type { tenderItems, tenders } from '../db/schema.js';

type Tender = typeof tenders.$inferSelect;
type Item = typeof tenderItems.$inferSelect;

const num = (v: string | null): number | null => (v === null ? null : Number(v));
const iso = (d: Date | null): string | null => (d ? d.toISOString() : null);

/** Página da contratação no portal do PNCP. */
export function linkPncp(t: Pick<Tender, 'orgaoCnpj' | 'ano' | 'sequencial'>): string {
  return `https://pncp.gov.br/app/editais/${t.orgaoCnpj}/${t.ano}/${t.sequencial}`;
}

/**
 * Termos de um garimpo que aparecem no objeto ou nos itens. Usa a mesma regra
 * do matching: a palavra inteira, no singular ou no plural.
 */
export function termosQueCombinam(
  palavras: string[],
  t: Pick<Tender, 'objeto' | 'informacaoComplementar'>,
  itens: Pick<Item, 'descricao'>[],
): string[] {
  const textos = [t.objeto, t.informacaoComplementar ?? '', ...itens.map((i) => i.descricao)];
  return palavras.filter((p) => textos.some((x) => combina(x, p)));
}

/** Converte uma contratação do banco no formato do front, marcando os itens que combinam. */
export function mapearLicitacao(t: Tender, itens: Item[], palavras: string[]): Licitacao {
  return {
    id: t.id,
    objeto: t.objeto,
    orgao: t.orgaoNome,
    municipio: t.municipio ?? '',
    uf: t.uf,
    modalidade: t.modalidadeNome,
    modalidadeId: t.modalidadeId,
    numeroCompra: t.numeroCompra ? `${t.numeroCompra}/${t.ano}` : `${t.sequencial}/${t.ano}`,
    valorEstimado: num(t.valorEstimado),
    publicadaEm: t.publicadoEm.toISOString(),
    aberturaEm: iso(t.aberturaPropostaEm),
    encerramentoEm: iso(t.encerramentoPropostaEm),
    situacao: t.situacao,
    srp: t.srp,
    linkOrigem: linkPncp(t),
    itens: [...itens]
      .sort((a, b) => a.numeroItem - b.numeroItem)
      .map((i) => ({
        numero: i.numeroItem,
        descricao: i.descricao,
        quantidade: num(i.quantidade) ?? 0,
        unidade: i.unidadeMedida ?? '',
        valorUnitario: num(i.valorUnitarioEstimado),
        combina: palavras.some((p) => combina(i.descricao, p)),
      })),
    arquivos: [],
  };
}

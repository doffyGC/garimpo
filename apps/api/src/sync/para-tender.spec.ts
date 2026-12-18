import { parsePncpDate } from '../pncp/pncp.client.js';
import type { PncpContratacao } from '../pncp/pncp.types.js';
import { paraTender } from './sync.service.js';

describe('parsePncpDate', () => {
  it('data sem fuso é horário de Brasília', () => {
    expect(parsePncpDate('2026-12-18T10:00:00')?.toISOString()).toBe('2026-12-18T13:00:00.000Z');
  });
  it('mantém o fuso quando vem', () => {
    expect(parsePncpDate('2026-12-18T10:00:00Z')?.toISOString()).toBe('2026-12-18T10:00:00.000Z');
  });
  it('vazio ou inválido vira null', () => {
    expect(parsePncpDate(null)).toBeNull();
    expect(parsePncpDate('ontem')).toBeNull();
  });
});

describe('paraTender', () => {
  const base = {
    numeroControlePNCP: '82765488000102-1-000015/2026',
    anoCompra: 2026,
    sequencialCompra: 15,
    numeroCompra: '90015',
    objetoCompra: 'Aquisição de notebooks',
    informacaoComplementar: null,
    modalidadeId: 6,
    modalidadeNome: 'Pregão - Eletrônico',
    situacaoCompraNome: 'Divulgada no PNCP',
    srp: true,
    valorTotalEstimado: 1234.5,
    dataPublicacaoPncp: '2026-12-10T09:00:00',
    dataAberturaProposta: '2026-12-11T08:00:00',
    dataEncerramentoProposta: '2026-12-30T09:00:00',
    dataAtualizacao: '2026-12-10T09:00:00',
    dataAtualizacaoGlobal: null,
    linkSistemaOrigem: null,
    orgaoEntidade: { cnpj: '82765488000102', razaoSocial: 'Prefeitura de Exemplo' },
    unidadeOrgao: { ufSigla: 'RS', municipioNome: 'Alegrete', codigoIbge: '4300406' },
  } as unknown as PncpContratacao;

  it('mapeia os campos e guarda o registro cru', () => {
    const t = paraTender(base);
    expect(t).toMatchObject({
      id: base.numeroControlePNCP,
      orgaoCnpj: '82765488000102',
      uf: 'RS',
      municipio: 'Alegrete',
      valorEstimado: '1234.5',
      srp: true,
    });
    expect(t.encerramentoPropostaEm?.toISOString()).toBe('2026-12-30T12:00:00.000Z');
    expect(t.raw).toBe(base);
  });

  it('valor ausente fica null, não zero', () => {
    expect(paraTender({ ...base, valorTotalEstimado: null }).valorEstimado).toBeNull();
  });
});

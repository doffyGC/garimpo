// Formato das respostas da API de consulta do PNCP.
// Conferido contra https://pncp.gov.br/api/consulta em 2026-12-17.
// Campos que o Garimpo ainda não usa ficam de fora de propósito; o registro bruto
// é guardado inteiro (coluna `raw`) para não perder nada.

export interface PncpPage<T> {
  data: T[];
  totalRegistros: number;
  totalPaginas: number;
  numeroPagina: number;
  paginasRestantes: number;
  empty: boolean;
}

export interface PncpOrgaoEntidade {
  cnpj: string;
  razaoSocial: string;
  /** F = federal, E = estadual, M = municipal, D = distrital, N = não se aplica */
  esferaId: string;
  poderId: string;
}

export interface PncpUnidadeOrgao {
  codigoUnidade: string;
  nomeUnidade: string;
  codigoIbge: string;
  municipioNome: string;
  ufSigla: string;
  ufNome: string;
}

export interface PncpContratacao {
  numeroControlePNCP: string;
  anoCompra: number;
  sequencialCompra: number;
  numeroCompra: string;
  processo: string | null;
  objetoCompra: string;
  informacaoComplementar: string | null;
  modalidadeId: number;
  modalidadeNome: string;
  modoDisputaId: number | null;
  modoDisputaNome: string | null;
  situacaoCompraId: number;
  situacaoCompraNome: string;
  srp: boolean;
  valorTotalEstimado: number | null;
  valorTotalHomologado: number | null;
  dataPublicacaoPncp: string;
  dataAberturaProposta: string | null;
  dataEncerramentoProposta: string | null;
  dataAtualizacao: string;
  dataAtualizacaoGlobal: string | null;
  linkSistemaOrigem: string | null;
  linkProcessoEletronico: string | null;
  orgaoEntidade: PncpOrgaoEntidade;
  unidadeOrgao: PncpUnidadeOrgao;
  amparoLegal: { codigo: number; nome: string; descricao: string } | null;
}

export interface PncpItem {
  numeroItem: number;
  descricao: string;
  materialOuServico: 'M' | 'S';
  quantidade: number;
  unidadeMedida: string;
  valorUnitarioEstimado: number | null;
  valorTotal: number | null;
  criterioJulgamentoNome: string | null;
  situacaoCompraItemNome: string | null;
}

export interface PncpArquivo {
  uri: string;
  url?: string;
  titulo: string;
  sequencialDocumento: number;
  tipoDocumentoId: number;
  tipoDocumentoNome?: string;
  tipoDocumentoDescricao?: string;
  dataPublicacaoPncp: string;
  statusAtivo: boolean;
}

/** Identifica uma contratação nos endpoints por órgão (itens, arquivos, detalhe). */
export interface PncpCompraRef {
  cnpj: string;
  ano: number;
  sequencial: number;
}

/** Códigos de modalidade da Lei 14.133 usados pelo PNCP. */
export const MODALIDADES = {
  1: 'Leilão - Eletrônico',
  2: 'Diálogo Competitivo',
  3: 'Concurso',
  4: 'Concorrência - Eletrônica',
  5: 'Concorrência - Presencial',
  6: 'Pregão - Eletrônico',
  7: 'Pregão - Presencial',
  8: 'Dispensa de Licitação',
  9: 'Inexigibilidade',
  10: 'Manifestação de Interesse',
  11: 'Pré-qualificação',
  12: 'Credenciamento',
  13: 'Leilão - Presencial',
} as const;

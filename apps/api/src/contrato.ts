// Formato das respostas da API, em português, como o front consome.
// Espelha apps/web/src/data/types.ts: mude os dois juntos.

export type MatchStatus = 'nova' | 'vista' | 'interessante' | 'descartada';
export type Papel = 'admin' | 'editor' | 'leitor';
export type Ordenacao = 'prazo' | 'recentes' | 'valor' | 'aderencia';

export interface Garimpo {
  id: string;
  nome: string;
  descricao: string;
  palavrasChave: string[];
  palavrasExcluidas: string[];
  ufs: string[];
  modalidades: number[];
  minItens: number | null;
  valorMin: number | null;
  valorMax: number | null;
  frequenciaMinutos: number;
  notificarApp: boolean;
  notificarEmail: boolean;
  ordenacao: Ordenacao;
  ativo: boolean;
  ultimaExecucao: string | null;
}

export interface GarimpoResumo extends Garimpo {
  novas: number;
  total: number;
}

export interface ItemLicitacao {
  numero: number;
  descricao: string;
  quantidade: number;
  unidade: string;
  valorUnitario: number | null;
  combina: boolean;
}

export interface ArquivoLicitacao {
  titulo: string;
  tipo: string;
  url: string;
}

export interface Licitacao {
  id: string;
  objeto: string;
  orgao: string;
  municipio: string;
  uf: string;
  modalidade: string;
  modalidadeId: number;
  numeroCompra: string;
  valorEstimado: number | null;
  publicadaEm: string;
  aberturaEm: string | null;
  encerramentoEm: string | null;
  situacao: string;
  srp: boolean;
  linkOrigem: string | null;
  itens: ItemLicitacao[];
  arquivos: ArquivoLicitacao[];
}

export interface Resultado {
  garimpoId: string;
  licitacao: Licitacao;
  status: MatchStatus;
  termos: string[];
  encontradaEm: string;
}

export interface ResultadoComGarimpo extends Resultado {
  garimpoNome: string;
}

export interface Previa {
  base: number;
  total: number;
  encontradas: { licitacao: Licitacao; termos: string[]; itensCombinam: number }[];
}

export interface Notificacao {
  id: string;
  tipo: 'novas' | 'pncp_instavel' | 'pncp_normalizado';
  titulo: string;
  corpo: string;
  garimpoId: string | null;
  criadaEm: string;
  lida: boolean;
}

export interface Membro {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
  ultimoAcesso: string | null;
  convitePendente: boolean;
}

export interface Empresa {
  nome: string;
  cnpj: string;
  segmento: string;
}

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  papel: Papel;
}

export interface StatusPncp {
  estado: 'ok' | 'lento' | 'fora';
  ultimaSincronizacao: string | null;
  mensagem: string | null;
  /** Quantas contratações abertas o Garimpo tem no banco. */
  abertas: number;
}

// ---------------------------------------------------------------- traduções

export const STATUS_DB = {
  nova: 'new',
  vista: 'seen',
  interessante: 'interesting',
  descartada: 'discarded',
} as const satisfies Record<MatchStatus, string>;

export const STATUS_API = {
  new: 'nova',
  seen: 'vista',
  interesting: 'interessante',
  discarded: 'descartada',
} as const satisfies Record<string, MatchStatus>;

export const PAPEL_DB = { admin: 'admin', editor: 'editor', leitor: 'viewer' } as const;
export const PAPEL_API = { admin: 'admin', editor: 'editor', viewer: 'leitor' } as const;

export const ORDEM_DB = {
  prazo: 'closing_soon',
  recentes: 'newest',
  valor: 'highest_value',
  aderencia: 'relevance',
} as const;
export const ORDEM_API = {
  closing_soon: 'prazo',
  newest: 'recentes',
  highest_value: 'valor',
  relevance: 'aderencia',
} as const;

export const NOTIFICACAO_API = {
  new_matches: 'novas',
  pncp_unavailable: 'pncp_instavel',
  pncp_recovered: 'pncp_normalizado',
} as const;

// Tipos de domínio do front. Espelham o que a API vai expor (ver apps/api/src/db/schema.ts).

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
  /** numeroControlePNCP */
  id: string;
  objeto: string;
  orgao: string;
  municipio: string;
  uf: string;
  modalidade: string;
  /** Código da modalidade no PNCP (6 = pregão eletrônico, 8 = dispensa...). */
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

/** Uma licitação vista a partir de um garimpo. */
export interface Resultado {
  garimpoId: string;
  licitacao: Licitacao;
  status: MatchStatus;
  /** Termos do garimpo que apareceram no objeto ou nos itens. */
  termos: string[];
  encontradaEm: string;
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
  /** null = nenhuma sincronização terminou ainda. */
  ultimaSincronizacao: string | null;
  mensagem: string | null;
  /** Quantas licitações abertas o Garimpo tem no banco. */
  abertas: number;
}

/** Licitação de um resultado, com o nome do garimpo que a encontrou (tela Hoje). */
export interface ResultadoComGarimpo extends Resultado {
  garimpoNome: string;
}

/** O que um garimpo encontraria agora, calculado enquanto a pessoa edita. */
export interface Previa {
  /** Quantas licitações abertas foram consideradas. */
  base: number;
  /** Quantas combinam no total (a lista traz só as primeiras, por prazo). */
  total: number;
  encontradas: {
    licitacao: Licitacao;
    termos: string[];
    itensCombinam: number;
  }[];
}

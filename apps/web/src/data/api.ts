// Camada de dados do front: as telas conversam só com estas funções.
// Tudo passa por /api (em desenvolvimento, o Vite faz proxy para a API Nest).
import type {
  Empresa,
  Garimpo,
  GarimpoResumo,
  Licitacao,
  MatchStatus,
  Membro,
  Notificacao,
  Papel,
  Previa,
  Resultado,
  ResultadoComGarimpo,
  StatusPncp,
  Usuario,
} from './types';

/** Erro da API com o status HTTP. A mensagem já vem escrita para quem usa. */
export class ErroApi extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/** Chamado quando a sessão expira (401): o SessaoProvider leva para o login. */
let aoExpirar: () => void = () => {};
export function quandoExpirar(fn: () => void) {
  aoExpirar = fn;
}

async function chamar<T>(caminho: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...resto } = init;
  let r: Response;
  try {
    r = await fetch(`/api${caminho}`, {
      ...resto,
      credentials: 'include',
      headers: json === undefined ? resto.headers : { 'content-type': 'application/json', ...resto.headers },
      body: json === undefined ? resto.body : JSON.stringify(json),
    });
  } catch {
    throw new ErroApi('Sem conexão com o Garimpo. Confira sua internet e tente de novo.', 0);
  }
  if (r.status === 204) return undefined as T;
  const corpo = await r.json().catch(() => null);
  if (!r.ok) {
    const msg = corpo?.message;
    const texto = Array.isArray(msg) ? msg[0] : typeof msg === 'string' ? msg : null;
    if (r.status === 401 && !caminho.startsWith('/auth/')) aoExpirar();
    throw new ErroApi(
      texto ?? (r.status >= 500 ? 'Algo deu errado do nosso lado. Tente de novo em instantes.' : 'Não foi possível concluir.'),
      r.status,
    );
  }
  return corpo as T;
}

// ---------------------------------------------------------------- sessão

/** Quem está logado, ou null. Lido uma vez ao abrir o app. */
export async function sessaoAtual(): Promise<Usuario | null> {
  try {
    return await chamar<Usuario>('/auth/sessao');
  } catch (e) {
    if (e instanceof ErroApi && e.status === 401) return null;
    throw e;
  }
}

export function entrar(email: string, senha: string): Promise<Usuario> {
  return chamar('/auth/entrar', { method: 'POST', json: { email, senha } });
}

export function cadastrar(dados: {
  nome: string;
  email: string;
  senha: string;
  empresa: string;
  cnpj: string;
}): Promise<Usuario> {
  return chamar('/auth/cadastro', { method: 'POST', json: dados });
}

export function sair(): Promise<void> {
  return chamar('/auth/sair', { method: 'POST' });
}

// ---------------------------------------------------------------- garimpos

export function listarGarimpos(): Promise<GarimpoResumo[]> {
  return chamar('/garimpos');
}

export function obterGarimpo(id: string): Promise<GarimpoResumo> {
  return chamar(`/garimpos/${encodeURIComponent(id)}`);
}

/** Cria (sem id) ou atualiza. Ao salvar, a API já roda o garimpo. */
export function salvarGarimpo(dados: Garimpo): Promise<GarimpoResumo> {
  const { id, ultimaExecucao: _gerado, ...corpo } = dados;
  return id
    ? chamar(`/garimpos/${encodeURIComponent(id)}`, { method: 'PUT', json: corpo })
    : chamar('/garimpos', { method: 'POST', json: corpo });
}

export function excluirGarimpo(id: string): Promise<void> {
  return chamar(`/garimpos/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

// ---------------------------------------------------------------- resultados

export function listarResultados(garimpoId: string): Promise<Resultado[]> {
  return chamar(`/garimpos/${encodeURIComponent(garimpoId)}/resultados`);
}

/** Resultados ainda abertos de todos os garimpos ativos, com o nome do garimpo (tela Hoje). */
export function listarTodosResultados(): Promise<ResultadoComGarimpo[]> {
  return chamar('/resultados');
}

/** O que o garimpo encontraria agora entre as licitações abertas. Não grava nada. */
export function previaGarimpo(g: Garimpo): Promise<Previa> {
  return chamar('/garimpos/previa', {
    method: 'POST',
    json: {
      palavrasChave: g.palavrasChave,
      palavrasExcluidas: g.palavrasExcluidas,
      ufs: g.ufs,
      modalidades: g.modalidades,
      minItens: g.minItens,
      valorMin: g.valorMin,
      valorMax: g.valorMax,
    },
  });
}

export function marcarResultado(
  garimpoId: string,
  licitacaoId: string,
  status: MatchStatus,
): Promise<void> {
  return chamar(
    `/garimpos/${encodeURIComponent(garimpoId)}/resultados/${encodeURIComponent(licitacaoId)}`,
    { method: 'PATCH', json: { status } },
  );
}

export function obterLicitacao(
  id: string,
): Promise<{ licitacao: Licitacao; resultados: Resultado[] }> {
  return chamar(`/licitacoes/${encodeURIComponent(id)}`);
}

// ---------------------------------------------------------------- notificações e status

export function listarNotificacoes(): Promise<Notificacao[]> {
  return chamar('/notificacoes');
}

export function marcarNotificacoesLidas(): Promise<void> {
  return chamar('/notificacoes/lidas', { method: 'POST' });
}

export function obterStatusPncp(): Promise<StatusPncp> {
  return chamar('/pncp/status');
}

// ---------------------------------------------------------------- empresa e equipe

export function obterEmpresa(): Promise<Empresa> {
  return chamar('/empresa');
}

export function listarMembros(): Promise<Membro[]> {
  return chamar('/equipe');
}

export function convidarMembro(email: string, papel: Papel): Promise<Membro> {
  return chamar('/equipe/convites', { method: 'POST', json: { email, papel } });
}

export function alterarPapel(id: string, papel: Papel): Promise<void> {
  return chamar(`/equipe/${encodeURIComponent(id)}`, { method: 'PATCH', json: { papel } });
}

export function removerMembro(id: string): Promise<void> {
  return chamar(`/equipe/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function atualizarPerfil(dados: { nome: string; email: string }): Promise<Usuario> {
  return chamar('/perfil', { method: 'PATCH', json: dados });
}

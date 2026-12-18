// Camada de dados do front. Hoje responde com dados sintéticos em memória
// (mock.ts); quando a API existir, só este arquivo muda: as telas conversam
// apenas com estas funções.
import * as db from './mock';
import { combina, normalizar } from './aderencia';
import type {
  Garimpo,
  GarimpoResumo,
  MatchStatus,
  Membro,
  Papel,
  Previa,
  Resultado,
  ResultadoComGarimpo,
  Usuario,
} from './types';

const LATENCIA = 250;

function espera<T>(valor: T, ms = LATENCIA): Promise<T> {
  return new Promise((resolve) =>
    setTimeout(() => resolve(structuredClone(valor)), ms),
  );
}

function falha(mensagem: string, ms = LATENCIA): Promise<never> {
  return new Promise((_, reject) =>
    setTimeout(() => reject(new Error(mensagem)), ms),
  );
}

// ---------------------------------------------------------------- sessão

const CHAVE_SESSAO = 'garimpo.sessao';

export function sessaoAtual(): Usuario | null {
  const salvo = localStorage.getItem(CHAVE_SESSAO);
  return salvo ? (JSON.parse(salvo) as Usuario) : null;
}

export async function entrar(email: string, senha: string): Promise<Usuario> {
  if (!email.includes('@') || senha.length < 6) {
    return falha('E-mail ou senha incorretos. Confira e tente de novo.', 600);
  }
  const usuario = { ...db.usuario, email };
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
  return espera(usuario, 600);
}

export async function cadastrar(dados: {
  nome: string;
  email: string;
  senha: string;
  empresa: string;
  cnpj: string;
}): Promise<Usuario> {
  if (dados.email.endsWith('@exemplo.com')) {
    return falha('Já existe uma conta com este e-mail. Entre ou recupere a senha.', 700);
  }
  const usuario: Usuario = {
    id: 'u-novo',
    nome: dados.nome,
    email: dados.email,
    papel: 'admin',
  };
  db.empresa.nome = dados.empresa;
  db.empresa.cnpj = dados.cnpj;
  localStorage.setItem(CHAVE_SESSAO, JSON.stringify(usuario));
  return espera(usuario, 700);
}

export function sair() {
  localStorage.removeItem(CHAVE_SESSAO);
}

// ---------------------------------------------------------------- garimpos

function resumir(g: GarimpoResumo): GarimpoResumo {
  const doGarimpo = db.resultados.filter((r) => r.garimpoId === g.id);
  return {
    ...g,
    total: doGarimpo.length,
    novas: doGarimpo.filter((r) => r.status === 'nova').length,
  };
}

export function listarGarimpos(): Promise<GarimpoResumo[]> {
  return espera(db.garimpos.map(resumir));
}

export function obterGarimpo(id: string): Promise<GarimpoResumo> {
  const g = db.garimpos.find((x) => x.id === id);
  return g ? espera(resumir(g)) : falha('Garimpo não encontrado.');
}

export function salvarGarimpo(dados: Garimpo): Promise<GarimpoResumo> {
  const i = db.garimpos.findIndex((x) => x.id === dados.id);
  if (i >= 0) {
    db.garimpos[i] = { ...db.garimpos[i], ...dados };
    return espera(resumir(db.garimpos[i]), 400);
  }
  const novo: GarimpoResumo = {
    ...dados,
    id: `g-${Date.now().toString(36)}`,
    ultimaExecucao: null,
    novas: 0,
    total: 0,
  };
  db.garimpos.push(novo);
  return espera(novo, 400);
}

export function excluirGarimpo(id: string): Promise<void> {
  const i = db.garimpos.findIndex((x) => x.id === id);
  if (i >= 0) db.garimpos.splice(i, 1);
  return espera(undefined);
}

// ---------------------------------------------------------------- resultados

export function listarResultados(garimpoId: string): Promise<Resultado[]> {
  return espera(db.resultados.filter((r) => r.garimpoId === garimpoId));
}

/** Todos os resultados de garimpos ativos, com o nome do garimpo (tela Hoje). */
export function listarTodosResultados(): Promise<ResultadoComGarimpo[]> {
  const ativos = new Map(db.garimpos.filter((g) => g.ativo).map((g) => [g.id, g.nome]));
  return espera(
    db.resultados
      .filter((r) => ativos.has(r.garimpoId))
      .map((r) => ({ ...r, garimpoNome: ativos.get(r.garimpoId)! })),
  );
}

/**
 * O que o garimpo encontraria agora entre as licitações abertas. Hoje roda
 * sobre os dados de demonstração; na API real, vira uma busca no banco.
 */
export function previaGarimpo(g: Garimpo): Promise<Previa> {
  const termos = g.palavrasChave.filter((t) => normalizar(t).trim());
  const excluidas = g.palavrasExcluidas.filter((t) => normalizar(t).trim());
  const abertas = [...db.licitacoes, ...db.outrasAbertas];
  const encontradas: Previa['encontradas'] = [];

  if (termos.length) {
    for (const l of abertas) {
      const textos = [l.objeto, ...l.itens.map((i) => i.descricao)];
      if (excluidas.some((x) => textos.some((t) => combina(t, x)))) continue;
      if (g.ufs.length && !g.ufs.includes(l.uf)) continue;
      if (g.modalidades.length && !g.modalidades.includes(l.modalidadeId)) continue;
      if (g.valorMin && (l.valorEstimado ?? 0) < g.valorMin) continue;
      if (g.valorMax && (l.valorEstimado ?? Infinity) > g.valorMax) continue;
      if (g.minItens && l.itens.length < g.minItens) continue;
      const achados = termos.filter((t) => textos.some((x) => combina(x, t)));
      if (!achados.length) continue;
      const itensCombinam = l.itens.filter((it) => termos.some((t) => combina(it.descricao, t))).length;
      encontradas.push({ licitacao: l, termos: achados, itensCombinam });
    }
  }
  encontradas.sort(
    (a, b) =>
      new Date(a.licitacao.encerramentoEm ?? 0).getTime() -
      new Date(b.licitacao.encerramentoEm ?? 0).getTime(),
  );
  return espera({ base: abertas.length, encontradas }, 180);
}

export function marcarResultado(
  garimpoId: string,
  licitacaoId: string,
  status: MatchStatus,
): Promise<void> {
  const r = db.resultados.find(
    (x) => x.garimpoId === garimpoId && x.licitacao.id === licitacaoId,
  );
  if (r) r.status = status;
  return espera(undefined, 120);
}

export function obterLicitacao(
  id: string,
): Promise<{ licitacao: Resultado['licitacao']; resultados: Resultado[] }> {
  const licitacao = [...db.licitacoes, ...db.outrasAbertas].find((l) => l.id === id);
  if (!licitacao) return falha('Licitação não encontrada.');
  return espera({
    licitacao,
    resultados: db.resultados.filter((r) => r.licitacao.id === id),
  });
}

// ---------------------------------------------------------------- notificações e status

export function listarNotificacoes() {
  return espera(db.notificacoes);
}

export function marcarNotificacoesLidas(): Promise<void> {
  db.notificacoes.forEach((n) => (n.lida = true));
  return espera(undefined, 120);
}

export function obterStatusPncp() {
  return espera(db.statusPncp);
}

// ---------------------------------------------------------------- empresa e equipe

export function obterEmpresa() {
  return espera(db.empresa);
}

export function listarMembros() {
  return espera(db.membros);
}

export function convidarMembro(email: string, papel: Papel): Promise<Membro> {
  if (db.membros.some((m) => m.email === email)) {
    return falha('Essa pessoa já faz parte da equipe.');
  }
  const membro: Membro = {
    id: `m-${Date.now().toString(36)}`,
    nome: '',
    email,
    papel,
    ultimoAcesso: null,
    convitePendente: true,
  };
  db.membros.push(membro);
  return espera(membro, 400);
}

export function alterarPapel(id: string, papel: Papel): Promise<void> {
  const m = db.membros.find((x) => x.id === id);
  if (m) m.papel = papel;
  return espera(undefined, 150);
}

export function removerMembro(id: string): Promise<void> {
  const i = db.membros.findIndex((x) => x.id === id);
  if (i >= 0) db.membros.splice(i, 1);
  return espera(undefined, 150);
}

export function atualizarPerfil(dados: { nome: string; email: string }) {
  db.usuario.nome = dados.nome;
  db.usuario.email = dados.email;
  const sessao = sessaoAtual();
  if (sessao) {
    localStorage.setItem(CHAVE_SESSAO, JSON.stringify({ ...sessao, ...dados }));
  }
  return espera(db.usuario, 400);
}

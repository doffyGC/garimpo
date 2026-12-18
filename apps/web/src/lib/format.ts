import type { MatchStatus, Papel } from '../data/types';

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

const moedaCompacta = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  notation: 'compact',
  maximumFractionDigits: 1,
});

const numero = new Intl.NumberFormat('pt-BR');

export function formatarValor(valor: number | null, compacto = false): string {
  if (valor === null) return 'Não informado';
  return compacto && valor >= 1_000_000
    ? moedaCompacta.format(valor)
    : moeda.format(valor);
}

export function formatarNumero(n: number): string {
  return numero.format(n);
}

export function formatarData(iso: string | null): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatarDataHora(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

const DIA = 86_400_000;

/** Dias inteiros até a data (calendário, não horas). Negativo = já passou. */
export function diasAte(iso: string): number {
  const alvo = new Date(iso);
  const hoje = new Date();
  alvo.setHours(0, 0, 0, 0);
  hoje.setHours(0, 0, 0, 0);
  return Math.round((alvo.getTime() - hoje.getTime()) / DIA);
}

export type Urgencia = 'encerrada' | 'critica' | 'proxima' | 'normal';

export function prazo(iso: string | null): { texto: string; urgencia: Urgencia } {
  if (!iso) return { texto: 'Sem prazo informado', urgencia: 'normal' };
  const dias = diasAte(iso);
  if (new Date(iso).getTime() < Date.now()) {
    return { texto: 'Encerrada', urgencia: 'encerrada' };
  }
  if (dias === 0) return { texto: 'Encerra hoje', urgencia: 'critica' };
  if (dias === 1) return { texto: 'Encerra amanhã', urgencia: 'critica' };
  if (dias <= 3) return { texto: `Em ${dias} dias`, urgencia: 'critica' };
  if (dias <= 7) return { texto: `Em ${dias} dias`, urgencia: 'proxima' };
  return { texto: `Em ${dias} dias`, urgencia: 'normal' };
}

export function tempoRelativo(iso: string | null): string {
  if (!iso) return 'nunca';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'ontem' : `há ${d} dias`;
}

export function frequenciaTexto(minutos: number): string {
  if (minutos < 60) return `a cada ${minutos} min`;
  if (minutos < 1440) {
    const h = minutos / 60;
    return h === 1 ? 'a cada hora' : `a cada ${h} horas`;
  }
  return minutos === 1440 ? 'uma vez por dia' : `a cada ${minutos / 1440} dias`;
}

export const ROTULO_STATUS: Record<MatchStatus, string> = {
  nova: 'Nova',
  vista: 'Vista',
  interessante: 'Interessante',
  descartada: 'Descartada',
};

export const ROTULO_PAPEL: Record<Papel, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  leitor: 'Leitor',
};

export const DESCRICAO_PAPEL: Record<Papel, string> = {
  admin: 'Gerencia a equipe, os garimpos e a empresa.',
  editor: 'Cria e edita garimpos e faz a triagem.',
  leitor: 'Só consulta resultados e relatórios.',
};

export function iniciais(nome: string, email: string): string {
  const base = nome.trim() || email;
  const partes = base.split(/[\s@.]+/).filter(Boolean);
  return ((partes[0]?.[0] ?? '') + (partes[1]?.[0] ?? '')).toUpperCase();
}

export const UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA',
  'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO',
];

/** Modalidades mais comuns (códigos do PNCP). */
export const MODALIDADES: { id: number; nome: string }[] = [
  { id: 6, nome: 'Pregão eletrônico' },
  { id: 8, nome: 'Dispensa' },
  { id: 4, nome: 'Concorrência eletrônica' },
  { id: 9, nome: 'Inexigibilidade' },
  { id: 12, nome: 'Credenciamento' },
  { id: 7, nome: 'Pregão presencial' },
];

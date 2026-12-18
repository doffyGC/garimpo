import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import * as api from '../data/api';
import { formatarValor, frequenciaTexto, MODALIDADES, tempoRelativo } from '../lib/format';
import { Empty, ErrorBox, LoadingRows } from '../components/ui';
import type { Garimpo } from '../data/types';

function resumoFiltros(g: Garimpo): string {
  const partes: string[] = [];
  partes.push(g.ufs.length ? g.ufs.join(', ') : 'Todo o Brasil');
  if (g.modalidades.length) {
    partes.push(
      g.modalidades
        .map((id) => MODALIDADES.find((m) => m.id === id)?.nome ?? `modalidade ${id}`)
        .join(' ou '),
    );
  }
  if (g.valorMin) partes.push(`a partir de ${formatarValor(g.valorMin)}`);
  if (g.valorMax) partes.push(`até ${formatarValor(g.valorMax)}`);
  if (g.minItens) partes.push(`${g.minItens}+ itens`);
  return partes.join(' · ');
}

export function Garimpos() {
  const garimpos = useQuery({ queryKey: ['garimpos'], queryFn: api.listarGarimpos });

  return (
    <div className="page">
      <div className="page-head">
        <h1>Garimpos</h1>
        <div className="actions">
          <Link className="btn primary" to="/garimpos/novo">
            <Plus size={15} aria-hidden="true" /> Novo garimpo
          </Link>
        </div>
      </div>
      <p className="lede">
        Cada garimpo procura licitações para um produto ou serviço da sua empresa. O Garimpo
        verifica o PNCP na frequência escolhida e avisa quando encontra algo novo.
      </p>

      {garimpos.isPending ? (
        <LoadingRows rows={4} />
      ) : garimpos.isError ? (
        <ErrorBox error={garimpos.error} />
      ) : garimpos.data.length === 0 ? (
        <Empty
          title="Nenhum garimpo ainda"
          action={<Link className="btn primary" to="/garimpos/novo">Criar o primeiro garimpo</Link>}
        >
          Comece pelo produto que você mais vende: escolha palavras-chave, estados e a frequência de busca.
        </Empty>
      ) : (
        <ul className="list">
          {garimpos.data.map((g) => (
            <li key={g.id}>
              <div className="grow">
                <Link className="title" to={`/garimpos/${g.id}`}>{g.nome}</Link>
                <div className="meta">
                  {g.ativo
                    ? `${g.novas} ${g.novas === 1 ? 'nova' : 'novas'} de ${g.total} · busca ${frequenciaTexto(g.frequenciaMinutos)}, a última ${tempoRelativo(g.ultimaExecucao)}`
                    : 'Pausado'}
                </div>
                <div className="meta">{resumoFiltros(g)}</div>
                <div className="chips">
                  {g.palavrasChave.map((p) => <span className="chip" key={p}>{p}</span>)}
                  {g.palavrasExcluidas.map((p) => (
                    <span className="chip minus" key={p} title="Palavra excluída">{p}</span>
                  ))}
                </div>
              </div>
              <Link className="btn" to={`/garimpos/${g.id}/editar`}>Editar</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Search, Star, X } from 'lucide-react';
import * as api from '../data/api';
import type { MatchStatus, Resultado } from '../data/types';
import {
  formatarData,
  formatarValor,
  frequenciaTexto,
  prazo,
  tempoRelativo,
} from '../lib/format';
import { Empty, ErrorBox, LoadingRows, PncpBanner, Porque, StatusLabel, useToast } from '../components/ui';

type Aba = 'novas' | 'interessantes' | 'todas' | 'descartadas';
type Ordem = 'prazo' | 'valor' | 'recentes';

const ABAS: { id: Aba; rotulo: string; filtro: (s: MatchStatus) => boolean }[] = [
  { id: 'novas', rotulo: 'Novas', filtro: (s) => s === 'nova' },
  { id: 'interessantes', rotulo: 'Interessantes', filtro: (s) => s === 'interessante' },
  { id: 'todas', rotulo: 'Todas', filtro: (s) => s !== 'descartada' },
  { id: 'descartadas', rotulo: 'Descartadas', filtro: (s) => s === 'descartada' },
];

function ordenar(lista: Resultado[], ordem: Ordem) {
  const copia = [...lista];
  if (ordem === 'valor') {
    copia.sort((a, b) => (b.licitacao.valorEstimado ?? 0) - (a.licitacao.valorEstimado ?? 0));
  } else if (ordem === 'recentes') {
    copia.sort((a, b) => b.encontradaEm.localeCompare(a.encontradaEm));
  } else {
    const t = (r: Resultado) =>
      r.licitacao.encerramentoEm ? new Date(r.licitacao.encerramentoEm).getTime() : Infinity;
    copia.sort((a, b) => t(a) - t(b));
  }
  return copia;
}

export function GarimpoResultados() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();

  const garimpo = useQuery({ queryKey: ['garimpo', id], queryFn: () => api.obterGarimpo(id) });
  const resultados = useQuery({ queryKey: ['resultados', id], queryFn: () => api.listarResultados(id) });
  const pncp = useQuery({ queryKey: ['pncp'], queryFn: api.obterStatusPncp });

  const [aba, setAba] = useState<Aba>('novas');
  const [ordem, setOrdem] = useState<Ordem>('prazo');
  const [busca, setBusca] = useState('');
  const [cursor, setCursor] = useState(0);
  // O cursor só aparece depois que a pessoa usa o teclado.
  const [teclado, setTeclado] = useState(false);
  const [saindo, setSaindo] = useState<Set<string>>(new Set());
  const tabela = useRef<HTMLTableSectionElement>(null);

  // Ao trocar de garimpo, volta para as novas (ou para todas, se não houver novas).
  const abaInicial = useRef<string | null>(null);
  useEffect(() => {
    if (!resultados.data || abaInicial.current === id) return;
    abaInicial.current = id;
    setAba(resultados.data.some((r) => r.status === 'nova') ? 'novas' : 'todas');
    setCursor(0);
  }, [id, resultados.data]);

  const contagem = useMemo(() => {
    const lista = resultados.data ?? [];
    return Object.fromEntries(
      ABAS.map((a) => [a.id, lista.filter((r) => a.filtro(r.status)).length]),
    ) as Record<Aba, number>;
  }, [resultados.data]);

  const visiveis = useMemo(() => {
    const filtro = ABAS.find((a) => a.id === aba)!.filtro;
    const termo = busca.trim().toLowerCase();
    const lista = (resultados.data ?? []).filter(
      (r) =>
        (filtro(r.status) || saindo.has(r.licitacao.id)) &&
        (!termo ||
          r.licitacao.objeto.toLowerCase().includes(termo) ||
          r.licitacao.orgao.toLowerCase().includes(termo)),
    );
    return ordenar(lista, ordem);
  }, [resultados.data, aba, busca, ordem, saindo]);

  const cursorSeguro = Math.min(cursor, Math.max(visiveis.length - 1, 0));

  function marcar(r: Resultado, status: MatchStatus) {
    const anterior = r.status;
    const novo = r.status === status ? 'vista' : status;
    const sai = !ABAS.find((a) => a.id === aba)!.filtro(novo);

    const aplicar = (s: MatchStatus) => {
      qc.setQueryData<Resultado[]>(['resultados', id], (lista) =>
        lista?.map((x) => (x.licitacao.id === r.licitacao.id ? { ...x, status: s } : x)),
      );
      void api.marcarResultado(id, r.licitacao.id, s).then(() => {
        void qc.invalidateQueries({ queryKey: ['garimpos'] });
        void qc.invalidateQueries({ queryKey: ['garimpo', id] });
      });
    };

    if (sai) {
      setSaindo((s) => new Set(s).add(r.licitacao.id));
      window.setTimeout(() => {
        setSaindo((s) => {
          const n = new Set(s);
          n.delete(r.licitacao.id);
          return n;
        });
      }, 200);
    }
    aplicar(novo);
    toast({
      texto:
        novo === 'interessante'
          ? 'Marcada como interessante.'
          : novo === 'descartada'
            ? 'Licitação descartada.'
            : 'Marcação removida.',
      desfazer: () => aplicar(anterior),
    });
  }

  // Atalhos de triagem: j/k navegam, i marca interessante, d descarta, Enter abre.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const alvo = e.target as HTMLElement;
      if (alvo.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const atual = visiveis[cursorSeguro];
      if (['j', 'k', 'ArrowDown', 'ArrowUp'].includes(e.key) && alvo === document.body) setTeclado(true);
      if (e.key === 'j' || e.key === 'ArrowDown') {
        if (e.key === 'ArrowDown' && alvo !== document.body) return;
        e.preventDefault();
        setCursor((c) => Math.min(c + 1, visiveis.length - 1));
      } else if (e.key === 'k' || e.key === 'ArrowUp') {
        if (e.key === 'ArrowUp' && alvo !== document.body) return;
        e.preventDefault();
        setCursor((c) => Math.max(c - 1, 0));
      } else if (e.key === 'i' && atual && teclado) {
        marcar(atual, 'interessante');
      } else if (e.key === 'd' && atual && teclado) {
        marcar(atual, 'descartada');
      } else if (e.key === 'Enter' && atual && alvo === document.body) {
        navigate(`/licitacoes/${encodeURIComponent(atual.licitacao.id)}?garimpo=${id}`);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    tabela.current
      ?.querySelector('tr.cursor')
      ?.scrollIntoView({ block: 'nearest' });
  }, [cursorSeguro]);

  if (garimpo.isError) return <div className="page"><ErrorBox error={garimpo.error} /></div>;

  const g = garimpo.data;

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1>{g?.nome ?? <span className="skeleton" style={{ width: 280, height: 28 }} />}</h1>
        </div>
        <div className="actions">
          <Link className="btn" to={`/garimpos/${id}/editar`}>
            <Pencil size={14} aria-hidden="true" /> Editar garimpo
          </Link>
        </div>
      </div>
      {g && (
        <p className="lede">
          {g.ativo ? (
            <>
              <strong>{g.novas === 0 ? 'Nenhuma nova' : g.novas === 1 ? '1 nova' : `${g.novas} novas`}</strong>{' '}
              de {g.total} encontradas. Busca {frequenciaTexto(g.frequenciaMinutos)}, a última{' '}
              {tempoRelativo(g.ultimaExecucao)}.
            </>
          ) : (
            <>
              <strong>Pausado.</strong> Este garimpo não está buscando licitações novas. Reative em{' '}
              <Link to={`/garimpos/${id}/editar`}>Editar garimpo</Link>.
            </>
          )}
        </p>
      )}

      <PncpBanner status={pncp.data} />

      <div className="tabs" role="tablist" aria-label="Filtrar por situação">
        {ABAS.map((a) => (
          <button
            key={a.id}
            role="tab"
            type="button"
            className="tab"
            aria-selected={aba === a.id}
            onClick={() => {
              setAba(a.id);
              setCursor(0);
            }}
          >
            {a.rotulo}
            <span className={a.id === 'novas' && contagem.novas ? 'count' : 'count muted'}>
              {contagem[a.id] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={14} aria-hidden="true" />
          <label htmlFor="busca" className="sr-only">Buscar no objeto ou no órgão</label>
          <input
            id="busca"
            className="input"
            placeholder="Buscar no objeto ou no órgão"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <label htmlFor="ordem" className="sr-only">Ordenar</label>
        <select id="ordem" className="select" style={{ width: 'auto' }} value={ordem} onChange={(e) => setOrdem(e.target.value as Ordem)}>
          <option value="prazo">Prazo mais próximo</option>
          <option value="valor">Maior valor</option>
          <option value="recentes">Encontradas por último</option>
        </select>
        <span className="spacer" />
        <span className="hint">
          <kbd>j</kbd> <kbd>k</kbd> navegar · <kbd>i</kbd> interessante · <kbd>d</kbd> descartar · <kbd>Enter</kbd> abrir
        </span>
      </div>

      {resultados.isPending ? (
        <LoadingRows />
      ) : resultados.isError ? (
        <ErrorBox error={resultados.error} />
      ) : visiveis.length === 0 ? (
        busca ? (
          <Empty title="Nada com esse termo">
            Nenhuma licitação desta aba tem “{busca}” no objeto ou no órgão.
          </Empty>
        ) : aba === 'novas' ? (
          <Empty
            title="Tudo triado por aqui"
            action={<button type="button" className="btn" onClick={() => setAba('todas')}>Ver todas</button>}
          >
            Quando surgir uma licitação nova para este garimpo, ela aparece aqui e você recebe um aviso.
          </Empty>
        ) : (
          <Empty title="Nenhuma licitação nesta aba" />
        )
      ) : (
        <div className="table-wrap">
          <table className={teclado ? 'results kbd' : 'results'}>
            <colgroup>
              <col />
              <col className="w-uf" />
              <col className="w-modalidade col-modalidade" />
              <col className="w-prazo" />
              <col className="w-valor" />
              <col className="w-status" />
              <col className="w-acoes" />
            </colgroup>
            <thead>
              <tr>
                <th>Licitação</th>
                <th className="col-uf">UF</th>
                <th className="col-modalidade">Modalidade</th>
                <th>Prazo das propostas</th>
                <th className="right">Valor estimado</th>
                <th>Situação</th>
                <th><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody ref={tabela}>
              {visiveis.map((r, i) => {
                const l = r.licitacao;
                const p = prazo(l.encerramentoEm);
                const classes = [
                  `is-${r.status}`,
                  i === cursorSeguro ? 'cursor' : '',
                  saindo.has(l.id) ? 'leaving' : '',
                ].join(' ');
                return (
                  <tr key={l.id} className={classes} onMouseEnter={() => teclado && setCursor(i)}>
                    <td className="col-objeto">
                      <Link className="obj" to={`/licitacoes/${encodeURIComponent(l.id)}?garimpo=${id}`}>
                        {l.objeto}
                      </Link>
                      <span className="cell-sub">{l.orgao}</span>
                      <span className="cell-sub only-mobile">{l.uf} · {l.modalidade}</span>
                      <Porque r={r} />
                    </td>
                    <td className="col-uf">{l.uf}</td>
                    <td className="col-modalidade">{l.modalidade}</td>
                    <td>
                      <span className={`deadline ${p.urgencia}`}>{p.texto}</span>
                      <span className="cell-sub num">{formatarData(l.encerramentoEm)}</span>
                    </td>
                    <td className="right num">{formatarValor(l.valorEstimado, true)}</td>
                    <td><StatusLabel status={r.status} /></td>
                    <td className="col-acoes">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          aria-pressed={r.status === 'interessante'}
                          aria-label={r.status === 'interessante' ? 'Remover de interessantes' : 'Marcar como interessante'}
                          title="Interessante (i)"
                          onClick={() => marcar(r, 'interessante')}
                        >
                          <Star size={16} fill={r.status === 'interessante' ? 'currentColor' : 'none'} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn discard"
                          aria-pressed={r.status === 'descartada'}
                          aria-label={r.status === 'descartada' ? 'Restaurar' : 'Descartar'}
                          title="Descartar (d)"
                          onClick={() => marcar(r, 'descartada')}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

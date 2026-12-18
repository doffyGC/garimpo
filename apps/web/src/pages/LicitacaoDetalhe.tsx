import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ChevronRight, ExternalLink, FileDown, Star, X } from 'lucide-react';
import * as api from '../data/api';
import type { MatchStatus } from '../data/types';
import { formatarData, formatarDataHora, formatarNumero, formatarValor, prazo } from '../lib/format';
import { Destacar, ErrorBox, LoadingRows, Porque, StatusLabel, useToast } from '../components/ui';

export function LicitacaoDetalhe() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const qc = useQueryClient();
  const toast = useToast();
  const consulta = useQuery({ queryKey: ['licitacao', id], queryFn: () => api.obterLicitacao(id) });
  const garimpos = useQuery({ queryKey: ['garimpos'], queryFn: api.listarGarimpos });

  const resultados = consulta.data?.resultados ?? [];
  const garimpoId = params.get('garimpo') ?? resultados[0]?.garimpoId;
  const resultado = resultados.find((r) => r.garimpoId === garimpoId);
  const garimpo = garimpos.data?.find((g) => g.id === garimpoId);

  // Abrir uma licitação nova conta como "vista".
  useEffect(() => {
    if (resultado?.status === 'nova' && garimpoId) {
      void api.marcarResultado(garimpoId, id, 'vista').then(() => {
        void qc.invalidateQueries({ queryKey: ['garimpos'] });
        void qc.invalidateQueries({ queryKey: ['resultados', garimpoId] });
        void qc.invalidateQueries({ queryKey: ['garimpo', garimpoId] });
        void qc.invalidateQueries({ queryKey: ['licitacao', id] });
      });
    }
  }, [resultado?.status, garimpoId, id, qc]);

  async function marcar(status: MatchStatus) {
    if (!garimpoId || !resultado) return;
    const novo = resultado.status === status ? 'vista' : status;
    await api.marcarResultado(garimpoId, id, novo);
    await Promise.all([
      qc.invalidateQueries({ queryKey: ['licitacao', id] }),
      qc.invalidateQueries({ queryKey: ['resultados', garimpoId] }),
      qc.invalidateQueries({ queryKey: ['garimpos'] }),
    ]);
    toast({
      texto: novo === 'interessante' ? 'Marcada como interessante.' : novo === 'descartada' ? 'Licitação descartada.' : 'Marcação removida.',
    });
  }

  if (consulta.isPending) return <div className="page"><LoadingRows rows={4} /></div>;
  if (consulta.isError) return <div className="page"><ErrorBox error={consulta.error} /></div>;

  const l = consulta.data.licitacao;
  const p = prazo(l.encerramentoEm);
  const combinam = l.itens.filter((i) => i.combina);

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Você está em">
        {garimpo ? <Link to={`/garimpos/${garimpo.id}`}>{garimpo.nome}</Link> : <Link to="/garimpos">Garimpos</Link>}
        <ChevronRight size={14} aria-hidden="true" />
        <span>{l.numeroCompra}</span>
      </nav>

      <div className="page-head">
        <h1 style={{ maxWidth: '30ch' }}>{l.objeto}</h1>
      </div>
      <p className="lede">
        {l.orgao} · {l.municipio}/{l.uf}
      </p>
      {resultado && <Porque r={resultado} />}

      <div className="detail-grid">
        <div>
          <dl className="props">
            <dt>Modalidade</dt>
            <dd>{l.modalidade}{l.srp && ' · registro de preços'}</dd>
            <dt>Valor estimado</dt>
            <dd className="num">{formatarValor(l.valorEstimado)}</dd>
            <dt>Abertura das propostas</dt>
            <dd className="num">{formatarDataHora(l.aberturaEm)}</dd>
            <dt>Encerramento</dt>
            <dd className="num">{formatarDataHora(l.encerramentoEm)}</dd>
            <dt>Publicada no PNCP</dt>
            <dd className="num">{formatarData(l.publicadaEm)}</dd>
            <dt>Situação</dt>
            <dd>{l.situacao}</dd>
            <dt>Nº de controle PNCP</dt>
            <dd className="num">{l.id}</dd>
          </dl>

          <section className="section" aria-labelledby="itens-h">
            <h2 id="itens-h">Itens</h2>
            <p>
              {combinam.length} de {l.itens.length} {l.itens.length === 1 ? 'item combina' : 'itens combinam'} com
              {garimpo ? ` o garimpo ${garimpo.nome}` : ' seus garimpos'}.
            </p>
            <table className="items">
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Descrição</th>
                  <th className="right">Qtd.</th>
                  <th className="right col-unit">Valor unit.</th>
                  <th><span className="sr-only">Combina</span></th>
                </tr>
              </thead>
              <tbody>
                {l.itens.map((item) => (
                  <tr key={item.numero} className={item.combina ? '' : 'no-match'}>
                    <td className="num">{item.numero}</td>
                    <td>{item.combina && resultado ? <Destacar texto={item.descricao} termos={resultado.termos} /> : item.descricao}</td>
                    <td className="right num">{formatarNumero(item.quantidade)} {item.unidade}</td>
                    <td className="right num col-unit">{formatarValor(item.valorUnitario)}</td>
                    <td>
                      {item.combina && (
                        <span className="match-tag"><Check size={13} aria-hidden="true" /> Combina</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="section" aria-labelledby="arq-h">
            <h2 id="arq-h">Arquivos do edital</h2>
            <p>Os documentos ficam no PNCP; os links abrem lá.</p>
            <ul className="files">
              {l.arquivos.map((a) => (
                <li key={a.titulo}>
                  <FileDown size={16} aria-hidden="true" />
                  <span>{a.titulo} <small>· {a.tipo}</small></span>
                  <a href={a.url} target="_blank" rel="noreferrer">Abrir</a>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="aside-panel" aria-label="Prazo e triagem">
          <h2>Prazo das propostas</h2>
          <div className={`big-deadline deadline ${p.urgencia}`}>{p.texto}</div>
          <div className="cell-sub num">{formatarDataHora(l.encerramentoEm)}</div>
          <hr />
          {resultado && (
            <>
              <h2>Triagem</h2>
              <div style={{ marginBottom: 10 }}>
                <StatusLabel status={resultado.status} />
              </div>
              <div className="triage-buttons">
                <button type="button" className="btn" aria-pressed={resultado.status === 'interessante'} onClick={() => void marcar('interessante')}>
                  <Star size={14} fill={resultado.status === 'interessante' ? 'currentColor' : 'none'} aria-hidden="true" />
                  {resultado.status === 'interessante' ? 'Interessante' : 'Marcar como interessante'}
                </button>
                <button type="button" className="btn discard" aria-pressed={resultado.status === 'descartada'} onClick={() => void marcar('descartada')}>
                  <X size={14} aria-hidden="true" />
                  {resultado.status === 'descartada' ? 'Descartada' : 'Descartar'}
                </button>
              </div>
              <hr />
            </>
          )}
          {l.linkOrigem && (
            <a className="btn block" href={l.linkOrigem} target="_blank" rel="noreferrer">
              Ver no PNCP <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}

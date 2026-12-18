import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, ExternalLink, FileDown } from 'lucide-react';
import * as api from '../data/api';
import type { MatchStatus } from '../data/types';
import {
  formatarData,
  formatarDataHora,
  formatarNumero,
  formatarValor,
} from '../lib/format';
import { useSessao } from '../lib/sessao';
import { useMarcar } from '../lib/triagem';
import {
  BotoesTriagem,
  Contagem,
  Destacar,
  ErrorBox,
  LoadingRows,
  Pepitas,
} from '../components/ui';

export function LicitacaoDetalhe() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const qc = useQueryClient();
  const marcarResultado = useMarcar();
  const consulta = useQuery({ queryKey: ['licitacao', id], queryFn: () => api.obterLicitacao(id) });
  const garimpos = useQuery({ queryKey: ['garimpos'], queryFn: api.listarGarimpos });

  const resultados = consulta.data?.resultados ?? [];
  const garimpoId = params.get('garimpo') ?? resultados[0]?.garimpoId;
  const resultado = resultados.find((r) => r.garimpoId === garimpoId);
  const garimpo = garimpos.data?.find((g) => g.id === garimpoId);

  // Abrir uma licitação nova conta como "vista" (para quem pode marcar).
  const podeMarcar = useSessao()?.papel !== 'leitor';
  useEffect(() => {
    if (podeMarcar && resultado?.status === 'nova' && garimpoId) {
      void api.marcarResultado(garimpoId, id, 'vista').then(() => {
        void qc.invalidateQueries({ queryKey: ['garimpos'] });
        void qc.invalidateQueries({ queryKey: ['resultados', garimpoId] });
        void qc.invalidateQueries({ queryKey: ['todos-resultados'] });
        void qc.invalidateQueries({ queryKey: ['garimpo', garimpoId] });
        void qc.invalidateQueries({ queryKey: ['licitacao', id] });
      });
    }
  }, [podeMarcar, resultado?.status, garimpoId, id, qc]);

  function marcar(status: MatchStatus) {
    if (!resultado) return;
    // Reflete na hora nesta tela; o hook cuida das listas e do Desfazer.
    const novo = resultado.status === status ? 'vista' : status;
    qc.setQueryData<Awaited<ReturnType<typeof api.obterLicitacao>>>(['licitacao', id], (d) =>
      d && {
        ...d,
        resultados: d.resultados.map((r) => (r.garimpoId === resultado.garimpoId ? { ...r, status: novo } : r)),
      },
    );
    marcarResultado(resultado, status);
  }

  if (consulta.isPending) return <div className="page"><LoadingRows rows={4} /></div>;
  if (consulta.isError) return <div className="page"><ErrorBox error={consulta.error} /></div>;

  const l = consulta.data.licitacao;
  const combinam = l.itens.filter((i) => i.combina);
  // Itens que combinam primeiro: é o que o analista precisa ver para decidir.
  const itens = [...l.itens].sort((a, b) => Number(b.combina) - Number(a.combina) || a.numero - b.numero);
  const valorQueCombina = combinam.reduce(
    (soma, i) => soma + (i.valorUnitario ?? 0) * i.quantidade,
    0,
  );

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Você está em">
        {garimpo ? <Link to={`/garimpos/${garimpo.id}`}>{garimpo.nome}</Link> : <Link to="/">Hoje</Link>}
        <ChevronRight size={14} aria-hidden="true" />
        <span>{l.modalidade} {l.numeroCompra}</span>
      </nav>

      <h1 className="detail-title">{l.objeto}</h1>
      <p className="lede">
        {l.orgao} · {l.municipio}/{l.uf}
      </p>

      <section className="verdict" aria-label="Resumo para decidir">
        <div className="v-cell">
          <span className="v-label">Propostas até</span>
          <Contagem iso={l.encerramentoEm} grande />
          <span className="cell-sub num">{formatarDataHora(l.encerramentoEm)}</span>
        </div>
        <div className="v-cell">
          <span className="v-label">Valor estimado</span>
          <span className="v-num">{formatarValor(l.valorEstimado, true)}</span>
          {valorQueCombina > 0 && valorQueCombina < (l.valorEstimado ?? 0) && (
            <span className="cell-sub num">
              {formatarValor(valorQueCombina, true)} nos itens que combinam
            </span>
          )}
        </div>
        <div className="v-cell">
          <span className="v-label">Aderência{garimpo ? ` a ${garimpo.nome}` : ''}</span>
          <span className="v-num">
            {combinam.length} <small>de {l.itens.length} {l.itens.length === 1 ? 'item' : 'itens'}</small>
          </span>
          <Pepitas total={l.itens.length} combinam={combinam.length} />
        </div>
        <div className="v-actions">
          {resultado && <BotoesTriagem status={resultado.status} onMarcar={marcar} />}
          {l.linkOrigem && (
            <a className="btn ghost" href={l.linkOrigem} target="_blank" rel="noreferrer">
              Ver no PNCP <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </section>

      <section className="section" aria-labelledby="itens-h">
        <h2 id="itens-h">Itens</h2>
        <p>
          {resultado ? (
            <>
              Combinou com{' '}
              {resultado.termos.map((t, i) => (
                <span key={t}>
                  {i > 0 && ', '}
                  <mark>{t}</mark>
                </span>
              ))}
              . Os itens que combinam vêm primeiro.
            </>
          ) : (
            'Itens publicados no PNCP.'
          )}
        </p>
        <table className="items">
          <thead>
            <tr>
              <th className="col-grao"><span className="sr-only">Combina</span></th>
              <th>Nº</th>
              <th>Descrição</th>
              <th className="right">Qtd.</th>
              <th className="right col-unit">Valor unit.</th>
            </tr>
          </thead>
          <tbody>
            {itens.map((item) => (
              <tr key={item.numero} className={item.combina ? 'match' : 'no-match'}>
                <td className="col-grao">
                  <span className={item.combina ? 'grao ouro' : 'grao'} aria-hidden="true" />
                  <span className="sr-only">{item.combina ? 'Combina' : 'Não combina'}</span>
                </td>
                <td className="num">{item.numero}</td>
                <td>{item.combina && resultado ? <Destacar texto={item.descricao} termos={resultado.termos} /> : item.descricao}</td>
                <td className="right num">{formatarNumero(item.quantidade)} {item.unidade}</td>
                <td className="right num col-unit">{formatarValor(item.valorUnitario)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="detail-cols">
        <section className="section" aria-labelledby="dados-h">
          <h2 id="dados-h">Dados da licitação</h2>
          <dl className="props">
            <dt>Modalidade</dt>
            <dd>{l.modalidade}{l.srp && ' · registro de preços'}</dd>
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
    </div>
  );
}

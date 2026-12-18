import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Plus } from 'lucide-react';
import * as api from '../data/api';
import type { ResultadoComGarimpo } from '../data/types';
import { diasAte, formatarValor } from '../lib/format';
import { useSessao } from '../lib/sessao';
import { useMarcar } from '../lib/triagem';
import {
  BotoesTriagem,
  Contagem,
  Empty,
  ErrorBox,
  LoadingRows,
  PncpBanner,
  PontoNova,
  PorqueResultado,
} from '../components/ui';

/** Quantos dias à frente contam como "encerra em breve". */
const JANELA = 7;
const POR_GARIMPO = 3;

function saudacao(): string {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}

function aberta(r: ResultadoComGarimpo) {
  const fim = r.licitacao.encerramentoEm;
  return !fim || new Date(fim).getTime() > Date.now();
}

function porPrazo(a: ResultadoComGarimpo, b: ResultadoComGarimpo) {
  const t = (r: ResultadoComGarimpo) =>
    r.licitacao.encerramentoEm ? new Date(r.licitacao.encerramentoEm).getTime() : Infinity;
  return t(a) - t(b);
}

export function Hoje() {
  const usuario = useSessao();
  const marcar = useMarcar();
  const garimpos = useQuery({ queryKey: ['garimpos'], queryFn: api.listarGarimpos });
  const resultados = useQuery({ queryKey: ['todos-resultados'], queryFn: api.listarTodosResultados });
  const pncp = useQuery({ queryKey: ['pncp'], queryFn: api.obterStatusPncp });

  // Linhas decididas nesta visita continuam na tela (com o novo estado) até
  // a pessoa sair, para o Desfazer ter onde aparecer.
  const [decididas] = useState(() => new Set<string>());
  const chave = (r: ResultadoComGarimpo) => `${r.garimpoId}|${r.licitacao.id}`;

  function decidir(r: ResultadoComGarimpo, s: Parameters<typeof marcar>[1]) {
    decididas.add(chave(r));
    marcar(r, s);
  }

  const nome = usuario?.nome.split(' ')[0];

  if (garimpos.isPending || resultados.isPending) {
    return (
      <div className="page">
        <h1 className="hello">{saudacao()}{nome ? `, ${nome}` : ''}</h1>
        <LoadingRows rows={4} />
      </div>
    );
  }
  if (garimpos.isError) return <div className="page"><ErrorBox error={garimpos.error} /></div>;
  if (resultados.isError) return <div className="page"><ErrorBox error={resultados.error} /></div>;

  if (garimpos.data.length === 0) {
    return (
      <div className="page">
        <h1 className="hello">{saudacao()}{nome ? `, ${nome}` : ''}</h1>
        <Empty
          title="Vamos montar o seu primeiro garimpo"
          action={
            <Link className="btn primary" to="/garimpos/novo">
              <Plus size={15} aria-hidden="true" /> Criar garimpo
            </Link>
          }
        >
          Um garimpo é uma pesquisa salva: você diz o que vende e onde, e o Garimpo vasculha o PNCP
          sozinho e avisa quando aparece licitação que combina.
        </Empty>
      </div>
    );
  }

  const pendentes = resultados.data.filter(
    (r) => aberta(r) && (r.status === 'nova' || r.status === 'interessante' || decididas.has(chave(r))),
  );
  const emBreve = pendentes
    .filter((r) => r.licitacao.encerramentoEm && diasAte(r.licitacao.encerramentoEm) <= JANELA)
    .sort(porPrazo);
  const idsEmBreve = new Set(emBreve.map(chave));

  const novas = resultados.data.filter((r) => r.status === 'nova');
  const grupos = garimpos.data
    .filter((g) => g.ativo)
    .map((g) => ({
      garimpo: g,
      linhas: pendentes
        .filter(
          (r) =>
            r.garimpoId === g.id &&
            !idsEmBreve.has(chave(r)) &&
            (r.status === 'nova' || decididas.has(chave(r))),
        )
        .sort(porPrazo),
    }))
    .filter((x) => x.linhas.length > 0);

  const comNovas = new Set(novas.map((r) => r.garimpoId)).size;
  const criticas = emBreve.filter(
    (r) => r.status !== 'descartada' && diasAte(r.licitacao.encerramentoEm!) <= 3,
  ).length;

  const linha = (r: ResultadoComGarimpo, mostrarGarimpo: boolean) => (
    <li key={chave(r)} className={`feed-row is-${r.status}`}>
      <Contagem iso={r.licitacao.encerramentoEm} />
      <div className="feed-main">
        <Link
          className="obj"
          to={`/licitacoes/${encodeURIComponent(r.licitacao.id)}?garimpo=${r.garimpoId}`}
        >
          <PontoNova nova={r.status === 'nova'} />
          {r.licitacao.objeto}
        </Link>
        <span className="cell-sub">
          {r.licitacao.orgao} · {r.licitacao.uf}
          {mostrarGarimpo && (
            <>
              {' · '}
              <Link className="garimpo-ref" to={`/garimpos/${r.garimpoId}`}>{r.garimpoNome}</Link>
            </>
          )}
        </span>
        <PorqueResultado r={r} />
      </div>
      <span className="feed-valor num">{formatarValor(r.licitacao.valorEstimado, true)}</span>
      <BotoesTriagem status={r.status} onMarcar={(s) => decidir(r, s)} />
    </li>
  );

  return (
    <div className="page">
      <h1 className="hello">{saudacao()}{nome ? `, ${nome}` : ''}</h1>
      <p className="lede big">
        {novas.length === 0 ? (
          <>Nada novo na peneira desde a última busca.</>
        ) : (
          <>
            <strong>{plural(novas.length, 'licitação nova', 'licitações novas')}</strong> em{' '}
            {plural(comNovas, 'garimpo', 'garimpos')}.
          </>
        )}{' '}
        {criticas > 0 && (
          <>
            <strong className="terra">{plural(criticas, 'encerra', 'encerram')} em até 3 dias.</strong>
          </>
        )}
      </p>

      <PncpBanner status={pncp.data} />

      {emBreve.length > 0 && (
        <section className="feed-section urgente" aria-labelledby="breve-h">
          <header className="feed-head">
            <h2 id="breve-h">Encerram nos próximos {JANELA} dias</h2>
            <p>Novas e interessantes, da mais urgente para a menos.</p>
          </header>
          <ul className="feed">{emBreve.map((r) => linha(r, true))}</ul>
        </section>
      )}

      {grupos.map(({ garimpo, linhas }) => (
        <section className="feed-section" key={garimpo.id} aria-labelledby={`g-${garimpo.id}`}>
          <header className="feed-head row">
            <h2 id={`g-${garimpo.id}`}>
              <span className="bateia ink" aria-hidden="true" />
              <Link to={`/garimpos/${garimpo.id}`}>{garimpo.nome}</Link>
              <span className="count pepita" aria-label={`${garimpo.novas} novas`}>{garimpo.novas}</span>
            </h2>
            <Link className="more" to={`/garimpos/${garimpo.id}`}>
              {linhas.length > POR_GARIMPO
                ? `Ver as ${linhas.length} novas`
                : 'Abrir garimpo'}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </header>
          <ul className="feed">{linhas.slice(0, POR_GARIMPO).map((r) => linha(r, false))}</ul>
        </section>
      ))}

      {emBreve.length === 0 && grupos.length === 0 && (
        <Empty
          title="Peneira limpa"
          action={<Link className="btn" to="/garimpos">Ver garimpos</Link>}
        >
          Você já triou tudo o que apareceu. Quando surgir licitação nova, ela aparece aqui e você
          recebe um aviso.
        </Empty>
      )}
    </div>
  );
}

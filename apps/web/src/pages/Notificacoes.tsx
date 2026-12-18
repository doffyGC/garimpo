import { Link } from 'react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck } from 'lucide-react';
import * as api from '../data/api';
import { tempoRelativo } from '../lib/format';
import { Empty, ErrorBox, LoadingRows } from '../components/ui';

export function Notificacoes() {
  const qc = useQueryClient();
  const notificacoes = useQuery({ queryKey: ['notificacoes'], queryFn: api.listarNotificacoes });
  const naoLidas = notificacoes.data?.filter((n) => !n.lida).length ?? 0;

  async function marcarTodas() {
    await api.marcarNotificacoesLidas();
    await qc.invalidateQueries({ queryKey: ['notificacoes'] });
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Notificações</h1>
        <div className="actions">
          <button type="button" className="btn" disabled={naoLidas === 0} onClick={() => void marcarTodas()}>
            <CheckCheck size={15} aria-hidden="true" /> Marcar todas como lidas
          </button>
        </div>
      </div>
      <p className="lede">
        Avisos de licitações novas e da saúde do PNCP. Os mesmos avisos chegam por e-mail nos garimpos em que isso está ligado.
      </p>

      {notificacoes.isPending ? (
        <LoadingRows rows={4} />
      ) : notificacoes.isError ? (
        <ErrorBox error={notificacoes.error} />
      ) : notificacoes.data.length === 0 ? (
        <Empty title="Nenhuma notificação">Quando um garimpo encontrar algo novo, o aviso aparece aqui.</Empty>
      ) : (
        <ul className="list">
          {notificacoes.data.map((n) => (
            <li key={n.id} className={n.lida ? 'notif' : 'notif unread'}>
              <div className="grow">
                {n.garimpoId ? (
                  <Link className="title" to={`/garimpos/${n.garimpoId}`}>{n.titulo}</Link>
                ) : (
                  <span className="title">{n.titulo}</span>
                )}
                <div className="meta">{n.corpo}</div>
              </div>
              <span className="when">{tempoRelativo(n.criadaEm)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

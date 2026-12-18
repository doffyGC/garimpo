import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Bell, Menu as MenuIcon, Pickaxe, Plus, Sun, Users } from 'lucide-react';
import * as api from '../data/api';
import { iniciais, tempoRelativo } from '../lib/format';
import { Logo } from './ui';
import { useSessao } from '../lib/sessao';

export function Shell() {
  const usuario = useSessao();
  const [menuAberto, setMenuAberto] = useState(false);
  const { pathname } = useLocation();

  const garimpos = useQuery({ queryKey: ['garimpos'], queryFn: api.listarGarimpos });
  const notificacoes = useQuery({ queryKey: ['notificacoes'], queryFn: api.listarNotificacoes });
  const empresa = useQuery({ queryKey: ['empresa'], queryFn: api.obterEmpresa });
  const pncp = useQuery({ queryKey: ['pncp'], queryFn: api.obterStatusPncp });

  // Fecha o menu móvel ao navegar.
  const [rotaAnterior, setRotaAnterior] = useState(pathname);
  if (rotaAnterior !== pathname) {
    setRotaAnterior(pathname);
    setMenuAberto(false);
  }

  const naoLidas = notificacoes.data?.filter((n) => !n.lida).length ?? 0;

  return (
    <div className={menuAberto ? 'shell menu-open' : 'shell'}>
      <aside className="side" aria-label="Navegação principal">
        <div className="side-brand">
          <Logo />
          <div>
            <strong>Garimpo</strong>
            <span>{empresa.data?.nome ?? ' '}</span>
          </div>
        </div>

        <nav>
          <NavLink to="/" end className="nav-link">
            <Sun size={16} aria-hidden="true" />
            <span className="label">Hoje</span>
          </NavLink>
          <NavLink to="/garimpos" end className="nav-link">
            <Pickaxe size={16} aria-hidden="true" />
            <span className="label">Garimpos</span>
          </NavLink>
          <NavLink to="/notificacoes" className="nav-link">
            <Bell size={16} aria-hidden="true" />
            <span className="label">Notificações</span>
            {naoLidas > 0 && (
              <span className="count" aria-label={`${naoLidas} não lidas`}>
                {naoLidas}
              </span>
            )}
          </NavLink>
          <NavLink to="/equipe" className="nav-link">
            <Users size={16} aria-hidden="true" />
            <span className="label">Equipe</span>
          </NavLink>
        </nav>

        <div className="side-section">
          <div className="side-heading">
            <span id="garimpos-heading">Seus garimpos</span>
            <NavLink to="/garimpos/novo" aria-label="Novo garimpo" title="Novo garimpo">
              <Plus size={14} />
            </NavLink>
          </div>
          <nav aria-labelledby="garimpos-heading">
            {garimpos.data?.map((g) => (
              <NavLink
                key={g.id}
                to={`/garimpos/${g.id}`}
                className={g.ativo ? 'nav-link' : 'nav-link paused'}
              >
                <span className={g.ativo ? 'bateia' : 'bateia off'} aria-hidden="true" />
                <span className="label">{g.nome}</span>
                {!g.ativo ? (
                  <span className="paused-tag">pausado</span>
                ) : g.novas > 0 ? (
                  <span className="count pepita" aria-label={`${g.novas} novas`}>
                    {g.novas}
                  </span>
                ) : null}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="side-foot">
          {pncp.data && (
            <div className="pncp">
              <span className={`dot ${pncp.data.estado === 'ok' ? 'ok' : pncp.data.estado}`} aria-hidden="true" />
              <span>
                PNCP {pncp.data.estado === 'ok' ? 'normal' : pncp.data.estado === 'lento' ? 'lento' : 'fora do ar'}
                <span className="stack-line">
                  {pncp.data.ultimaSincronizacao
                    ? `Sincronizado ${tempoRelativo(pncp.data.ultimaSincronizacao)}`
                    : 'Primeira sincronização em andamento'}
                </span>
              </span>
            </div>
          )}
          {usuario && (
            <NavLink to="/perfil" className="side-user">
              <span className="avatar sm" aria-hidden="true">
                {iniciais(usuario.nome, usuario.email)}
              </span>
              <span>
                {usuario.nome}
                <small>Perfil e empresa</small>
              </span>
            </NavLink>
          )}
        </div>
      </aside>

      {menuAberto && <div className="scrim" onClick={() => setMenuAberto(false)} />}

      <div className="main">
        <header className="topbar">
          <button
            type="button"
            className="icon-btn"
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            onClick={() => setMenuAberto(true)}
          >
            <MenuIcon size={18} />
          </button>
          <Logo className="logo" />
          <strong>Garimpo</strong>
        </header>
        <Outlet />
      </div>
    </div>
  );
}

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import * as api from '../data/api';
import type { Usuario } from '../data/types';

interface SessaoCtx {
  usuario: Usuario | null;
  carregando: boolean;
  definir: (u: Usuario | null) => void;
}

const Ctx = createContext<SessaoCtx>({ usuario: null, carregando: true, definir: () => {} });

/** Pergunta à API quem está logado (o cookie é httpOnly) e cuida da sessão que expira. */
export function SessaoProvider({ children }: { children: ReactNode }) {
  const qc = useQueryClient();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let vivo = true;
    api
      .sessaoAtual()
      .catch(() => null)
      .then((u) => {
        if (!vivo) return;
        setUsuario(u);
        setCarregando(false);
      });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    api.quandoExpirar(() => setUsuario(null));
  }, []);

  function definir(u: Usuario | null) {
    // Outra pessoa (ou ninguém): nada do cache anterior pode aparecer.
    if (u?.id !== usuario?.id) qc.clear();
    setUsuario(u);
  }

  return <Ctx.Provider value={{ usuario, carregando, definir }}>{children}</Ctx.Provider>;
}

export function useSessao() {
  return useContext(Ctx).usuario;
}

export function useDefinirSessao() {
  return useContext(Ctx).definir;
}

export function RequerSessao({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useContext(Ctx);
  const location = useLocation();
  if (carregando) return null;
  if (!usuario) {
    return <Navigate to="/entrar" replace state={{ de: location.pathname }} />;
  }
  return children;
}

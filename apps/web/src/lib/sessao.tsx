import { createContext, useContext, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import * as api from '../data/api';
import type { Usuario } from '../data/types';

interface SessaoCtx {
  usuario: Usuario | null;
  definir: (u: Usuario | null) => void;
}

const Ctx = createContext<SessaoCtx>({ usuario: null, definir: () => {} });

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(() => api.sessaoAtual());
  return <Ctx.Provider value={{ usuario, definir: setUsuario }}>{children}</Ctx.Provider>;
}

export function useSessao() {
  return useContext(Ctx).usuario;
}

export function useDefinirSessao() {
  return useContext(Ctx).definir;
}

export function RequerSessao({ children }: { children: ReactNode }) {
  const usuario = useSessao();
  const location = useLocation();
  if (!usuario) {
    return <Navigate to="/entrar" replace state={{ de: location.pathname }} />;
  }
  return children;
}

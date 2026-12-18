import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Link, RouterProvider } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import './styles/app.css';
import { Shell } from './components/Shell';
import { Empty, ToastProvider } from './components/ui';
import { RequerSessao, SessaoProvider } from './lib/sessao';
import { Cadastro, Entrar } from './pages/Auth';
import { Equipe } from './pages/Equipe';
import { GarimpoEditor } from './pages/GarimpoEditor';
import { GarimpoResultados } from './pages/GarimpoResultados';
import { Garimpos } from './pages/Garimpos';
import { Hoje } from './pages/Hoje';
import { LicitacaoDetalhe } from './pages/LicitacaoDetalhe';
import { Notificacoes } from './pages/Notificacoes';
import { Perfil } from './pages/Perfil';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

function NaoEncontrada() {
  return (
    <div className="page">
      <Empty title="Página não encontrada" action={<Link className="btn" to="/">Voltar ao início</Link>}>
        O endereço pode ter mudado ou o item foi excluído.
      </Empty>
    </div>
  );
}

const router = createBrowserRouter([
  { path: '/entrar', element: <Entrar /> },
  { path: '/cadastro', element: <Cadastro /> },
  {
    element: (
      <RequerSessao>
        <Shell />
      </RequerSessao>
    ),
    children: [
      { index: true, element: <Hoje /> },
      { path: 'garimpos', element: <Garimpos /> },
      { path: 'garimpos/novo', element: <GarimpoEditor /> },
      { path: 'garimpos/:id', element: <GarimpoResultados /> },
      { path: 'garimpos/:id/editar', element: <GarimpoEditor /> },
      { path: 'licitacoes/:id', element: <LicitacaoDetalhe /> },
      { path: 'notificacoes', element: <Notificacoes /> },
      { path: 'equipe', element: <Equipe /> },
      { path: 'perfil', element: <Perfil /> },
      { path: '*', element: <NaoEncontrada /> },
    ],
  },
]);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <SessaoProvider>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </SessaoProvider>
    </QueryClientProvider>
  </StrictMode>,
);

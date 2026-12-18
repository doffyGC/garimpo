import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import * as api from '../data/api';
import type { MatchStatus, Resultado } from '../data/types';
import { useToast } from '../components/ui';

const TEXTO: Record<MatchStatus, string> = {
  interessante: 'Marcada como interessante.',
  descartada: 'Licitação descartada.',
  vista: 'Marcação removida.',
  nova: 'Marcação removida.',
};

/**
 * Marca um resultado (interessante, descartada ou de volta a vista), atualiza
 * as listas na hora e oferece "Desfazer". Usado no Hoje, na lista de um
 * garimpo e no detalhe.
 */
export function useMarcar() {
  const qc = useQueryClient();
  const toast = useToast();

  const aplicar = useCallback(
    (r: Resultado, s: MatchStatus) => {
      const troca = <T extends Resultado>(lista: T[] | undefined) =>
        lista?.map((x) =>
          x.garimpoId === r.garimpoId && x.licitacao.id === r.licitacao.id ? { ...x, status: s } : x,
        );
      qc.setQueryData<Resultado[]>(['resultados', r.garimpoId], troca);
      qc.setQueryData<Resultado[]>(['todos-resultados'], troca);
      void api.marcarResultado(r.garimpoId, r.licitacao.id, s).then(() => {
        void qc.invalidateQueries({ queryKey: ['garimpos'] });
        void qc.invalidateQueries({ queryKey: ['garimpo', r.garimpoId] });
        void qc.invalidateQueries({ queryKey: ['licitacao', r.licitacao.id] });
      });
    },
    [qc],
  );

  return useCallback(
    (r: Resultado, status: MatchStatus): MatchStatus => {
      const anterior = r.status;
      const novo: MatchStatus = r.status === status ? 'vista' : status;
      aplicar(r, novo);
      toast({ texto: TEXTO[novo], desfazer: () => aplicar({ ...r, status: novo }, anterior) });
      return novo;
    },
    [aplicar, toast],
  );
}

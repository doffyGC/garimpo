import { useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal, UserPlus } from 'lucide-react';
import * as api from '../data/api';
import type { Membro, Papel } from '../data/types';
import { DESCRICAO_PAPEL, ROTULO_PAPEL, iniciais, tempoRelativo } from '../lib/format';
import { ErrorBox, LoadingRows, Menu, useToast } from '../components/ui';
import { useSessao } from '../lib/sessao';

const PAPEIS: Papel[] = ['admin', 'editor', 'leitor'];

export function Equipe() {
  const qc = useQueryClient();
  const toast = useToast();
  const eu = useSessao();
  const membros = useQuery({ queryKey: ['membros'], queryFn: api.listarMembros });
  const dialogo = useRef<HTMLDialogElement>(null);
  const [email, setEmail] = useState('');
  const [papel, setPapel] = useState<Papel>('editor');
  const [erro, setErro] = useState('');
  const souAdmin = eu?.papel === 'admin';

  async function convidar(e: FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErro('Digite um e-mail válido, como nome@empresa.com.br.');
      return;
    }
    try {
      await api.convidarMembro(email, papel);
      await qc.invalidateQueries({ queryKey: ['membros'] });
      dialogo.current?.close();
      toast({ texto: `Convite enviado para ${email}.` });
      setEmail('');
      setErro('');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível enviar o convite.');
    }
  }

  async function mudarPapel(m: Membro, p: Papel) {
    await api.alterarPapel(m.id, p);
    await qc.invalidateQueries({ queryKey: ['membros'] });
    toast({ texto: `${m.nome || m.email} agora é ${ROTULO_PAPEL[p].toLowerCase()}.` });
  }

  async function remover(m: Membro) {
    await api.removerMembro(m.id);
    await qc.invalidateQueries({ queryKey: ['membros'] });
    toast({ texto: m.convitePendente ? 'Convite cancelado.' : `${m.nome} foi removido da equipe.` });
  }

  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Equipe</h1>
        {souAdmin && (
          <div className="actions">
            <button type="button" className="btn primary" onClick={() => dialogo.current?.showModal()}>
              <UserPlus size={15} aria-hidden="true" /> Convidar pessoa
            </button>
          </div>
        )}
      </div>
      <p className="lede">
        Quem tem acesso aos garimpos da empresa. Administradores gerenciam a equipe, editores fazem a triagem
        e leitores só consultam.
      </p>

      {membros.isPending ? (
        <LoadingRows rows={3} />
      ) : membros.isError ? (
        <ErrorBox error={membros.error} />
      ) : (
        <ul className="list">
          {membros.data.map((m) => (
            <li key={m.id} style={{ alignItems: 'center' }}>
              <span className="avatar" aria-hidden="true">{iniciais(m.nome, m.email)}</span>
              <div className="grow">
                <div className="title">
                  {m.nome || m.email}
                  {m.id === eu?.id && <span className="meta"> (você)</span>}
                </div>
                <div className="meta">
                  {m.convitePendente ? (
                    <span className="pending">Convite pendente</span>
                  ) : (
                    <>
                      {m.email} · último acesso {tempoRelativo(m.ultimoAcesso)}
                    </>
                  )}
                </div>
              </div>
              <span className="meta">{ROTULO_PAPEL[m.papel]}</span>
              {souAdmin && m.id !== eu?.id && (
                <Menu label={`Opções para ${m.nome || m.email}`} trigger={<MoreHorizontal size={16} />}>
                  {(fechar) => (
                    <>
                      {PAPEIS.filter((p) => p !== m.papel).map((p) => (
                        <button key={p} type="button" onClick={() => { fechar(); void mudarPapel(m, p); }}>
                          Tornar {ROTULO_PAPEL[p].toLowerCase()}
                          <small>{DESCRICAO_PAPEL[p]}</small>
                        </button>
                      ))}
                      <hr />
                      <button type="button" className="danger" onClick={() => { fechar(); void remover(m); }}>
                        {m.convitePendente ? 'Cancelar convite' : 'Remover da equipe'}
                      </button>
                    </>
                  )}
                </Menu>
              )}
            </li>
          ))}
        </ul>
      )}

      <dialog className="dialog" ref={dialogo} aria-labelledby="convite-h">
        <h2 id="convite-h">Convidar pessoa</h2>
        <p>Ela recebe um e-mail com o link para criar a senha e entrar na equipe.</p>
        <form onSubmit={convidar} noValidate>
          <div className="field">
            <label htmlFor="conv-email">E-mail</label>
            <input id="conv-email" type="email" className="input" value={email} autoComplete="off"
              aria-invalid={!!erro} onChange={(e) => setEmail(e.target.value)} />
            {erro && <span className="err">{erro}</span>}
          </div>
          <div className="field">
            <label htmlFor="conv-papel">Papel</label>
            <select id="conv-papel" className="select" value={papel} onChange={(e) => setPapel(e.target.value as Papel)}>
              {PAPEIS.map((p) => <option key={p} value={p}>{ROTULO_PAPEL[p]}</option>)}
            </select>
            <span className="help">{DESCRICAO_PAPEL[papel]}</span>
          </div>
          <div className="form-foot tight">
            <button type="button" className="btn" onClick={() => dialogo.current?.close()}>Cancelar</button>
            <button type="submit" className="btn primary">Enviar convite</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

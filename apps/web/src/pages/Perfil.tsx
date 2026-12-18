import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { LogOut } from 'lucide-react';
import * as api from '../data/api';
import { useDefinirSessao, useSessao } from '../lib/sessao';
import { ROTULO_PAPEL } from '../lib/format';
import { useToast } from '../components/ui';

export function Perfil() {
  const usuario = useSessao();
  const definir = useDefinirSessao();
  const navigate = useNavigate();
  const toast = useToast();
  const empresa = useQuery({ queryKey: ['empresa'], queryFn: api.obterEmpresa });
  const [nome, setNome] = useState(usuario?.nome ?? '');
  const [email, setEmail] = useState(usuario?.email ?? '');
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      definir(await api.atualizarPerfil({ nome, email }));
      toast({ texto: 'Perfil atualizado.' });
    } catch (err) {
      toast({ texto: err instanceof Error ? err.message : 'Não foi possível salvar.' });
    } finally {
      setSalvando(false);
    }
  }

  async function sair() {
    await api.sair().catch(() => {});
    definir(null);
    navigate('/entrar');
  }

  const alterado = nome !== usuario?.nome || email !== usuario?.email;

  return (
    <div className="page narrow">
      <div className="page-head">
        <h1>Perfil e empresa</h1>
        <div className="actions">
          <button type="button" className="btn" onClick={sair}>
            <LogOut size={15} aria-hidden="true" /> Sair
          </button>
        </div>
      </div>

      <form onSubmit={salvar}>
        <section className="form-section">
          <header>
            <h2>Seus dados</h2>
            <p>Os e-mails de aviso vão para este endereço.</p>
          </header>
          <div className="fields">
            <div className="field">
              <label htmlFor="p-nome">Nome</label>
              <input id="p-nome" className="input" value={nome} autoComplete="name" onChange={(e) => setNome(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="p-email">E-mail</label>
              <input id="p-email" type="email" className="input" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <span className="label">Papel</span>
              <span>{usuario ? ROTULO_PAPEL[usuario.papel] : '—'}</span>
            </div>
            <div className="form-foot tight" style={{ justifyContent: 'flex-start' }}>
              <button type="submit" className="btn primary" disabled={!alterado || salvando}>
                {salvando ? 'Salvando…' : 'Salvar'}
              </button>
            </div>
          </div>
        </section>
      </form>

      <section className="form-section">
        <header>
          <h2>Empresa</h2>
          <p>Os garimpos e a equipe pertencem à empresa.</p>
        </header>
        <dl className="props" style={{ marginTop: 0 }}>
          <dt>Razão social</dt>
          <dd>{empresa.data?.nome ?? '—'}</dd>
          <dt>CNPJ</dt>
          <dd className="num">{empresa.data?.cnpj ?? '—'}</dd>
          <dt>Segmento</dt>
          <dd>{empresa.data?.segmento || '—'}</dd>
        </dl>
      </section>
    </div>
  );
}

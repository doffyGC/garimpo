import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import * as api from '../data/api';
import { Logo } from '../components/ui';
import { useDefinirSessao, useSessao } from '../lib/sessao';

export function Entrar() {
  const usuario = useSessao();
  const definir = useDefinirSessao();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { de?: string } | null)?.de ?? '/';
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={destino} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      definir(await api.entrar(email, senha));
      navigate(destino, { replace: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível entrar.');
      setEnviando(false);
    }
  }

  return (
    <main className="auth">
      <div className="auth-card">
        <Logo />
        <h1>Entrar no Garimpo</h1>
        <p>As licitações que interessam à sua empresa, num lugar só.</p>
        <form className="auth-form" onSubmit={enviar}>
          {erro && <div className="form-error" role="alert">{erro}</div>}
          <div className="field">
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" className="input" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="senha">Senha</label>
            <input id="senha" type="password" className="input" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          <button type="submit" className="btn primary lg block" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
        </form>
        <p className="auth-alt">
          Ainda não tem conta? <Link to="/cadastro">Criar conta</Link>
        </p>
      </div>
    </main>
  );
}

function mascaraCnpj(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

export function Cadastro() {
  const usuario = useSessao();
  const definir = useDefinirSessao();
  const navigate = useNavigate();
  const [dados, setDados] = useState({ nome: '', email: '', senha: '', empresa: '', cnpj: '' });
  const [erros, setErros] = useState<Record<string, string>>({});
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/" replace />;

  function set(k: keyof typeof dados, v: string) {
    setDados((d) => ({ ...d, [k]: v }));
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const e2: Record<string, string> = {};
    if (!dados.nome.trim()) e2.nome = 'Informe seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(dados.email)) e2.email = 'Digite um e-mail válido.';
    if (dados.senha.length < 8) e2.senha = 'Use pelo menos 8 caracteres.';
    if (!dados.empresa.trim()) e2.empresa = 'Informe o nome da empresa.';
    if (dados.cnpj.replace(/\D/g, '').length !== 14) e2.cnpj = 'O CNPJ tem 14 dígitos.';
    setErros(e2);
    if (Object.keys(e2).length) return;

    setErro('');
    setEnviando(true);
    try {
      definir(await api.cadastrar(dados));
      navigate('/garimpos/novo', { replace: true });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível criar a conta.');
      setEnviando(false);
    }
  }

  const campo = (k: keyof typeof dados, rotulo: string, props: Record<string, string> = {}) => (
    <div className="field">
      <label htmlFor={`c-${k}`}>{rotulo}</label>
      <input
        id={`c-${k}`}
        className="input"
        value={dados[k]}
        aria-invalid={!!erros[k]}
        aria-describedby={erros[k] ? `c-${k}-err` : undefined}
        onChange={(e) => set(k, k === 'cnpj' ? mascaraCnpj(e.target.value) : e.target.value)}
        {...props}
      />
      {erros[k] && <span id={`c-${k}-err`} className="err">{erros[k]}</span>}
    </div>
  );

  return (
    <main className="auth">
      <div className="auth-card wide">
        <Logo />
        <h1>Criar conta</h1>
        <p>Você cria a conta da empresa e depois convida a equipe.</p>
        <form className="auth-form" onSubmit={enviar} noValidate>
          {erro && <div className="form-error" role="alert">{erro}</div>}
          <h2 className="group-h">Seus dados</h2>
          {campo('nome', 'Nome completo', { autoComplete: 'name' })}
          {campo('email', 'E-mail de trabalho', { type: 'email', autoComplete: 'email' })}
          {campo('senha', 'Senha', { type: 'password', autoComplete: 'new-password' })}
          <h2 className="group-h">Sua empresa</h2>
          <div className="row-2">
            {campo('empresa', 'Razão social', { autoComplete: 'organization' })}
            {campo('cnpj', 'CNPJ', { inputMode: 'numeric', placeholder: '00.000.000/0000-00' })}
          </div>
          <button type="submit" className="btn primary lg block" disabled={enviando}>
            {enviando ? 'Criando conta…' : 'Criar conta'}
          </button>
        </form>
        <p className="auth-alt">
          Já tem conta? <Link to="/entrar">Entrar</Link>
        </p>
      </div>
    </main>
  );
}

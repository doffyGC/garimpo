import { useDeferredValue, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import * as api from '../data/api';
import type { Garimpo, Ordenacao } from '../data/types';
import { MODALIDADES, UFS, formatarValor } from '../lib/format';
import { Contagem, ErrorBox, LoadingRows, Porque, TagInput, useToast } from '../components/ui';

const VAZIO: Garimpo = {
  id: '',
  nome: '',
  descricao: '',
  palavrasChave: [],
  palavrasExcluidas: [],
  ufs: [],
  modalidades: [6],
  minItens: null,
  valorMin: null,
  valorMax: null,
  frequenciaMinutos: 360,
  notificarApp: true,
  notificarEmail: true,
  ordenacao: 'prazo',
  ativo: true,
  ultimaExecucao: null,
};

const FREQUENCIAS = [
  { v: 60, t: 'A cada hora' },
  { v: 120, t: 'A cada 2 horas' },
  { v: 360, t: 'A cada 6 horas' },
  { v: 1440, t: 'Uma vez por dia' },
];

function numeroOuNull(v: string): number | null {
  const n = Number(v.replace(/\./g, '').replace(',', '.'));
  return v.trim() === '' || Number.isNaN(n) ? null : n;
}

export function GarimpoEditor() {
  const { id } = useParams();
  const existente = useQuery({
    queryKey: ['garimpo', id],
    queryFn: () => api.obterGarimpo(id!),
    enabled: !!id,
  });

  if (id && existente.isPending) return <div className="page"><LoadingRows rows={4} /></div>;
  if (id && existente.isError) return <div className="page"><ErrorBox error={existente.error} /></div>;
  return <Formulario key={id ?? 'novo'} id={id} inicial={existente.data ?? VAZIO} />;
}

function Formulario({ id, inicial }: { id: string | undefined; inicial: Garimpo }) {
  const novo = !id;
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState<Garimpo>(inicial);
  const [erros, setErros] = useState<Record<string, string>>({});
  const [salvando, setSalvando] = useState(false);
  const confirmar = useRef<HTMLDialogElement>(null);

  function set<K extends keyof Garimpo>(k: K, v: Garimpo[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function alternar<T>(lista: T[], item: T): T[] {
    return lista.includes(item) ? lista.filter((x) => x !== item) : [...lista, item];
  }

  async function salvar(e: FormEvent) {
    e.preventDefault();
    const e2: Record<string, string> = {};
    if (!form.nome.trim()) e2.nome = 'Dê um nome ao garimpo, por exemplo o produto que ele procura.';
    if (!form.palavrasChave.length) e2.palavras = 'Inclua ao menos uma palavra-chave.';
    if (form.valorMin && form.valorMax && form.valorMin > form.valorMax) {
      e2.valor = 'O valor mínimo está maior que o máximo.';
    }
    setErros(e2);
    if (Object.keys(e2).length) return;

    setSalvando(true);
    try {
      const salvo = await api.salvarGarimpo(form);
      await qc.invalidateQueries({ queryKey: ['garimpos'] });
      await qc.invalidateQueries({ queryKey: ['garimpo', salvo.id] });
      await qc.invalidateQueries({ queryKey: ['resultados', salvo.id] });
      await qc.invalidateQueries({ queryKey: ['todos-resultados'] });
      toast({
        texto: novo
          ? `Garimpo criado. ${salvo.total === 1 ? '1 licitação encontrada' : `${salvo.total} licitações encontradas`}.`
          : 'Alterações salvas.',
      });
      navigate(`/garimpos/${salvo.id}`);
    } catch (err) {
      toast({ texto: err instanceof Error ? err.message : 'Não foi possível salvar.' });
    } finally {
      setSalvando(false);
    }
  }

  async function excluir() {
    if (!id) return;
    try {
      await api.excluirGarimpo(id);
    } catch (err) {
      toast({ texto: err instanceof Error ? err.message : 'Não foi possível excluir.' });
      return;
    }
    await qc.invalidateQueries({ queryKey: ['garimpos'] });
    toast({ texto: 'Garimpo excluído.' });
    navigate('/garimpos');
  }

  return (
    <div className="page">
      <nav className="crumbs" aria-label="Você está em">
        <Link to="/garimpos">Garimpos</Link>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{novo ? 'Novo' : form.nome}</span>
      </nav>
      <div className="page-head">
        <h1>{novo ? 'Novo garimpo' : 'Editar garimpo'}</h1>
      </div>
      <p className="lede">
        Um garimpo é uma pesquisa salva: o Garimpo roda ela sozinho no PNCP e avisa quando aparece
        licitação que combina. Um por produto ou serviço funciona melhor.
      </p>

      <div className="editor-grid">
      <form onSubmit={salvar} noValidate>
        <section className="form-section">
          <header>
            <h2>O que procurar</h2>
            <p>O Garimpo procura essas palavras no objeto e nos itens de cada licitação.</p>
          </header>
          <div className="fields">
            <div className="field">
              <label htmlFor="nome">Nome</label>
              <input id="nome" className="input" value={form.nome} aria-invalid={!!erros.nome}
                aria-describedby={erros.nome ? 'nome-err' : undefined}
                placeholder="Notebooks e desktops" onChange={(e) => set('nome', e.target.value)} />
              {erros.nome && <span id="nome-err" className="err">{erros.nome}</span>}
            </div>
            <div className="field">
              <label htmlFor="desc">Descrição <span className="help">(opcional)</span></label>
              <textarea id="desc" className="input" value={form.descricao} onChange={(e) => set('descricao', e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="palavras">Palavras-chave</label>
              <TagInput id="palavras" value={form.palavrasChave} onChange={(v) => set('palavrasChave', v)} placeholder="notebook, computador…" />
              <span className="help">Pressione Enter ou vírgula para adicionar. Basta uma aparecer para a licitação entrar.</span>
              {erros.palavras && <span className="err">{erros.palavras}</span>}
            </div>
            <div className="field">
              <label htmlFor="excluidas">Ignorar licitações com</label>
              <TagInput id="excluidas" variant="minus" value={form.palavrasExcluidas} onChange={(v) => set('palavrasExcluidas', v)} placeholder="manutenção, locação…" />
              <span className="help">Licitações com qualquer uma destas palavras ficam de fora.</span>
            </div>
          </div>
        </section>

        <section className="form-section">
          <header>
            <h2>Onde e como</h2>
            <p>Deixe os estados em branco para buscar no Brasil todo.</p>
          </header>
          <div className="fields">
            <fieldset className="field fieldset">
              <legend className="legend">Estados</legend>
              <div className="toggle-grid">
                {UFS.map((uf) => (
                  <label className="toggle" key={uf}>
                    <input type="checkbox" checked={form.ufs.includes(uf)} onChange={() => set('ufs', alternar(form.ufs, uf))} />
                    <span>{uf}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="field fieldset">
              <legend className="legend">Modalidades</legend>
              <div className="toggle-grid">
                {MODALIDADES.map((m) => (
                  <label className="toggle" key={m.id}>
                    <input type="checkbox" checked={form.modalidades.includes(m.id)} onChange={() => set('modalidades', alternar(form.modalidades, m.id))} />
                    <span>{m.nome}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="row-2">
              <div className="field">
                <label htmlFor="vmin">Valor estimado mínimo (R$)</label>
                <input id="vmin" className="input num" inputMode="numeric" value={form.valorMin ?? ''} aria-invalid={!!erros.valor}
                  onChange={(e) => set('valorMin', numeroOuNull(e.target.value))} placeholder="Sem mínimo" />
              </div>
              <div className="field">
                <label htmlFor="vmax">Valor estimado máximo (R$)</label>
                <input id="vmax" className="input num" inputMode="numeric" value={form.valorMax ?? ''} aria-invalid={!!erros.valor}
                  onChange={(e) => set('valorMax', numeroOuNull(e.target.value))} placeholder="Sem máximo" />
              </div>
            </div>
            {erros.valor && <span className="err">{erros.valor}</span>}
            <div className="row-2">
              <div className="field">
                <label htmlFor="minitens">Número mínimo de itens</label>
                <input id="minitens" className="input num" inputMode="numeric" value={form.minItens ?? ''}
                  onChange={(e) => set('minItens', numeroOuNull(e.target.value))} placeholder="Qualquer" />
              </div>
              <div className="field">
                <label htmlFor="ordem">Ordenar resultados por</label>
                <select id="ordem" className="select" value={form.ordenacao} onChange={(e) => set('ordenacao', e.target.value as Ordenacao)}>
                  <option value="prazo">Prazo mais próximo</option>
                  <option value="valor">Maior valor</option>
                  <option value="recentes">Encontradas por último</option>
                  <option value="aderencia">Mais itens que combinam</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="form-section">
          <header>
            <h2>Frequência e avisos</h2>
            <p>Quanto mais frequente, mais cedo você fica sabendo.</p>
          </header>
          <div className="fields">
            <div className="field">
              <label htmlFor="freq">Buscar no PNCP</label>
              <select id="freq" className="select" value={form.frequenciaMinutos} onChange={(e) => set('frequenciaMinutos', Number(e.target.value))}>
                {FREQUENCIAS.map((f) => <option key={f.v} value={f.v}>{f.t}</option>)}
              </select>
            </div>
            <label className="check">
              <input type="checkbox" checked={form.notificarApp} onChange={(e) => set('notificarApp', e.target.checked)} />
              <span>Avisar no Garimpo<small>Aparece em Notificações e no contador da barra lateral.</small></span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.notificarEmail} onChange={(e) => set('notificarEmail', e.target.checked)} />
              <span>Avisar por e-mail<small>Um resumo com as licitações novas a cada busca que encontrar algo.</small></span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.ativo} onChange={(e) => set('ativo', e.target.checked)} />
              <span>Garimpo ativo<small>Desmarque para pausar as buscas sem perder o histórico.</small></span>
            </label>
          </div>
        </section>

        <div className="form-foot">
          {!novo && (
            <button type="button" className="btn danger push-left" onClick={() => confirmar.current?.showModal()}>
              Excluir garimpo
            </button>
          )}
          <Link className="btn" to={novo ? '/garimpos' : `/garimpos/${id}`}>Cancelar</Link>
          <button type="submit" className="btn primary" disabled={salvando}>
            {salvando ? 'Salvando…' : novo ? 'Criar garimpo' : 'Salvar alterações'}
          </button>
        </div>
      </form>
      <Previa form={form} />
      </div>

      <dialog className="dialog" ref={confirmar} aria-labelledby="excluir-h">
        <h2 id="excluir-h">Excluir “{form.nome}”?</h2>
        <p>As buscas param e o histórico de resultados deste garimpo é apagado. Se quiser só parar as buscas, pause o garimpo.</p>
        <div className="form-foot tight">
          <button type="button" className="btn" onClick={() => confirmar.current?.close()}>Cancelar</button>
          <button type="button" className="btn danger-solid" onClick={() => void excluir()}>
            Excluir
          </button>
        </div>
      </dialog>
    </div>
  );
}

/** Mostra, enquanto a pessoa edita, o que este garimpo encontraria agora. */
function Previa({ form }: { form: Garimpo }) {
  const adiado = useDeferredValue(form);
  const filtros = {
    palavrasChave: adiado.palavrasChave,
    palavrasExcluidas: adiado.palavrasExcluidas,
    ufs: adiado.ufs,
    modalidades: adiado.modalidades,
    valorMin: adiado.valorMin,
    valorMax: adiado.valorMax,
    minItens: adiado.minItens,
  };
  const previa = useQuery({
    queryKey: ['previa', filtros],
    queryFn: () => api.previaGarimpo(adiado),
    placeholderData: keepPreviousData,
  });

  const encontradas = previa.data?.encontradas ?? [];
  const MOSTRAR = 4;

  return (
    <aside className="preview" aria-labelledby="previa-h" aria-live="polite">
      <h2 id="previa-h">O que ele acharia agora</h2>
      {form.palavrasChave.length === 0 ? (
        <p className="preview-empty">
          Adicione uma palavra-chave e a prévia mostra, na hora, quais licitações abertas
          combinariam.
        </p>
      ) : !previa.data ? (
        <LoadingRows rows={2} />
      ) : (
        <>
          <p className={previa.isPlaceholderData ? 'preview-count stale' : 'preview-count'}>
            <b className="num">{previa.data.total}</b>{' '}
            {previa.data.total === 1 ? 'licitação aberta combina' : 'licitações abertas combinam'}
          </p>
          {encontradas.length === 0 ? (
            <p className="preview-empty">
              Nada com esses filtros. Tente tirar um estado, uma modalidade ou o valor mínimo.
            </p>
          ) : (
            <ul className="preview-list">
              {encontradas.slice(0, MOSTRAR).map((e) => (
                <li key={e.licitacao.id}>
                  <Contagem iso={e.licitacao.encerramentoEm} />
                  <div>
                    <strong>{e.licitacao.objeto}</strong>
                    <span className="cell-sub">
                      {e.licitacao.orgao} · {e.licitacao.uf} ·{' '}
                      <span className="num">{formatarValor(e.licitacao.valorEstimado, true)}</span>
                    </span>
                    <Porque termos={e.termos} itens={e.licitacao.itens.length} combinam={e.itensCombinam} maxTermos={1} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          {previa.data.total > MOSTRAR && (
            <p className="cell-sub">e mais {previa.data.total - MOSTRAR}.</p>
          )}
          <p className="preview-note">
            Prévia sobre as {previa.data.base.toLocaleString('pt-BR')} licitações abertas que o Garimpo
            acompanha no PNCP.
          </p>
        </>
      )}
    </aside>
  );
}

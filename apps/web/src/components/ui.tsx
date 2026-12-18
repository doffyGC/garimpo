import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { AlertTriangle, RotateCcw, Star, X } from 'lucide-react';
import type { MatchStatus, Resultado, StatusPncp } from '../data/types';
import { ROTULO_STATUS, diasAte, formatarDataHora } from '../lib/format';
import { trechos } from '../data/aderencia';
import { useSessao } from '../lib/sessao';

/** Marca do Garimpo: uma bateia (prato de garimpar) com uma pepita. */
export function Logo({ className = 'logo' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#0b2422" />
      <path
        d="M7 14.5h18c-.6 5-4.4 8.5-9 8.5s-8.4-3.5-9-8.5Z"
        fill="none"
        stroke="#efe9dc"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="18" r="2.2" fill="#e3a72a" />
      <circle cx="13.5" cy="18.6" r="1" fill="#efe9dc" opacity=".55" />
    </svg>
  );
}

export function StatusLabel({ status }: { status: MatchStatus }) {
  return (
    <span className="status">
      <span className={`dot ${status}`} aria-hidden="true" />
      {ROTULO_STATUS[status]}
    </span>
  );
}

export function PncpBanner({ status }: { status: StatusPncp | undefined }) {
  if (!status || status.estado === 'ok') return null;
  return (
    <div className="banner" role="status">
      <AlertTriangle size={16} aria-hidden="true" />
      <div>
        <strong>
          {status.estado === 'fora' ? 'PNCP fora do ar.' : 'PNCP lento.'}
        </strong>{' '}
        {status.mensagem}
        {status.ultimaSincronizacao && (
          <> Última sincronização {formatarDataHora(status.ultimaSincronizacao)}.</>
        )}
      </div>
    </div>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function LoadingRows({ rows = 5 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="Carregando" style={{ paddingTop: 16 }}>
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gap: 8,
            padding: '14px 0',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span className="skeleton" style={{ width: `${60 - i * 5}%` }} />
          <span className="skeleton" style={{ width: '30%', height: 10 }} />
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ error }: { error: unknown }) {
  const msg = error instanceof Error ? error.message : 'Algo deu errado.';
  return (
    <div className="error-box" role="alert">
      {msg} Recarregue a página para tentar de novo.
    </div>
  );
}

// ---------------------------------------------------------------- tags

export function TagInput({
  id,
  value,
  onChange,
  placeholder,
  variant,
}: {
  id: string;
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  variant?: 'minus';
}) {
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function commit() {
    const termo = draft.trim().replace(/,$/, '').trim();
    if (termo && !value.includes(termo)) onChange([...value, termo]);
    setDraft('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      commit();
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="tags" onClick={() => inputRef.current?.focus()}>
      {value.map((t) => (
        <span className={variant === 'minus' ? 'tag minus' : 'tag'} key={t}>
          {t}
          <button
            type="button"
            aria-label={`Remover ${t}`}
            onClick={() => onChange(value.filter((x) => x !== t))}
          >
            <X size={12} />
          </button>
        </span>
      ))}
      <input
        id={id}
        ref={inputRef}
        value={draft}
        placeholder={value.length ? '' : placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
      />
    </div>
  );
}

// ---------------------------------------------------------------- menu

export function Menu({
  label,
  trigger,
  children,
}: {
  label: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: globalThis.KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="menu" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {trigger}
      </button>
      {open && <div className="menu-pop">{children(() => setOpen(false))}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- toast

interface Toast {
  id: number;
  texto: string;
  desfazer?: () => void;
}

const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const show = useCallback((t: Omit<Toast, 'id'>) => {
    window.clearTimeout(timer.current);
    setToast({ ...t, id: Date.now() });
    timer.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            {toast.texto}
            {toast.desfazer && (
              <button
                type="button"
                onClick={() => {
                  toast.desfazer?.();
                  setToast(null);
                }}
              >
                Desfazer
              </button>
            )}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() {
  return useContext(ToastCtx);
}

// ---------------------------------------------------------------- aderência

/** Destaca os termos do garimpo dentro de um texto (sem diferenciar acentos). */
export function Destacar({ texto, termos }: { texto: string; termos: string[] }) {
  const marcas = trechos(texto, termos);
  if (!marcas.length) return <>{texto}</>;
  const partes: ReactNode[] = [];
  let pos = 0;
  for (const [ini, fim] of marcas) {
    if (ini < pos) continue;
    partes.push(texto.slice(pos, ini), <mark key={ini}>{texto.slice(ini, fim)}</mark>);
    pos = fim;
  }
  partes.push(texto.slice(pos));
  return <>{partes}</>;
}

/**
 * Medidor de pepitas: um grão por item da licitação, dourado quando o item
 * combina com o garimpo. É a aderência por produto, de relance.
 */
export function Pepitas({ total, combinam }: { total: number; combinam: number }) {
  if (total === 0) return null;
  const MAX = 10;
  const mostrar = Math.min(total, MAX);
  const ouro = total > MAX ? Math.round((combinam / total) * MAX) : combinam;
  return (
    <span
      className="pepitas"
      role="img"
      aria-label={`${combinam} de ${total} ${total === 1 ? 'item combina' : 'itens combinam'}`}
    >
      {Array.from({ length: mostrar }, (_, i) => (
        <span key={i} className={i < ouro ? 'grao ouro' : 'grao'} />
      ))}
    </span>
  );
}

/** "notebook, monitor · 2 de 3 itens", com as pepitas: por que a licitação apareceu. */
export function Porque({
  termos,
  itens,
  combinam,
  maxTermos = Infinity,
}: {
  termos: string[];
  itens: number;
  combinam: number;
  maxTermos?: number;
}) {
  const visiveis = termos.slice(0, maxTermos);
  const resto = termos.length - visiveis.length;
  return (
    <div className="why">
      <Pepitas total={itens} combinam={combinam} />
      <span className="why-terms">
        {visiveis.map((t, i) => (
          <span key={t}>
            {i > 0 && ', '}
            <mark>{t}</mark>
          </span>
        ))}
        {resto > 0 && <> +{resto}</>}
      </span>
      {itens > 0 && (
        <span className="why-n">
          · <b className="why-count">{combinam} de {itens}</b> {itens === 1 ? 'item' : 'itens'}
        </span>
      )}
    </div>
  );
}

/** Atalho para o caso comum: um Resultado já traz termos e itens. */
export function PorqueResultado({ r }: { r: Resultado }) {
  const itens = r.licitacao.itens;
  return (
    <Porque termos={r.termos} itens={itens.length} combinam={itens.filter((i) => i.combina).length} />
  );
}

/** Contagem regressiva do prazo: o número grande é o que o olho procura. */
export function Contagem({ iso, grande = false }: { iso: string | null; grande?: boolean }) {
  const cls = grande ? 'countdown lg' : 'countdown';
  if (!iso) return <span className={`${cls} normal`}><small>Sem prazo</small></span>;
  if (new Date(iso).getTime() < Date.now()) {
    return <span className={`${cls} encerrada`}><small>Encerrada</small></span>;
  }
  const d = diasAte(iso);
  const urg = d <= 3 ? 'critica' : d <= 7 ? 'proxima' : 'normal';
  if (d === 0) return <span className={`${cls} ${urg}`}><b>Hoje</b></span>;
  return (
    <span className={`${cls} ${urg}`}>
      <b>{d}</b> <small>{d === 1 ? 'dia' : 'dias'}</small>
    </span>
  );
}

/** Os dois botões de triagem, com nome, para quem não conhece os atalhos. */
export function BotoesTriagem({
  status,
  onMarcar,
}: {
  status: MatchStatus;
  onMarcar: (s: MatchStatus) => void;
}) {
  // Leitor só consulta: a API recusaria a marcação.
  const papel = useSessao()?.papel;
  if (papel === 'leitor') return null;
  const interessa = status === 'interessante';
  const descartada = status === 'descartada';
  return (
    <div className="triage">
      <button
        type="button"
        className="tbtn interessa"
        aria-pressed={interessa}
        title={interessa ? 'Tirar de interessantes' : 'Marcar como interessante (atalho i)'}
        onClick={() => onMarcar('interessante')}
      >
        <Star size={14} aria-hidden="true" fill={interessa ? 'currentColor' : 'none'} />
        <span className="tlabel">{interessa ? 'Interessante' : 'Interessa'}</span>
      </button>
      <button
        type="button"
        className="tbtn descarta"
        aria-pressed={descartada}
        title={descartada ? 'Voltar para a lista' : 'Descartar (atalho d)'}
        onClick={() => onMarcar('descartada')}
      >
        {descartada ? <RotateCcw size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
        <span className="tlabel">{descartada ? 'Restaurar' : 'Descartar'}</span>
      </button>
    </div>
  );
}

/** Ponto de "nova" com lugar reservado, para os títulos ficarem alinhados. */
export function PontoNova({ nova }: { nova: boolean }) {
  return nova ? (
    <span className="dot nova" role="img" aria-label="Nova" />
  ) : (
    <span className="dot vazio" aria-hidden="true" />
  );
}

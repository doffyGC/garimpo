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
import { AlertTriangle, X } from 'lucide-react';
import type { MatchStatus, Resultado, StatusPncp } from '../data/types';
import { ROTULO_STATUS, formatarDataHora } from '../lib/format';

/** Marca do Garimpo: uma bateia (prato de garimpar) com uma pepita. */
export function Logo({ className = 'logo' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="#1f2328" />
      <path
        d="M7 14.5h18c-.6 5-4.4 8.5-9 8.5s-8.4-3.5-9-8.5Z"
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="19" cy="18" r="2.2" fill="#f2b632" />
      <circle cx="13.5" cy="18.6" r="1" fill="#fff" opacity=".55" />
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
        {status.mensagem} Última sincronização{' '}
        {formatarDataHora(status.ultimaSincronizacao)}.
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

function normalizar(t: string) {
  return t.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** Destaca os termos do garimpo dentro de um texto (sem diferenciar acentos). */
export function Destacar({ texto, termos }: { texto: string; termos: string[] }) {
  const base = normalizar(texto);
  const marcas: [number, number][] = [];
  for (const termo of termos) {
    const alvo = normalizar(termo);
    let i = base.indexOf(alvo);
    while (alvo && i >= 0) {
      marcas.push([i, i + alvo.length]);
      i = base.indexOf(alvo, i + alvo.length);
    }
  }
  if (!marcas.length) return <>{texto}</>;
  marcas.sort((a, b) => a[0] - b[0]);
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

/** "Combinou com notebook, monitor · 2 de 3 itens": por que a licitação apareceu. */
export function Porque({ r }: { r: Resultado }) {
  const itens = r.licitacao.itens;
  const combinam = itens.filter((i) => i.combina).length;
  return (
    <div className="why">
      Combinou com{' '}
      {r.termos.map((t, i) => (
        <span key={t}>
          {i > 0 && ', '}
          <mark>{t}</mark>
        </span>
      ))}
      {itens.length > 0 && (
        <>
          {' '}
          <span className="nowrap">
            · {combinam} de {itens.length} {itens.length === 1 ? 'item' : 'itens'}
          </span>
        </>
      )}
    </div>
  );
}

// Regra única de "combina". Cópia de apps/web/src/data/aderencia.ts: mude as duas juntas.
// A API usa para decidir o que entra num garimpo; o front, para destacar os termos.

/** Tira acentos e maiúsculas sem mudar o comprimento (os índices batem com o original). */
export function normalizar(t: string): string {
  let out = '';
  for (const c of t) {
    const base = c.normalize('NFD').replace(/\p{Diacritic}/gu, '');
    out += (base.length === c.length ? base : c).toLowerCase();
  }
  return out;
}

function escapar(t: string) {
  return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Terminações [singular, plural], sem acento. O "s" simples também cobre "toners" e "modems". */
const FLEXOES = [
  ['', 's'],
  ['ao', 'oes'],
  ['ao', 'aes'],
  ['al', 'ais'],
  ['el', 'eis'],
  ['ol', 'ois'],
  ['ul', 'uis'],
  ['il', 'is'],
  ['il', 'eis'],
  ['m', 'ns'],
  ['r', 'res'],
  ['z', 'zes'],
  ['s', 'ses'],
  ['x', 'xes'],
  ['h', 'hes'],
] as const;

/** A palavra e as formas possíveis dela no singular e no plural. */
function flexoes(palavra: string): string[] {
  const formas = new Set([palavra]);
  const trocar = (de: string, para: string) => {
    if (palavra.length > de.length && palavra.endsWith(de)) {
      formas.add(palavra.slice(0, palavra.length - de.length) + para);
    }
  };
  for (const [singular, plural] of FLEXOES) {
    trocar(singular, plural);
    trocar(plural, singular);
  }
  return [...formas];
}

/**
 * O termo precisa ser a palavra inteira, no singular ou no plural: "computador" combina com
 * "computadores", mas não com "microcomputador" nem "computadorizada". Ignora acentos e maiúsculas.
 */
export function padraoTermo(termo: string): RegExp {
  const flexionado = normalizar(termo)
    .split(/([\p{L}\p{N}]+)/u)
    .map((parte, i) => (i % 2 ? `(?:${flexoes(parte).join('|')})` : escapar(parte)))
    .join('');
  return new RegExp(`(^|[^\\p{L}\\p{N}])(${flexionado})(?![\\p{L}\\p{N}])`, 'gu');
}

export function combina(texto: string, termo: string): boolean {
  const t = normalizar(termo).trim();
  return !!t && padraoTermo(t).test(normalizar(texto));
}

/** Trechos [início, fim) do texto onde algum termo combina. */
export function trechos(texto: string, termos: string[]): [number, number][] {
  const base = normalizar(texto);
  const marcas: [number, number][] = [];
  for (const termo of termos) {
    if (!normalizar(termo).trim()) continue;
    for (const m of base.matchAll(padraoTermo(termo))) {
      const ini = m.index + m[1].length;
      marcas.push([ini, ini + m[2].length]);
    }
  }
  return marcas.sort((a, b) => a[0] - b[0]);
}

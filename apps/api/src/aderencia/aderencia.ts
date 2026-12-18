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

/**
 * O termo precisa começar uma palavra: "computador" combina com "computadores",
 * mas não com "microcomputador". Ignora acentos e maiúsculas.
 */
export function padraoTermo(termo: string): RegExp {
  return new RegExp(`(^|[^\\p{L}\\p{N}])(${escapar(normalizar(termo))})`, 'gu');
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

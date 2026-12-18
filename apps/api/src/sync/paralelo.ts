/** Roda `fn` sobre a lista com no máximo `limite` chamadas ao mesmo tempo. */
export async function emParalelo<T, R>(
  lista: readonly T[],
  limite: number,
  fn: (item: T, indice: number) => Promise<R>,
): Promise<R[]> {
  const saida: R[] = Array.from({ length: lista.length });
  let proximo = 0;
  async function trabalhador() {
    while (proximo < lista.length) {
      const i = proximo++;
      saida[i] = await fn(lista[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limite, lista.length) }, trabalhador));
  return saida;
}

/**
 * Tenta de novo com espera crescente (1 s, 2 s, 4 s...) quando `deveRepetir` aceita o erro.
 * Se o erro trouxer `esperarMs` (ex.: Retry-After de um 429), espera pelo menos isso.
 */
export async function comRetentativa<T>(
  fn: () => Promise<T>,
  deveRepetir: (erro: unknown) => boolean,
  tentativas = 3,
  esperaBaseMs = 1000,
): Promise<T> {
  let ultimo: unknown;
  for (let t = 0; t < tentativas; t++) {
    try {
      return await fn();
    } catch (erro) {
      ultimo = erro;
      if (!deveRepetir(erro) || t === tentativas - 1) break;
      const pedido = (erro as { esperarMs?: unknown }).esperarMs;
      const espera = Math.max(esperaBaseMs * 2 ** t, typeof pedido === 'number' ? pedido : 0);
      await new Promise((r) => setTimeout(r, espera));
    }
  }
  throw ultimo;
}

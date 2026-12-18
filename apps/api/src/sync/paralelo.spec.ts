import { comRetentativa, emParalelo } from './paralelo.js';

describe('emParalelo', () => {
  it('respeita o limite e preserva a ordem', async () => {
    let ativos = 0;
    let maximo = 0;
    const saida = await emParalelo([5, 1, 3, 2], 2, async (n) => {
      ativos++;
      maximo = Math.max(maximo, ativos);
      await new Promise((r) => setTimeout(r, n));
      ativos--;
      return n * 10;
    });
    expect(saida).toEqual([50, 10, 30, 20]);
    expect(maximo).toBe(2);
  });
});

describe('comRetentativa', () => {
  it('tenta de novo só os erros aceitos', async () => {
    let n = 0;
    const r = await comRetentativa(
      async () => {
        if (++n < 3) throw new Error('passageiro');
        return 'ok';
      },
      () => true,
      3,
      1,
    );
    expect(r).toBe('ok');
    expect(n).toBe(3);
  });

  it('desiste na hora quando o erro não é passageiro', async () => {
    let n = 0;
    await expect(
      comRetentativa(
        async () => {
          n++;
          throw new Error('definitivo');
        },
        () => false,
        3,
        1,
      ),
    ).rejects.toThrow('definitivo');
    expect(n).toBe(1);
  });

  it('respeita o esperarMs pedido pelo erro', async () => {
    let n = 0;
    const inicio = Date.now();
    await comRetentativa(
      async () => {
        if (++n < 2) throw Object.assign(new Error('429'), { esperarMs: 60 });
        return 'ok';
      },
      () => true,
      2,
      1,
    );
    expect(Date.now() - inicio).toBeGreaterThanOrEqual(55);
  });
});

import { avaliar } from './motor.service.js';

const c = (objeto: string, itens: string[] = [], info: string | null = null) => ({
  id: 'x',
  objeto,
  informacaoComplementar: info,
  itens,
});

describe('avaliar', () => {
  const f = { keywords: ['notebook', 'impressora'], excludedKeywords: ['locação'] };

  it('devolve os termos que combinam no objeto ou nos itens', () => {
    expect(avaliar(f, c('Aquisição de notebooks', ['Impressora laser']))).toEqual([
      'notebook',
      'impressora',
    ]);
  });

  it('olha a informação complementar', () => {
    expect(avaliar(f, c('Material de TI', [], 'inclui impressoras'))).toEqual(['impressora']);
  });

  it('palavra excluída em qualquer texto tira a contratação', () => {
    expect(avaliar(f, c('Notebooks', ['Locação de impressoras']))).toEqual([]);
  });

  it('palavra excluída no singular também tira o plural', () => {
    expect(avaliar(f, c('Notebooks', ['Locações de impressoras']))).toEqual([]);
  });

  it('sem termo nenhum, não entra', () => {
    expect(avaliar(f, c('Serviço de limpeza'))).toEqual([]);
  });
});

import { combina, normalizar, trechos } from './aderencia.js';

describe('aderência', () => {
  it('ignora acento e caixa sem mudar o tamanho do texto', () => {
    expect(normalizar('AÇÃO Pública')).toBe('acao publica');
    expect(normalizar('Ñandú').length).toBe('Ñandú'.length);
  });

  it('o termo precisa começar uma palavra', () => {
    expect(combina('Aquisição de computadores', 'computador')).toBe(true);
    expect(combina('Aquisição de microcomputadores', 'computador')).toBe(false);
    expect(combina('MATERIAL DE ESCRITÓRIO', 'escritorio')).toBe(true);
  });

  it('termo com mais de uma palavra combina como frase', () => {
    expect(combina('Compra de papel sulfite A4', 'papel sulfite')).toBe(true);
    expect(combina('Compra de papel e sulfite', 'papel sulfite')).toBe(false);
  });

  it('termo vazio não combina com nada', () => {
    expect(combina('qualquer coisa', '   ')).toBe(false);
  });

  it('trechos aponta as posições no texto original', () => {
    const texto = 'Notebooks e notebook gamer';
    expect(trechos(texto, ['notebook']).map(([a, b]) => texto.slice(a, b))).toEqual([
      'Notebook',
      'notebook',
    ]);
  });
});

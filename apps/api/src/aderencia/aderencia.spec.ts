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

  it.each([
    ['computador', 'tomografia computadorizada'],
    ['computador', 'computador2'],
    ['informátic', 'informática'],
    ['cartucho 12', 'cartucho 125'],
    ['papel sulfite', 'papelaria sulfite'],
  ])('"%s" não combina com "%s": a palavra precisa ser inteira', (termo, texto) => {
    expect(combina(texto, termo)).toBe(false);
  });

  it.each([
    ['computador', 'computadores'],
    ['toner', 'toners'],
    ['impressora', 'impressoras'],
    ['locação', 'locações'],
    ['pão', 'pães'],
    ['mão', 'mãos'],
    ['papel', 'papéis'],
    ['móvel', 'móveis'],
    ['lençol', 'lençóis'],
    ['jornal', 'jornais'],
    ['azul', 'azuis'],
    ['funil', 'funis'],
    ['projétil', 'projéteis'],
    ['item', 'itens'],
    ['luz', 'luzes'],
    ['gás', 'gases'],
    ['switch', 'switches'],
    ['box', 'boxes'],
    ['torre', 'torres'],
    ['papel sulfite', 'papéis sulfite'],
    ['ar-condicionado', 'ares-condicionados'],
  ])('singular e plural combinam nos dois sentidos: "%s" e "%s"', (singular, plural) => {
    expect(combina(`Compra de ${plural}, tipo 1`, singular)).toBe(true);
    expect(combina(`Compra de ${singular}, tipo 1`, plural)).toBe(true);
  });

  it('termo de uma letra não vira termo vazio', () => {
    expect(combina('Compra de papel - lote 1', 's')).toBe(false);
  });

  it('símbolos do termo são literais', () => {
    expect(combina('papel 2.5 mm', '2.5')).toBe(true);
    expect(combina('papel 215 mm', '2.5')).toBe(false);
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
      'Notebooks',
      'notebook',
    ]);
  });

  it('trechos cobre a palavra inteira quando o plural muda a terminação', () => {
    const texto = 'Serviço de Locações diversas';
    expect(trechos(texto, ['locação']).map(([a, b]) => texto.slice(a, b))).toEqual(['Locações']);
  });
});

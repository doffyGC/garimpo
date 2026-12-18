// DADOS SINTÉTICOS de demonstração. Órgãos, valores e números de controle são
// inventados no formato do PNCP. Serão substituídos pela API real (ver PLANO.md).
import type {
  Empresa,
  GarimpoResumo,
  Licitacao,
  Membro,
  Notificacao,
  Resultado,
  StatusPncp,
  Usuario,
} from './types';
import { combina } from './aderencia';

/** ISO de daqui a `dias` dias, na hora indicada. Mantém os prazos sempre plausíveis. */
function daqui(dias: number, hora = 9, minuto = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(hora, minuto, 0, 0);
  return d.toISOString();
}

function haMinutos(min: number): string {
  return new Date(Date.now() - min * 60_000).toISOString();
}

export const usuario: Usuario = {
  id: 'u1',
  nome: 'Marina Duarte',
  email: 'marina@techsolucoes.com.br',
  papel: 'admin',
};

export const empresa: Empresa = {
  nome: 'Tech Soluções Ltda',
  cnpj: '12.345.678/0001-90',
  segmento: 'Equipamentos de informática',
};

export const statusPncp: StatusPncp = {
  estado: 'lento',
  ultimaSincronizacao: haMinutos(38),
  mensagem:
    'O PNCP respondeu devagar na última sincronização. Os resultados podem estar até 2 horas atrasados.',
};

export const garimpos: GarimpoResumo[] = [
  {
    id: 'notebooks',
    nome: 'Notebooks e desktops',
    descricao: 'Linha principal: notebooks corporativos, desktops e monitores.',
    palavrasChave: ['notebook', 'computador', 'desktop', 'microcomputador', 'monitor'],
    palavrasExcluidas: ['manutenção', 'locação de impressoras'],
    ufs: ['RS', 'SC', 'PR', 'SP'],
    modalidades: [6, 8],
    minItens: null,
    valorMin: 20_000,
    valorMax: null,
    frequenciaMinutos: 120,
    notificarApp: true,
    notificarEmail: true,
    ordenacao: 'prazo',
    ativo: true,
    ultimaExecucao: haMinutos(38),
    novas: 0,
    total: 0,
  },
  {
    id: 'limpeza',
    nome: 'Material de limpeza',
    descricao: 'Revenda de produtos de higiene e limpeza para órgãos do Sul.',
    palavrasChave: ['material de limpeza', 'higiene', 'saneante', 'detergente'],
    palavrasExcluidas: ['serviço de limpeza'],
    ufs: ['RS', 'SC'],
    modalidades: [6],
    minItens: 5,
    valorMin: null,
    valorMax: 300_000,
    frequenciaMinutos: 1440,
    notificarApp: true,
    notificarEmail: false,
    ordenacao: 'prazo',
    ativo: true,
    ultimaExecucao: haMinutos(300),
    novas: 0,
    total: 0,
  },
  {
    id: 'mobiliario',
    nome: 'Mobiliário escolar',
    descricao: 'Carteiras, cadeiras e mesas para redes municipais de ensino.',
    palavrasChave: ['carteira escolar', 'cadeira', 'mobiliário', 'mesa'],
    palavrasExcluidas: [],
    ufs: [],
    modalidades: [6, 4],
    minItens: 3,
    valorMin: 50_000,
    valorMax: null,
    frequenciaMinutos: 360,
    notificarApp: true,
    notificarEmail: true,
    ordenacao: 'valor',
    ativo: true,
    ultimaExecucao: haMinutos(95),
    novas: 0,
    total: 0,
  },
  {
    id: 'ar',
    nome: 'Manutenção de ar-condicionado',
    descricao: 'Pausado até fecharmos parceria com a equipe técnica.',
    palavrasChave: ['ar-condicionado', 'climatização', 'split'],
    palavrasExcluidas: [],
    ufs: ['RS'],
    modalidades: [6],
    minItens: null,
    valorMin: null,
    valorMax: null,
    frequenciaMinutos: 1440,
    notificarApp: false,
    notificarEmail: false,
    ordenacao: 'prazo',
    ativo: false,
    ultimaExecucao: null,
    novas: 0,
    total: 0,
  },
];

const arquivosPadrao = [
  { titulo: 'Edital', tipo: 'Edital', url: '#' },
  { titulo: 'Termo de referência', tipo: 'Anexo', url: '#' },
  { titulo: 'Minuta do contrato', tipo: 'Anexo', url: '#' },
];

function lic(p: Partial<Licitacao> & Pick<Licitacao, 'id' | 'objeto' | 'orgao' | 'municipio' | 'uf'>): Licitacao {
  return {
    modalidade: 'Pregão - Eletrônico',
    modalidadeId: 6,
    numeroCompra: '90012/2026',
    valorEstimado: null,
    publicadaEm: daqui(-3, 10),
    aberturaEm: daqui(-2, 8),
    encerramentoEm: daqui(10),
    situacao: 'Divulgada no PNCP',
    srp: false,
    linkOrigem: 'https://pncp.gov.br/app/editais',
    itens: [],
    arquivos: arquivosPadrao,
    ...p,
  };
}

export const licitacoes: Licitacao[] = [
  lic({
    id: '87612345000190-1-000104/2026',
    objeto: 'Aquisição de 120 notebooks i5 com 16 GB de memória para as escolas municipais',
    orgao: 'Prefeitura de Santa Maria',
    municipio: 'Santa Maria',
    uf: 'RS',
    valorEstimado: 612_000,
    encerramentoEm: daqui(4),
    srp: true,
    itens: [
      { numero: 1, descricao: 'Notebook i5, 16 GB RAM, SSD 512 GB, tela 15,6"', quantidade: 80, unidade: 'UN', valorUnitario: 4_200, combina: true },
      { numero: 2, descricao: 'Notebook i3, 8 GB RAM, SSD 256 GB, tela 14"', quantidade: 40, unidade: 'UN', valorUnitario: 2_900, combina: true },
      { numero: 3, descricao: 'Mochila acolchoada com compartimento de 15,6"', quantidade: 120, unidade: 'UN', valorUnitario: 110, combina: false },
    ],
  }),
  lic({
    id: '05876543000112-1-000233/2026',
    objeto: 'Registro de preços para aquisição de microcomputadores e monitores',
    orgao: 'Universidade Federal do Pampa',
    municipio: 'Bagé',
    uf: 'RS',
    valorEstimado: 1_240_000,
    encerramentoEm: daqui(21, 10),
    srp: true,
    itens: [
      { numero: 1, descricao: 'Microcomputador desktop i7, 32 GB RAM', quantidade: 150, unidade: 'UN', valorUnitario: 5_800, combina: true },
      { numero: 2, descricao: 'Monitor LED 24" Full HD', quantidade: 200, unidade: 'UN', valorUnitario: 900, combina: true },
      { numero: 3, descricao: 'Nobreak 1200 VA', quantidade: 60, unidade: 'UN', valorUnitario: 980, combina: false },
    ],
  }),
  lic({
    id: '84593726000144-1-000057/2026',
    objeto: 'Compra de desktops para as unidades básicas de saúde',
    orgao: 'Secretaria Municipal de Saúde de Joinville',
    municipio: 'Joinville',
    uf: 'SC',
    modalidade: 'Dispensa de Licitação',
    modalidadeId: 8,
    valorEstimado: 58_400,
    encerramentoEm: daqui(2, 17),
    itens: [
      { numero: 1, descricao: 'Computador desktop i5, 16 GB RAM, SSD 256 GB', quantidade: 16, unidade: 'UN', valorUnitario: 3_650, combina: true },
    ],
  }),
  lic({
    id: '76123498000101-1-000412/2026',
    objeto: 'Equipamentos de informática e periféricos diversos',
    orgao: 'Câmara Municipal de Londrina',
    municipio: 'Londrina',
    uf: 'PR',
    valorEstimado: 230_000,
    encerramentoEm: daqui(27),
    itens: [
      { numero: 1, descricao: 'Notebook i5, 8 GB RAM', quantidade: 12, unidade: 'UN', valorUnitario: 3_900, combina: true },
      { numero: 2, descricao: 'Impressora multifuncional laser', quantidade: 10, unidade: 'UN', valorUnitario: 2_100, combina: false },
      { numero: 3, descricao: 'Teclado e mouse sem fio', quantidade: 40, unidade: 'KIT', valorUnitario: 180, combina: false },
      { numero: 4, descricao: 'Monitor 27" QHD', quantidade: 12, unidade: 'UN', valorUnitario: 1_700, combina: true },
    ],
  }),
  lic({
    id: '46377222000129-1-001876/2026',
    objeto: 'Locação de notebooks para o programa estadual Escola Conectada',
    orgao: 'Secretaria da Educação do Estado de São Paulo',
    municipio: 'São Paulo',
    uf: 'SP',
    modalidade: 'Concorrência - Eletrônica',
    modalidadeId: 4,
    valorEstimado: 8_900_000,
    encerramentoEm: daqui(43, 14),
    itens: [
      { numero: 1, descricao: 'Locação de notebook educacional com garantia de 36 meses', quantidade: 25_000, unidade: 'UN/MÊS', valorUnitario: null, combina: true },
    ],
  }),
  lic({
    id: '87613477000150-1-000088/2026',
    objeto: 'Manutenção preventiva e corretiva de computadores do parque tecnológico',
    orgao: 'Prefeitura de Pelotas',
    municipio: 'Pelotas',
    uf: 'RS',
    valorEstimado: 96_000,
    encerramentoEm: daqui(18),
    itens: [
      { numero: 1, descricao: 'Serviço de manutenção de computadores (horas técnicas)', quantidade: 1_200, unidade: 'H', valorUnitario: 80, combina: false },
    ],
  }),
  lic({
    id: '82892282000143-1-000301/2026',
    objeto: 'Aquisição de material de limpeza e higiene para as escolas da rede municipal',
    orgao: 'Prefeitura de Blumenau',
    municipio: 'Blumenau',
    uf: 'SC',
    valorEstimado: 184_500,
    encerramentoEm: daqui(6),
    srp: true,
    itens: [
      { numero: 1, descricao: 'Detergente neutro 5 L', quantidade: 900, unidade: 'GL', valorUnitario: 18, combina: true },
      { numero: 2, descricao: 'Desinfetante hospitalar 5 L', quantidade: 600, unidade: 'GL', valorUnitario: 26, combina: true },
      { numero: 3, descricao: 'Papel toalha interfolhado', quantidade: 3_000, unidade: 'PCT', valorUnitario: 12, combina: true },
      { numero: 4, descricao: 'Saco de lixo 100 L', quantidade: 2_000, unidade: 'PCT', valorUnitario: 21, combina: true },
      { numero: 5, descricao: 'Álcool 70% 1 L', quantidade: 1_500, unidade: 'UN', valorUnitario: 9, combina: true },
    ],
  }),
  lic({
    id: '88577416000118-1-000140/2026',
    objeto: 'Saneantes e produtos de limpeza para o hospital municipal',
    orgao: 'Fundação Hospitalar de Caxias do Sul',
    municipio: 'Caxias do Sul',
    uf: 'RS',
    valorEstimado: 76_000,
    encerramentoEm: daqui(1, 9),
    itens: [
      { numero: 1, descricao: 'Desinfetante à base de quaternário de amônio', quantidade: 400, unidade: 'L', valorUnitario: 34, combina: true },
      { numero: 2, descricao: 'Sabonete líquido antisséptico', quantidade: 800, unidade: 'L', valorUnitario: 22, combina: true },
    ],
  }),
  lic({
    id: '13937032000160-1-000522/2026',
    objeto: 'Aquisição de conjuntos de carteira e cadeira escolar para o ensino fundamental',
    orgao: 'Secretaria Municipal de Educação de Salvador',
    municipio: 'Salvador',
    uf: 'BA',
    valorEstimado: 2_350_000,
    encerramentoEm: daqui(15),
    srp: true,
    itens: [
      { numero: 1, descricao: 'Conjunto aluno CJA-06 (mesa e cadeira)', quantidade: 6_000, unidade: 'CJ', valorUnitario: 320, combina: true },
      { numero: 2, descricao: 'Conjunto professor CJP-01', quantidade: 300, unidade: 'CJ', valorUnitario: 780, combina: true },
      { numero: 3, descricao: 'Armário de aço 2 portas', quantidade: 150, unidade: 'UN', valorUnitario: 950, combina: false },
    ],
  }),
  lic({
    id: '18715383000140-1-000097/2026',
    objeto: 'Mobiliário para as novas escolas de educação infantil',
    orgao: 'Prefeitura de Belo Horizonte',
    municipio: 'Belo Horizonte',
    uf: 'MG',
    valorEstimado: 640_000,
    encerramentoEm: daqui(9, 10),
    itens: [
      { numero: 1, descricao: 'Mesa infantil retangular', quantidade: 400, unidade: 'UN', valorUnitario: 410, combina: true },
      { numero: 2, descricao: 'Cadeira infantil empilhável', quantidade: 1_600, unidade: 'UN', valorUnitario: 160, combina: true },
      { numero: 3, descricao: 'Estante de livros', quantidade: 120, unidade: 'UN', valorUnitario: 520, combina: true },
    ],
  }),
];

/**
 * Outras licitações abertas da demonstração, que nenhum garimpo pegou. Servem
 * para a prévia do editor mostrar o filtro funcionando (inclusive exclusões).
 */
export const outrasAbertas: Licitacao[] = [
  lic({
    id: '18239038000187-1-000612/2026',
    objeto: 'Aquisição de medicamentos da farmácia básica',
    orgao: 'Prefeitura de Uberlândia',
    municipio: 'Uberlândia',
    uf: 'MG',
    valorEstimado: 1_480_000,
    encerramentoEm: daqui(12),
    itens: [
      { numero: 1, descricao: 'Dipirona sódica 500 mg', quantidade: 200_000, unidade: 'CP', valorUnitario: 0.12, combina: false },
      { numero: 2, descricao: 'Losartana potássica 50 mg', quantidade: 150_000, unidade: 'CP', valorUnitario: 0.09, combina: false },
    ],
  }),
  lic({
    id: '87612825000116-1-000219/2026',
    objeto: 'Gêneros alimentícios para a merenda escolar',
    orgao: 'Prefeitura de Passo Fundo',
    municipio: 'Passo Fundo',
    uf: 'RS',
    valorEstimado: 920_000,
    encerramentoEm: daqui(8),
    srp: true,
    itens: [
      { numero: 1, descricao: 'Arroz agulhinha tipo 1, 5 kg', quantidade: 6_000, unidade: 'PCT', valorUnitario: 28, combina: false },
      { numero: 2, descricao: 'Feijão preto tipo 1, 1 kg', quantidade: 8_000, unidade: 'PCT', valorUnitario: 8, combina: false },
    ],
  }),
  lic({
    id: '82892308000105-1-000077/2026',
    objeto: 'Pavimentação asfáltica de vias urbanas',
    orgao: 'Prefeitura de Chapecó',
    municipio: 'Chapecó',
    uf: 'SC',
    modalidade: 'Concorrência - Eletrônica',
    modalidadeId: 4,
    valorEstimado: 4_700_000,
    encerramentoEm: daqui(33),
  }),
  lic({
    id: '76208867000107-1-000330/2026',
    objeto: 'Aquisição de tablets para os agentes comunitários de saúde',
    orgao: 'Prefeitura de Maringá',
    municipio: 'Maringá',
    uf: 'PR',
    valorEstimado: 312_000,
    encerramentoEm: daqui(11),
    itens: [
      { numero: 1, descricao: 'Tablet 10", 4 GB RAM, 64 GB, 4G', quantidade: 240, unidade: 'UN', valorUnitario: 1_300, combina: false },
    ],
  }),
  lic({
    id: '88254875000160-1-000145/2026',
    objeto: 'Serviço de limpeza e conservação predial',
    orgao: 'Tribunal Regional do Trabalho da 4ª Região',
    municipio: 'Porto Alegre',
    uf: 'RS',
    valorEstimado: 2_100_000,
    encerramentoEm: daqui(16),
    itens: [
      { numero: 1, descricao: 'Posto de servente de limpeza, 44 h semanais', quantidade: 38, unidade: 'POSTO', valorUnitario: null, combina: false },
      { numero: 2, descricao: 'Material de limpeza e higiene fornecido pela contratada', quantidade: 12, unidade: 'MÊS', valorUnitario: null, combina: false },
    ],
  }),
  lic({
    id: '87613477000150-1-000102/2026',
    objeto: 'Impressoras laser e suprimentos de impressão',
    orgao: 'Prefeitura de Pelotas',
    municipio: 'Pelotas',
    uf: 'RS',
    modalidade: 'Dispensa de Licitação',
    modalidadeId: 8,
    valorEstimado: 47_800,
    encerramentoEm: daqui(5, 16),
    itens: [
      { numero: 1, descricao: 'Impressora laser monocromática', quantidade: 14, unidade: 'UN', valorUnitario: 1_900, combina: false },
      { numero: 2, descricao: 'Toner compatível', quantidade: 80, unidade: 'UN', valorUnitario: 265, combina: false },
    ],
  }),
  lic({
    id: '87613618000104-1-000058/2026',
    objeto: 'Combustível para a frota municipal',
    orgao: 'Prefeitura de Santa Cruz do Sul',
    municipio: 'Santa Cruz do Sul',
    uf: 'RS',
    valorEstimado: 1_050_000,
    encerramentoEm: daqui(19),
  }),
];

const porId = new Map(licitacoes.map((l) => [l.id, l]));
function r(
  garimpoId: string,
  licitacaoId: string,
  status: Resultado['status'],
  _termos: string[],
  minutos: number,
): Resultado {
  const licitacao = porId.get(licitacaoId)!;
  const garimpo = garimpos.find((g) => g.id === garimpoId)!;
  const textos = [licitacao.objeto, ...licitacao.itens.map((i) => i.descricao)];
  // Os termos saem da mesma regra da prévia, para as duas telas concordarem.
  const termos = garimpo.palavrasChave.filter((t) => textos.some((x) => combina(x, t)));
  return {
    garimpoId,
    licitacao,
    status,
    termos,
    encontradaEm: haMinutos(minutos),
  };
}

export const resultados: Resultado[] = [
  r('notebooks', '87612345000190-1-000104/2026', 'nova', ['notebook'], 38),
  r('notebooks', '05876543000112-1-000233/2026', 'nova', ['microcomputador', 'monitor'], 38),
  r('notebooks', '84593726000144-1-000057/2026', 'nova', ['desktop', 'computador'], 160),
  r('notebooks', '76123498000101-1-000412/2026', 'vista', ['notebook', 'monitor'], 1500),
  r('notebooks', '46377222000129-1-001876/2026', 'interessante', ['notebook'], 2900),
  r('notebooks', '87613477000150-1-000088/2026', 'descartada', ['computador'], 4300),
  r('limpeza', '82892282000143-1-000301/2026', 'nova', ['material de limpeza', 'higiene'], 300),
  r('limpeza', '88577416000118-1-000140/2026', 'interessante', ['saneante'], 1700),
  r('mobiliario', '13937032000160-1-000522/2026', 'nova', ['carteira escolar', 'cadeira'], 95),
  r('mobiliario', '18715383000140-1-000097/2026', 'nova', ['mobiliário', 'mesa', 'cadeira'], 95),
];

export const notificacoes: Notificacao[] = [
  { id: 'n1', tipo: 'pncp_instavel', titulo: 'PNCP lento', corpo: 'A sincronização das 14h levou 4 vezes mais que o normal. Vamos tentar de novo em 30 minutos.', garimpoId: null, criadaEm: haMinutos(38), lida: false },
  { id: 'n2', tipo: 'novas', titulo: '2 licitações novas em Notebooks e desktops', corpo: 'Prefeitura de Santa Maria (encerra em 4 dias) e Universidade Federal do Pampa.', garimpoId: 'notebooks', criadaEm: haMinutos(38), lida: false },
  { id: 'n3', tipo: 'novas', titulo: '2 licitações novas em Mobiliário escolar', corpo: 'Secretaria Municipal de Educação de Salvador e Prefeitura de Belo Horizonte.', garimpoId: 'mobiliario', criadaEm: haMinutos(95), lida: false },
  { id: 'n4', tipo: 'novas', titulo: '1 licitação nova em Notebooks e desktops', corpo: 'Secretaria Municipal de Saúde de Joinville, dispensa que encerra em 2 dias.', garimpoId: 'notebooks', criadaEm: haMinutos(160), lida: true },
  { id: 'n5', tipo: 'pncp_normalizado', titulo: 'PNCP voltou ao normal', corpo: 'A instabilidade de ontem à noite foi resolvida e nenhuma licitação ficou de fora.', garimpoId: null, criadaEm: haMinutos(1100), lida: true },
];

export const membros: Membro[] = [
  { id: 'u1', nome: 'Marina Duarte', email: 'marina@techsolucoes.com.br', papel: 'admin', ultimoAcesso: haMinutos(2), convitePendente: false },
  { id: 'u2', nome: 'Rafael Nunes', email: 'rafael@techsolucoes.com.br', papel: 'editor', ultimoAcesso: haMinutos(260), convitePendente: false },
  { id: 'u3', nome: 'Beatriz Lemos', email: 'beatriz@techsolucoes.com.br', papel: 'leitor', ultimoAcesso: haMinutos(5000), convitePendente: false },
  { id: 'u4', nome: '', email: 'compras@techsolucoes.com.br', papel: 'editor', ultimoAcesso: null, convitePendente: true },
];

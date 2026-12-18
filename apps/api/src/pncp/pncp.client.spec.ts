import {
  PncpClient,
  PncpRequestError,
  PncpUnavailableError,
  formatPncpDate,
  parseNumeroControle,
} from './pncp.client.js';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

describe('formatPncpDate', () => {
  it('formata como yyyyMMdd com zeros à esquerda', () => {
    expect(formatPncpDate(new Date(2026, 0, 5))).toBe('20260105');
  });
});

describe('parseNumeroControle', () => {
  it('extrai cnpj, ano e sequencial', () => {
    expect(parseNumeroControle('82765488000102-1-000015/2023')).toEqual({
      cnpj: '82765488000102',
      ano: 2023,
      sequencial: 15,
    });
  });

  it('rejeita formato inválido', () => {
    expect(() => parseNumeroControle('abc')).toThrow(/inválido/);
  });
});

describe('PncpClient', () => {
  it('monta a URL de propostas abertas só com os filtros informados', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({ data: [], totalRegistros: 0, totalPaginas: 0 }),
    );
    const client = new PncpClient({ fetch: fetchMock });

    await client.listOpenProposals({
      dataFinal: new Date(2026, 11, 31),
      pagina: 2,
      uf: 'RS',
    });

    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.pathname).toBe('/api/consulta/v1/contratacoes/proposta');
    expect(Object.fromEntries(url.searchParams)).toEqual({
      dataFinal: '20261231',
      pagina: '2',
      tamanhoPagina: '50',
      uf: 'RS',
    });
  });

  it('recusa tamanho de página acima do limite do PNCP', () => {
    const client = new PncpClient({ fetch: vi.fn() });
    expect(() =>
      client.listOpenProposals({
        dataFinal: new Date(),
        pagina: 1,
        tamanhoPagina: 51,
      }),
    ).toThrow(RangeError);
  });

  it('trata 204 como página vazia', async () => {
    const client = new PncpClient({
      fetch: vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    });
    const page = await client.listOpenProposals({
      dataFinal: new Date(),
      pagina: 1,
    });
    expect(page.data).toEqual([]);
    expect(page.empty).toBe(true);
  });

  it('classifica 5xx como indisponibilidade do PNCP', async () => {
    const client = new PncpClient({
      fetch: vi.fn().mockResolvedValue(new Response('', { status: 503 })),
    });
    await expect(
      client.listItems({ cnpj: '1', ano: 2026, sequencial: 1 }),
    ).rejects.toBeInstanceOf(PncpUnavailableError);
  });

  it('classifica erro de rede como indisponibilidade do PNCP', async () => {
    const client = new PncpClient({
      fetch: vi.fn().mockRejectedValue(new TypeError('fetch failed')),
    });
    await expect(
      client.listFiles({ cnpj: '1', ano: 2026, sequencial: 1 }),
    ).rejects.toBeInstanceOf(PncpUnavailableError);
  });

  it('classifica 4xx como erro da requisição', async () => {
    const client = new PncpClient({
      fetch: vi
        .fn()
        .mockResolvedValue(new Response('Tamanho de página inválido', { status: 400 })),
    });
    await expect(
      client.getContratacao({ cnpj: '1', ano: 2026, sequencial: 1 }),
    ).rejects.toBeInstanceOf(PncpRequestError);
  });
});

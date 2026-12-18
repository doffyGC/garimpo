import type {
  PncpArquivo,
  PncpCompraRef,
  PncpContratacao,
  PncpItem,
  PncpPage,
} from './pncp.types.js';

export const PNCP_BASE_URL = 'https://pncp.gov.br/api';
export const PNCP_MAX_PAGE_SIZE = 50;

/**
 * O PNCP falhou de um jeito que não é culpa da requisição: rede, timeout, 5xx.
 * O job de sincronização usa essa distinção para avisar que "o governo caiu".
 */
export class PncpUnavailableError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PncpUnavailableError';
  }
}

/** O PNCP recusou a requisição (4xx): parâmetro errado ou endpoint que mudou. */
export class PncpRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'PncpRequestError';
  }
}

export interface OpenProposalsQuery {
  /** Encerramento da proposta até esta data. */
  dataFinal: Date;
  pagina: number;
  tamanhoPagina?: number;
  codigoModalidadeContratacao?: number;
  uf?: string;
  codigoMunicipioIbge?: string;
  cnpj?: string;
}

export interface PncpClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  fetch?: typeof fetch;
}

/** yyyyMMdd, formato de data que a API de consulta exige. */
export function formatPncpDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/** "82765488000102-1-000015/2023" -> { cnpj, ano: 2023, sequencial: 15 } */
export function parseNumeroControle(numeroControlePNCP: string): PncpCompraRef {
  const match = /^(\d{14})-\d+-(\d+)\/(\d{4})$/.exec(numeroControlePNCP);
  if (!match) {
    throw new Error(`Número de controle PNCP inválido: ${numeroControlePNCP}`);
  }
  return {
    cnpj: match[1],
    sequencial: Number(match[2]),
    ano: Number(match[3]),
  };
}

export class PncpClient {
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(options: PncpClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? PNCP_BASE_URL).replace(/\/$/, '');
    this.timeoutMs = options.timeoutMs ?? 30_000;
    this.fetchImpl = options.fetch ?? fetch;
  }

  /** Contratações com recebimento de propostas aberto. Não exige modalidade. */
  listOpenProposals(
    query: OpenProposalsQuery,
  ): Promise<PncpPage<PncpContratacao>> {
    const tamanhoPagina = query.tamanhoPagina ?? PNCP_MAX_PAGE_SIZE;
    if (tamanhoPagina < 1 || tamanhoPagina > PNCP_MAX_PAGE_SIZE) {
      throw new RangeError(
        `tamanhoPagina deve estar entre 1 e ${PNCP_MAX_PAGE_SIZE}`,
      );
    }
    return this.get('/consulta/v1/contratacoes/proposta', {
      dataFinal: formatPncpDate(query.dataFinal),
      pagina: query.pagina,
      tamanhoPagina,
      codigoModalidadeContratacao: query.codigoModalidadeContratacao,
      uf: query.uf,
      codigoMunicipioIbge: query.codigoMunicipioIbge,
      cnpj: query.cnpj,
    });
  }

  getContratacao(ref: PncpCompraRef): Promise<PncpContratacao> {
    return this.get(
      `/consulta/v1/orgaos/${ref.cnpj}/compras/${ref.ano}/${ref.sequencial}`,
    );
  }

  listItems(ref: PncpCompraRef): Promise<PncpItem[]> {
    return this.get(
      `/pncp/v1/orgaos/${ref.cnpj}/compras/${ref.ano}/${ref.sequencial}/itens`,
    );
  }

  listFiles(ref: PncpCompraRef): Promise<PncpArquivo[]> {
    return this.get(
      `/pncp/v1/orgaos/${ref.cnpj}/compras/${ref.ano}/${ref.sequencial}/arquivos`,
    );
  }

  private async get<T>(
    path: string,
    params: Record<string, string | number | undefined> = {},
  ): Promise<T> {
    const url = new URL(this.baseUrl + path);
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      throw new PncpUnavailableError(`PNCP inacessível (${path}): ${reason}`);
    }

    if (response.status >= 500) {
      throw new PncpUnavailableError(
        `PNCP respondeu ${response.status} em ${path}`,
        response.status,
      );
    }
    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new PncpRequestError(
        `PNCP recusou ${path} (${response.status}): ${body.slice(0, 200)}`,
        response.status,
      );
    }
    // 204: a consulta não tem resultados.
    if (response.status === 204) {
      return emptyPage() as T;
    }
    return (await response.json()) as T;
  }
}

function emptyPage(): PncpPage<never> {
  return {
    data: [],
    totalRegistros: 0,
    totalPaginas: 0,
    numeroPagina: 1,
    paginasRestantes: 0,
    empty: true,
  };
}

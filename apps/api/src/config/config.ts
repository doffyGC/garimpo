import { existsSync } from 'node:fs';
import { z } from 'zod';

const booleano = z
  .enum(['true', 'false', '1', '0'])
  .transform((v) => v === 'true' || v === '1');

/** Variáveis de ambiente da API, validadas na subida. Ver `.env.example`. */
const esquema = z.object({
  DATABASE_URL: z.string().default('postgres://garimpo:garimpo@localhost:5433/garimpo'),
  PORT: z.coerce.number().int().default(3000),
  WEB_ORIGIN: z.string().default('http://localhost:5180'),
  PNCP_BASE_URL: z.string().url().default('https://pncp.gov.br/api'),
  PNCP_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  /** De quanto em quanto tempo sincronizar o PNCP. 0 desliga o agendamento. */
  SYNC_INTERVALO_MIN: z.coerce.number().int().min(0).default(60),
  /** Sincroniza contratações cuja proposta encerra nos próximos N dias. */
  SYNC_JANELA_DIAS: z.coerce.number().int().min(1).max(120).default(45),
  /** Quantas páginas do PNCP buscar ao mesmo tempo. */
  SYNC_CONCORRENCIA: z.coerce.number().int().min(1).max(8).default(2),
  /** Limite de páginas por sincronização (0 = sem limite). Útil em desenvolvimento. */
  SYNC_MAX_PAGINAS: z.coerce.number().int().min(0).default(0),
  /** Roda uma sincronização logo que a API sobe, se a última tiver mais de um intervalo. */
  SYNC_AO_INICIAR: booleano.default(true),
  /** Cookie de sessão só por HTTPS. Ligue em produção. */
  COOKIE_SECURE: booleano.default(false),
});

export type Config = z.infer<typeof esquema>;

export function carregarConfig(env: NodeJS.ProcessEnv = process.env): Config {
  const r = esquema.safeParse(env);
  if (!r.success) {
    const erros = r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Configuração inválida:\n${erros}`);
  }
  return r.data;
}

export const CONFIG = Symbol('CONFIG');

/**
 * Carrega o `.env` da raiz do monorepo (ou da pasta atual), se existir. Variáveis
 * já definidas no ambiente têm prioridade. Chamado só nos pontos de entrada.
 */
export function carregarEnvLocal() {
  for (const caminho of ['.env', '../../.env']) {
    if (existsSync(caminho)) {
      process.loadEnvFile(caminho);
      return;
    }
  }
}

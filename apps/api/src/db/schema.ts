// Esquema inicial do banco (rascunho do MVP). Gere migrações com `npm run db:generate`.
//
// Ideia central: o Garimpo NÃO consulta o PNCP a cada pesquisa. Um job sincroniza as
// contratações abertas para a tabela `tenders`, e cada pesquisa salva é avaliada
// contra o banco local (full-text em português). O PNCP não tem busca por palavra-chave.
import { sql } from 'drizzle-orm';
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

const tsvector = customType<{ data: string }>({
  dataType: () => 'tsvector',
});

const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// ---------------------------------------------------------------- contas

export const memberRole = pgEnum('member_role', ['admin', 'editor', 'viewer']);

/** Empresa cliente (o "workspace" do front). */
export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  cnpj: text('cnpj').unique(),
  segment: text('segment'),
  createdAt: createdAt(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: createdAt(),
});

export const memberships = pgTable(
  'memberships',
  {
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: memberRole('role').notNull().default('viewer'),
    lastAccessAt: timestamp('last_access_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.organizationId, t.userId] })],
);

/** Sessão de login. O cookie guarda o token; aqui fica só o hash dele. */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index('sessions_user_idx').on(t.userId)],
);

/** Convite pendente: quem se cadastrar com este e-mail entra na empresa. */
export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    role: memberRole('role').notNull().default('viewer'),
    invitedBy: uuid('invited_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex('invitations_org_email').on(t.organizationId, t.email)],
);

// ---------------------------------------------------------------- pesquisas

export const searchSort = pgEnum('search_sort', [
  'relevance',
  'closing_soon',
  'newest',
  'highest_value',
]);

/** Pesquisa salva: um "garimpo" configurado para um produto da empresa. */
export const savedSearches = pgTable('saved_searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id')
    .notNull()
    .references(() => organizations.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description'),
  keywords: text('keywords').array().notNull().default(sql`'{}'`),
  excludedKeywords: text('excluded_keywords').array().notNull().default(sql`'{}'`),
  ufs: text('ufs').array().notNull().default(sql`'{}'`),
  orgaoCnpjs: text('orgao_cnpjs').array().notNull().default(sql`'{}'`),
  modalidadeIds: smallint('modalidade_ids').array().notNull().default(sql`'{}'`),
  minItems: integer('min_items'),
  minValue: numeric('min_value', { precision: 16, scale: 2 }),
  maxValue: numeric('max_value', { precision: 16, scale: 2 }),
  sort: searchSort('sort').notNull().default('relevance'),
  frequencyMinutes: integer('frequency_minutes').notNull().default(1440),
  notifyInApp: boolean('notify_in_app').notNull().default(true),
  notifyEmail: boolean('notify_email').notNull().default(true),
  active: boolean('active').notNull().default(true),
  lastRunAt: timestamp('last_run_at', { withTimezone: true }),
  createdBy: uuid('created_by').references(() => users.id, {
    onDelete: 'set null',
  }),
  createdAt: createdAt(),
});

// ---------------------------------------------------------------- dados do PNCP

/** Contratação sincronizada do PNCP. Chave = numeroControlePNCP. */
export const tenders = pgTable(
  'tenders',
  {
    id: text('id').primaryKey(),
    orgaoCnpj: text('orgao_cnpj').notNull(),
    orgaoNome: text('orgao_nome').notNull(),
    ano: smallint('ano').notNull(),
    sequencial: integer('sequencial').notNull(),
    numeroCompra: text('numero_compra'),
    objeto: text('objeto').notNull(),
    informacaoComplementar: text('informacao_complementar'),
    modalidadeId: smallint('modalidade_id').notNull(),
    modalidadeNome: text('modalidade_nome').notNull(),
    situacao: text('situacao').notNull(),
    uf: text('uf').notNull(),
    municipio: text('municipio'),
    codigoIbge: text('codigo_ibge'),
    valorEstimado: numeric('valor_estimado', { precision: 16, scale: 2 }),
    srp: boolean('srp').notNull().default(false),
    publicadoEm: timestamp('publicado_em', { withTimezone: true }).notNull(),
    aberturaPropostaEm: timestamp('abertura_proposta_em', { withTimezone: true }),
    encerramentoPropostaEm: timestamp('encerramento_proposta_em', {
      withTimezone: true,
    }),
    atualizadoNoPncpEm: timestamp('atualizado_no_pncp_em', {
      withTimezone: true,
    }).notNull(),
    linkSistemaOrigem: text('link_sistema_origem'),
    /** null = itens ainda não buscados. */
    itemCount: integer('item_count'),
    raw: jsonb('raw').notNull(),
    searchVector: tsvector('search_vector').generatedAlwaysAs(
      sql`to_tsvector('portuguese', coalesce(objeto, '') || ' ' || coalesce(informacao_complementar, ''))`,
    ),
    syncedAt: timestamp('synced_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index('tenders_search_idx').using('gin', t.searchVector),
    index('tenders_uf_idx').on(t.uf),
    index('tenders_encerramento_idx').on(t.encerramentoPropostaEm),
  ],
);

export const tenderItems = pgTable(
  'tender_items',
  {
    tenderId: text('tender_id')
      .notNull()
      .references(() => tenders.id, { onDelete: 'cascade' }),
    numeroItem: integer('numero_item').notNull(),
    descricao: text('descricao').notNull(),
    materialOuServico: text('material_ou_servico'),
    quantidade: numeric('quantidade', { precision: 16, scale: 4 }),
    unidadeMedida: text('unidade_medida'),
    valorUnitarioEstimado: numeric('valor_unitario_estimado', {
      precision: 16,
      scale: 4,
    }),
    valorTotal: numeric('valor_total', { precision: 16, scale: 2 }),
  },
  (t) => [primaryKey({ columns: [t.tenderId, t.numeroItem] })],
);

// ---------------------------------------------------------------- resultados

export const matchStatus = pgEnum('match_status', [
  'new',
  'seen',
  'interesting',
  'discarded',
]);

/** Uma contratação encontrada por uma pesquisa. Base dos relatórios. */
export const searchMatches = pgTable(
  'search_matches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    searchId: uuid('search_id')
      .notNull()
      .references(() => savedSearches.id, { onDelete: 'cascade' }),
    tenderId: text('tender_id')
      .notNull()
      .references(() => tenders.id, { onDelete: 'cascade' }),
    status: matchStatus('status').notNull().default('new'),
    score: numeric('score', { precision: 8, scale: 4 }),
    matchedAt: timestamp('matched_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    uniqueIndex('search_matches_unique').on(t.searchId, t.tenderId),
    index('search_matches_tender_idx').on(t.tenderId),
  ],
);

export const notificationKind = pgEnum('notification_kind', [
  'new_matches',
  'pncp_unavailable',
  'pncp_recovered',
]);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    organizationId: uuid('organization_id')
      .notNull()
      .references(() => organizations.id, { onDelete: 'cascade' }),
    /** null = para todos os membros da empresa. */
    userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),
    kind: notificationKind('kind').notNull(),
    searchId: uuid('search_id').references(() => savedSearches.id, {
      onDelete: 'cascade',
    }),
    title: text('title').notNull(),
    body: text('body'),
    readAt: timestamp('read_at', { withTimezone: true }),
    emailedAt: timestamp('emailed_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index('notifications_org_idx').on(t.organizationId, t.createdAt)],
);

// ---------------------------------------------------------------- operação

export const syncStatus = pgEnum('sync_status', ['running', 'ok', 'error']);

/** Histórico do job de sincronização; alimenta o aviso de "PNCP instável". */
export const syncRuns = pgTable('sync_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  startedAt: timestamp('started_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  status: syncStatus('status').notNull().default('running'),
  pagesFetched: integer('pages_fetched').notNull().default(0),
  tendersUpserted: integer('tenders_upserted').notNull().default(0),
  error: text('error'),
});

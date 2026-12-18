// Precisa do Postgres com as migrações aplicadas (docker compose up -d db && npm run db:migrate).
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { eq, inArray } from 'drizzle-orm';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { DB, type Db } from './../src/db/db.module.js';
import { memberships, organizations, users } from './../src/db/schema.js';

describe('API (e2e)', () => {
  let app: INestApplication<App>;
  const sufixo = Date.now().toString(36);
  const admin = `admin-${sufixo}@teste.garimpo`;
  const leitor = `leitor-${sufixo}@teste.garimpo`;
  let cookieAdmin: string;
  let cookieLeitor: string;

  const garimpo = {
    nome: 'Notebooks',
    descricao: '',
    palavrasChave: ['notebook'],
    palavrasExcluidas: [],
    ufs: [],
    modalidades: [],
    minItens: null,
    valorMin: null,
    valorMax: null,
    frequenciaMinutos: 1440,
    notificarApp: true,
    notificarEmail: false,
    ordenacao: 'prazo',
    ativo: true,
  };

  beforeAll(async () => {
    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    const db = app.get<Db>(DB);
    const us = await db.select({ id: users.id }).from(users).where(inArray(users.email, [admin, leitor]));
    const ids = us.map((u) => u.id);
    if (ids.length) {
      const orgs = await db
        .select({ id: memberships.organizationId })
        .from(memberships)
        .where(inArray(memberships.userId, ids));
      await db.delete(users).where(inArray(users.id, ids));
      for (const o of orgs) await db.delete(organizations).where(eq(organizations.id, o.id));
    }
    await app.close();
  });

  const http = () => request(app.getHttpServer());

  it('GET /api/health é público', () => http().get('/api/health').expect(200, { status: 'ok' }));

  it('sem sessão, o resto pede login', () => http().get('/api/garimpos').expect(401));

  it('cadastro cria a empresa e já entra', async () => {
    const r = await http()
      .post('/api/auth/cadastro')
      .send({ nome: 'Ana', email: admin, senha: 'senha-forte', empresa: 'Empresa Teste', cnpj: '' })
      .expect(201);
    expect(r.body).toMatchObject({ nome: 'Ana', email: admin, papel: 'admin' });
    cookieAdmin = ([] as string[]).concat(r.headers['set-cookie'])[0].split(';')[0];
    await http().get('/api/auth/sessao').set('Cookie', cookieAdmin).expect(200);
  });

  it('senha errada e e-mail inexistente dão a mesma resposta', async () => {
    const a = await http().post('/api/auth/entrar').send({ email: admin, senha: 'errada!!' }).expect(401);
    const b = await http()
      .post('/api/auth/entrar')
      .send({ email: `ninguem-${sufixo}@teste.garimpo`, senha: 'errada!!' })
      .expect(401);
    expect(a.body.message).toBe(b.body.message);
  });

  it('valida o garimpo e devolve a mensagem', async () => {
    const r = await http()
      .post('/api/garimpos')
      .set('Cookie', cookieAdmin)
      .send({ ...garimpo, palavrasChave: [] })
      .expect(400);
    expect(JSON.stringify(r.body)).toContain('palavra-chave');
  });

  let gid: string;
  it('cria, lista e mostra o garimpo', async () => {
    const r = await http().post('/api/garimpos').set('Cookie', cookieAdmin).send(garimpo).expect(201);
    gid = r.body.id;
    expect(r.body).toMatchObject({ nome: 'Notebooks', ativo: true, ordenacao: 'prazo' });
    expect(r.body.ultimaExecucao).not.toBeNull();
    const lista = await http().get('/api/garimpos').set('Cookie', cookieAdmin).expect(200);
    expect(lista.body.map((g: { id: string }) => g.id)).toContain(gid);
    await http().get(`/api/garimpos/${gid}/resultados`).set('Cookie', cookieAdmin).expect(200);
  });

  it('prévia não grava e diz sobre quantas abertas rodou', async () => {
    const r = await http()
      .post('/api/garimpos/previa')
      .set('Cookie', cookieAdmin)
      .send({ palavrasChave: ['notebook'] })
      .expect(200);
    expect(r.body.base).toBeGreaterThanOrEqual(r.body.total);
    expect(Array.isArray(r.body.encontradas)).toBe(true);
  });

  it('convite vira membro ao se cadastrar, e leitor não edita', async () => {
    await http()
      .post('/api/equipe/convites')
      .set('Cookie', cookieAdmin)
      .send({ email: leitor, papel: 'leitor' })
      .expect(201);
    const r = await http()
      .post('/api/auth/cadastro')
      .send({ nome: 'Bia', email: leitor, senha: 'senha-forte', empresa: 'ignorada', cnpj: '' })
      .expect(201);
    expect(r.body.papel).toBe('leitor');
    cookieLeitor = ([] as string[]).concat(r.headers['set-cookie'])[0].split(';')[0];

    const equipe = await http().get('/api/equipe').set('Cookie', cookieLeitor).expect(200);
    expect(equipe.body).toHaveLength(2);
    await http().post('/api/garimpos').set('Cookie', cookieLeitor).send(garimpo).expect(403);
    await http().delete(`/api/garimpos/${gid}`).set('Cookie', cookieLeitor).expect(403);
  });

  it('a única pessoa administradora não pode se rebaixar', async () => {
    const eu = await http().get('/api/auth/sessao').set('Cookie', cookieAdmin);
    await http()
      .patch(`/api/equipe/${eu.body.id}`)
      .set('Cookie', cookieAdmin)
      .send({ papel: 'editor' })
      .expect(400);
  });

  it('status do PNCP responde sem login', async () => {
    const r = await http().get('/api/pncp/status').expect(200);
    expect(['ok', 'lento', 'fora']).toContain(r.body.estado);
  });

  it('sair encerra a sessão', async () => {
    await http().post('/api/auth/sair').set('Cookie', cookieAdmin).expect(204);
    await http().get('/api/garimpos').set('Cookie', cookieAdmin).expect(401);
  });
});

import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { and, asc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { Papeis, SessaoAtual } from '../auth/auth.guard.js';
import { AuthService, type Sessao } from '../auth/auth.service.js';
import { PAPEL_API, PAPEL_DB, type Empresa, type Membro, type Usuario } from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { invitations, memberships, organizations, users } from '../db/schema.js';

const papel = z.enum(['admin', 'editor', 'leitor']);
const conviteSchema = z.object({ email: z.string().email('Informe um e-mail válido.'), papel });
const papelSchema = z.object({ papel });
const perfilSchema = z.object({
  nome: z.string().trim().min(1, 'Informe seu nome.').max(120),
  email: z.string().email('Informe um e-mail válido.'),
});

/** Membros têm o id do usuário; convites, o id do convite. O prefixo separa os dois. */
const CONVITE = 'convite:';

@Controller()
export class ContaController {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly auth: AuthService,
  ) {}

  @Get('empresa')
  async empresa(@SessaoAtual() s: Sessao): Promise<Empresa> {
    const [o] = await this.db.select().from(organizations).where(eq(organizations.id, s.organizationId));
    return { nome: o.name, cnpj: o.cnpj ?? '', segmento: o.segment ?? '' };
  }

  @Get('equipe')
  async equipe(@SessaoAtual() s: Sessao): Promise<Membro[]> {
    const [membros, convites] = await Promise.all([
      this.db
        .select({ m: memberships, u: users })
        .from(memberships)
        .innerJoin(users, eq(users.id, memberships.userId))
        .where(eq(memberships.organizationId, s.organizationId))
        .orderBy(asc(memberships.createdAt)),
      this.db
        .select()
        .from(invitations)
        .where(eq(invitations.organizationId, s.organizationId))
        .orderBy(asc(invitations.createdAt)),
    ]);
    return [
      ...membros.map(({ m, u }) => ({
        id: u.id,
        nome: u.name,
        email: u.email,
        papel: PAPEL_API[m.role],
        ultimoAcesso: m.lastAccessAt?.toISOString() ?? null,
        convitePendente: false,
      })),
      ...convites.map((c) => ({
        id: CONVITE + c.id,
        nome: '',
        email: c.email,
        papel: PAPEL_API[c.role],
        ultimoAcesso: null,
        convitePendente: true,
      })),
    ];
  }

  /** Por enquanto o convite não manda e-mail: vale quando a pessoa se cadastrar com este endereço. */
  @Post('equipe/convites')
  @Papeis('admin')
  async convidar(
    @SessaoAtual() s: Sessao,
    @Body({ schema: conviteSchema }) b: z.infer<typeof conviteSchema>,
  ): Promise<Membro> {
    const email = b.email.trim().toLowerCase();
    const [ja] = await this.db
      .select({ id: users.id })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .where(and(eq(users.email, email), eq(memberships.organizationId, s.organizationId)));
    if (ja) throw new ConflictException('Essa pessoa já faz parte da equipe.');
    const [c] = await this.db
      .insert(invitations)
      .values({ organizationId: s.organizationId, email, role: PAPEL_DB[b.papel], invitedBy: s.userId })
      .onConflictDoUpdate({
        target: [invitations.organizationId, invitations.email],
        set: { role: PAPEL_DB[b.papel] },
      })
      .returning();
    return {
      id: CONVITE + c.id,
      nome: '',
      email,
      papel: b.papel,
      ultimoAcesso: null,
      convitePendente: true,
    };
  }

  @Patch('equipe/:id')
  @Papeis('admin')
  @HttpCode(204)
  async alterarPapel(
    @SessaoAtual() s: Sessao,
    @Param('id') id: string,
    @Body({ schema: papelSchema }) b: z.infer<typeof papelSchema>,
  ) {
    const role = PAPEL_DB[b.papel];
    if (id.startsWith(CONVITE)) {
      const r = await this.db
        .update(invitations)
        .set({ role })
        .where(and(eq(invitations.id, id.slice(CONVITE.length)), eq(invitations.organizationId, s.organizationId)))
        .returning({ id: invitations.id });
      if (!r.length) throw new NotFoundException('Convite não encontrado.');
      return;
    }
    if (id === s.userId && role !== 'admin') await this.garantirOutroAdmin(s);
    const r = await this.db
      .update(memberships)
      .set({ role })
      .where(and(eq(memberships.userId, id), eq(memberships.organizationId, s.organizationId)))
      .returning({ id: memberships.userId });
    if (!r.length) throw new NotFoundException('Membro não encontrado.');
  }

  @Delete('equipe/:id')
  @Papeis('admin')
  @HttpCode(204)
  async remover(@SessaoAtual() s: Sessao, @Param('id') id: string) {
    if (id.startsWith(CONVITE)) {
      await this.db
        .delete(invitations)
        .where(and(eq(invitations.id, id.slice(CONVITE.length)), eq(invitations.organizationId, s.organizationId)));
      return;
    }
    if (id === s.userId) await this.garantirOutroAdmin(s);
    const r = await this.db
      .delete(memberships)
      .where(and(eq(memberships.userId, id), eq(memberships.organizationId, s.organizationId)))
      .returning({ id: memberships.userId });
    if (!r.length) throw new NotFoundException('Membro não encontrado.');
  }

  /** A empresa nunca fica sem ninguém que administre. */
  private async garantirOutroAdmin(s: Sessao) {
    const [outro] = await this.db
      .select({ id: memberships.userId })
      .from(memberships)
      .where(
        and(
          eq(memberships.organizationId, s.organizationId),
          eq(memberships.role, 'admin'),
          ne(memberships.userId, s.userId),
        ),
      )
      .limit(1);
    if (!outro) {
      throw new BadRequestException('Você é a única pessoa administradora. Promova alguém antes.');
    }
  }

  @Patch('perfil')
  async perfil(
    @SessaoAtual() s: Sessao,
    @Body({ schema: perfilSchema }) b: z.infer<typeof perfilSchema>,
  ): Promise<Usuario> {
    const email = b.email.trim().toLowerCase();
    const [outro] = await this.db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.email, email), ne(users.id, s.userId)));
    if (outro) throw new ConflictException('Esse e-mail já é usado por outra conta.');
    await this.db.update(users).set({ name: b.nome, email }).where(eq(users.id, s.userId));
    return this.auth.usuario(s.userId, s.organizationId);
  }
}

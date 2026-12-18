import { createHash, randomBytes } from 'node:crypto';
import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { hash, verify } from '@node-rs/argon2';
import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { PAPEL_API, type Usuario } from '../contrato.js';
import { DB, type Db } from '../db/db.module.js';
import { invitations, memberships, organizations, sessions, users } from '../db/schema.js';

export const COOKIE_SESSAO = 'garimpo_sessao';
export const DURACAO_SESSAO_MS = 30 * 86_400_000;

/** Quem está fazendo a requisição. Guardado em `req.sessao` pelo AuthGuard. */
export interface Sessao {
  id: string;
  userId: string;
  organizationId: string;
  papel: 'admin' | 'editor' | 'viewer';
}

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

@Injectable()
export class AuthService {
  constructor(@Inject(DB) private readonly db: Db) {}

  /**
   * Cria a conta. Se houver convite para o e-mail, a pessoa entra na empresa que
   * convidou; senão, cria a empresa informada e vira administradora.
   */
  async cadastrar(d: {
    nome: string;
    email: string;
    senha: string;
    empresa: string;
    cnpj: string;
  }): Promise<{ token: string; usuario: Usuario }> {
    const email = d.email.trim().toLowerCase();
    const [existe] = await this.db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (existe) {
      throw new ConflictException('Já existe uma conta com este e-mail. Entre ou recupere a senha.');
    }
    const passwordHash = await hash(d.senha);

    const { userId, organizationId } = await this.db.transaction(async (tx) => {
      const [u] = await tx
        .insert(users)
        .values({ name: d.nome.trim(), email, passwordHash })
        .returning({ id: users.id });
      const [convite] = await tx
        .select()
        .from(invitations)
        .where(eq(invitations.email, email))
        .orderBy(asc(invitations.createdAt))
        .limit(1);
      if (convite) {
        await tx.insert(memberships).values({
          organizationId: convite.organizationId,
          userId: u.id,
          role: convite.role,
        });
        await tx.delete(invitations).where(eq(invitations.email, email));
        return { userId: u.id, organizationId: convite.organizationId };
      }
      const cnpj = d.cnpj.trim() || null;
      if (cnpj) {
        const [org] = await tx
          .select({ id: organizations.id })
          .from(organizations)
          .where(eq(organizations.cnpj, cnpj));
        if (org) {
          throw new ConflictException(
            'Essa empresa já usa o Garimpo. Peça a quem administra a conta para convidar você.',
          );
        }
      }
      const [org] = await tx
        .insert(organizations)
        .values({ name: d.empresa.trim(), cnpj })
        .returning({ id: organizations.id });
      await tx.insert(memberships).values({ organizationId: org.id, userId: u.id, role: 'admin' });
      return { userId: u.id, organizationId: org.id };
    });

    const token = await this.criarSessao(userId, organizationId);
    return { token, usuario: await this.usuario(userId, organizationId) };
  }

  async entrar(emailBruto: string, senha: string): Promise<{ token: string; usuario: Usuario }> {
    const email = emailBruto.trim().toLowerCase();
    const [u] = await this.db.select().from(users).where(eq(users.email, email));
    // Mesma mensagem para e-mail inexistente e senha errada: não revela quem tem conta.
    if (!u || !(await verify(u.passwordHash, senha))) {
      throw new UnauthorizedException('E-mail ou senha incorretos. Confira e tente de novo.');
    }
    const [m] = await this.db
      .select()
      .from(memberships)
      .where(eq(memberships.userId, u.id))
      .orderBy(asc(memberships.createdAt))
      .limit(1);
    if (!m) throw new UnauthorizedException('Sua conta não faz parte de nenhuma empresa.');
    const token = await this.criarSessao(u.id, m.organizationId);
    return { token, usuario: await this.usuario(u.id, m.organizationId) };
  }

  async sair(token: string | undefined) {
    if (token) await this.db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }

  /** Valida o token do cookie. Também registra o último acesso do membro. */
  async validar(token: string): Promise<Sessao | null> {
    const id = hashToken(token);
    const [linha] = await this.db
      .select({
        userId: sessions.userId,
        organizationId: sessions.organizationId,
        papel: memberships.role,
        ultimo: memberships.lastAccessAt,
      })
      .from(sessions)
      .innerJoin(
        memberships,
        and(
          eq(memberships.userId, sessions.userId),
          eq(memberships.organizationId, sessions.organizationId),
        ),
      )
      .where(and(eq(sessions.id, id), gt(sessions.expiresAt, sql`now()`)));
    if (!linha) return null;
    if (!linha.ultimo || Date.now() - linha.ultimo.getTime() > 5 * 60_000) {
      await this.db
        .update(memberships)
        .set({ lastAccessAt: new Date() })
        .where(
          and(
            eq(memberships.userId, linha.userId),
            eq(memberships.organizationId, linha.organizationId),
          ),
        );
    }
    return { id, userId: linha.userId, organizationId: linha.organizationId, papel: linha.papel };
  }

  async usuario(userId: string, organizationId: string): Promise<Usuario> {
    const [linha] = await this.db
      .select({ id: users.id, nome: users.name, email: users.email, papel: memberships.role })
      .from(users)
      .innerJoin(memberships, eq(memberships.userId, users.id))
      .where(and(eq(users.id, userId), eq(memberships.organizationId, organizationId)));
    return { ...linha, papel: PAPEL_API[linha.papel] };
  }

  private async criarSessao(userId: string, organizationId: string): Promise<string> {
    const token = randomBytes(32).toString('base64url');
    await this.db.insert(sessions).values({
      id: hashToken(token),
      userId,
      organizationId,
      expiresAt: new Date(Date.now() + DURACAO_SESSAO_MS),
    });
    return token;
  }
}

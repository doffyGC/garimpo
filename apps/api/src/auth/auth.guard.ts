import {
  type CanActivate,
  createParamDecorator,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService, COOKIE_SESSAO, type Sessao } from './auth.service.js';

const PUBLICO = 'garimpo:publico';
const PAPEIS = 'garimpo:papeis';

/** Rota aberta, sem login (entrar, cadastro, health). */
export const Publico = () => SetMetadata(PUBLICO, true);

/** Só estes papéis podem usar a rota. Sem o decorator, qualquer membro pode. */
export const Papeis = (...papeis: Sessao['papel'][]) => SetMetadata(PAPEIS, papeis);

/** A sessão de quem chamou, posta pelo AuthGuard. */
export const SessaoAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): Sessao =>
    (ctx.switchToHttp().getRequest<Request & { sessao: Sessao }>()).sessao,
);

/** Lê um cookie do cabeçalho sem depender de middleware. */
export function lerCookie(req: Request, nome: string): string | undefined {
  for (const parte of (req.headers.cookie ?? '').split(';')) {
    const [k, ...v] = parte.trim().split('=');
    if (k === nome) return decodeURIComponent(v.join('='));
  }
  return undefined;
}

/** Exige sessão em todas as rotas, menos nas marcadas com @Publico(). */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly auth: AuthService,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const alvos = [ctx.getHandler(), ctx.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(PUBLICO, alvos)) return true;

    const req = ctx.switchToHttp().getRequest<Request & { sessao?: Sessao }>();
    const token = lerCookie(req, COOKIE_SESSAO);
    const sessao = token ? await this.auth.validar(token) : null;
    if (!sessao) throw new UnauthorizedException('Sua sessão expirou. Entre de novo.');
    req.sessao = sessao;

    const papeis = this.reflector.getAllAndOverride<Sessao['papel'][]>(PAPEIS, alvos);
    if (papeis && !papeis.includes(sessao.papel)) {
      throw new ForbiddenException('Seu papel na equipe não permite essa ação.');
    }
    return true;
  }
}

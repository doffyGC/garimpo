import { Body, Controller, Get, HttpCode, Inject, Post, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { z } from 'zod';
import { CONFIG, type Config } from '../config/config.js';
import { lerCookie, Publico, SessaoAtual } from './auth.guard.js';
import {
  AuthService,
  COOKIE_SESSAO,
  DURACAO_SESSAO_MS,
  type Sessao,
} from './auth.service.js';

const entrarSchema = z.object({
  email: z.string().email('Informe um e-mail válido.'),
  senha: z.string().min(1, 'Informe a senha.'),
});

const cadastroSchema = z.object({
  nome: z.string().trim().min(1, 'Informe seu nome.'),
  email: z.string().email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.'),
  empresa: z.string().trim().min(1, 'Informe o nome da empresa.'),
  cnpj: z.string().trim().default(''),
});

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    @Inject(CONFIG) private readonly config: Config,
  ) {}

  private gravarCookie(res: Response, token: string) {
    res.cookie(COOKIE_SESSAO, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: this.config.COOKIE_SECURE,
      maxAge: DURACAO_SESSAO_MS,
      path: '/',
    });
  }

  @Publico()
  @Post('entrar')
  @HttpCode(200)
  async entrar(
    @Body({ schema: entrarSchema }) d: z.infer<typeof entrarSchema>,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, usuario } = await this.auth.entrar(d.email, d.senha);
    this.gravarCookie(res, token);
    return usuario;
  }

  @Publico()
  @Post('cadastro')
  async cadastrar(
    @Body({ schema: cadastroSchema }) d: z.infer<typeof cadastroSchema>,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { token, usuario } = await this.auth.cadastrar(d);
    this.gravarCookie(res, token);
    return usuario;
  }

  @Publico()
  @Post('sair')
  @HttpCode(204)
  async sair(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    await this.auth.sair(lerCookie(req, COOKIE_SESSAO));
    res.clearCookie(COOKIE_SESSAO, { path: '/' });
  }

  /** Quem está logado. 401 quando não há sessão (o front manda para a tela de entrar). */
  @Get('sessao')
  sessao(@SessaoAtual() s: Sessao) {
    return this.auth.usuario(s.userId, s.organizationId);
  }
}

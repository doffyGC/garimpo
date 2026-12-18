import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put } from '@nestjs/common';
import { z } from 'zod';
import { Papeis, SessaoAtual } from '../auth/auth.guard.js';
import type { Sessao } from '../auth/auth.service.js';
import { MotorService } from '../sync/motor.service.js';
import { GarimposService } from './garimpos.service.js';

const termos = z.array(z.string().trim().min(1).max(80)).max(50);
const valor = z.number().nonnegative().nullable();

const filtrosSchema = z.object({
  palavrasChave: termos,
  palavrasExcluidas: termos.default([]),
  ufs: z.array(z.string().length(2)).default([]),
  modalidades: z.array(z.number().int().min(1).max(13)).default([]),
  minItens: z.number().int().min(1).nullable().default(null),
  valorMin: valor.default(null),
  valorMax: valor.default(null),
});

const garimpoSchema = filtrosSchema
  .extend({
    nome: z.string().trim().min(1, 'Dê um nome ao garimpo.').max(120),
    descricao: z.string().max(500).default(''),
    palavrasChave: termos.min(1, 'Inclua ao menos uma palavra-chave.'),
    frequenciaMinutos: z.number().int().min(60).max(10_080),
    notificarApp: z.boolean(),
    notificarEmail: z.boolean(),
    ordenacao: z.enum(['prazo', 'recentes', 'valor', 'aderencia']),
    ativo: z.boolean(),
  })
  .refine((g) => g.valorMin === null || g.valorMax === null || g.valorMin <= g.valorMax, {
    message: 'O valor mínimo está maior que o máximo.',
    path: ['valorMin'],
  });

const statusSchema = z.object({ status: z.enum(['nova', 'vista', 'interessante', 'descartada']) });
const uuid = z.string().uuid('Garimpo não encontrado.');

@Controller()
export class GarimposController {
  constructor(
    private readonly garimpos: GarimposService,
    private readonly motor: MotorService,
  ) {}

  @Get('garimpos')
  listar(@SessaoAtual() s: Sessao) {
    return this.garimpos.listar(s.organizationId);
  }

  @Get('garimpos/:id')
  obter(@SessaoAtual() s: Sessao, @Param('id', { schema: uuid }) id: string) {
    return this.garimpos.obter(s.organizationId, id);
  }

  @Post('garimpos')
  @Papeis('admin', 'editor')
  criar(@SessaoAtual() s: Sessao, @Body({ schema: garimpoSchema }) d: z.infer<typeof garimpoSchema>) {
    return this.garimpos.criar(s.organizationId, s.userId, d);
  }

  @Put('garimpos/:id')
  @Papeis('admin', 'editor')
  atualizar(
    @SessaoAtual() s: Sessao,
    @Param('id', { schema: uuid }) id: string,
    @Body({ schema: garimpoSchema }) d: z.infer<typeof garimpoSchema>,
  ) {
    return this.garimpos.atualizar(s.organizationId, id, d);
  }

  @Delete('garimpos/:id')
  @Papeis('admin', 'editor')
  @HttpCode(204)
  excluir(@SessaoAtual() s: Sessao, @Param('id', { schema: uuid }) id: string) {
    return this.garimpos.excluir(s.organizationId, id);
  }

  /** O que um garimpo com estes filtros encontraria agora. Não grava nada. */
  @Post('garimpos/previa')
  @HttpCode(200)
  previa(@Body({ schema: filtrosSchema }) f: z.infer<typeof filtrosSchema>) {
    return this.motor.previa({
      keywords: f.palavrasChave,
      excludedKeywords: f.palavrasExcluidas,
      ufs: f.ufs,
      modalidadeIds: f.modalidades,
      minValue: f.valorMin,
      maxValue: f.valorMax,
      minItems: f.minItens,
    });
  }

  @Get('garimpos/:id/resultados')
  resultados(@SessaoAtual() s: Sessao, @Param('id', { schema: uuid }) id: string) {
    return this.garimpos.resultados(s.organizationId, id);
  }

  @Get('resultados')
  todos(@SessaoAtual() s: Sessao) {
    return this.garimpos.todosResultados(s.organizationId);
  }

  @Patch('garimpos/:id/resultados/:licitacaoId')
  @Papeis('admin', 'editor')
  @HttpCode(204)
  marcar(
    @SessaoAtual() s: Sessao,
    @Param('id', { schema: uuid }) id: string,
    @Param('licitacaoId') licitacaoId: string,
    @Body({ schema: statusSchema }) b: z.infer<typeof statusSchema>,
  ) {
    return this.garimpos.marcar(s.organizationId, id, licitacaoId, b.status);
  }
}

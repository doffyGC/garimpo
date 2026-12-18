import { Controller, Get } from '@nestjs/common';
import { Publico } from '../auth/auth.guard.js';

@Controller('health')
export class HealthController {
  @Get()
  @Publico()
  check() {
    return { status: 'ok' };
  }
}

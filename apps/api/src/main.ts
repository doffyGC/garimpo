import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { CONFIG, carregarEnvLocal, type Config } from './config/config.js';

carregarEnvLocal();

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get<Config>(CONFIG);
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  // Em desenvolvimento o Vite faz proxy de /api; o CORS cobre quem chama a API direto.
  app.enableCors({ origin: config.WEB_ORIGIN, credentials: true });
  await app.listen(config.PORT);
}
await bootstrap();

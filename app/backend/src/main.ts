import { NestFactory } from '@nestjs/core';
import { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { ConfigService } from './config/config.service';

/** Aplica a los WebSockets los mismos orígenes CORS que a HTTP. */
class CorsIoAdapter extends IoAdapter {
  constructor(app: INestApplicationContext, private readonly origins: string[]) {
    super(app);
  }

  createIOServer(port: number, options?: any) {
    return super.createIOServer(port, { ...options, cors: { origin: this.origins, credentials: true } });
  }
}

async function bootstrap() {
  try {
    (process as any).loadEnvFile?.();
  } catch {
    // sin fichero .env: se usan las variables del entorno
  }

  const config = new ConfigService();
  config.validate();

  // rawBody: necesario para verificar la firma del webhook de Stripe
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });

  if (process.env.TRUST_PROXY) {
    app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);
  }
  app.enableCors({ origin: config.corsOrigins, credentials: true });
  app.useWebSocketAdapter(new CorsIoAdapter(app, config.corsOrigins));
  if (config.apiPrefix) app.setGlobalPrefix(config.apiPrefix);
  app.enableShutdownHooks();

  app.getHttpAdapter().get('/health', (_req: any, res: any) => {
    res.json({ status: 'ok', timestamp: new Date(), uptime: process.uptime() });
  });

  await app.listen(config.port, config.host);
  console.log(`Servidor iniciado en http://${config.host}:${config.port}${config.apiPrefix}`);
}

bootstrap().catch((error) => {
  console.error(`No se pudo arrancar: ${error.message}`);
  process.exit(1);
});

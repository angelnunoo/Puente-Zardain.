import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({ log: ['warn'] });
  }

  async onModuleInit() {
    try {
      await this.$connect();
    } catch {
      // Se reintenta en la primera consulta; así se ve el resto del arranque.
      new Logger('PrismaService').error('No se pudo conectar con la base de datos');
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

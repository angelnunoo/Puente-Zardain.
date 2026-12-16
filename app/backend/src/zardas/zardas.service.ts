import { BadRequestException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { EventBusService } from '../common/events/event-bus.service';

const LEAGUES = ['Bronce Zarda', 'Plata Zarda', 'Oro Zarda', 'Platino Zarda'];

@Injectable()
export class ZardasService implements OnModuleInit {
  constructor(private prisma: PrismaService, private eventBus: EventBusService) {}

  onModuleInit() {
    this.eventBus.on('OrderDelivered', (payload: any) => {
      this.addZardas(payload.userId, 5, `Entrega completada para pedido ${payload.orderId.slice(0, 8)}`, 'DELIVERY_BONUS', payload.orderId)
        .catch(() => undefined);
    });
  }

  calculateLeague(zardas: number) {
    if (zardas >= 1000) return 'Platino Zarda';
    if (zardas >= 500) return 'Oro Zarda';
    if (zardas >= 200) return 'Plata Zarda';
    return 'Bronce Zarda';
  }

  getLeagueRank(league: string) {
    return Math.max(0, LEAGUES.indexOf(league));
  }

  private getMultiplier(league: string) {
    return [1, 1.1, 1.25, 1.5][this.getLeagueRank(league)];
  }

  async getOffer(id: string) {
    const offer = await this.prisma.zardasOffer.findUnique({ where: { id } });
    if (!offer) throw new NotFoundException('Oferta no encontrada');
    return offer;
  }

  private async syncUser(tx: Prisma.TransactionClient, userId: string) {
    const balance = await tx.zardasBalance.findUniqueOrThrow({ where: { userId } });
    const league = this.calculateLeague(balance.available);
    await tx.user.update({ where: { id: userId }, data: { zardas: balance.available, league } });
    return tx.zardasBalance.update({ where: { userId }, data: { league } });
  }

  async addZardas(userId: string, amount: number, reason: string, type = 'MANUAL', orderId?: string, createdBy?: string) {
    if (!Number.isInteger(amount) || amount === 0) throw new BadRequestException('Cantidad de Zardas no válida');
    return this.prisma.$transaction(async (tx) => {
      if (amount < 0) return this.spend(tx, userId, -amount, reason, orderId, type, createdBy);
      await tx.zardasBalance.upsert({
        where: { userId },
        update: { total: { increment: amount }, available: { increment: amount } },
        create: { userId, total: amount, available: amount },
      });
      await tx.zardasTransaction.create({ data: { userId, amount, type, reason, orderId, createdBy } });
      return this.syncUser(tx, userId);
    });
  }

  /** Descuento atómico: nunca deja el saldo en negativo aunque haya peticiones simultáneas. */
  async spend(
    tx: Prisma.TransactionClient,
    userId: string,
    amount: number,
    reason: string,
    orderId?: string,
    type = 'REDEMPTION',
    createdBy?: string,
  ) {
    if (!Number.isInteger(amount) || amount <= 0) throw new BadRequestException('Cantidad de Zardas no válida');
    const { count } = await tx.zardasBalance.updateMany({
      where: { userId, available: { gte: amount } },
      data: { available: { decrement: amount } },
    });
    if (!count) throw new BadRequestException('Saldo de Zardas insuficiente');
    await tx.zardasTransaction.create({ data: { userId, amount: -amount, type, reason, orderId, createdBy } });
    return this.syncUser(tx, userId);
  }

  /** Devuelve las Zardas canjeadas en un pedido cancelado. */
  async refundOrder(tx: Prisma.TransactionClient, userId: string, orderId: string) {
    const spent = await tx.zardasTransaction.findMany({ where: { userId, orderId, type: 'REDEMPTION' } });
    const amount = -spent.reduce((sum, t) => sum + t.amount, 0);
    if (amount <= 0) return;
    await tx.zardasBalance.update({ where: { userId }, data: { available: { increment: amount } } });
    await tx.zardasTransaction.create({
      data: { userId, amount, type: 'REDEMPTION_REFUND', reason: 'Pedido cancelado', orderId },
    });
    await this.syncUser(tx, userId);
  }

  async getBalance(userId: string) {
    const balance = await this.prisma.zardasBalance.findUnique({ where: { userId } });
    const zardas = balance?.available || 0;
    const league = this.calculateLeague(zardas);
    return {
      zardas,
      league,
      multiplier: this.getMultiplier(league),
      total: balance?.total || 0,
      available: balance?.available || 0,
      pending: balance?.pending || 0,
      expired: balance?.expired || 0,
    };
  }

  getHistory(userId: string) {
    return this.prisma.zardasTransaction.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  redeemZardas(userId: string, amount: number, reason: string) {
    return this.prisma.$transaction((tx) => this.spend(tx, userId, amount, reason));
  }

  adjustZardas(userId: string, amount: number, reason: string, adminId: string) {
    return this.addZardas(userId, amount, reason, 'MANUAL_ADJUSTMENT', undefined, adminId);
  }
}

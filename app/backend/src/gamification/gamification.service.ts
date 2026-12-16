import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ZardasService } from '../zardas/zardas.service';

const THRESHOLDS = [
  { league: 'Plata Zarda', at: 200 },
  { league: 'Oro Zarda', at: 500 },
  { league: 'Platino Zarda', at: 1000 },
];

const REWARDS = [
  { id: 'free_delivery', name: 'Envío Gratis', description: 'Canjea 500 Zardas para envío gratis en tu próximo pedido', cost: 500, category: 'DISCOUNT' },
  { id: '10_percent_discount', name: '10% de Descuento', description: 'Canjea 800 Zardas para obtener 10% de descuento', cost: 800, category: 'DISCOUNT' },
  { id: 'free_dessert', name: 'Postre Gratis', description: 'Canjea 300 Zardas para un postre gratis', cost: 300, category: 'PRODUCT' },
];

/** Usa el mismo saldo y las mismas ligas que ZardasService. */
@Injectable()
export class GamificationService {
  constructor(private readonly prisma: PrismaService, private readonly zardas: ZardasService) {}

  async awardZardas(userId: string, amount: number, reason: string, source: string) {
    const balance = await this.zardas.addZardas(userId, amount, reason, source);
    return balance.available;
  }

  async redeemZardas(userId: string, amount: number, reason: string) {
    const balance = await this.zardas.redeemZardas(userId, amount, reason);
    return balance.available;
  }

  async getUserBalance(userId: string) {
    const balance = await this.zardas.getBalance(userId);
    const transactions = (await this.zardas.getHistory(userId)).slice(0, 10);
    return { userId, balance: balance.available, ...balance, transactions };
  }

  async getLeaderboard(limit: number) {
    const rows = await this.prisma.zardasBalance.findMany({
      include: { user: { select: { name: true, avatar: true } } },
      orderBy: { available: 'desc' },
      take: limit,
    });
    return rows.map((row, i) => ({
      rank: i + 1,
      userName: row.user.name,
      userAvatar: row.user.avatar,
      balance: row.available,
      league: row.league,
    }));
  }

  async getUserRewards(userId: string) {
    const { available, league } = await this.zardas.getBalance(userId);
    const next = THRESHOLDS.find((t) => t.at > available);
    return {
      balance: available,
      league,
      availableRewards: REWARDS.filter((r) => r.cost <= available),
      nextLeague: next?.league ?? league,
      zardasToNextLeague: next ? next.at - available : 0,
    };
  }

  processOrderRewards(userId: string, orderTotal: number) {
    const amount = Math.floor(orderTotal * 10);
    if (amount < 1) throw new BadRequestException('Importe no válido');
    return this.awardZardas(userId, amount, `Zardas por pedido de €${orderTotal.toFixed(2)}`, 'ORDER_REWARD');
  }

  /** El motivo incluye el id de referencia, así no se premia dos veces lo mismo. */
  private async once(userId: string, type: string, amount: number, reason: string) {
    const already = await this.prisma.zardasTransaction.findFirst({ where: { userId, type, reason } });
    if (already) return null;
    return this.awardZardas(userId, amount, reason, type);
  }

  processReviewReward(userId: string, reviewId: string) {
    return this.once(userId, 'REVIEW_REWARD', 100, `Reseña publicada ${reviewId}`);
  }

  async processReferralReward(referrerId: string, referredId: string) {
    if (referrerId === referredId) throw new BadRequestException('Referido no válido');
    await this.once(referrerId, 'REFERRAL_REWARD', 500, `Referido exitoso ${referredId}`);
    await this.once(referredId, 'WELCOME_BONUS', 200, 'Bonificación de bienvenida');
    return { success: true };
  }

  async processDailyLogin(userId: string) {
    const today = new Date().toISOString().slice(0, 10);
    // el id único evita cobrar dos veces con peticiones simultáneas
    try {
      await this.prisma.eventLog.create({
        data: {
          id: `daily-${userId}-${today}`,
          type: 'DAILY_LOGIN',
          aggregate: 'USER',
          aggregateId: userId,
          userId,
          data: JSON.stringify({ date: today }),
        },
      });
    } catch {
      return null;
    }
    return this.awardZardas(userId, 25, 'Login diario', 'DAILY_LOGIN');
  }

  /** No se guarda la fecha de nacimiento, así que no se puede premiar el cumpleaños. */
  processBirthdayReward() {
    return null;
  }
}

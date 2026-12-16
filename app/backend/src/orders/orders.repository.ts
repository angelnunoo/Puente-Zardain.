import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderStatus, Role } from '../common/enums';
import { publicUserSelect } from '../common/utils';

export const orderInclude = {
  items: { include: { product: true } },
  user: { select: publicUserSelect },
} as const;

@Injectable()
export class OrdersRepository {
  constructor(private prisma: PrismaService) {}

  findAllForUser(userId: string, role: string) {
    // Prisma ignora `where: { userId: undefined }` y devolvería los pedidos de todos
    if (!userId) throw new Error('userId requerido');
    return this.prisma.order.findMany({
      where: role === Role.ADMIN ? {} : { userId },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  findOneForUser(userId: string, id: string) {
    return this.prisma.order.findFirst({ where: { id, userId }, include: orderInclude });
  }

  findProductsByIds(ids: string[]) {
    return this.prisma.product.findMany({ where: { id: { in: ids }, active: true } });
  }

  countByStatuses(statuses: OrderStatus[]) {
    return this.prisma.order.count({ where: { status: { in: statuses } } });
  }

  countToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.prisma.order.count({ where: { createdAt: { gte: today } } });
  }

  async averageDeliveredMinutes() {
    const deliveries = await this.prisma.order.findMany({
      where: { status: OrderStatus.DELIVERED },
      select: { createdAt: true, updatedAt: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    if (!deliveries.length) return 20;
    const total = deliveries.reduce((sum, o) => sum + (o.updatedAt.getTime() - o.createdAt.getTime()) / 60000, 0);
    return Math.max(10, Math.round(total / deliveries.length));
  }
}

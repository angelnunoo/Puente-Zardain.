import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EventBusService } from '../common/events/event-bus.service';
import { ScheduleService } from '../schedule/schedule.service';
import { ZardasService } from '../zardas/zardas.service';
import { OrderStatus, PaymentMethod, PaymentStatus, Role } from '../common/enums';
import { money } from '../common/utils';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, PreviewOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { OrderDomain } from './domain/order.entity';
import { orderInclude, OrdersRepository } from './orders.repository';

const MIN_ORDER = 15;
const MAX_ORDERS_PER_HOUR = 4;

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ordersRepository: OrdersRepository,
    private readonly eventBus: EventBusService,
    private readonly scheduleService: ScheduleService,
    private readonly zardasService: ZardasService,
  ) {}

  /** Único sitio donde se calculan importes: siempre con precios de la base de datos. */
  private async quote(userId: string, payload: PreviewOrderDto) {
    if (payload.delivery && !payload.address) {
      throw new BadRequestException('Delivery orders require an address.');
    }
    if (payload.delivery && !this.validateDeliveryAddress(payload.address || '')) {
      throw new BadRequestException('Las entregas solo están disponibles para Arroyomolinos.');
    }

    const ids = [...new Set(payload.items.map((item) => item.productId))];
    const products = await this.ordersRepository.findProductsByIds(ids);
    if (products.length !== ids.length) {
      throw new BadRequestException('One or more products are invalid or unavailable');
    }
    const byId = new Map(products.map((p) => [p.id, p]));

    const items = payload.items.map((item) => {
      const product = byId.get(item.productId)!;
      return {
        productId: item.productId,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        customizations: item.customizations,
      };
    });
    const subtotal = money(OrderDomain.calculateTotal(items));
    const deliveryFee = payload.delivery ? this.calculateDeliveryFee(subtotal) : 0;
    // Los precios de la carta ya incluyen IVA: no se suma aparte.
    const tax = 0;
    const baseTotal = money(subtotal + tax + deliveryFee);

    let discount = 0;
    let zardasCost = 0;
    let offer: Awaited<ReturnType<ZardasService['getOffer']>> | undefined;
    let offerNote: string | undefined;

    if (payload.offerId) {
      offer = await this.zardasService.getOffer(payload.offerId);
      if (!offer.active) throw new BadRequestException('La oferta seleccionada no está disponible.');
      const balance = await this.zardasService.getBalance(userId);
      if (offer.leagueMin && this.zardasService.getLeagueRank(balance.league) < this.zardasService.getLeagueRank(offer.leagueMin)) {
        throw new BadRequestException('No cumple la liga mínima para esta oferta');
      }
      zardasCost = offer.cost;
      if (offer.type === 'DESCUENTO_FIJO') discount = money(Math.min(offer.value, baseTotal));
      else if (offer.type === 'DESCUENTO_PORCENTAJE') discount = money(baseTotal * (Math.min(offer.value, 100) / 100));
      else offerNote = `Oferta gratis aplicada: ${offer.name}`;
    } else if (payload.redemption) {
      // 1 Zarda = 1 EUR, sin pasar del importe del pedido
      zardasCost = Math.min(payload.redemption.discountAmount, Math.floor(baseTotal));
      discount = zardasCost;
    }

    if (zardasCost > 0 && (await this.zardasService.getBalance(userId)).available < zardasCost) {
      throw new BadRequestException('Saldo de Zardas insuficiente');
    }

    const total = money(baseTotal - discount);
    if (total < MIN_ORDER) throw new BadRequestException(`El pedido mínimo es de ${MIN_ORDER} €.`);

    return { items, products: byId, subtotal, tax, deliveryFee, discount, total, zardasCost, offer, offerNote };
  }

  async create(userId: string, payload: CreateOrderDto, ip?: string) {
    await this.scheduleService.assertOpenForOrders();
    const quote = await this.quote(userId, payload);
    await this.assertOrderLimit(userId, ip);

    const quantities = new Map<string, number>();
    for (const item of quote.items) {
      quantities.set(item.productId, (quantities.get(item.productId) ?? 0) + item.quantity);
    }

    const order = await this.prisma.$transaction(async (tx) => {
      // descuento de stock condicionado: evita vender por debajo de cero
      for (const [productId, quantity] of quantities) {
        const { count } = await tx.product.updateMany({
          where: { id: productId, active: true, stock: { gte: quantity } },
          data: { stock: { decrement: quantity } },
        });
        if (!count) {
          throw new BadRequestException(`No hay suficiente stock para ${quote.products.get(productId)!.name}`);
        }
      }

      const created = await tx.order.create({
        data: {
          userId,
          subtotal: quote.subtotal,
          tax: quote.tax,
          deliveryFee: quote.deliveryFee,
          discount: quote.discount,
          total: quote.total,
          delivery: payload.delivery,
          address: payload.address,
          paymentMethod: payload.paymentMethod,
          status: OrderStatus.PENDING,
          ip,
          offerId: quote.offer?.id,
          notes: [quote.offerNote, payload.notes].filter(Boolean).join(' | ') || undefined,
          items: {
            create: quote.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              subtotal: money(item.price * item.quantity),
              customizations: item.customizations,
            })),
          },
          chat: { create: {} },
        },
        include: orderInclude,
      });

      if (quote.zardasCost > 0) {
        await this.zardasService.spend(tx, userId, quote.zardasCost, `Canje en pedido ${created.id.slice(0, 8)}`, created.id);
      }
      return created;
    });

    this.eventBus.emit('OrderCreated', { orderId: order.id, userId, total: order.total });
    return order;
  }

  async preview(userId: string, payload: PreviewOrderDto) {
    const quote = await this.quote(userId, payload);
    const { offer } = quote;
    return {
      items: quote.items,
      subtotal: quote.subtotal,
      tax: quote.tax,
      deliveryFee: quote.deliveryFee,
      discount: quote.discount,
      total: quote.total,
      delivery: payload.delivery,
      address: payload.address,
      offer: offer && {
        id: offer.id, name: offer.name, type: offer.type, value: offer.value,
        description: offer.description, cost: offer.cost, leagueMin: offer.leagueMin,
      },
      offerNote: quote.offerNote,
      redemption: payload.redemption ? { discountAmount: quote.discount } : undefined,
    };
  }

  private validateDeliveryAddress(address: string) {
    const normalized = address.toLowerCase();
    return normalized.includes('arroyomolinos') || normalized.includes('28939');
  }

  private calculateDeliveryFee(subtotal: number) {
    return subtotal < 20 ? 4.5 : 2.5;
  }

  private async assertOrderLimit(userId: string, ip?: string) {
    const count = await this.prisma.order.count({
      where: { userId, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } },
    });
    if (count >= MAX_ORDERS_PER_HOUR) {
      await this.prisma.fraudAttempt.create({ data: { userId, ip, reason: 'Límite de pedidos por hora alcanzado' } });
      throw new BadRequestException('Has alcanzado el límite de pedidos por hora. Intenta más tarde.');
    }
  }

  async getEstimate() {
    const queueLength = await this.ordersRepository.countByStatuses([
      OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING,
    ]);
    const averageDelivered = await this.ordersRepository.averageDeliveredMinutes();
    return { queueLength, estimatedMinutes: Math.max(averageDelivered, 15) + queueLength * 3, averageDelivered };
  }

  async getDashboardMetrics() {
    const pending = await this.ordersRepository.countByStatuses([OrderStatus.PENDING]);
    const preparing = await this.ordersRepository.countByStatuses([OrderStatus.PREPARING]);
    const ready = await this.ordersRepository.countByStatuses([OrderStatus.READY]);
    const deliveredToday = await this.ordersRepository.countToday();
    const averageDeliveredMinutes = await this.ordersRepository.averageDeliveredMinutes();
    return { pending, preparing, ready, deliveredToday, averageDeliveredMinutes, queueLength: pending + preparing };
  }

  findAll(user: { userId: string; role: string }) {
    return this.ordersRepository.findAllForUser(user.userId, user.role);
  }

  /** Pedidos propios, también cuando quien pregunta es admin. */
  findOwn(userId: string) {
    return this.ordersRepository.findAllForUser(userId, Role.USER);
  }

  async findOwnById(userId: string, id: string) {
    const order = await this.ordersRepository.findOneForUser(userId, id);
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async updateStatus(id: string, payload: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!order) throw new NotFoundException('Order not found');
    // Repetir el mismo estado no vuelve a dar bonificaciones
    if (order.status === payload.status) return order;
    OrderDomain.assertTransitionAllowed(order.status, payload.status);

    const cashCollected = payload.status === OrderStatus.DELIVERED && order.paymentMethod === PaymentMethod.CASH;
    let updated;
    if (payload.status === OrderStatus.CANCELLED) {
      updated = await this.prisma.$transaction(async (tx) => {
        const result = await tx.order.update({ where: { id, status: order.status }, data: { status: payload.status } });
        for (const item of order.items) {
          await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } });
        }
        await this.zardasService.refundOrder(tx, order.userId, id);
        return result;
      });
    } else {
      updated = await this.prisma.order.update({
        where: { id },
        data: { status: payload.status, ...(cashCollected && { paymentStatus: PaymentStatus.SUCCEEDED }) },
      });
    }

    this.eventBus.emit('OrderStatusChanged', {
      orderId: id, userId: order.userId, previousStatus: order.status, newStatus: payload.status,
    });

    if (payload.status === OrderStatus.READY && !order.zardasAwarded) {
      const earned = Math.floor(order.total / 5);
      if (earned > 0) {
        await this.zardasService.addZardas(order.userId, earned, `Pedido ${id.slice(0, 8)} completado`, 'ORDER_COMPLETION', id);
        await this.prisma.order.update({ where: { id }, data: { zardasAwarded: true } });
      }
    }
    if (payload.status === OrderStatus.DELIVERED) {
      this.eventBus.emit('OrderDelivered', { orderId: id, userId: order.userId });
    }
    return updated;
  }
}

import {
  BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException,
  NotImplementedException, ServiceUnavailableException,
} from '@nestjs/common';
import Stripe from 'stripe';
import { PrismaService } from '../prisma/prisma.service';
import { EventBusService } from '../common/events/event-bus.service';
import { OrderStatus, PaymentMethod, PaymentStatus, Role } from '../common/enums';
import { money, publicUserSelect } from '../common/utils';

interface Requester {
  userId: string;
  role: string;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger('PaymentsService');
  private stripe?: Stripe;

  private readonly paymentMethods = [
    { type: PaymentMethod.CARD, enabled: true, fee: 0, minAmount: 1, maxAmount: 10000 },
    { type: PaymentMethod.CASH, enabled: true, fee: 0, minAmount: 1, maxAmount: 10000 },
  ];

  constructor(private readonly prisma: PrismaService, private readonly eventBus: EventBusService) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (key) this.stripe = new Stripe(key, {} as Stripe.StripeConfig);
  }

  private get client(): Stripe {
    if (!this.stripe) throw new ServiceUnavailableException('El pago con tarjeta no está configurado');
    return this.stripe;
  }

  async getAvailablePaymentMethods(amount: number) {
    return this.paymentMethods.filter((m) => m.enabled && amount >= m.minAmount && amount <= m.maxAmount);
  }

  private async findPayableOrder(orderId: string, user: Requester) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    if (order.userId !== user.userId) throw new ForbiddenException('No tienes permiso para pagar este pedido.');
    if (order.status === OrderStatus.CANCELLED) throw new BadRequestException('El pedido está cancelado');
    if (order.paymentStatus === PaymentStatus.SUCCEEDED) throw new BadRequestException('El pedido ya está pagado');
    return order;
  }

  async createPaymentIntent(orderId: string, user: Requester) {
    const order = await this.findPayableOrder(orderId, user);
    if (order.paymentMethod !== PaymentMethod.CARD) throw new BadRequestException('El pedido no es de pago con tarjeta');

    if (order.paymentIntentId) {
      const existing = await this.client.paymentIntents.retrieve(order.paymentIntentId);
      if (existing.status !== 'canceled') return { clientSecret: existing.client_secret };
    }
    // El importe sale del pedido guardado, nunca de la petición.
    const intent = await this.client.paymentIntents.create({
      amount: Math.round(order.total * 100),
      currency: 'eur',
      metadata: { orderId: order.id },
      automatic_payment_methods: { enabled: true },
    });
    await this.prisma.order.update({ where: { id: order.id }, data: { paymentIntentId: intent.id } });
    return { clientSecret: intent.client_secret };
  }

  async processCashPayment(orderId: string, user: Requester) {
    const order = await this.findPayableOrder(orderId, user);
    if (order.paymentMethod !== PaymentMethod.CASH) throw new BadRequestException('El pedido no es de pago en efectivo');
    return { success: true, orderId: order.id, message: 'Pagarás en efectivo al recibir el pedido.' };
  }

  notImplemented(provider: string): never {
    throw new NotImplementedException(`${provider} no está disponible todavía`);
  }

  async refund(paymentIntentId: string) {
    const order = await this.prisma.order.findFirst({ where: { paymentIntentId } });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    if (order.paymentStatus !== PaymentStatus.SUCCEEDED) throw new BadRequestException('El pedido no está pagado');
    const refund = await this.client.refunds.create({ payment_intent: paymentIntentId });
    return { success: true, refundId: refund.id, status: refund.status };
  }

  async generateInvoice(orderId: string, user?: Requester) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true } }, user: { select: publicUserSelect } },
    });
    // sin `user` la llamada es interna (webhook)
    if (!order || (user && order.userId !== user.userId && user.role !== Role.ADMIN)) {
      throw new NotFoundException('Pedido no encontrado');
    }
    if (order.paymentStatus !== PaymentStatus.SUCCEEDED) {
      throw new BadRequestException('Solo se facturan pedidos pagados');
    }
    const invoiceNumber = `INV-${order.createdAt.getFullYear()}-${String(order.orderNumber).padStart(6, '0')}`;
    return this.prisma.invoice.upsert({
      where: { orderId: order.id },
      update: {},
      create: {
        orderId: order.id,
        userId: order.userId,
        invoiceNumber,
        data: {
          customerInfo: { name: order.user.name, email: order.user.email, phone: order.user.phone },
          items: order.items.map((i) => ({
            name: i.product.name, quantity: i.quantity, unitPrice: i.price, total: money(i.price * i.quantity),
          })),
          subtotal: order.subtotal,
          tax: order.tax,
          deliveryFee: order.deliveryFee,
          discount: order.discount,
          total: order.total,
          paymentMethod: order.paymentMethod,
        },
      },
    });
  }

  getInvoices(userId: string) {
    return this.prisma.invoice.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { order: { select: { id: true, total: true, status: true, createdAt: true } } },
    });
  }

  async getInvoice(id: string, user: Requester) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id } });
    if (!invoice || (invoice.userId !== user.userId && user.role !== Role.ADMIN)) {
      throw new NotFoundException('Factura no encontrada');
    }
    return invoice;
  }

  constructEvent(payload: Buffer | string, signature: string, webhookSecret: string) {
    const client = this.client;
    try {
      return client.webhooks.constructEvent(payload, signature, webhookSecret);
    } catch {
      throw new BadRequestException('Invalid Stripe webhook signature');
    }
  }

  async handleWebhook(event: Stripe.Event) {
    this.logger.log(`Processing webhook event: ${event.type}`);
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSuccess(event.data.object as Stripe.PaymentIntent);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailure(event.data.object as Stripe.PaymentIntent);
        break;
      case 'charge.refunded':
        await this.handleRefund(event.data.object as Stripe.Charge);
        break;
      default:
        this.logger.log(`Unhandled event type: ${event.type}`);
    }
    return { received: true };
  }

  private async handlePaymentSuccess(intent: Stripe.PaymentIntent) {
    const orderId = intent.metadata?.orderId;
    if (!orderId) return;
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.paymentStatus === PaymentStatus.SUCCEEDED) return; // reintentos de Stripe
    if (intent.amount !== undefined && intent.amount !== Math.round(order.total * 100)) {
      this.logger.error(`Importe distinto al del pedido ${orderId}; no se confirma`);
      return;
    }

    const updated = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: PaymentStatus.SUCCEEDED,
        status: order.status === OrderStatus.PENDING ? OrderStatus.CONFIRMED : order.status,
      },
    });
    try {
      await this.generateInvoice(orderId);
    } catch {
      this.logger.error(`No se pudo generar la factura del pedido ${orderId}`);
    }
    this.eventBus.emit('OrderStatusChanged', {
      orderId: updated.id, previousStatus: order.status, newStatus: updated.status,
      ...(order.userId && { userId: order.userId }),
    });
  }

  private async handlePaymentFailure(intent: Stripe.PaymentIntent) {
    const orderId = intent.metadata?.orderId;
    if (!orderId) return;
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.paymentStatus === PaymentStatus.SUCCEEDED) return;
    await this.prisma.order.update({ where: { id: orderId }, data: { paymentStatus: PaymentStatus.FAILED } });
    this.eventBus.emit('PaymentFailed', { orderId, userId: order.userId });
  }

  private async handleRefund(charge: Stripe.Charge) {
    const orderId = charge.metadata?.orderId;
    if (!orderId || charge.refunded === false) return; // reembolso parcial
    await this.prisma.order.update({ where: { id: orderId }, data: { paymentStatus: PaymentStatus.REFUNDED } });
    this.eventBus.emit('PaymentRefunded', { orderId });
  }

  async getPaymentStats(startDate?: Date, endDate?: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        paymentStatus: PaymentStatus.SUCCEEDED,
        ...(startDate && endDate && { createdAt: { gte: startDate, lte: endDate } }),
      },
      select: { total: true, paymentMethod: true },
    });
    const totalRevenue = money(orders.reduce((sum, o) => sum + o.total, 0));
    const paymentMethodStats: Record<string, number> = {};
    for (const o of orders) paymentMethodStats[o.paymentMethod] = (paymentMethodStats[o.paymentMethod] || 0) + 1;
    return {
      totalOrders: orders.length,
      totalRevenue,
      averageOrderValue: orders.length ? money(totalRevenue / orders.length) : 0,
      paymentMethodStats,
      period: { startDate, endDate },
    };
  }
}

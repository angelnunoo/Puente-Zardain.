import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NotificationsGateway } from './notifications.gateway';
import { EventBusService } from '../common/events/event-bus.service';

export type NotificationType = 'info' | 'warning' | 'error' | 'success';

@Injectable()
export class NotificationsService implements OnModuleInit {
  constructor(private readonly gateway: NotificationsGateway, private readonly eventBus: EventBusService) {}

  onModuleInit() {
    this.eventBus.on('OrderStatusChanged', (p: any) => {
      if (p.userId) this.sendOrderUpdate(p.orderId, p.newStatus, undefined, p.userId);
    });
    this.eventBus.on('PaymentFailed', (p: any) => {
      this.sendBroadcast('error', 'Pago fallido', 'No se pudo procesar tu pago. Prueba con otro método.', [p.userId]);
    });
  }

  private build(type: string, title: string, message: string) {
    return { id: randomUUID(), type, title, message, timestamp: new Date() };
  }

  sendOrderUpdate(orderId: string, status: string, message?: string, targetUserId?: string) {
    const payload = { orderId, status, message: message || `Tu pedido está ${status}`, timestamp: new Date() };
    if (targetUserId) this.gateway.sendToUser(targetUserId, 'order_updated', payload);
    return { success: true };
  }

  sendKitchenStatusUpdate(status: string, message?: string) {
    this.gateway.broadcast('kitchen_status_changed', { status, message, timestamp: new Date() });
    return { success: true };
  }

  sendLowStockAlert(productId: string, productName: string, stock: number) {
    if (stock <= 5) {
      this.gateway.sendToAdmins('low_stock_alert', {
        productId, productName, stock, message: `Últimas ${stock} unidades de ${productName}`, timestamp: new Date(),
      });
    }
    return { success: true };
  }

  sendBroadcast(type: NotificationType, title: string, message: string, targetUsers?: string[]) {
    const notification = this.build(type, title, message);
    if (targetUsers?.length) targetUsers.forEach((id) => this.gateway.sendToUser(id, 'notification', notification));
    else this.gateway.broadcast('notification', notification);
    return { success: true };
  }

  sendToAdmins(type: NotificationType, title: string, message: string) {
    this.gateway.sendToAdmins('notification', this.build(type, title, message));
  }
}

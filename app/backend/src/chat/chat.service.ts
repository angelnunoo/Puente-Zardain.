import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../common/decorators/auth.decorators';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  /** Solo el dueño del pedido o un admin. Responde 404 para no revelar pedidos ajenos. */
  async getChatFor(orderId: string, user: AuthUser) {
    const chat = await this.prisma.chat.findUnique({
      where: { orderId },
      include: { order: { select: { userId: true } } },
    });
    if (!chat || (user.role !== 'ADMIN' && chat.order.userId !== user.userId)) {
      throw new NotFoundException('Chat no encontrado');
    }
    return chat;
  }

  async saveMessage(orderId: string, content: string, user: AuthUser) {
    const chat = await this.getChatFor(orderId, user);
    return this.prisma.message.create({
      data: { chatId: chat.id, sender: user.role === 'ADMIN' ? 'Restaurante' : 'Cliente', content },
    });
  }

  async getMessages(orderId: string, user: AuthUser) {
    const chat = await this.getChatFor(orderId, user);
    return this.prisma.message.findMany({ where: { chatId: chat.id }, orderBy: { createdAt: 'asc' } });
  }

  getQuickReplies() {
    return [
      'Tu pedido está en preparación.',
      'Tu pedido sale en 5 minutos.',
      'Nos vemos pronto en el restaurante.',
      'Gracias por tu preferencia.',
    ];
  }
}

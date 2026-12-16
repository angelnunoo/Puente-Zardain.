import { Body, Controller, ForbiddenException, Get, Param, Post, Req } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { Roles } from '../common/guards/roles.decorator';
import { Public } from '../common/decorators/auth.decorators';
import { Role } from '../common/enums';
import { BroadcastDto, KitchenStatusUpdateDto, LowStockDto, OrderUpdateDto } from './dto';

@Controller('notifications')
export class NotificationsController {
  constructor(private notificationsService: NotificationsService) {}

  @Roles(Role.ADMIN)
  @Post('broadcast')
  sendBroadcast(@Body() body: BroadcastDto) {
    return this.notificationsService.sendBroadcast(body.type, body.title, body.message, body.targetUsers);
  }

  @Roles(Role.ADMIN)
  @Post('order-update')
  sendOrderUpdate(@Body() body: OrderUpdateDto) {
    return this.notificationsService.sendOrderUpdate(body.orderId, body.status, body.message, body.targetUserId);
  }

  @Roles(Role.ADMIN)
  @Post('kitchen-status')
  sendKitchenStatusUpdate(@Body() body: KitchenStatusUpdateDto) {
    return this.notificationsService.sendKitchenStatusUpdate(body.status, body.message);
  }

  @Roles(Role.ADMIN)
  @Post('low-stock')
  sendLowStockAlert(@Body() body: LowStockDto) {
    return this.notificationsService.sendLowStockAlert(body.productId, body.productName, body.stock);
  }

  @Public()
  @Get('banner')
  getBanner() {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();
    
    // Lógica para determinar si mostrar banner y qué mensaje
    let message = '';
    let type: 'info' | 'warning' | 'error' | 'success' = 'info';
    let enabled = false;
    
    // Banner especial durante horas pico
    const isPeakHour = (currentHour >= 13 && currentHour <= 15) || (currentHour >= 20 && currentHour <= 22);
    const isWeekend = currentDay === 0 || currentDay === 6;
    
    if (isPeakHour && isWeekend) {
      enabled = true;
      message = '🔥 Fin de semana muy concurrido! Los pedidos pueden tardar un poco más de lo normal';
      type = 'warning';
    } else if (isPeakHour) {
      enabled = true;
      message = '⏰ Hora pico! Estamos cocinando con todo nuestro amor';
      type = 'info';
    } else if (currentHour >= 23 || currentHour <= 6) {
      enabled = false; // No mostrar banner de noche
    } else {
      // Mensaje motivacional aleatorio durante horas normales
      const messages = [
        '🍳 ¡Cocinando con el corazón!',
        '👨‍🍳 El chef está creativo hoy',
        '🌟 Ingredientes frescos del mercado',
        '💕 Hecho con amor para ti'
      ];
      message = messages[Math.floor(Math.random() * messages.length)];
      type = 'success';
      enabled = Math.random() > 0.3; // 70% de probabilidad de mostrar
    }
    
    return {
      message,
      type,
      enabled
    };
  }

  @Get('history/:userId')
  getNotificationHistory(@Param('userId') userId: string, @Req() req: any) {
    if (userId !== req.user.userId && req.user.role !== Role.ADMIN) throw new ForbiddenException();
    return { message: 'Notification history endpoint - to be implemented' };
  }
}

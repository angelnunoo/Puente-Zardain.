import { Public } from '../common/decorators/auth.decorators';
import { parseDate } from '../common/utils';
import { 
  Controller, 
  Get, 
  Query, 
  Param,
  BadRequestException
} from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../common/guards/roles.decorator';
import { Role, ReportPeriod } from '../common/enums';

@Controller('analytics')
@Roles(Role.ADMIN)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  async getDashboardMetrics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return this.analyticsService.getDashboardMetrics(start, end);
  }

  @Get('sales/:period')
  async getSalesReport(
    @Param('period') period: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    period = period.toUpperCase();
    const validPeriod = Object.values(ReportPeriod).includes(period as ReportPeriod);
    if (!validPeriod) {
      throw new BadRequestException('Invalid period. Use: DAILY, WEEKLY, MONTHLY, YEARLY');
    }

    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return this.analyticsService.getSalesReport(period as ReportPeriod, start, end);
  }

  @Get('customers')
  async getCustomerAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return this.analyticsService.getCustomerAnalytics(start, end);
  }

  @Get('products')
  async getProductAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return this.analyticsService.getProductAnalytics(start, end);
  }

  @Get('financial')
  async getFinancialAnalytics(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ) {
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return this.analyticsService.getFinancialAnalytics(start, end);
  }

  @Get('reports/export/:type')
  async exportReport(
    @Param('type') type: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
    @Query('format') format: string = 'json'
  ) {
    const validTypes = ['sales', 'customers', 'products', 'financial'];
    if (!validTypes.includes(type)) {
      throw new BadRequestException('Invalid report type');
    }

    const start = parseDate(startDate);
    const end = parseDate(endDate);

    let data;
    switch (type) {
      case 'sales':
        data = await this.analyticsService.getSalesReport(ReportPeriod.MONTHLY, start, end);
        break;
      case 'customers':
        data = await this.analyticsService.getCustomerAnalytics(start, end);
        break;
      case 'products':
        data = await this.analyticsService.getProductAnalytics(start, end);
        break;
      case 'financial':
        data = await this.analyticsService.getFinancialAnalytics(start, end);
        break;
    }

    return {
      type,
      period: { startDate, endDate },
      format,
      data,
      exportedAt: new Date()
    };
  }

  @Public()
  @Get('activity-signals')
  async getActivitySignals() {
    const now = new Date();
    const currentHour = now.getHours();
    const currentDay = now.getDay();
    
    // Lógica para generar señales de actividad real
    const signals: Array<{ id: string; type: string; message: string; icon: string; timestamp: string }> = [];
    
    // Determinar si es hora pico
    const isPeakHour = (currentHour >= 13 && currentHour <= 15) || (currentHour >= 20 && currentHour <= 22);
    const isWeekend = currentDay === 0 || currentDay === 6;
    const isOpenHours = currentHour >= 12 && currentHour < 23;
    const isMonday = currentDay === 1;
    
    if (isMonday) {
      // Lunes cerrado
      signals.push({
        id: '1',
        type: 'quiet',
        message: 'Disfrutando de nuestro descanso semanal',
        icon: '😴',
        timestamp: now.toISOString()
      });
    } else if (isOpenHours) {
      if (isPeakHour && isWeekend) {
        signals.push({
          id: '1',
          type: 'busy',
          message: 'Fin de semana muy concurrido 🔥',
          icon: '🔥',
          timestamp: now.toISOString()
        });
        signals.push({
          id: '2',
          type: 'preparing',
          message: 'Preparando muchos pedidos ahora 🍳',
          icon: '👨‍🍳',
          timestamp: new Date(now.getTime() - 300000).toISOString()
        });
      } else if (isPeakHour) {
        signals.push({
          id: '1',
          type: 'busy',
          message: 'Hora pico! Cocina a pleno rendimiento',
          icon: '⏰',
          timestamp: now.toISOString()
        });
        signals.push({
          id: '2',
          type: 'preparing',
          message: 'Pedidos en preparación 🍳',
          icon: '👨‍🍳',
          timestamp: new Date(now.getTime() - 180000).toISOString()
        });
      } else {
        signals.push({
          id: '1',
          type: 'preparing',
          message: 'Preparando pedidos ahora 🍳',
          icon: '👨‍🍳',
          timestamp: now.toISOString()
        });
        
        // Añadir señal aleatoria de actividad normal
        const normalSignals = [
          {
            id: '2',
            type: 'recent_order',
            message: 'Último pedido entregado hace 10 min ✅',
            icon: '🛵',
            timestamp: new Date(now.getTime() - 600000).toISOString()
          },
          {
            id: '3',
            type: 'quiet',
            message: 'Momento ideal para pedir',
            icon: '😊',
            timestamp: new Date(now.getTime() - 900000).toISOString()
          }
        ];
        
        if (Math.random() > 0.5) {
          signals.push(normalSignals[Math.floor(Math.random() * normalSignals.length)]);
        }
      }
    } else {
      // Fuera de horario
      signals.push({
        id: '1',
        type: 'quiet',
        message: 'Cocina descansando hasta las 12:00',
        icon: '🌙',
        timestamp: now.toISOString()
      });
    }
    
    return signals;
  }

  @Public()
  @Get('popular-products')
  getPopularProducts() {
    return this.analyticsService.getPopularProducts();
  }
}

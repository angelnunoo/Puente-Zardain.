import { ScheduleWindow, SpecialSchedule } from '@prisma/client';
import { IRestaurantHours } from './types';
import { CreateScheduleWindowDto } from './dto/window.dto';
import { CreateSpecialScheduleDto } from './dto/special.dto';
/**
 * SCHEDULE SERVICE
 * Servicios para gestión de horarios (CRUD)
 * La lógica de validación y estado está en RestaurantService
 */

import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ScheduleRepository } from './schedule.repository';
import { RestaurantService } from './restaurant.service';
import { ScheduleDomain } from './domain/schedule.domain';

@Injectable()
export class ScheduleService {
  private readonly logger = new Logger('ScheduleService');

  constructor(
    private readonly scheduleRepository: ScheduleRepository,
    private readonly restaurantService: RestaurantService,
  ) {}

  // ==================== CONSULTAS PÚBLICAS ====================

  /**
   * Obtiene horarios públicos del restaurante para cliente
   */
  async getPublicSchedule(): Promise<IRestaurantHours> {
    return this.restaurantService.getRestaurantHours();
  }

  /**
   * Obtiene horarios para admin (con más detalles)
   */
  async getAdminSchedule(): Promise<{
    regular: ScheduleWindow[];
    special: SpecialSchedule[];
    currentStatus: any;
  }> {
    const [regular, special] = await Promise.all([
      this.scheduleRepository.findAllRegularSchedules(),
      this.scheduleRepository.findAllSpecialSchedules(),
    ]);

    const currentStatus = await this.restaurantService.getCurrentStatus();

    return {
      regular,
      special,
      currentStatus,
    };
  }

  // ==================== GESTIÓN DE HORARIOS REGULARES ====================

  /**
   * Crea un nuevo horario regular
   */
  async createWindow(dto: CreateScheduleWindowDto): Promise<ScheduleWindow> {
    ScheduleDomain.validateWindow(dto);
    return this.scheduleRepository.createScheduleWindow(dto);
  }

  /**
   * Actualiza un horario regular
   */
  async updateWindow(id: string, dto: Partial<CreateScheduleWindowDto>): Promise<ScheduleWindow> {
    ScheduleDomain.validateWindow(dto);
    return this.scheduleRepository.updateScheduleWindow(id, dto);
  }

  /**
   * Elimina un horario regular
   */
  async deleteWindow(id: string): Promise<ScheduleWindow> {
    return this.scheduleRepository.deleteScheduleWindow(id);
  }

  // ==================== GESTIÓN DE HORARIOS ESPECIALES ====================

  /**
   * Crea un nuevo horario especial (festivo, evento, cierre especial, etc.)
   */
  async createSpecial(dto: CreateSpecialScheduleDto): Promise<SpecialSchedule> {
    ScheduleDomain.validateSpecialSchedule(dto);
    return this.scheduleRepository.createSpecialSchedule(dto);
  }

  /**
   * Actualiza un horario especial
   */
  async updateSpecial(
    id: string,
    dto: Partial<CreateSpecialScheduleDto>,
  ): Promise<SpecialSchedule> {
    ScheduleDomain.validateSpecialSchedule(dto);
    return this.scheduleRepository.updateSpecialSchedule(id, dto);
  }

  /**
   * Elimina un horario especial
   */
  async deleteSpecial(id: string): Promise<SpecialSchedule> {
    return this.scheduleRepository.deleteSpecialSchedule(id);
  }

  /**
   * Verifica que el restaurante esté abierto para pedidos
   */
  async assertOpenForOrders(): Promise<IRestaurantHours> {
    const schedule = await this.getPublicSchedule();
    if (!schedule.isOpenNow) {
      const reason = schedule.nextOpenTime
        ? `Cerrado. Próxima apertura: ${schedule.nextOpenTime.toLocaleString('es-ES')}`
        : 'Restaurante cerrado';
      throw new BadRequestException(`No se pueden crear pedidos ahora: ${reason}`);
    }
    return schedule;
  }
}

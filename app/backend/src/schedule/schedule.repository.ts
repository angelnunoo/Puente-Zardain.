import { ScheduleWindow, SpecialSchedule } from '@prisma/client';
import { CreateScheduleWindowDto } from './dto/window.dto';
import { CreateSpecialScheduleDto } from './dto/special.dto';
/**
 * SCHEDULE REPOSITORY
 * Acceso a datos de horarios desde la base de datos
 */

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ScheduleRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ==================== HORARIOS REGULARES ====================

  async findAllRegularSchedules(): Promise<ScheduleWindow[]> {
    return this.prisma.scheduleWindow.findMany({
      orderBy: [{ dayOfWeek: 'asc' }, { shift: 'asc' }],
    });
  }

  async findByDayAndShift(dayOfWeek: number, shift: number): Promise<ScheduleWindow | null> {
    return this.prisma.scheduleWindow.findFirst({
      where: { dayOfWeek, shift },
    });
  }

  async createScheduleWindow(data: CreateScheduleWindowDto): Promise<ScheduleWindow> {
    return this.prisma.scheduleWindow.create({
      data: {
        dayOfWeek: data.dayOfWeek,
        shift: data.shift,
        openTime: data.openTime,
        closeTime: data.closeTime,
        active: data.active,
        note: data.note,
      },
    });
  }

  async updateScheduleWindow(
    id: string,
    data: Partial<CreateScheduleWindowDto>,
  ): Promise<ScheduleWindow> {
    return this.prisma.scheduleWindow.update({
      where: { id },
      data: {
        dayOfWeek: data.dayOfWeek,
        shift: data.shift,
        openTime: data.openTime,
        closeTime: data.closeTime,
        active: data.active,
        note: data.note,
      },
    });
  }

  async deleteScheduleWindow(id: string): Promise<ScheduleWindow> {
    return this.prisma.scheduleWindow.delete({
      where: { id },
    });
  }

  // ==================== HORARIOS ESPECIALES ====================

  async findAllSpecialSchedules(): Promise<SpecialSchedule[]> {
    return this.prisma.specialSchedule.findMany({
      orderBy: { date: 'asc' },
    });
  }

  async findSpecialScheduleByDate(date: Date): Promise<SpecialSchedule | null> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return this.prisma.specialSchedule.findFirst({
      where: {
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
    });
  }

  async findUpcomingSpecialSchedules(days: number = 30): Promise<SpecialSchedule[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + days);

    return this.prisma.specialSchedule.findMany({
      where: {
        date: {
          gte: today,
          lte: futureDate,
        },
      },
      orderBy: { date: 'asc' },
    });
  }

  async createSpecialSchedule(data: CreateSpecialScheduleDto): Promise<SpecialSchedule> {
    const date = new Date(data.date);
    date.setHours(0, 0, 0, 0);

    return this.prisma.specialSchedule.create({
      data: {
        date,
        openTime: data.openTime,
        closeTime: data.closeTime,
        isClosed: data.isClosed,
        note: data.note,
      },
    });
  }

  async updateSpecialSchedule(
    id: string,
    data: Partial<CreateSpecialScheduleDto>,
  ): Promise<SpecialSchedule> {
    const updateData: any = {};
    if (data.date) {
      const date = new Date(data.date);
      date.setHours(0, 0, 0, 0);
      updateData.date = date;
    }
    if (data.openTime) updateData.openTime = data.openTime;
    if (data.closeTime) updateData.closeTime = data.closeTime;
    if (data.isClosed !== undefined) updateData.isClosed = data.isClosed;
    if (data.isClosed) {
      updateData.openTime = null;
      updateData.closeTime = null;
    }
    if (data.note) updateData.note = data.note;

    return this.prisma.specialSchedule.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteSpecialSchedule(id: string): Promise<SpecialSchedule> {
    return this.prisma.specialSchedule.delete({
      where: { id },
    });
  }
}

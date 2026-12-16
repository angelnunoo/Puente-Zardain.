import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AuthUser } from '../common/decorators/auth.decorators';
import { publicUserSelect } from '../common/utils';
import { CreateIncidentDto, IncidentResponseDto } from './dto';

const summary = {
  user: { select: publicUserSelect },
  order: { select: { id: true, total: true, status: true, createdAt: true } },
} as const;

@Injectable()
export class IncidentsService {
  constructor(private readonly prisma: PrismaService, private readonly notifications: NotificationsService) {}

  async createIncident(userId: string, data: CreateIncidentDto) {
    const order = await this.prisma.order.findFirst({ where: { id: data.orderId, userId } });
    if (!order) throw new NotFoundException('Pedido no encontrado');
    const incident = await this.prisma.incidence.create({
      data: {
        userId,
        orderId: data.orderId,
        type: data.type,
        description: data.description,
        attachments: data.attachments ?? [],
      },
      include: summary,
    });
    this.notifications.sendToAdmins('warning', `Nueva incidencia: ${data.type}`, data.description);
    return incident;
  }

  async getIncidents(filters: { status?: string; type?: string; priority?: string; userId?: string }, page: number, limit: number) {
    const where: Prisma.IncidenceWhereInput = {
      ...(filters.userId && { userId: filters.userId }),
      ...(filters.status && { status: filters.status }),
      ...(filters.type && { type: filters.type }),
      ...(filters.priority && { priority: filters.priority }),
    };
    const [incidents, total] = await Promise.all([
      this.prisma.incidence.findMany({
        where, include: summary, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit,
      }),
      this.prisma.incidence.count({ where }),
    ]);
    return { incidents, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async getIncidentById(id: string, user: AuthUser) {
    const isAdmin = user.role === 'ADMIN';
    const incident = await this.prisma.incidence.findFirst({
      where: { id, ...(!isAdmin && { userId: user.userId }) },
      include: {
        ...summary,
        responses: { where: isAdmin ? {} : { isInternal: false }, orderBy: { createdAt: 'asc' } },
      },
    });
    if (!incident) throw new NotFoundException('Incidencia no encontrada');
    if (isAdmin) return incident;
    const { adminNotes, escalationReason, ...visible } = incident;
    return visible;
  }

  private notifyOwner(userId: string, message: string) {
    this.notifications.sendBroadcast('info', 'Tu incidencia', message, [userId]);
  }

  async updateIncidentStatus(id: string, status: string, adminId: string, adminNotes?: string) {
    const done = status === 'RESOLVED' || status === 'CLOSED';
    const incident = await this.prisma.incidence.update({
      where: { id },
      data: {
        status,
        adminNotes,
        resolved: done,
        resolvedAt: done ? new Date() : null,
        resolvedBy: done ? adminId : null,
      },
      include: summary,
    });
    this.notifyOwner(incident.userId, 'Tu incidencia ha cambiado de estado');
    return incident;
  }

  async addIncidentResponse(id: string, response: IncidentResponseDto) {
    const incident = await this.prisma.incidence.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
        responses: {
          create: {
            message: response.message,
            isInternal: response.isInternal ?? false,
            attachments: response.attachments ?? [],
          },
        },
      },
      include: { ...summary, responses: true },
    });
    if (!response.isInternal) this.notifyOwner(incident.userId, 'Hay una nueva respuesta en tu incidencia');
    return incident;
  }

  async getIncidentStats(startDate?: Date, endDate?: Date) {
    const rows = await this.prisma.incidence.findMany({
      where: { createdAt: { ...(startDate && { gte: startDate }), ...(endDate && { lte: endDate }) } },
      select: { type: true, status: true, priority: true, createdAt: true, resolvedAt: true },
    });
    const count = (key: 'type' | 'status' | 'priority') => {
      const map = new Map<string, number>();
      rows.forEach((r) => map.set(r[key], (map.get(r[key]) ?? 0) + 1));
      return [...map].map(([value, n]) => ({ [key]: value, count: n }));
    };
    const resolved = rows.filter((r) => r.resolvedAt);
    const hours = resolved.length
      ? Math.floor(resolved.reduce((s, r) => s + (r.resolvedAt!.getTime() - r.createdAt.getTime()), 0) / resolved.length / 3_600_000)
      : null;
    return {
      totalIncidents: rows.length,
      incidentsByType: count('type'),
      incidentsByStatus: count('status'),
      incidentsByPriority: count('priority'),
      averageResolutionTime: hours === null ? null : hours >= 24 ? `${Math.floor(hours / 24)} días ${hours % 24} horas` : `${hours} horas`,
    };
  }

  async escalateIncident(id: string, reason: string) {
    const incident = await this.prisma.incidence.update({
      where: { id },
      data: { priority: 'URGENT', status: 'ESCALATED', escalationReason: reason, escalatedAt: new Date() },
      include: summary,
    });
    this.notifications.sendToAdmins('error', 'Incidencia escalada', `Incidencia ${id}: ${reason}`);
    return incident;
  }

  autoCloseInactiveIncidents(hoursInactive = 72) {
    return this.prisma.incidence.updateMany({
      where: { status: 'OPEN', updatedAt: { lt: new Date(Date.now() - hoursInactive * 3_600_000) } },
      data: { status: 'CLOSED', adminNotes: 'Cerrado automáticamente por inactividad', resolved: true, resolvedAt: new Date() },
    });
  }
}

import { Body, Controller, Get, Param, Post, Put, Query, Req } from '@nestjs/common';
import { IncidentsService } from './incidents.service';
import { Roles } from '../common/guards/roles.decorator';
import { Role } from '../common/enums';
import { parseDate, parsePositiveInt } from '../common/utils';
import { AutoCloseDto, CreateIncidentDto, EscalateDto, IncidentResponseDto, UpdateIncidentStatusDto } from './dto';

@Controller('incidents')
export class IncidentsController {
  constructor(private readonly incidentsService: IncidentsService) {}

  @Post()
  createIncident(@Body() data: CreateIncidentDto, @Req() req: any) {
    return this.incidentsService.createIncident(req.user.userId, data);
  }

  @Roles(Role.ADMIN)
  @Get()
  getIncidents(
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('priority') priority?: string,
    @Query('userId') userId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.incidentsService.getIncidents(
      { status, type, priority, userId },
      parsePositiveInt(page, 1, 10000),
      parsePositiveInt(limit, 20),
    );
  }

  // antes que ':id' para que no quede tapada
  @Roles(Role.ADMIN)
  @Get('stats')
  getIncidentStats(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.incidentsService.getIncidentStats(parseDate(startDate), parseDate(endDate));
  }

  @Get(':id')
  getIncidentById(@Param('id') id: string, @Req() req: any) {
    return this.incidentsService.getIncidentById(id, req.user);
  }

  @Roles(Role.ADMIN)
  @Put(':id/status')
  updateIncidentStatus(@Param('id') id: string, @Body() data: UpdateIncidentStatusDto, @Req() req: any) {
    return this.incidentsService.updateIncidentStatus(id, data.status, req.user.userId, data.adminNotes);
  }

  @Roles(Role.ADMIN)
  @Post(':id/response')
  addIncidentResponse(@Param('id') id: string, @Body() data: IncidentResponseDto) {
    return this.incidentsService.addIncidentResponse(id, data);
  }

  @Roles(Role.ADMIN)
  @Put(':id/escalate')
  escalateIncident(@Param('id') id: string, @Body() data: EscalateDto) {
    return this.incidentsService.escalateIncident(id, data.reason);
  }

  @Roles(Role.ADMIN)
  @Post('auto-close')
  autoCloseInactiveIncidents(@Body() data: AutoCloseDto) {
    return this.incidentsService.autoCloseInactiveIncidents(data.hoursInactive);
  }
}

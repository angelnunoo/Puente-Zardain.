import { Public } from '../common/decorators/auth.decorators';
import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { Roles } from '../common/guards/roles.decorator';
import { Role } from '../common/enums';
import { CreateScheduleWindowDto, UpdateScheduleWindowDto } from './dto/window.dto';
import { CreateSpecialScheduleDto, UpdateSpecialScheduleDto } from './dto/special.dto';

@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Public()
  @Get('public')
  async getPublicSchedule() {
    const hours = await this.scheduleService.getPublicSchedule();
    return {
      ...hours,
      windows: hours.regular,
      specials: hours.special,
      status: {
        open: hours.isOpenNow,
        reason: hours.isOpenNow ? 'Abierto' : 'Cerrado',
        nextOpen: hours.nextOpenTime ?? null,
      },
    };
  }
  @Roles(Role.ADMIN)
  @Get('admin')
  async getAdminSchedule() {
    const data = await this.scheduleService.getAdminSchedule();
    return { ...data, windows: data.regular, specials: data.special };
  }
  @Roles(Role.ADMIN)
  @Post('window')
  createWindow(@Body() payload: CreateScheduleWindowDto) {
    return this.scheduleService.createWindow(payload);
  }
  @Roles(Role.ADMIN)
  @Put('window/:id')
  updateWindow(@Param('id') id: string, @Body() payload: UpdateScheduleWindowDto) {
    return this.scheduleService.updateWindow(id, payload);
  }
  @Roles(Role.ADMIN)
  @Delete('window/:id')
  deleteWindow(@Param('id') id: string) {
    return this.scheduleService.deleteWindow(id);
  }
  @Roles(Role.ADMIN)
  @Post('special')
  createSpecial(@Body() payload: CreateSpecialScheduleDto) {
    return this.scheduleService.createSpecial(payload);
  }
  @Roles(Role.ADMIN)
  @Put('special/:id')
  updateSpecial(@Param('id') id: string, @Body() payload: UpdateSpecialScheduleDto) {
    return this.scheduleService.updateSpecial(id, payload);
  }
  @Roles(Role.ADMIN)
  @Delete('special/:id')
  deleteSpecial(@Param('id') id: string) {
    return this.scheduleService.deleteSpecial(id);
  }
}

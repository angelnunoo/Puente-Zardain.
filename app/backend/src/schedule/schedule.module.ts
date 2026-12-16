import { Module } from '@nestjs/common';
import { ScheduleService } from './schedule.service';
import { ScheduleController } from './schedule.controller';
import { ScheduleRepository } from './schedule.repository';
import { RestaurantService } from './restaurant.service';

@Module({
  providers: [ScheduleService, ScheduleRepository, RestaurantService],
  controllers: [ScheduleController],
  exports: [ScheduleService],
})
export class ScheduleModule {}

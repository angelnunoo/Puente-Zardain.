import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrdersRepository } from './orders.repository';
import { ScheduleModule } from '../schedule/schedule.module';
import { ZardasModule } from '../zardas/zardas.module';

@Module({
  imports: [ScheduleModule, ZardasModule],
  providers: [OrdersService, OrdersRepository],
  controllers: [OrdersController],
  exports: [OrdersService],
})
export class OrdersModule {}

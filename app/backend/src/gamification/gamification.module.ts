import { Module } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { GamificationController } from './gamification.controller';
import { ZardasModule } from '../zardas/zardas.module';

@Module({
  imports: [ZardasModule],
  controllers: [GamificationController],
  providers: [GamificationService],
})
export class GamificationModule {}

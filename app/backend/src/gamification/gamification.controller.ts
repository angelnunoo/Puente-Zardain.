import { Body, Controller, Get, Post, Query, Req } from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { Roles } from '../common/guards/roles.decorator';
import { Role } from '../common/enums';
import { parsePositiveInt } from '../common/utils';
import { AwardDto, OrderRewardDto, RedeemDto, ReferralRewardDto, ReviewRewardDto } from './dto';

@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('balance')
  getUserBalance(@Req() req: any) {
    return this.gamificationService.getUserBalance(req.user.userId);
  }

  @Get('leaderboard')
  getLeaderboard(@Query('limit') limit?: string) {
    return this.gamificationService.getLeaderboard(parsePositiveInt(limit, 50));
  }

  @Get('rewards')
  getUserRewards(@Req() req: any) {
    return this.gamificationService.getUserRewards(req.user.userId);
  }

  @Roles(Role.ADMIN)
  @Post('award')
  awardZardas(@Body() data: AwardDto) {
    return this.gamificationService.awardZardas(data.userId, data.amount, data.reason, data.source);
  }

  @Post('redeem')
  redeemZardas(@Req() req: any, @Body() data: RedeemDto) {
    return this.gamificationService.redeemZardas(req.user.userId, data.amount, data.reason);
  }

  @Post('daily-login')
  processDailyLogin(@Req() req: any) {
    return this.gamificationService.processDailyLogin(req.user.userId);
  }

  @Post('birthday-reward')
  processBirthdayReward() {
    return this.gamificationService.processBirthdayReward();
  }

  @Roles(Role.ADMIN)
  @Post('order-reward')
  processOrderReward(@Body() data: OrderRewardDto) {
    return this.gamificationService.processOrderRewards(data.userId, data.orderTotal);
  }

  @Roles(Role.ADMIN)
  @Post('review-reward')
  processReviewReward(@Body() data: ReviewRewardDto) {
    return this.gamificationService.processReviewReward(data.userId, data.reviewId);
  }

  @Roles(Role.ADMIN)
  @Post('referral-reward')
  processReferralReward(@Body() data: ReferralRewardDto) {
    return this.gamificationService.processReferralReward(data.referrerId, data.referredId);
  }
}

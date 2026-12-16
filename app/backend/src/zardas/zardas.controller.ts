import { Body, Controller, ForbiddenException, Get, Param, Post, Req } from '@nestjs/common';
import { ZardasService } from './zardas.service';
import { Roles } from '../common/guards/roles.decorator';
import { Role } from '../common/enums';
import { AuthUser } from '../common/decorators/auth.decorators';
import { AdjustZardasDto, RedeemZardasDto } from './dto';

@Controller('zardas')
export class ZardasController {
  constructor(private zardasService: ZardasService) {}

  /** La URL conserva el :userId, pero solo se admite el propio (o cualquiera para un admin). */
  private assertSelf(userId: string, user: AuthUser) {
    if (userId !== user.userId && user.role !== Role.ADMIN) throw new ForbiddenException();
    return userId;
  }

  @Get(':userId/balance')
  getBalance(@Param('userId') userId: string, @Req() req: any) {
    return this.zardasService.getBalance(this.assertSelf(userId, req.user));
  }

  @Get(':userId/history')
  getHistory(@Param('userId') userId: string, @Req() req: any) {
    return this.zardasService.getHistory(this.assertSelf(userId, req.user));
  }

  @Post(':userId/redeem')
  redeemZardas(@Param('userId') userId: string, @Body() body: RedeemZardasDto, @Req() req: any) {
    if (userId !== req.user.userId) throw new ForbiddenException();
    return this.zardasService.redeemZardas(userId, body.discountAmount, body.reason);
  }

  @Roles(Role.ADMIN)
  @Post(':userId/adjust')
  adjustZardas(@Param('userId') userId: string, @Body() body: AdjustZardasDto, @Req() req: any) {
    return this.zardasService.adjustZardas(userId, body.amount, body.reason, req.user.userId);
  }
}

import { Body, Controller, Get, Param, Post, Put, Req } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { Roles } from '../common/guards/roles.decorator';
import { Public } from '../common/decorators/auth.decorators';
import { Role } from '../common/enums';
import { CreateReviewDto, HideReviewDto, RespondReviewDto } from './dto';

@Controller('reviews')
export class ReviewsController {
  constructor(private reviewsService: ReviewsService) {}

  @Post()
  create(@Body() body: CreateReviewDto, @Req() req: any) {
    return this.reviewsService.create(req.user.userId, body);
  }

  @Public()
  @Get()
  findAll() {
    return this.reviewsService.findAll();
  }

  @Roles(Role.ADMIN)
  @Put(':id/respond')
  respond(@Param('id') id: string, @Body() body: RespondReviewDto) {
    return this.reviewsService.respond(id, body.response);
  }

  @Roles(Role.ADMIN)
  @Put(':id/hide')
  hide(@Param('id') id: string, @Body() body: HideReviewDto) {
    return this.reviewsService.hide(id, body.hidden);
  }
}

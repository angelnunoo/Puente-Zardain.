import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderStatus } from '../common/enums';
import { PrismaService } from '../prisma/prisma.service';
import { ZardasService } from '../zardas/zardas.service';
import { CreateReviewDto } from './dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService, private zardas: ZardasService) {}

  async create(userId: string, data: CreateReviewDto) {
    const delivered = await this.prisma.order.findFirst({ where: { userId, status: OrderStatus.DELIVERED } });
    if (!delivered) {
      throw new BadRequestException('Solo se puede dejar una reseña tras un pedido entregado.');
    }
    const existing = await this.prisma.review.findFirst({ where: { userId } });
    const review = await this.prisma.review.create({
      data: { userId, rating: data.rating, comment: data.comment },
    });
    if (!existing) await this.zardas.addZardas(userId, 20, 'Primera reseña', 'REVIEW_REWARD');
    return review;
  }

  respond(reviewId: string, response: string) {
    return this.prisma.review.update({ where: { id: reviewId }, data: { response } });
  }

  hide(reviewId: string, hidden = true) {
    return this.prisma.review.update({ where: { id: reviewId }, data: { hidden } });
  }

  /** Listado público: sin ocultas y sin datos de contacto. */
  findAll() {
    return this.prisma.review.findMany({
      where: { hidden: false },
      select: {
        id: true, rating: true, comment: true, response: true, createdAt: true,
        user: { select: { name: true, avatar: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

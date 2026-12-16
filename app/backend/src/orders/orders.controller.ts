import { Body, Controller, Get, Param, Post, Put, Req } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Roles } from '../common/guards/roles.decorator';
import { Public } from '../common/decorators/auth.decorators';
import { Role } from '../common/enums';
import { CreateOrderDto, PreviewOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Req() req: any, @Body() payload: CreateOrderDto) {
    return this.ordersService.create(req.user.userId, payload, req.ip);
  }

  @Get()
  findAll(@Req() req: any) {
    return this.ordersService.findAll(req.user);
  }

  @Post('preview')
  preview(@Req() req: any, @Body() payload: PreviewOrderDto) {
    return this.ordersService.preview(req.user.userId, payload);
  }

  @Public()
  @Get('estimate')
  getEstimate() {
    return this.ordersService.getEstimate();
  }

  @Roles(Role.ADMIN)
  @Put(':id/status')
  updateStatus(@Param('id') id: string, @Body() payload: UpdateOrderStatusDto) {
    return this.ordersService.updateStatus(id, payload);
  }
}

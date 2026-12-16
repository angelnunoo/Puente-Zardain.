import { BadRequestException, Body, Controller, Delete, Get, Param, Post, Put, Req } from '@nestjs/common';
import { CartService } from './cart.service';
import { OrdersService } from '../orders/orders.service';
import { PaymentMethod } from '../common/enums';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { CheckoutDto, UpdateCartItemQuantityDto } from './dto/cart-actions.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService, private readonly ordersService: OrdersService) {}

  @Get()
  getCart(@Req() req: any) {
    return this.cartService.getCart(req.user.userId);
  }

  @Put()
  updateCart(@Req() req: any, @Body() payload: UpdateCartDto) {
    return this.cartService.updateCart(req.user.userId, payload);
  }

  @Post('items')
  addToCart(@Req() req: any, @Body() payload: AddToCartDto) {
    return this.cartService.addToCart(req.user.userId, payload);
  }

  @Put('items/:productId')
  updateCartItem(@Req() req: any, @Param('productId') productId: string, @Body() payload: UpdateCartItemQuantityDto) {
    return this.cartService.updateCartItem(req.user.userId, productId, payload.quantity);
  }

  @Delete('items/:productId')
  removeFromCart(@Req() req: any, @Param('productId') productId: string) {
    return this.cartService.removeFromCart(req.user.userId, productId);
  }

  @Delete()
  clearCart(@Req() req: any) {
    return this.cartService.clearCart(req.user.userId);
  }

  /** Pasa por las mismas reglas que POST /orders (horario, stock, precios, mínimo). */
  @Post('checkout')
  async checkout(@Req() req: any, @Body() payload: CheckoutDto) {
    const cart = await this.cartService.getCart(req.user.userId);
    if (!cart?.items.length) throw new BadRequestException('Cart is empty');
    const order = await this.ordersService.create(
      req.user.userId,
      {
        items: cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity, customizations: i.customizations ?? undefined })),
        delivery: Boolean(payload.deliveryAddress),
        address: payload.deliveryAddress,
        notes: payload.notes,
        paymentMethod: payload.paymentMethod ?? PaymentMethod.CASH,
      },
      req.ip,
    );
    await this.cartService.clearCart(req.user.userId);
    return { ...order, orderId: order.id };
  }

  @Get('orders')
  getOrders(@Req() req: any) {
    return this.ordersService.findOwn(req.user.userId);
  }

  @Get('orders/:orderId')
  getOrder(@Req() req: any, @Param('orderId') orderId: string) {
    return this.ordersService.findOwnById(req.user.userId, orderId);
  }
}

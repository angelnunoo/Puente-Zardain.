import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AddToCartDto } from './dto/add-to-cart.dto';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  getCart(userId: string) {
    return this.prisma.cart.findUnique({
      where: { userId },
      include: { items: { include: { product: true } } },
    });
  }

  private ensureCart(userId: string) {
    return this.prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });
  }

  /** Sustituye el contenido del carrito. Ignora productos que ya no existen o están inactivos. */
  async updateCart(userId: string, payload: UpdateCartDto) {
    const known = await this.prisma.product.findMany({
      where: { id: { in: payload.items.map((i) => i.productId) }, active: true },
      select: { id: true },
    });
    const ids = new Set(known.map((p) => p.id));
    const cart = await this.ensureCart(userId);
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    await this.prisma.cartItem.createMany({
      data: payload.items
        .filter((i) => ids.has(i.productId))
        .map((i) => ({ cartId: cart.id, productId: i.productId, quantity: i.quantity, customizations: i.customizations })),
    });
    return this.getCart(userId);
  }

  async addToCart(userId: string, payload: AddToCartDto) {
    const product = await this.prisma.product.findFirst({ where: { id: payload.productId, active: true } });
    if (!product) throw new BadRequestException('Producto no disponible');
    const cart = await this.ensureCart(userId);
    const existing = await this.prisma.cartItem.findFirst({
      where: { cartId: cart.id, productId: payload.productId, customizations: payload.customizations || null },
    });
    if (existing) {
      return this.prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: Math.min(99, existing.quantity + payload.quantity) },
      });
    }
    return this.prisma.cartItem.create({
      data: { cartId: cart.id, productId: payload.productId, quantity: payload.quantity, customizations: payload.customizations },
    });
  }

  async updateCartItem(userId: string, productId: string, quantity: number) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) return null;
    return this.prisma.cartItem.updateMany({ where: { cartId: cart.id, productId }, data: { quantity } });
  }

  async removeFromCart(userId: string, productId: string) {
    const cart = await this.prisma.cart.findUnique({ where: { userId } });
    if (!cart) return { success: false };
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id, productId } });
    return { success: true };
  }

  async clearCart(userId: string) {
    const existing = await this.prisma.cart.findUnique({ where: { userId } });
    if (existing) await this.prisma.cartItem.deleteMany({ where: { cartId: existing.id } });
    return { success: true };
  }
}

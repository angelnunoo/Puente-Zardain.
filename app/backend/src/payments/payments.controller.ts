import {
  BadRequestException, Body, Controller, Get, Headers, HttpCode, HttpStatus, Param, Post, Query, Req,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Roles } from '../common/guards/roles.decorator';
import { Public } from '../common/decorators/auth.decorators';
import { Role } from '../common/enums';
import { parseDate } from '../common/utils';
import { OrderIdDto, RefundDto } from './dto';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('methods')
  getAvailablePaymentMethods(@Query('amount') amount?: string) {
    return this.paymentsService.getAvailablePaymentMethods(Number(amount) || 0);
  }

  @Get('methods/fees')
  getPaymentFees() {
    return {
      CARD: { fee: 0.029, fixed: 0.25, description: '2.9% + €0.25' },
      CASH: { fee: 0, fixed: 0, description: 'Sin comisión' },
    };
  }

  @Post('stripe/intent')
  createStripeIntent(@Body() body: OrderIdDto, @Req() req: any) {
    return this.paymentsService.createPaymentIntent(body.orderId, req.user);
  }

  @Post('cash/process')
  processCash(@Body() body: OrderIdDto, @Req() req: any) {
    return this.paymentsService.processCashPayment(body.orderId, req.user);
  }

  @Post('paypal/create')
  createPayPal() {
    return this.paymentsService.notImplemented('PayPal');
  }

  @Post('bizum/create')
  createBizum() {
    return this.paymentsService.notImplemented('Bizum');
  }

  @Roles(Role.ADMIN)
  @Post('refund')
  refund(@Body() body: RefundDto) {
    return this.paymentsService.refund(body.paymentIntentId);
  }

  @Post('invoices/generate/:orderId')
  @HttpCode(HttpStatus.CREATED)
  generateInvoice(@Param('orderId') orderId: string, @Req() req: any) {
    return this.paymentsService.generateInvoice(orderId, req.user);
  }

  @Get('invoices')
  getInvoices(@Req() req: any) {
    return this.paymentsService.getInvoices(req.user.userId);
  }

  @Get('invoices/:id')
  getInvoice(@Param('id') id: string, @Req() req: any) {
    return this.paymentsService.getInvoice(id, req.user);
  }

  /** Público: la autenticidad la garantiza la firma de Stripe sobre el cuerpo sin procesar. */
  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  stripeWebhook(@Req() req: any, @Headers('stripe-signature') signature?: string) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new ServiceUnavailableException('Stripe webhook secret not configured');
    if (!signature) throw new BadRequestException('Missing Stripe signature header');
    if (!req.rawBody) throw new BadRequestException('Missing request body');
    return this.paymentsService.handleWebhook(this.paymentsService.constructEvent(req.rawBody, signature, secret));
  }

  @Roles(Role.ADMIN)
  @Get('stats')
  getPaymentStats(@Query('startDate') startDate?: string, @Query('endDate') endDate?: string) {
    return this.paymentsService.getPaymentStats(parseDate(startDate), parseDate(endDate));
  }
}

import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class OrderIdDto {
  @IsString() @IsNotEmpty()
  orderId: string;
}

export class RefundDto {
  @IsString() @IsNotEmpty()
  paymentIntentId: string;

  @IsOptional() @IsString() @MaxLength(200)
  reason?: string;
}

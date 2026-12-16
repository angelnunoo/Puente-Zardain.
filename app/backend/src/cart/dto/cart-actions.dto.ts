import { IsEnum, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { PaymentMethod } from '../../common/enums';

export class UpdateCartItemQuantityDto {
  @IsInt() @Min(1) @Max(99)
  quantity: number;
}

export class CheckoutDto {
  @IsOptional() @IsString() @MaxLength(300)
  deliveryAddress?: string;

  @IsOptional() @IsString() @MaxLength(500)
  notes?: string;

  @IsOptional() @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;
}

import { Type } from 'class-transformer';
import {
  ArrayMaxSize, ArrayNotEmpty, IsArray, IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional,
  IsString, Max, MaxLength, Min, ValidateNested,
} from 'class-validator';
import { PaymentMethod } from '../../common/enums';

export class OrderItemDto {
  @IsString() @IsNotEmpty()
  productId: string;

  @IsInt() @Min(1) @Max(99)
  quantity: number;

  @IsOptional() @IsString() @MaxLength(300)
  customizations?: string;
}

export class RedemptionDto {
  @IsInt() @Min(1)
  discountAmount: number;
}

export class PreviewOrderDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(50) @ValidateNested({ each: true }) @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @IsBoolean()
  delivery: boolean;

  @IsOptional() @IsString() @MaxLength(300)
  address?: string;

  @IsOptional() @IsString()
  offerId?: string;

  @IsOptional() @ValidateNested() @Type(() => RedemptionDto)
  redemption?: RedemptionDto;
}

export class CreateOrderDto extends PreviewOrderDto {
  @IsEnum(PaymentMethod)
  paymentMethod: PaymentMethod;

  @IsOptional() @IsString() @MaxLength(500)
  notes?: string;
}

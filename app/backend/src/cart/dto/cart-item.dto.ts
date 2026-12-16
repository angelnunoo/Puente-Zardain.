import { IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CartItemDto {
  @IsString() @IsNotEmpty()
  productId: string;

  @IsInt() @Min(1) @Max(99)
  quantity: number;

  @IsOptional() @IsString() @MaxLength(300)
  customizations?: string;
}

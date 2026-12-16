import { ArrayMaxSize, IsArray, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class BroadcastDto {
  @IsIn(['info', 'warning', 'error', 'success'])
  type: 'info' | 'warning' | 'error' | 'success';

  @IsString() @IsNotEmpty() @MaxLength(100)
  title: string;

  @IsString() @IsNotEmpty() @MaxLength(500)
  message: string;

  @IsOptional() @IsArray() @ArrayMaxSize(100) @IsString({ each: true })
  targetUsers?: string[];
}

export class OrderUpdateDto {
  @IsString() @IsNotEmpty()
  orderId: string;

  @IsString() @IsNotEmpty()
  status: string;

  @IsOptional() @IsString() @MaxLength(500)
  message?: string;

  @IsOptional() @IsString()
  targetUserId?: string;
}

export class KitchenStatusUpdateDto {
  @IsString() @IsNotEmpty()
  status: string;

  @IsOptional() @IsString() @MaxLength(500)
  message?: string;
}

export class LowStockDto {
  @IsString() @IsNotEmpty()
  productId: string;

  @IsString() @IsNotEmpty()
  productName: string;

  @IsInt() @Min(0)
  stock: number;
}

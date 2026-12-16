import { IsInt, IsNotEmpty, IsString, Max, MaxLength, Min, NotEquals } from 'class-validator';

export class RedeemZardasDto {
  @IsInt() @Min(1)
  discountAmount: number;

  @IsString() @IsNotEmpty() @MaxLength(200)
  reason: string;
}

export class AdjustZardasDto {
  @IsInt() @NotEquals(0) @Min(-100000) @Max(100000)
  amount: number;

  @IsString() @IsNotEmpty() @MaxLength(200)
  reason: string;
}

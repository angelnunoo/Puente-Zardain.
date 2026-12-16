import { IsInt, IsNotEmpty, IsNumber, IsString, Max, MaxLength, Min } from 'class-validator';

export class AwardDto {
  @IsString() @IsNotEmpty()
  userId: string;

  @IsInt() @Min(1) @Max(100000)
  amount: number;

  @IsString() @IsNotEmpty() @MaxLength(200)
  reason: string;

  @IsString() @IsNotEmpty() @MaxLength(50)
  source: string;
}

export class RedeemDto {
  @IsInt() @Min(1)
  amount: number;

  @IsString() @IsNotEmpty() @MaxLength(200)
  reason: string;
}

export class OrderRewardDto {
  @IsString() @IsNotEmpty()
  userId: string;

  @IsNumber() @Min(0) @Max(10000)
  orderTotal: number;
}

export class ReviewRewardDto {
  @IsString() @IsNotEmpty()
  userId: string;

  @IsString() @IsNotEmpty()
  reviewId: string;
}

export class ReferralRewardDto {
  @IsString() @IsNotEmpty()
  referrerId: string;

  @IsString() @IsNotEmpty()
  referredId: string;
}

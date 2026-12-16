import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export class CreateReviewDto {
  @IsInt() @Min(1) @Max(5)
  rating: number;

  @IsOptional() @IsString() @MaxLength(1000)
  comment?: string;
}

export class RespondReviewDto {
  @IsString() @IsNotEmpty() @MaxLength(1000)
  response: string;
}

export class HideReviewDto {
  @IsOptional() @IsBoolean()
  hidden?: boolean;
}

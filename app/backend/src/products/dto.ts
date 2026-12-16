import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min, ValidateNested } from 'class-validator';

export class IngredientDto {
  @IsString() @IsNotEmpty()
  name: string;

  @IsOptional() @IsBoolean()
  required?: boolean;
}

export class CreateProductDto {
  @IsString() @IsNotEmpty()
  name: string;

  @IsOptional() @IsString()
  description?: string;

  @IsNumber() @IsPositive()
  price: number;

  @IsString() @IsNotEmpty()
  category: string;

  @IsOptional() @IsString()
  image?: string;

  @IsOptional() @IsInt() @Min(0)
  stock?: number;

  @IsOptional() @IsBoolean()
  active?: boolean;

  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => IngredientDto)
  ingredients?: IngredientDto[];
}

export class UpdateProductDto {
  @IsOptional() @IsString() @IsNotEmpty()
  name?: string;

  @IsOptional() @IsString()
  description?: string;

  @IsOptional() @IsNumber() @IsPositive()
  price?: number;

  @IsOptional() @IsString() @IsNotEmpty()
  category?: string;

  @IsOptional() @IsString()
  image?: string;

  @IsOptional() @IsBoolean()
  active?: boolean;

  @IsOptional() @IsInt() @Min(0)
  stock?: number;
}

export class UpdateStockDto {
  @IsInt() @Min(0)
  stock: number;
}

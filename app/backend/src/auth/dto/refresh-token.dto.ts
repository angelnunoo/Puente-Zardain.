import { IsNotEmpty, IsString, ValidateIf } from 'class-validator';

/** El frontend usa `refreshToken` en un sitio y `refresh_token` en otro. */
export class RefreshTokenDto {
  @ValidateIf((o) => !o.refresh_token)
  @IsString()
  @IsNotEmpty()
  refreshToken?: string;

  @ValidateIf((o) => !o.refreshToken)
  @IsString()
  @IsNotEmpty()
  refresh_token?: string;
}

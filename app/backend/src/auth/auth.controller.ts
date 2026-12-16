import { Body, Controller, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { PasswordResetRequestDto } from './dto/password-reset-request.dto';
import { PasswordResetDto } from './dto/password-reset.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { VerifyPhoneDto } from './dto/verify-phone.dto';
import { Public } from '../common/decorators/auth.decorators';
import { AuthRateLimitGuard } from '../common/guards/auth-rate-limit.guard';

@Controller('auth')
@UseGuards(AuthRateLimitGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body() body: RegisterDto, @Req() req: any) {
    return this.authService.register(body, req.ip);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }

  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() body: RefreshTokenDto) {
    return this.authService.refreshToken(body.refreshToken ?? body.refresh_token ?? '');
  }

  @Public()
  @Post('logout')
  @HttpCode(200)
  logout(@Body() body: RefreshTokenDto) {
    return this.authService.logout(body.refreshToken ?? body.refresh_token ?? '');
  }

  @Public()
  @Post('password-reset/request')
  @HttpCode(200)
  requestPasswordReset(@Body() body: PasswordResetRequestDto) {
    return this.authService.requestPasswordReset(body.email);
  }

  @Public()
  @Post('password-reset/confirm')
  @HttpCode(200)
  resetPassword(@Body() body: PasswordResetDto) {
    return this.authService.resetPassword(body.token, body.newPassword);
  }

  @Post('phone/verify')
  verifyPhone(@Req() req: any, @Body() body: VerifyPhoneDto) {
    return this.authService.verifyPhoneCode(req.user.userId, body.code);
  }

  @Post('phone/request')
  requestPhoneVerification(@Req() req: any) {
    return this.authService.sendPhoneVerification(req.user.userId);
  }

  @Post('profile')
  getProfile(@Req() req: any) {
    return req.user;
  }
}

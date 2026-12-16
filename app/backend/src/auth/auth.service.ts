import { BadRequestException, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomBytes, randomInt } from 'crypto';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';
import { sha256 } from '../common/utils';
import { RegisterDto } from './dto/register.dto';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class AuthService {
  private readonly logger = new Logger('AuthService');

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private prisma: PrismaService,
  ) {}

  private toPublicUser(user: User) {
    const { password, twoFactorCode, twoFactorCodeExpires, ...rest } = user;
    return rest;
  }

  private getAccessToken(user: User) {
    return this.jwtService.sign({ email: user.email, sub: user.id, role: user.role });
  }

  async register(data: RegisterDto, ip?: string) {
    const email = data.email.toLowerCase();
    if (await this.usersService.findByEmail(email)) {
      throw new BadRequestException('El email ya está registrado');
    }
    if (await this.usersService.findByPhone(data.phone)) {
      throw new BadRequestException('El teléfono ya está registrado');
    }

    // Campos explícitos: el rol, las zardas, etc. nunca vienen del cliente.
    const user = await this.usersService.create({
      email,
      phone: data.phone,
      name: data.name,
      password: await bcrypt.hash(data.password, BCRYPT_ROUNDS),
    });
    await this.prisma.fraudAttempt.create({
      data: { userId: user.id, ip, phone: data.phone, reason: 'Registro de nuevo usuario' },
    });
    return this.toPublicUser(user);
  }

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email.toLowerCase());
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return {
      access_token: this.getAccessToken(user),
      refresh_token: await this.createRefreshToken(user.id),
      user: this.toPublicUser(user),
    };
  }

  /** En la base de datos solo se guarda el hash del token. */
  private async createRefreshToken(userId: string) {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await this.prisma.refreshToken.create({ data: { userId, token: sha256(token), expiresAt } });
    return token;
  }

  async refreshToken(token: string) {
    const hash = sha256(token);
    const stored = await this.prisma.refreshToken.findUnique({ where: { token: hash } });
    if (!stored || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const user = await this.usersService.findById(stored.userId);
    if (!user) throw new UnauthorizedException('Usuario no encontrado');

    // Rotación: cada refresh token sirve una sola vez.
    const { count } = await this.prisma.refreshToken.deleteMany({ where: { token: hash } });
    if (!count) throw new UnauthorizedException('Refresh token inválido o expirado');

    return {
      access_token: this.getAccessToken(user),
      refresh_token: await this.createRefreshToken(user.id),
    };
  }

  async logout(token: string) {
    await this.prisma.refreshToken.deleteMany({ where: { token: sha256(token) } });
    return { success: true };
  }

  async requestPasswordReset(email: string) {
    const user = await this.usersService.findByEmail(email.toLowerCase());
    if (user) {
      const token = randomBytes(32).toString('hex');
      await this.prisma.passwordResetToken.create({
        data: { userId: user.id, token: sha256(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
      });
      // PENDIENTE: enviar `token` por email. No devolverlo ni registrarlo.
      this.logger.warn('Recuperación solicitada, pero no hay proveedor de email configurado');
    }
    // Misma respuesta exista o no la cuenta.
    return { message: 'Si el email está registrado, recibirás instrucciones para recuperar la contraseña.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const hash = sha256(token);
    const { count } = await this.prisma.passwordResetToken.updateMany({
      where: { token: hash, used: false, expiresAt: { gt: new Date() } },
      data: { used: true },
    });
    const reset = count ? await this.prisma.passwordResetToken.findUnique({ where: { token: hash } }) : null;
    if (!reset) throw new BadRequestException('Token de restablecimiento inválido o expirado');

    await this.usersService.updatePassword(reset.userId, await bcrypt.hash(newPassword, BCRYPT_ROUNDS));
    await this.prisma.refreshToken.deleteMany({ where: { userId: reset.userId } });
    return { message: 'Contraseña actualizada con éxito.' };
  }

  async sendPhoneVerification(userId: string) {
    const code = randomInt(100000, 1000000).toString();
    await this.prisma.user.update({
      where: { id: userId },
      data: { twoFactorCode: sha256(code), twoFactorCodeExpires: new Date(Date.now() + 10 * 60 * 1000) },
    });
    // PENDIENTE: enviar `code` por SMS. No devolverlo ni registrarlo.
    this.logger.warn('Verificación solicitada, pero no hay proveedor de SMS configurado');
    return { message: 'Código de verificación generado.' };
  }

  async verifyPhoneCode(userId: string, code: string) {
    const user = await this.usersService.findById(userId);
    if (!user || user.twoFactorCode !== sha256(code) || !user.twoFactorCodeExpires || user.twoFactorCodeExpires < new Date()) {
      throw new BadRequestException('Código de verificación inválido o expirado');
    }
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { phoneVerified: true, twoFactorCode: null, twoFactorCodeExpires: null },
    });
    return this.toPublicUser(updated);
  }
}

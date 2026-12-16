import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';

/**
 * Límite en memoria por IP y ruta (vale para una sola instancia).
 * La IP es req.ip; detrás de un proxy hay que configurar TRUST_PROXY.
 */
@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const max = Number(process.env.AUTH_RATE_LIMIT_MAX) || 10;
    const windowMs = Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 60_000;
    const now = Date.now();

    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) if (v.resetAt <= now) this.hits.delete(k);
    }

    const key = `${req.ip}:${context.getHandler().name}`;
    let entry = this.hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      this.hits.set(key, entry);
    }
    if (++entry.count > max) {
      throw new HttpException('Demasiados intentos. Espera un momento.', 429);
    }
    return true;
  }
}

import { Injectable } from '@nestjs/common';
import { getJwtSecret } from './jwt';

@Injectable()
export class ConfigService {
  get nodeEnv(): string {
    return process.env.NODE_ENV || 'development';
  }

  get port(): number {
    return parseInt(process.env.PORT || '3001', 10);
  }

  get host(): string {
    return process.env.HOST || (this.nodeEnv === 'production' ? '0.0.0.0' : 'localhost');
  }

  /** Vacío por defecto: el frontend llama a /auth, /cart, /orders... sin prefijo. */
  get apiPrefix(): string {
    return process.env.API_PREFIX || '';
  }

  get corsOrigins(): string[] {
    const raw = process.env.CORS_ORIGINS || process.env.FRONTEND_URL;
    if (!raw && this.nodeEnv === 'production') {
      throw new Error('CORS_ORIGINS o FRONTEND_URL es obligatorio en producción');
    }
    const origins = (raw || 'http://localhost:3000').split(',').map((o) => o.trim()).filter(Boolean);
    if (origins.includes('*')) throw new Error('CORS_ORIGINS no puede ser "*"');
    return origins;
  }

  validate(): void {
    getJwtSecret();
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL no está configurada');
    void this.corsOrigins;
  }
}

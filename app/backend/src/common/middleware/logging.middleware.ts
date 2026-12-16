import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

/** Registra método, ruta, estado y duración. Sin query, cuerpo ni cabeceras. */
@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    const path = req.originalUrl.split('?')[0];
    res.on('finish', () => {
      this.logger.log(`${req.method} ${path} - ${res.statusCode} (${Date.now() - start}ms)`);
    });
    next();
  }
}

import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger('ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = 500;
    let message = 'Error interno del servidor';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse() as any;
      const raw = typeof body === 'string' ? body : (body.message ?? body.error);
      message = Array.isArray(raw) ? raw.join(', ') : raw;
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError && exception.code === 'P2025') {
      status = 404;
      message = 'Recurso no encontrado';
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError && exception.code === 'P2002') {
      status = 409;
      message = 'El recurso ya existe';
    } else if (typeof (exception as any)?.status === 'number' && (exception as any).status < 500) {
      // errores del body-parser (JSON mal formado, cuerpo demasiado grande)
      status = (exception as any).status;
      message = 'Petición no válida';
    } else {
      // Los mensajes de Prisma pueden incluir los datos enviados: no se registran.
      const err = exception as any;
      const isPrisma = String(err?.constructor?.name).startsWith('Prisma');
      this.logger.error(
        `[${request.method}] ${request.path} - ${err?.constructor?.name ?? 'Error'} ${err?.code ?? ''}`,
        isPrisma ? undefined : err?.stack,
      );
    }

    // `message` en la raíz: es lo que lee el frontend.
    response.status(status).json({
      success: false,
      statusCode: status,
      message,
      error: { message, path: request.path, timestamp: new Date().toISOString() },
    });
  }
}

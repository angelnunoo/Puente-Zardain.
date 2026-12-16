import { BadRequestException } from '@nestjs/common';
import { createHash } from 'crypto';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

export const money = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function parseDate(value?: string): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (isNaN(date.getTime())) throw new BadRequestException('Fecha no válida');
  return date;
}

export function parsePositiveInt(value: string | undefined, fallback: number, max = 100): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? Math.min(n, max) : fallback;
}

/** Campos de usuario que se pueden exponer. Nunca usar `user: true` en un include. */
export const publicUserSelect = { id: true, name: true, email: true, phone: true } as const;

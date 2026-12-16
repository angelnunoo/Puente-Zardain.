import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
/** Todas las rutas HTTP exigen JWT salvo las marcadas con @Public(). */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export interface AuthUser {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

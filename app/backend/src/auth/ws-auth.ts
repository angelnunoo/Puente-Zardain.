import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';

/** Rechaza la conexión WebSocket sin un JWT válido. Deja el usuario en socket.data.user. */
export function useWsAuth(server: Server, jwt: JwtService) {
  server.use((socket: Socket, next) => {
    const header = socket.handshake.headers.authorization;
    const token = socket.handshake.auth?.token ?? header?.replace(/^Bearer /, '');
    try {
      const payload = jwt.verify(token, { algorithms: ['HS256'] });
      socket.data.user = { userId: payload.sub, email: payload.email, role: payload.role };
      // se corta la conexión cuando caduca el token
      if (!socket.data.expiryTimer) {
        socket.data.expiryTimer = setTimeout(() => socket.disconnect(true), payload.exp * 1000 - Date.now());
        socket.data.expiryTimer.unref?.();
      }
      next();
    } catch {
      next(new Error('No autorizado'));
    }
  });
}

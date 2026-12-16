import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OnGatewayConnection, OnGatewayInit, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { useWsAuth } from '../auth/ws-auth';

/**
 * Solo de servidor a cliente: no acepta eventos de publicación desde el navegador.
 * Los administradores publican con los endpoints HTTP /notifications/*.
 */
@Injectable()
@WebSocketGateway()
export class NotificationsGateway implements OnGatewayInit, OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  constructor(private readonly jwt: JwtService) {}

  afterInit(server: Server) {
    useWsAuth(server, this.jwt);
  }

  handleConnection(client: Socket) {
    const user = client.data.user;
    if (!user) return client.disconnect(true);
    client.join(`user:${user.userId}`);
    if (user.role === 'ADMIN') client.join('admins');
  }

  sendToUser(userId: string, event: string, data: unknown) {
    this.server?.to(`user:${userId}`).emit(event, data);
  }

  sendToAdmins(event: string, data: unknown) {
    this.server?.to('admins').emit(event, data);
  }

  broadcast(event: string, data: unknown) {
    this.server?.emit(event, data);
  }
}

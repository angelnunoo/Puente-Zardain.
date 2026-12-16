import {
  ConnectedSocket, MessageBody, OnGatewayInit, SubscribeMessage, WebSocketGateway, WebSocketServer, WsException,
} from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { EventBusService } from '../common/events/event-bus.service';
import { useWsAuth } from '../auth/ws-auth';

const room = (orderId: string) => `order:${orderId}`;

@WebSocketGateway()
export class ChatGateway implements OnGatewayInit {
  @WebSocketServer()
  server: Server;

  constructor(private chatService: ChatService, private eventBus: EventBusService, private jwt: JwtService) {
    this.eventBus.on('OrderStatusChanged', (payload: any) => {
      const { userId, ...data } = payload;
      this.server?.to(room(payload.orderId)).emit('orderStatusUpdated', data);
    });
  }

  afterInit(server: Server) {
    useWsAuth(server, this.jwt);
  }

  @SubscribeMessage('joinRoom')
  async handleJoin(@MessageBody() data: { orderId?: unknown }, @ConnectedSocket() client: Socket) {
    const orderId = data?.orderId;
    if (typeof orderId !== 'string') throw new WsException('Pedido no válido');
    await this.chatService.getChatFor(orderId, client.data.user).catch(() => {
      throw new WsException('No autorizado');
    });
    await client.join(room(orderId));
    client.emit('joined', { orderId });
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody() data: { orderId?: unknown; content?: unknown },
    @ConnectedSocket() client: Socket,
  ) {
    const { orderId, content } = data ?? {};
    if (typeof orderId !== 'string' || typeof content !== 'string' || !content.trim() || content.length > 1000) {
      throw new WsException('Mensaje no válido');
    }
    // el remitente sale del token; `sender` enviado por el cliente se ignora
    const message = await this.chatService.saveMessage(orderId, content.trim(), client.data.user).catch(() => {
      throw new WsException('No autorizado');
    });
    this.server.to(room(orderId)).emit('newMessage', message);
    return message;
  }
}

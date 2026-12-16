import { Controller, Get, Param, Req } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('history/:orderId')
  getHistory(@Param('orderId') orderId: string, @Req() req: any) {
    return this.chatService.getMessages(orderId, req.user);
  }

  @Get('quick-replies')
  getQuickReplies() {
    return this.chatService.getQuickReplies();
  }
}

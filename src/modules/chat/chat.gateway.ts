import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import {
    ConnectedSocket,
    MessageBody,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import { Namespace } from 'socket.io';
import { ChatMessage } from 'src/common/types/socketChatUser.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { BadRequestTransformationFilter } from 'src/modules/socket/exceptions/ws-catch-all.filter';
import { ChatService } from './chat.service';
import { CreateMessageDto } from './dtos/create-message.dto';

@UseFilters(new BadRequestTransformationFilter())
@UsePipes(new ValidationPipe())
@WebSocketGateway({
    namespace: 'chats',
    cors: {
        origin: '*',
        allowedHeaders: '*',
        methods: '*',
    },
})
export class ChatGateway
    implements OnGatewayInit, OnGatewayDisconnect, OnGatewayConnection
{
    constructor(private readonly chatService: ChatService) {}

    @WebSocketServer()
    io: Namespace;
    afterInit(server: any) {}

    handleDisconnect(client: SocketWithAuth) {
        return this.chatService.disconnect(client);
    }

    async handleConnection(client: SocketWithAuth) {
        const messages = await this.chatService.connect(client);
        this.io.to(client.id).emit('allMessage', messages);
        return messages;
    }

    @SubscribeMessage('sendMessage')
    async handleSendMessage(
        @MessageBody() data: CreateMessageDto,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        const message: ChatMessage = {
            recipient_id: parseInt(
                client.handshake.headers.recipient_id as string,
            ),
            content: data.content,
        };

        const result = await this.chatService.create(message, client.user.id);
        if (result.recipient) {
            this.io
                .to(result.recipient.socket_id)
                .emit('newMessage', result.message);
        }
        return { event: 'sendMessage', data: result.message };
    }
}

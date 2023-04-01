import { Module } from '@nestjs/common';
import { ChatGateway } from 'src/modules/chat/chat.gateway';
import { RedisRepositoryModule } from '../redis/redis-repo.module';
import { ChatRoomRepository } from '../redis/repository/chat-room.repository';
import { ChatService } from './chat.service';

@Module({
    imports: [RedisRepositoryModule],
    providers: [ChatGateway, ChatService],
    controllers: [],
})
export class ChatModule {}

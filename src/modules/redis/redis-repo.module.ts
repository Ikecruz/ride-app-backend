import { Module } from '@nestjs/common';
import { ChatRoomRepository } from './repository/chat-room.repository';
import { RedisRepositoryService } from './services/redis-repository.service';

@Module({
    providers: [RedisRepositoryService, ChatRoomRepository],
    exports: [ChatRoomRepository],
})
export class RedisRepositoryModule {}
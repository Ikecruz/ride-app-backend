import { Module } from '@nestjs/common';
import { UsersOnlineRepository } from './repository/user.repository';
import { RedisRepositoryService } from './services/redis-repository.service';
import { ChatRoomRepository } from './repository/chat-room.repository';
import { SessionStoreRepository } from './repository/session.repository';

@Module({
    providers: [
        RedisRepositoryService,
        UsersOnlineRepository,
        ChatRoomRepository,
        SessionStoreRepository,
    ],
    exports: [
        UsersOnlineRepository,
        ChatRoomRepository,
        SessionStoreRepository,
    ],
})
export class RedisRepositoryModule {}

import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UsersOnlineRepository } from './repository/user.repository';
import { RedisRepositoryService } from './services/redis-repository.service';

@Module({
    providers: [RedisRepositoryService, UsersOnlineRepository],
    exports: [UsersOnlineRepository],
})
export class RedisRepositoryModule {}

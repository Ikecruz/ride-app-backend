import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RedisRepositoryService } from './services/redis-repository.service';

@Module({
    providers: [RedisRepositoryService],
    exports:[RedisRepositoryService]
})
export class RedisRepositoryModule {}

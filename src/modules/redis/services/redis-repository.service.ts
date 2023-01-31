import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { Client } from 'redis-om';
import { UsersOnlineRepository } from '../repository/user.repository';
@Injectable()
export class RedisRepositoryService {
    private client:  Client;
    private readonly logger:Logger
    constructor(private readonly configService: ConfigService,) {
        this.client = new Client();
        console.log(configService.get('redis.redis_url'));
        this.client.open(configService.get('redis.redis_url'))
        console.log("redis is error",this.client.isOpen());
        this.logger=new Logger(RedisRepositoryService.name)
    }
    getUserRepository(){
        console.log(this.client.fetchRepository);
        return UsersOnlineRepository.getInstance(this.client).getRepository()
    }
}

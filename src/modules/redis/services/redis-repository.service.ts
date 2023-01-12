import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
@Injectable()
export class RedisRepositoryService {
    private client: Redis;
    private readonly logger:Logger
    constructor(private readonly configService: ConfigService,) {
        this.client = new Redis({
            ...configService.get('redis'),
        });
        this.logger=new Logger(RedisRepositoryService.name)
    }

    async set<T extends object>(key:string,data:T):Promise<T> {
        const oldState = await this.get(key)
        const newState = [...new Set([...oldState,data])]
     const dataStr = JSON.stringify(newState) 
     const pushed = await this.client.hset(key,dataStr)
     return data
    }
     async get(key:string){
        const data = await this.client.lrange(key,0,-1)
        console.log(data)
        return data.map((value)=>JSON.parse(value))
     }

     async delete<T>(key:string,filter:(value:T)=>boolean){
        const all = await this.get(key)
        const filtered = all.filter((value)=>filter(value))
        return await this.set(key,filtered)
     }
}

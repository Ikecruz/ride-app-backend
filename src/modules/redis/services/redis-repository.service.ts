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

    async set<T extends object>(key:string,data:T,id:keyof T):Promise<T> {
        const arr =  await this.get<T>(key)
        const inSet = arr.filter((obj)=>obj[id]==data[id]).length>0
        if(inSet){
            return null
        }
        arr.push(data)
        const pushed = await this.client.set(key,JSON.stringify(arr))
        if(pushed=="OK"){
            return data
        }
        return null
    }
     async get<T>(key:string):Promise<T[]>{
        const str = await this.client.get(key)
        return JSON.parse(str) || []
     }

     async delete<T>(key:string,id:keyof T,value:any){
        const all = await this.get<T>(key)
        const filtered = all.filter((data)=>data[id]!==value)
        const pushed = await this.client.set(key,JSON.stringify(filtered))
        if(pushed=="OK"){
            return filtered
        }
        return null
     }
     async update<T>(key:string,data:T,id:keyof T,value:any){
     const all = await this.get<T>(key)
     const filtered = all.filter((data)=>data[id]!==value)
     filtered.push(data)
     const pushed = await this.client.set(key,JSON.stringify(filtered))
     if(pushed=="OK"){
        return filtered
    }
    return null
     }
}

import { Module } from '@nestjs/common';
import { RidesGateway } from './gateways/rides/ride.gateway';
import { UsersModule } from '../users/users.module';
import { RidesGatewayService } from './services/ride.gateway.service';
import { RedisRepositoryModule } from '../redis/redis-repo.module';

@Module({
    imports:[RedisRepositoryModule],
    providers:[RidesGateway,RidesGatewayService],
})
export class SocketModule {
    
}

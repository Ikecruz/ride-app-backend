import { Module } from '@nestjs/common';
import { RedisRepositoryModule } from '../redis/redis-repo.module';
import { RidesGateway } from './gateways/ride.gateway';
import { RidesGatewayService } from './services/ride.gateway.service';

@Module({
  imports:[RedisRepositoryModule],
  providers: [RidesGatewayService,RidesGateway]

})
export class RidesModule {}

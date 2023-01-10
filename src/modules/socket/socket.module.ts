import { Module } from '@nestjs/common';
import { RidesGateway } from './gateways/ride.gateway';

@Module({
    providers:[RidesGateway]
})
export class SocketModule {
    
}

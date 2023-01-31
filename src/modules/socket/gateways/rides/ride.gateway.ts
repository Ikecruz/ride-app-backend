import { UpdateUsersLocationDto } from './dto/update-location.dto';
import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { ConnectedSocket, MessageBody, SubscribeMessage, WebSocketGateway } from '@nestjs/websockets';
import {
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
} from '@nestjs/websockets/interfaces';
import { Socket } from 'socket.io';
import { AuthService } from 'src/modules/auth/services/auth.service';
import { WsCatchAllFilter } from '../../exceptions/ws-catch-all.filter';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { User } from '@prisma/client';
import { RolesService } from 'src/modules/auth/services/roles.service';
import { UsersService } from 'src/modules/users/users.service';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RidesGatewayService } from '../../services/ride.gateway.service';

@UseFilters(new WsCatchAllFilter())
@UsePipes(new ValidationPipe())
@WebSocketGateway({
    namespace: 'rides',
})
export class RidesGateway
    implements OnGatewayInit, OnGatewayDisconnect, OnGatewayConnection
{
    constructor(private readonly ridesGatewayService:RidesGatewayService) {}

    afterInit(server: any) {}
    handleDisconnect(client: any) {
      return this.ridesGatewayService.disconnect(client)
    }
    async handleConnection(client: SocketWithAuth) {
       return this.ridesGatewayService.connect(client)   
    }

    @SubscribeMessage('updateLocation')
    handleUpdateLocation(@MessageBody() data:UpdateUsersLocationDto,@ConnectedSocket() client:SocketWithAuth){
        return this.ridesGatewayService.updateLocation(client.user.id,data)
    }

    @SubscribeMessage('getClosestDriver')
    handleRequestLocation(@MessageBody() Data,@ConnectedSocket() client:SocketWithAuth){
        return this.ridesGatewayService.findDriver(client)
    }
}

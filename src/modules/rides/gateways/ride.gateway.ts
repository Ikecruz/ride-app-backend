import { UpdateUsersLocationDto } from './dto/update-location.dto';
import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import {
    ConnectedSocket,
    MessageBody,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import {
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
} from '@nestjs/websockets/interfaces';
import { Namespace, Server, Socket } from 'socket.io';
import { AuthService } from 'src/modules/auth/services/auth.service';
import { BadRequestTransformationFilter } from 'src/modules/socket/exceptions/ws-catch-all.filter';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { User } from '@prisma/client';
import { RolesService } from 'src/modules/auth/services/roles.service';
import { UsersService } from 'src/modules/users/users.service';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RidesGatewayService } from '../services/ride.gateway.service';
import { RideRequestDto } from './dto/ride-request.dto';
import { SocketIOAdapter } from 'src/modules/socket/adapters/socket-io.adapter';

@UseFilters(new BadRequestTransformationFilter())
@UsePipes(new ValidationPipe())
@WebSocketGateway({
    namespace: 'rides',
    cors: {
        origin: '*',
        allowedHeaders: '*',
        methods: '*',
    },
})
export class RidesGateway
    implements OnGatewayInit, OnGatewayDisconnect, OnGatewayConnection
{
    constructor(private readonly ridesGatewayService: RidesGatewayService) {}
    @WebSocketServer()
    io: Namespace;
    afterInit(server: any) {
        
    }
    handleDisconnect(client: any) {
        return this.ridesGatewayService.disconnect(client);
    }
    async handleConnection(client: SocketWithAuth) {
        return this.ridesGatewayService.connect(client);
    }

    @SubscribeMessage('updateLocation')
    async handleUpdateLocation(
        @MessageBody() data: UpdateUsersLocationDto,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        const message = await this.ridesGatewayService.updateLocation(
            client.user.id,
            data,
        );
        return { event: 'updateLocation', data: message };
    }

    @SubscribeMessage('requestRides')
    async handleRequestLocation(
        @MessageBody() data: any,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        const rider = client.user;
        const waitTimeInS = 10;
        const drivers = await this.ridesGatewayService.findDriver(client);
        //await this.ridesGatewayService.deleteRoom(rider.id);
        // const room = await this.ridesGatewayService.createRoom(
        //     rider.id,
        //     drivers,
        // );
        const roomId = rider.id + '';
        client.join(roomId);
  
        
        const response = await this.ridesGatewayService.informDrivers(
            roomId,
            this.io,
            drivers,
        );
        return response;
    }
}

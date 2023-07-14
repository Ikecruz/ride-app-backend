import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import {
    WebSocketGateway,
    OnGatewayInit,
    OnGatewayDisconnect,
    OnGatewayConnection,
    WebSocketServer,
    ConnectedSocket,
    SubscribeMessage,
} from '@nestjs/websockets';
import { Namespace } from 'socket.io';
import { SocketWithAuth } from 'src/common/types';
import { BadRequestTransformationFilter } from 'src/modules/socket/exceptions/ws-catch-all.filter';
import { AdminGatewayService } from '../services/admin.gateway.service';

@UseFilters(new BadRequestTransformationFilter())
@UsePipes(new ValidationPipe())
@WebSocketGateway({
    namespace: 'admin',
    cors: {
        origin: '*',
        allowedHeaders: '*',
        methods: '*',
    },
})
export class AdminGateway
    implements OnGatewayInit, OnGatewayDisconnect, OnGatewayConnection
{
    @WebSocketServer()
    io: Namespace;

    constructor(private readonly adminGatewayService: AdminGatewayService) {}
    afterInit(server: any) {}

    handleDisconnect(client: any) {}

    handleConnection(client: any, ...args: any[]) {}

    @SubscribeMessage('subscribeToFindAllDrivers')
    async findAllDrivers(@ConnectedSocket() client: SocketWithAuth) {
        return this.adminGatewayService.subscribeToMapView(client);
    }
}

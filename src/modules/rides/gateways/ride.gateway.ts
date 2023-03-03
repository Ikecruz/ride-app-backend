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
import { FareService } from 'src/modules/fare/services/fare.service';
import { LocationServices } from 'src/modules/location/services/location.service';
import { MapStore } from '../helpers/map.store';
import {
    RidesMeta,
    SocketUsers,
} from 'src/common/types/socketConnectedUsers.type';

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
    constructor(
        private readonly ridesGatewayService: RidesGatewayService,
        private readonly faresService: FareService,
        private readonly locationService: LocationServices,
        private readonly mapStore: MapStore<{
            driver: SocketUsers;
            metadata?: RidesMeta;
        }>,
    ) {}
    @WebSocketServer()
    io: Namespace;
    afterInit(server: any) {}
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
        @MessageBody() data: RideRequestDto,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        const rider = client.user;
        const drivers = await this.ridesGatewayService.findDriver(data);

        console.log(drivers);
        const roomId = rider.id + '';
        client.join(roomId);
        const location = await this.locationService.findByPoint(data.pickup);
        const id = location ? location.id : 1;
        const info = await this.faresService.calculateDistanceFare(
            data.pickup,
            data.dropoff,
            id,
        );
        const driversWithMeta = drivers.map((driver) => {
            return Object.assign(
                {},
                {
                    driver,
                    metadata: {
                        ...info,
                        pickup_coords: data.pickup,
                        destination_coords: data.dropoff,
                    },
                },
            );
        });
        await this.mapStore.set(roomId, new Set(driversWithMeta));
        const current_info = await this.mapStore.pop(roomId);
        if (current_info == null) {
            this.io.to(roomId).emit('connectFailed', {
                data: {
                    message: 'No drivers available',
                },
            });
            return;
        }
        await this.ridesGatewayService.informDriver(
            roomId,
            this.io,
            current_info.driver,
            { origin_address: info.origin_address },
        );
        return;
    }

    @SubscribeMessage('ridesResponse')
    async handleRespondToRides(
        @MessageBody() data: any,
        @ConnectedSocket() client: SocketWithAuth,
    ) {
        console.log(data);

        const accept = Boolean(data.accept);
        const roomId = data.room_id;
        if (accept) {
            client.join(roomId);
            this.io.to(roomId).emit('connectSuccess');
            const info = await this.mapStore.lastValue(roomId);
            const trip = await this.ridesGatewayService.initTrip(info, +roomId);
            await this.mapStore.connect(roomId, trip.id);
            return;
        }
        client.disconnect();
        const current_info = await this.mapStore.pop(roomId);
        if (current_info == null) {
            this.io.to(roomId).emit('connectFailed', {
                data: {
                    message: 'No drivers available',
                },
            });
            return;
        }
        await this.ridesGatewayService.informDriver(
            roomId,
            this.io,
            current_info.driver,
            { origin_address: current_info.metadata.origin_address },
        );
        return;
    }

    @SubscribeMessage('driverHasArrived')
    async handleDriverArrival(@ConnectedSocket() client: SocketWithAuth) {
        const rooms = client.rooms;
      
        if (rooms.size > 1) {
            console.log([...rooms]);
            
            const id = [...rooms][1];
            console.log(id);
            const trip_id = await this.mapStore.getConnected(id);
            this.io.to(id).emit('driverHasArrived');
            await this.ridesGatewayService.driverArrival(trip_id);
        }
    }

    @SubscribeMessage('tripStart')
    async handleDriverStartTrip(@ConnectedSocket() client: SocketWithAuth) {
        const rooms = client.rooms;
        if (rooms.size >1) {
            const id = [...rooms][1];
            const trip_id = await this.mapStore.getConnected(id);
            this.io.to(id).emit('tripStarted');
            await this.ridesGatewayService.startTrip(trip_id);
        }
    }
}

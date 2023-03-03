import { Injectable } from '@nestjs/common';
import {
    RequestRoom,
    RidesMeta,
    SocketUsers,
} from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RedisRepositoryService } from 'src/modules/redis/services/redis-repository.service';
import { UsersService } from 'src/modules/users/users.service';
import { UpdateUsersLocationDto } from '../gateways/dto/update-location.dto';
import { Point, Search } from 'redis-om';
import { UsersOnline } from 'src/modules/redis/repository/user.repository';
import { Namespace, Server, Socket } from 'socket.io';
import { RideRequestDto } from '../gateways/dto/ride-request.dto';
import { LatLng } from '@googlemaps/google-maps-services-js';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';
import { TripsService } from './trips.service';
import * as moment from 'moment'
@Injectable()
export class RidesGatewayService {
    async startTrip(trip_id: number) {
          await this.tripService.update(trip_id, {
            status:'ongoing',
            start_date:moment().toDate()
          });
    }
    constructor(
        private readonly usersService: UsersService,
        private readonly redisRepository: RedisRepositoryService,
        private readonly tripService: TripsService,
    ) {}

    async driverArrival(trip_id: number) {
        await this.tripService.update(trip_id,{
        drival_arrival:moment().toDate()
        })
    }
    async updateLocation(id: number, data: UpdateUsersLocationDto) {
        console.log(data);

        const user = await this.redisRepository.getUserRepository().get(id);
        if (user) {
            user.location = data;
        }
        return this.redisRepository.getUserRepository().update(id, user);
    }
    async connect(client: SocketWithAuth) {
        const role = await this.whichRole(client.user.id);
        if (role == 'NONE') {
            client.disconnect(true);
        }

        const data: SocketUsers = {
            id: client.user.id,
            is_online: true,
            socket_id: client.id,
            max_distance: client.user.max_pickup_distance,
            location: {
                latitude: client.data.latitude || 0,
                longitude: client.data.longtitude || 0,
            },
            driverScore:
                role == 'DRIVER' ? client.user.credibility_score : null,
            role: role == 'DRIVER' ? 'driver' : 'rider',
        };
        const isSaved = await this.redisRepository
            .getUserRepository()
            .get(data.id);
        if (isSaved && isSaved.is_online) {
            return;
        }
        if (isSaved) {
            const entityId = isSaved['entityId'];
            await this.redisRepository.getUserRepository().delete(entityId);
            const user = await this.redisRepository
                .getUserRepository()
                .push(Object.assign(isSaved, data));
            return user;
        }

        const user = await this.redisRepository.getUserRepository().push(data);
        return user;
    }
    async disconnect(client: SocketWithAuth) {
        const user = await this.redisRepository
            .getUserRepository()
            .get(client.user.id);
        if (!user) return;
        user.is_online = false;

        await this.redisRepository.getUserRepository().update(user.id, user);
        return;
    }
    async initTrip(
        info: { driver: SocketUsers; metadata?: RidesMeta },
        rider_id: number,
    ) {
       const trip =  await this.tripService.create({
            rider_id,
            driver_id: info.driver.id,
            pickup: info.metadata.origin_address,
            destination: info.metadata.destination_address,
            status: 'unstarted',
            pickup_coords: info.metadata.pickup_coords,
            destination_coords: info.metadata.destination_coords,
        });
        return trip
    }
    /**
     * It finds the closest driver to the rider.
     * </code>
     * @param {SocketWithAuth} client - SocketWithAuth - this is the client that is requesting the
     * driver   const waitTimeInS = 10;   const waitTimeInS = 10;
     * @returns The closest driver to the rider.
     */
    async findDriver(data: RideRequestDto) {
        return this.redisRepository
            .getUserRepository()
            .findClosestDriver(this.toPoint(data.pickup));
    }
    async whichRole(id: number) {
        const user = await this.usersService.selectRelated(
            { id },
            {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        );

        const userRoles: string[] = user.roles.map((r) => r.role.name);
        const isPublic =
            userRoles.includes(PUBLIC_ROLES.DRIVER) ||
            userRoles.includes(PUBLIC_ROLES.RIDER);
        if (!isPublic) {
            return 'NONE';
        }
        return userRoles.includes(PUBLIC_ROLES.DRIVER) ? 'DRIVER' : 'RIDER';
    }

    async createRoom(riderId: number, drivers: UsersOnline[]) {
        const [currentDriver, ...nextDrivers] = drivers;
        const data: RequestRoom = {
            id: riderId,
            current_driver_id: currentDriver.id,
            next_driver_ids: nextDrivers.map((driver) => driver.id + ''),
            rider_id: riderId,
        };
        const room = await this.redisRepository
            .getRequestRoomRepository()
            .push(data);
        console.log(room);
        return room;
    }

    async deleteRoom(riderId: number) {
        const room = await this.redisRepository
            .getRequestRoomRepository()
            .get(riderId);
        if (room) {
            await this.redisRepository
                .getRequestRoomRepository()
                .delete(room['entity_id']);
        }
        return;
    }

    async informDriver(
        roomId: string,
        io: Namespace,
        driver: SocketUsers,
        data: any,
    ) {
        const socket = io.sockets.get(driver.socket_id);
        socket.emit('requestRides', { data, room_id: roomId });
    }
    toPoint(coordinates: Coordinate): Point {
        return {
            latitude: +coordinates.latitude,
            longitude: +coordinates.longitude,
        };
    }
}

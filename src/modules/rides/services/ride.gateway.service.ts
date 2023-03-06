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
import * as moment from 'moment';
import { FareService } from 'src/modules/fare/services/fare.service';
import { LocationServices } from 'src/modules/location/services/location.service';
import { MapStore } from '../helpers/map.store';
interface DriverMapStore {
    driver: SocketUsers;
    metadata?: RidesMeta;
}

@Injectable()
export class RidesGatewayService {
    constructor(
        private readonly usersService: UsersService,
        private readonly redisRepository: RedisRepositoryService,
        private readonly tripService: TripsService,
        private readonly faresService: FareService,
        private readonly locationService: LocationServices,
        private readonly mapStore: MapStore<DriverMapStore>,
    ) {}

    async updateLocation(id: number, data: UpdateUsersLocationDto) {
        const user = await this.redisRepository.getUserRepository().get(id);
        if (user) {
            user.location = data;
        }
        return this.redisRepository.getUserRepository().update(id, user);
    }
    async connect(client: SocketWithAuth) {
        const requestRole = client.handshake.headers.role as 'rider' | 'driver';
        const role = await this.roleAssinged(client.user.id, requestRole);
        if (role == 'NONE') {
            client.disconnect(true);
        }

        const data: SocketUsers = {
            id: client.user.id,
            is_online: true,
            socket_id: client.id,
            max_distance: client.user.max_pickup_distance,
            location: {
                latitude:
                    parseInt(<string>client.handshake.headers.latitude) ||
                    undefined,
                longitude:
                    parseInt(<string>client.handshake.headers.longtitude) ||
                    undefined,
            },
            driverScore:
                requestRole == 'driver' ? client.user.credibility_score : null,
            role: requestRole,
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
    async handleStartEnd(
        info: { driver: SocketUsers; metadata?: RidesMeta },
        rider_id: number,
    ) {
        const trip = await this.tripService.create({
            rider_id,
            driver_id: info.driver.id,
            pickup: info.metadata.origin_address,
            destination: info.metadata.destination_address,
            status: 'unstarted',
            pickup_coords: info.metadata.pickup_coords,
            destination_coords: info.metadata.destination_coords,
        });
        return trip;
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
    async roleAssinged(id: number, role: string) {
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
        return userRoles.includes(role);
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
    async startTrip(trip_id: number) {}

    async handleRideRequest(
        data: RideRequestDto,
        client: SocketWithAuth,
        io: Namespace,
    ) {
        try {
            const rider = client.user;
            const drivers = await this.findDriver(data);

            console.log(drivers);
            const roomId = rider.id + '';
            client.join(roomId);
            const location = await this.locationService.findByPoint(
                data.pickup,
            );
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
                io.to(roomId).emit('connectFailed', {
                    data: {
                        message: 'No drivers available',
                    },
                });
                return;
            }
            await this.informDriver(roomId, io, current_info.driver, {
                origin_address: info.origin_address,
            });
            return;
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error initializing rides' },
            };
        }
    }

    async handleRideResponse(data: any, client: SocketWithAuth, io: Namespace) {
        try {
            console.log(data);

            const accept = Boolean(data.accept);
            const roomId = data.room_id;
            if (accept) {
                client.join(roomId);
                io.to(roomId).emit('connectSuccess');
                const info = await this.mapStore.lastValue(roomId);
                const trip = await this.handleStartEnd(info, +roomId);
                await this.mapStore.connect(roomId, trip.id);
                return;
            }
            client.disconnect();
            const current_info = await this.mapStore.pop(roomId);
            if (current_info == null) {
                io.to(roomId).emit('connectFailed', {
                    data: {
                        message: 'No drivers available',
                    },
                });
                return;
            }
            await this.informDriver(roomId, io, current_info.driver, {
                origin_address: current_info.metadata.origin_address,
            });
            return;
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error accepting rides', error: e },
            };
        }
    }

    async handleDriverArrival(client: SocketWithAuth, io: Namespace) {
        try {
            const rooms = client.rooms;

            if (rooms.size > 1) {
                console.log([...rooms]);

                const id = [...rooms][1];
                console.log(id);
                const trip_id = await this.mapStore.getConnected(id);
                io.to(id).emit('driverHasArrived');
                await this.tripService.update(trip_id, {
                    drival_arrival: moment().toDate(),
                });
            }
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error occured', error: e },
            };
        }
    }

    async handleTripStart(client: SocketWithAuth, io: Namespace) {
        try {
            const rooms = client.rooms;
            if (rooms.size > 1) {
                const id = [...rooms][1];
                const trip_id = await this.mapStore.getConnected(id);
                io.to(id).emit('tripStarted');
                await this.tripService.update(trip_id, {
                    status: 'ongoing',
                    start_date: moment().toDate(),
                });
            }
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error occured', error: e },
            };
        }
    }

    async handleTripEnd(client: SocketWithAuth, io: Namespace) {
        try {
            const rooms = client.rooms;
            if (rooms.size > 1) {
                const id = [...rooms][1];
                const trip_id = await this.mapStore.getConnected(id);
                io.to(id).emit('tripStarted');
                await this.tripService.update(trip_id, {
                    status: 'completed',
                    end_date: moment().toDate(),
                });
            }
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error occured', error: e },
            };
        }
    }
}

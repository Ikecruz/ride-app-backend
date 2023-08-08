import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
    Logger,
    forwardRef,
} from '@nestjs/common';
import {
    RidesMeta,
    SocketUsers,
} from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES, PUBLIC_ROLES_NAMESPACE } from 'src/modules/auth/roles';
import { UsersService } from 'src/modules/users/users.service';
import { Point } from 'redis-om';
import { UsersOnlineRepository } from 'src/modules/redis/repository/user.repository';
import { Namespace } from 'socket.io';
import { RideRequestDto } from '../gateways/dto/ride-request.dto';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';
import { TripsService } from './trips.service';
import * as moment from 'moment';
import { FareService } from 'src/modules/fare/services/fare.service';
import { LocationServices } from 'src/modules/location/services/location.service';
import { MapStore } from '../helpers/map.store';
import { GoogleMapsApiService } from 'src/modules/google-maps-api/services/google-maps-api.service';
import { RideEndDto } from '../gateways/dto/ride-end.dto';
import { TripStatus } from '@prisma/client';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import RidesHelpers from '../helpers/rides.helpers';
import { TimeOnlineService } from 'src/modules/time-online/services/time_online.service';
import { CancelRideDto } from '../gateways/dto/cancel_ride.dto';
import { VehicleService } from 'src/modules/vehicle/services/vehicle.service';
import { VehicleTypeService } from 'src/modules/vehicle/services/vehicle-type.service';
import { DiscountService } from 'src/modules/discount/services/discount.service';
import { CardService } from 'src/modules/payment/services/card.service';
import { SessionStoreRepository } from 'src/modules/redis/repository/session.repository';
import { AdminGatewayService } from './admin.gateway.service';
import { isEqual } from 'lodash';
import { UpdateLocationDto } from 'src/modules/location/dtos/update-location.dto';
import { UpdateUsersLocationDto } from '../gateways/dto/update-location.dto';
interface DriverMapStore {
    driver: SocketUsers;
    metadata?: RidesMeta;
}

@Injectable()
export class RidesGatewayService {
    private readonly logger = new Logger(RidesGatewayService.name);
    constructor(
        private readonly usersService: UsersService,
        private readonly usersOnlineRepository: UsersOnlineRepository,
        private readonly sessionStoreRepository: SessionStoreRepository,
        private readonly tripService: TripsService,
        private readonly faresService: FareService,
        private readonly googleMapService: GoogleMapsApiService,
        private readonly locationService: LocationServices,
        private readonly settingsService: SettingsService,
        private readonly mapStore: MapStore<DriverMapStore>,
        private readonly timeOnlineService: TimeOnlineService,
        private readonly vehicleService: VehicleService,
        private readonly vehicleTypeService: VehicleTypeService,
        private readonly discountService: DiscountService,
        @Inject(forwardRef(() => CardService))
        private readonly cardService: CardService,
        private readonly adminGatewayService: AdminGatewayService,
    ) {}

    async connect(client: SocketWithAuth) {
        try {
            const requestRole = client.handshake.headers.role as
                | PUBLIC_ROLES_NAMESPACE.DRIVER
                | PUBLIC_ROLES_NAMESPACE.RIDER;
            const oweLimit = parseInt(
                (await this.settingsService.get('MAXIMUM_OWED_AMOUNT')).value,
                10,
            );
            const role = await this.roleAssigned(client.user.id, requestRole);
            if (!role) {
                client.disconnect(true);
                return;
            }

            let vehicle;
            if (requestRole === PUBLIC_ROLES.DRIVER) {
                try {
                    vehicle = await this.vehicleService.findByUser(
                        client.user.id,
                    );
                } catch (error) {
                    this.logger.error(error);
                    client.emit('exception', {
                        message: 'This driver does not have a vehicle yet',
                    });
                    client.disconnect(true);
                    return;
                }
            }

            // if (
            //     requestRole == PUBLIC_ROLES.DRIVER &&
            //     !(await this.usersService.driverCanBeOnline(client.user.id))
            // ) {
            //
            //     client.disconnect(true);
            // }

            // Check if the user has a negative account balance
            const isOwing =
                Math.abs(Number(client.user.account_balance)) >= oweLimit;

            // Prepare the data for storing in the users online repository
            const data: SocketUsers = {
                id: client.user.id,
                is_online: true,
                rating: client.user.id,
                socket_id: client.id,
                acceptable_rides: isOwing ? 'card' : 'both',
                max_distance: client.user.max_pickup_distance || null,
                fence: '',
                is_in_ride: false,
                arrival_time: 0,
                bearing: '',
                location: {
                    latitude:
                        parseInt(
                            client.handshake.headers.latitude as string,
                            10,
                        ) || null,
                    longitude:
                        parseInt(
                            client.handshake.headers.longtitude as string,
                            10,
                        ) || null,
                },
                driverScore:
                    requestRole === PUBLIC_ROLES.DRIVER
                        ? client.user.credibility_score
                        : null,
                role: requestRole,
                vehicle_type:
                    requestRole === PUBLIC_ROLES.DRIVER
                        ? vehicle.vehicle_type.name
                        : '',
            };

            // Check if the user is already saved and online
            const isSaved = await this.usersOnlineRepository.get(data.id);
            if (isSaved && isSaved.is_online == true) {
                // If the user is already online, return without further action
                return;
            }

            if (isSaved) {
                // If the user is already saved but offline, update the data and delete the existing entry
                const entityId = isSaved['entityId'];
                data.fence = isSaved.fence;
                data.is_in_ride = isSaved.is_in_ride;
                if (
                    (!data.location?.latitude || !data.location?.longitude) &&
                    isSaved.location != null
                ) {
                    data.location = isSaved.location;
                }
                await this.usersOnlineRepository.delete(entityId);
            }

            if (!data.location?.latitude || !data.location?.longitude) {
                // If the location coordinates are missing, set the location property to null
                data.location = null;
            }

            // Store the user data in the users online repository
            const user = await this.usersOnlineRepository.push(data);
            const session = await this.sessionStoreRepository.get(
                client.user.id,
            );
            if (session) {
                const state = await this.getState(session.trip_id);
                const rider = await this.usersOnlineRepository.get(+session.roomId)
                session['data']['rider']= rider 
                await this.mapStore.updateLastValue(
                    session.roomId,
                    session.data,
                );
                await this.mapStore.connect(session.roomId, session.trip_id);
                client.emit('sessionRestored', { session, state });
                client.join(session.roomId);
            }
            // Save the online time for the user
            await this.mapStore.saveTime(`${data.id}`, 'online', new Date());

            return user;
        } catch (error) {
            // Log any errors that occur during the process
            this.logger.log(error);
        }
    }
    async getState(trip_id: number) {
        const trip = await this.tripService.find(trip_id);
        if (trip.driver_arrival == null) {
            return 'created';
        }
        if (trip.driver_arrival && trip.status == 'unstarted') {
            return 'arrival';
        }
        return 'ongoing';
    }

    async disconnect(client: SocketWithAuth) {
        const user = await this.usersOnlineRepository.get(client.user.id);
        if (!user) return;
        user.is_online = false;
        await this.usersOnlineRepository.update(user.id, user);
        const timeInfo = await this.mapStore.saveTime(
            `${user.id}`,
            'offline',
            new Date(),
        );
        await this.timeOnlineService.create(user.id, {
            login_date: timeInfo.online,
            logout_date: timeInfo.offline,
        });
        return;
    }

    async updateLocation(
        id: number,
        data: UpdateUsersLocationDto,
        client: SocketWithAuth,
        io: Namespace,
    ) {
      
            const user = await this.usersOnlineRepository.get(id);
            const latlong: Coordinate = {
                latitude: data.latitude,
                longitude: data.longitude,
            };
            const location = await this.locationService.findByPoint(latlong);
            if (user) {
                user.location = this.toPoint(latlong);
                user.socket_id = client.id;
                user.bearing = data.bearing;
            }
            if (!location && !user.is_in_ride) {
                throw new HttpException(
                    'Not operating in these area',
                    HttpStatus.BAD_REQUEST,
                );
            }
            if (user.is_in_ride) {
                const trip = await this.tripService.findByRole(
                    user.id,
                    ['ongoing', 'unstarted'],
                    user.role,
                );
                if (trip) {
                    const info = await this.googleMapService.distanceMatrix(
                        data,
                        trip.destination_coords as unknown as Coordinate,
                    );
                    if (info) {
                        const {
                            rows: [
                                {
                                    elements: [{ duration }],
                                },
                            ],
                        } = info;
                        const duration_in_mins = Math.ceil(duration.value);
                        user.arrival_time = duration_in_mins;
                    }

                    io.to(trip.rider_id.toString()).emit('locationChange', {
                        for: user.role,
                        data,
                    });
                }
            }
            if (location) {
                user.fence = location.name;
            }
            const info = await this.usersOnlineRepository.update(id, user);
            const allListeners = await this.mapStore.getAllDriversSubscribers();
            const alldrivers =
                await this.usersOnlineRepository.findAllDrivers();
            allListeners.forEach((id) => {
                const driverSocket = io.sockets.get(id);
                if (!driverSocket) return;
                driverSocket.emit('allDrivers', { data: alldrivers });
            });
            await this.adminGatewayService.alertChange();
            return info;
       
    }

    /**
     * It finds the closest driver to the rider.
     * </code>
     * @param {SocketWithAuth} client - SocketWithAuth - this is the client that is requesting the
     * driver   const waitTimeInS = 10;   const waitTimeInS = 10;
     * @returns The closest driver to the rider.
     */
    async findDrivers(data: RideRequestDto) {
        const vehicle_type = (
            await this.vehicleTypeService.findOne(data.vehicle_type_id)
        ).name;

        const location = await this.locationService.findByPoint(data.pickup);
        if (!location) {
            throw new Error('No location found in the coordinates');
        }
        return this.usersOnlineRepository.findClosestDrivers(
            this.toPoint(data.pickup),
            location,
            data.mode,
            vehicle_type,
        );
    }

    async roleAssigned(id: number, role: string): Promise<boolean> {
        const user = await this.usersService.selectFirstRelated(
            { id },
            { roles: { include: { role: true } } },
        );

        // Extract the role names from the user's roles
        const userRoleNames = user.roles.map((role) => role.role.name);

        // Check if the user has any public roles
        const hasPublicRole = userRoleNames.some((roleName) =>
            [PUBLIC_ROLES.RIDER, PUBLIC_ROLES.DRIVER].includes(roleName),
        );

        // If the user doesn't have any public roles, return false
        if (!hasPublicRole) {
            return false;
        }

        // Check if the user has the specified role
        return userRoleNames.includes(role);
    }

    // async createRoom(riderId: number, drivers: UsersOnline[]) {
    //     const [currentDriver, ...nextDrivers] = drivers;
    //     const data: RequestRoom = {
    //         id: riderId,
    //         current_driver_id: currentDriver.id,
    //         next_driver_ids: nextDrivers.map((driver) => driver.id + ''),
    //         rider_id: riderId,
    //     };
    //     const room = await this.redisUsersRepository
    //         ()
    //         .push(data);
    //     console.log(room);
    //     return room;
    // }

    // async deleteRoom(riderId: number) {
    //     const room = await this.redisRepository
    //         .getRequestRoomRepository()
    //         .get(riderId);
    //     if (room) {
    //         await this.redisRepository
    //             .getRequestRoomRepository()
    //             .delete(room['entity_id']);
    //     }
    //     return;
    // }

    async informDriver(
        roomId: string,
        io: Namespace,
        driver: SocketUsers,
        data: any,
    ) {
        const driverSocket = io.sockets.get(driver.socket_id);
        if (!driverSocket) {
            const currentInfo = await this.mapStore.pop(roomId);
            if (currentInfo === null) {
                io.to(roomId).emit('connectFailed', {
                    data: {
                        message: 'No drivers available',
                    },
                });
                return;
            }

            await this.informDriver(roomId, io, currentInfo.driver, data);
            return;
        }
        io.to(roomId).emit('connectingTo', driver);
        driverSocket.emit('requestRides', { data, room_id: roomId });
    }
    toPoint(coordinates: Coordinate): Point {
        return {
            latitude: +coordinates.latitude,
            longitude: +coordinates.longitude,
        };
    }

    async handleRideRequest(
        data: RideRequestDto,
        client: SocketWithAuth,
        io: Namespace,
    ) {
        try {
            const rider = client.user;
            const { is_in_ride } = await this.usersOnlineRepository.get(
                rider.id,
            );
            if (is_in_ride) {
                client.emit('exception', {
                    message: 'User is in ride',
                });
                return;
            }
            if (
                data.mode == 'card' &&
                (await this.cardService.findActive(rider.id)) == null
            ) {
                client.emit('exception', {
                    message: 'User does not have card',
                });
                return;
            }
            if (isEqual(data.pickup, data.dropoff)) {
                client.emit('exception', {
                    message: "Pickup can't be same as destination",
                });
                return;
            }

            const drivers = await this.findDrivers(data);
            const location = await this.locationService.findByPoint(
                data.pickup,
            );
            if (data.discount_id) {
                const canUse = await this.discountService.checkUsability(
                    data.discount_id,
                    rider.id,
                    location.id,
                );
                if (!canUse) {
                    client.emit('exception', {
                        message: 'Cant use discount',
                    });
                    return;
                }
            }
            if (!drivers) {
                client.emit('exception', {
                    message: 'No drivers found in this location',
                });
                return;
            }

            const roomId = String(rider.id);
            client.join(roomId);

            const fare = await this.faresService.findByLocation(
                location.id,
                data.vehicle_type_id,
            );
            const info = await this.faresService.calculateDistanceFare(
                data.pickup,
                data.dropoff,
                location.id,
                data.vehicle_type_id,
            );

            const driversWithMeta = drivers.map((driver) => ({
                driver,
                metadata: {
                    ...info,
                    pickup_coords: data.pickup,
                    destination_coords: data.dropoff,
                    location_fare: fare,
                    payment_mode: data.mode,
                    vehicle_type_id: data.vehicle_type_id,
                    discount_id: data.discount_id,
                },
            }));

            await this.mapStore.set(roomId, new Set(driversWithMeta));
            const current_info = await this.mapStore.pop(roomId);

            if (current_info === null) {
                io.to(roomId).emit('connectFailed', {
                    data: {
                        message: 'No drivers available',
                    },
                });
                return;
            }
            await this.mapStore.saveRequest(roomId);
            await this.informDriver(roomId, io, current_info.driver, {
                origin_address: info.origin_address,
                rider: client.user,
                duration: current_info.metadata.duration,
                distance: current_info.metadata.distance,
                payment_mode: current_info.metadata.payment_mode,
                pickup: current_info.metadata.pickup_coords,
                destination: current_info.metadata.destination_coords,
                waiting_time: fare.waiting_time_limit,
            });
            return;
        } catch (error) {
            console.error(error);
            client.emit('exception', {
                message: error.message,
            });
            return;
        }
    }

    async handleRideResponse(data: any, client: SocketWithAuth, io: Namespace) {
        try {
            const canUse = await this.mapStore.useRequest(data.room_id);
            if (!canUse) {
                return {
                    event: 'exception',
                    data: { message: 'Invalid room id' },
                };
            }
            const accept = Boolean(data.accept);
            const roomId = data.room_id;
            const info = await this.mapStore.lastValue(roomId);
            const location = await this.locationService.findByPoint(
                info.metadata.pickup_coords,
            );
            const { location: driver_location } =
                await this.usersOnlineRepository.get(client.user.id);
            await this.tripService.createRideRequest({
                destination: info.metadata.destination_address,
                pickup_location_id: location.id,
                driver_id: info.driver.id,
                rider_id: +roomId,
                status: accept ? 'accepted' : 'rejected',
            });
            if (accept) {
                client.join(roomId);
                io.to(roomId).emit('connectSuccess', {
                    driver: client.user,
                    driver_location,
                    destination: info.metadata.destination_address,
                });

                const trip = await this.tripService.create({
                    rider_id: +roomId,
                    driver_id: info.driver.id,
                    pickup: info.metadata.origin_address,
                    destination: info.metadata.destination_address,
                    status: 'unstarted',
                    pickup_coords: info.metadata.pickup_coords,
                    destination_coords: info.metadata.destination_coords,
                    fare_id: info.metadata.location_fare.id,
                });
                const rider = await this.usersOnlineRepository.get(
                    trip.rider_id,
                );
                await this.mapStore.connect(roomId, trip.id);
                await this.usersOnlineRepository.update(info.driver.id, {
                    ...info.driver,
                    is_in_ride: true,
                });
                await this.usersOnlineRepository.update(trip.rider_id, {
                    ...rider,
                    is_in_ride: true,
                });
                const driver_session = {
                    data: info,
                    id: trip.driver_id,
                    roomId,
                    trip_id: trip.id,
                };
                const rider_session = {
                    data: info,
                    id: trip.rider_id,
                    roomId,
                    trip_id: trip.id,
                };
                this.sessionStoreRepository.push(driver_session);
                this.sessionStoreRepository.push(rider_session);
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
                rider: await this.usersService.findOne(+roomId),
                duration: current_info.metadata.duration,
                distance: current_info.metadata.distance,
                payment_mode: current_info.metadata.payment_mode,
                pickup: current_info.metadata.pickup_coords,
                destination: current_info.metadata.destination_coords,
                waiting_time:
                    current_info.metadata.location_fare.waiting_time_limit,
            });
            return;
        } catch (e) {
            console.log(e);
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
                io.to(id).emit('driverHasArrived', {});
                await this.tripService.update(trip_id, {
                    driver_arrival: moment().toDate(),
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
                await this.tripService.update(trip_id, {
                    status: 'ongoing',
                    start_date: moment().toDate(),
                });
                io.to(id).emit('tripStarted');
            }
        } catch (e) {
            return {
                event: 'exception',
                data: { message: 'Error occured', error: e },
            };
        }
    }

    async handleTripEnd(
        client: SocketWithAuth,
        io: Namespace,
        data: RideEndDto,
    ) {
        const { role } = await this.usersOnlineRepository.get(client.user.id);
        //  const status: TripStatus =  role == PUBLIC_ROLES.DRIVER ? 'completed' : 'cancelled';
        const status: TripStatus = 'completed';
        try {
            const rooms = client.rooms;
            if (rooms.size > 1) {
                const roomId = [...rooms][1];
                const trip_id = await this.mapStore.getConnected(roomId);
                const {
                    metadata: { payment_mode, vehicle_type_id, discount_id },
                    driver,
                } = await this.mapStore.lastValue(roomId);
                const end_date = moment();
                const trip = await this.tripService.find(trip_id);
                const time = Math.ceil(
                    moment(end_date).diff(
                        moment(trip.start_date),
                        'minutes',
                        true,
                    ),
                );
                await this.tripService.update(trip.id, {
                    status,
                    duration: time,
                    end_date: end_date.toDate(),
                });

                const wait_time = Math.ceil(
                    moment(trip.start_date).diff(
                        moment(trip.driver_arrival),
                        'minutes',
                        true,
                    ),
                );

                const mapsInfo = await this.googleMapService.distanceMatrix(
                    trip.pickup_coords as unknown as Coordinate,
                    data.dropoff,
                );
                const {
                    rows: [
                        {
                            elements: [{ distance }],
                        },
                    ],
                } = mapsInfo;
                const haversine = RidesHelpers.distanceBetween(
                    this.toPoint(trip.pickup_coords as unknown as Coordinate),
                    this.toPoint(data.dropoff),
                );
                console.log(mapsInfo, 'Map Info');
                console.log(haversine, 'Haversine');

                let distanceInM = 0;
                if (!distance || !distance.value) {
                    distanceInM = haversine;
                } else {
                    distanceInM = distance.value;
                }
                const distanceInKm = Math.ceil(distanceInM / 1000);

                const fare_info = await this.faresService.calculatePrice(
                    time,
                    distanceInKm,
                    trip.fare.location_id,
                    vehicle_type_id,
                    wait_time,
                );
                const tripfare = await this.tripService.createTripFare(
                    trip.id,
                    {
                        total: fare_info.price,
                        base_fare: fare_info.base.base_fare,
                        payment_mode,
                        discount_id,
                    },
                );
                io.to(roomId).emit('tripEnded', {
                    fare: fare_info,
                    id: trip.id,
                });
                const { account_balance } = await this.usersService.findOne(
                    driver.id,
                );
                const newaccbal =
                    payment_mode == 'card'
                        ? Number(account_balance) + tripfare.driver_commission
                        : Number(account_balance) - tripfare.admin_commission;
                await this.usersService.updateFields(driver.id, {
                    account_balance: newaccbal,
                });
                const rider = await this.usersOnlineRepository.get(
                    trip.rider_id,
                );
                await Promise.all([
                    this.usersOnlineRepository.update(trip.rider_id, {
                        ...rider,
                        is_in_ride: false,
                    }),
                    this.usersOnlineRepository.update(trip.driver_id, {
                        ...driver,
                        is_in_ride: false,
                    }),
                ]);
                if (discount_id) {
                    await this.discountService.updateUse(discount_id, +roomId);
                }
                await this.sessionStoreRepository.delete(trip.rider_id);
                await this.sessionStoreRepository.delete(trip.driver_id);

                io.sockets.forEach((s) => {
                    s.leave(roomId);
                });
            }
        } catch (e) {
            console.log(e);

            return {
                event: 'exception',
                data: { message: 'Error occured', error: e },
            };
        }
    }

    async findAllDrivers(client: SocketWithAuth, io: Namespace) {
        this.mapStore.addDriverSunscriber(client.id);
        const data = await this.usersOnlineRepository.findAllDrivers();
        client.emit('allDrivers', { data });
    }

    async handleCancelRide(
        client: SocketWithAuth,
        io: Namespace,
        data: CancelRideDto,
    ) {
        try {
            const rooms = client.rooms;
            const user = await this.usersOnlineRepository.get(client.user.id);
            if (rooms.size > 1) {
                const roomId = [...rooms][1];
                const trip_id = await this.mapStore.getConnected(roomId);
                const trip = await this.tripService.findUnstarted(trip_id);
                await this.tripService.update(trip.id, {
                    status: 'cancelled',
                    duration: 0,
                    end_date: new Date(),
                    cancelledBy: user.role,
                    cancel_reason: data.cancel_reason,
                });
                io.to(roomId).emit('tripCancelled');
                const [rider, driver] = await Promise.all([
                    this.usersOnlineRepository.get(trip.rider_id),
                    this.usersOnlineRepository.get(trip.driver_id),
                ]);
                await Promise.all([
                    this.usersOnlineRepository.update(trip.rider_id, {
                        ...rider,
                        is_in_ride: false,
                    }),
                    this.usersOnlineRepository.update(trip.driver_id, {
                        ...driver,
                        is_in_ride: false,
                    }),
                ]);
                await this.sessionStoreRepository.delete(trip.rider_id);
                await this.sessionStoreRepository.delete(trip.driver.id);
                io.sockets.forEach((s) => {
                    s.leave(roomId);
                });
            }
        } catch (e: unknown) {
            if (e instanceof BadRequestException) {
                client.emit('exception', {
                    message: "Current ride can't be cancelled",
                });
            }
        }
    }

    async handleCancelRequest(client: SocketWithAuth, io: Namespace) {
        try {
            await this.mapStore.useRequest(client.user.id + '');
        } catch (e) {}
    }
}

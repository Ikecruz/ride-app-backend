import { Injectable } from '@nestjs/common';
import {
    RequestRoom,
    SocketUsers,
} from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RedisRepositoryService } from 'src/modules/redis/services/redis-repository.service';
import { UsersService } from 'src/modules/users/users.service';
import { UpdateUsersLocationDto } from '../gateways/dto/update-location.dto';
import { Search } from 'redis-om';
import { UsersOnline } from 'src/modules/redis/repository/user.repository';
import { Namespace, Server, Socket } from 'socket.io';

@Injectable()
export class RidesGatewayService {
    constructor(
        private readonly usersService: UsersService,
        private readonly redisRepository: RedisRepositoryService,
    ) {}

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

    /**
     * It finds the closest driver to the rider.
     * </code>
     * @param {SocketWithAuth} client - SocketWithAuth - this is the client that is requesting the
     * driver
     * @returns The closest driver to the rider.
     */
    async findDriver(client: SocketWithAuth) {
        const user = await this.redisRepository
            .getUserRepository()
            .get(client.user.id);
        return this.redisRepository
            .getUserRepository()
            .findClosestDriver(user.location);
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

    async informDrivers(roomId: string, io: Namespace, drivers: SocketUsers[]) {
        if (drivers.length == 0) {
            return {
                event: 'connectFailed',
                data: { message: 'no drivers found' },
            };
        }
        const [current, ...rest] = drivers;
        const waitTimeInS = 10;
        io.to(current.socket_id)
            .timeout(waitTimeInS * 1000)
            .emit('requestRides', current, async (err: any, response: any) => {
                if (err) {
                    console.error(err);
                    io.to(roomId).emit('connectFailed', {
                        message: 'Timeout connecting',
                    });
                    return this.informDrivers(roomId, io, rest);
                }
                console.info(response);

                if (Array.isArray(response) && response[0] == true) {
                    const socket = io.sockets.get(current.socket_id);
                    socket.join(roomId);
                    io.to(roomId).emit('connectSuccess', current);
                }
                return this.informDrivers(roomId, io, rest);
            });
    }
}

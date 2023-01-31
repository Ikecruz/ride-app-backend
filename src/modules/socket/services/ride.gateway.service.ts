import { RidesHelpers } from './../../rides/helpers/rides.helpers';
import { Injectable } from '@nestjs/common';
import { SocketConnectedUser } from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RedisRepositoryService } from 'src/modules/redis/services/redis-repository.service';
import { UsersService } from 'src/modules/users/users.service';
import { UpdateUsersLocationDto } from '../gateways/rides/dto/update-location.dto';
import { Search } from 'redis-om';
import { UsersOnline } from 'src/modules/redis/repository/user.repository';

@Injectable()
export class RidesGatewayService {
    constructor(
        private readonly usersService: UsersService,
        private readonly redisRepository: RedisRepositoryService,
    ) {}

    async updateLocation(id: number, data: UpdateUsersLocationDto) {
        const join = {
            id,
            ...data,
        };
        console.log(join);
        
        const userOnline = await this.redisRepository
            .getUserRepository()
            .search()
            .where('id')
            .equals(id)
            .first();
        await this.redisRepository
            .getUserRepository()
            .createAndSave({ ...userOnline, ...join });
    }
    async connect(client: SocketWithAuth) {
        const role = await this.whichRole(client.user.id);
        if (role == 'NONE') {
            client.disconnect(true);
        }

        const data: SocketConnectedUser = {
            id: client.user.id,
            location: {
                latitude: client.data.latitude || 0,
                longitude: client.data.longtitude || 0,
            },
            role: role == 'DRIVER' ? 'driver' : 'rider',
        };
        const user = this.redisRepository
            .getUserRepository()
            .createAndSave(data);
        return;
    }
    async disconnect(client: SocketWithAuth) {
        const role = await this.whichRole(client.user.id);
        const userOnline = await this.redisRepository
            .getUserRepository()
            .search()
            .where('id')
            .equals(client.user.id)
            .first();
        await this.redisRepository
            .getUserRepository()
            .remove(userOnline.entityId);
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
        const rider = await this.redisRepository
            .getUserRepository()
            .search()
            .where('id')
            .equals(client.user.id)
            .first();
        const usersRepo = await this.redisRepository.getUserRepository();
        const closest = await usersRepo
            .search()
            .where((t) =>
                t.where((t) =>
                    t
                        .where('location')
                        .inCircle((circle) =>
                            circle.origin(rider.toJSON().location).radius(2),
                        ),
                ),
            )
            .all();
        const results = closest.map((result) => {
            const distance = RidesHelpers.distance(
                rider.toJSON().location,
                result.toJSON().location,
            );
            return  {...rider.toJSON(),distance} ;
        });
       return results.sort((a, b) => a.distance - b.distance)[0];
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
}

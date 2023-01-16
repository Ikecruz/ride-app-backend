import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { SocketConnectedUser } from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RedisRepositoryService } from 'src/modules/redis/services/redis-repository.service';
import { UsersService } from 'src/modules/users/users.service';
import { UpdateUsersLocationDto } from '../gateways/rides/dto/update-location.dto';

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
        const role = await this.whichRole(id)
        if(role=="DRIVER"){
           return await this.redisRepository.update("driversOnline",join,"id",id)
            
        }     
        return await this.redisRepository.update("ridersOnline",join,"id",id)
         
    }
    async connect(client: SocketWithAuth) {
        const role = await this.whichRole(client.user.id);
        if (role == 'NONE') {
            client.disconnect(true);
        }

        const data: SocketConnectedUser = {
            id: client.user.id,
            latitude: client.data.latitude || '',
            longtitude: client.data.longtitude || '',
        };

        if (role == 'DRIVER') {
            await this.redisRepository.set('driversOnline', data, 'id');
            return;
        }
        await this.redisRepository.set('ridersOnline', data, 'id');
        return;
    }
    async disconnect(client: SocketWithAuth) {
        const role = await this.whichRole(client.user.id);

        if (role == 'DRIVER') {
            const data: SocketConnectedUser[] = await this.redisRepository.get(
                'driversOnline',
            );
       
            const deleted =
                await this.redisRepository.delete<SocketConnectedUser>(
                    'driversOnline',
                    'id',
                    client.user.id,
                );
        
        }
        const data: SocketConnectedUser[] = await this.redisRepository.get(
            'ridersOnline',
        );
    
        const deleted = await this.redisRepository.delete<SocketConnectedUser>(
            'ridersOnline',
            'id',
            client.user.id,
        );
  
        return;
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

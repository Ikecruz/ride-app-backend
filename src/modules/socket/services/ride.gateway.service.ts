import { Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { SocketConnectedUser } from 'src/common/types/socketConnectedUsers.type';
import { SocketWithAuth } from 'src/common/types/socketWithAuth.type';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { RedisRepositoryService } from 'src/modules/redis/services/redis-repository.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class RidesGatewayService {
    constructor(private readonly usersService: UsersService,private readonly redisRepository:RedisRepositoryService) {}
    async connect(client: SocketWithAuth) {
        const user = await this.usersService.selectRelated(
            { id: client.user.id },
            {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        );

        const userRoles: string[] = user.roles.map((r) => r.role.name);
        
        const isPublicUser =
            userRoles.includes(PUBLIC_ROLES.DRIVER) ||
            userRoles.includes(PUBLIC_ROLES.RIDER);
        if (!isPublicUser) {
            client.disconnect(true);
        }
        const data:SocketConnectedUser = {
            user:client.user,
            latitude:'',
            longtitude:'',
        }

       
        
      if(userRoles.includes(PUBLIC_ROLES.DRIVER)){
        await this.redisRepository.set("driversOnline",data)
        return
      }
      await this.redisRepository.set("ridersOnline",data)
      return
    }
    async disconnect(client: SocketWithAuth) {
        const user = await this.usersService.selectRelated(
            { id: client.user.id },
            {
                roles: {
                    include: {
                        role: true,
                    },
                },
            },
        );

        const userRoles: string[] = user.roles.map((r) => r.role.name);
        if(userRoles.includes(PUBLIC_ROLES.DRIVER)){
          const data:SocketConnectedUser[] = await this.redisRepository.get("driversOnline")
          console.log(data)
          const deleted = await this.redisRepository.delete<SocketConnectedUser>("driversOnline",(value)=>value.user.id!==user.id)
          }
          const data:SocketConnectedUser[] = await this.redisRepository.get("ridersOnline")
          console.log(data)
          const deleted = await this.redisRepository.delete<SocketConnectedUser>("ridersOnline",(value)=>value.user.id!==user.id)
          return
        }
    
}

import { Injectable } from '@nestjs/common';
import { SocketWithAuth } from 'src/common/types';
import { UsersOnlineRepository } from 'src/modules/redis/repository/user.repository';

@Injectable()
export class AdminGatewayService {
    private readonly subscribers = new Map<string,SocketWithAuth>();
    constructor(
        private readonly usersOnlineRepository: UsersOnlineRepository,
    ) {}

    async subscribeToMapView(client: SocketWithAuth) {
        if (this.subscribers.has(client.id)) return;
        this.subscribers.set(client.id,client);
        const { offline: offline_drivers, online: online_drivers } =
            await this.usersOnlineRepository.findAllDrivers();
        const { offline: offline_riders, online: online_riders } =
            await this.usersOnlineRepository.findAllRiders();

        client.emit('allUsers', {
            drivers: {
                offline_drivers,
                online_drivers,
                length: offline_drivers.length + online_drivers.length,
            },
            riders: {
                offline_riders,
                online_drivers,
                length: offline_riders.length + online_riders.length,
            },
        });
    }

    async unsubscribe(client:SocketWithAuth){
        if (this.subscribers.has(client.id)) {
            this.subscribers.delete(client.id)
        }
    }

    async alertChange(){
        this.subscribers.forEach(async (client)=>{
              const { offline: offline_drivers, online: online_drivers } =
                  await this.usersOnlineRepository.findAllDrivers();
              const { offline: offline_riders, online: online_riders } =
                  await this.usersOnlineRepository.findAllRiders();

              client.emit('allUsers', {
                  drivers: {
                      offline_drivers,
                      online_drivers,
                      length: offline_drivers.length + online_drivers.length,
                  },
                  riders: {
                      offline_riders,
                      online_drivers,
                      length: offline_riders.length + online_riders.length,
                  },
              });
        })
    }
}

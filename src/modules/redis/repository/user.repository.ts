import { Injectable } from '@nestjs/common';
import { Location, PaymentMode } from '@prisma/client';
import { Redis } from 'ioredis';
import { Entity, Schema, Client, Point } from 'redis-om';
import { SocketUsers } from 'src/common/types/socketConnectedUsers.type';
import RidesHelper from '../../rides/helpers/rides.helpers';
import { RedisRepositoryService } from '../services/redis-repository.service';


export class UsersOnline extends Entity {}
@Injectable()
export class UsersOnlineRepository {
    private schema: Schema<UsersOnline>;
    private client: Client;
    constructor(private readonly redis: RedisRepositoryService) {
        this.client = redis.getClient();
        this.schema = new Schema(
            UsersOnline,
            {
                id: { type: 'number' },
                location: { type: 'point' },
                is_online: { type: 'boolean' },
                driverScore: { type: 'number', sortable: true },
                is_in_ride: { type: 'boolean' },
                fence: { type: 'text' },
                arrival_time: { type: 'number' },
                role: { type: 'string' },
                socket_id: { type: 'string' },
                acceptable_rides: { type: 'string' },
            },
            {
                dataStructure: 'JSON',
                indexedDefault: true,
            },
        );
    }
    getRepository() {
        const repo = this.client.fetchRepository(this.schema);
        repo.createIndex()
        return repo;
    }

    async push(data: SocketUsers) {
        const info = await this.getRepository().createAndSave(data);
        return info;
    }

    async get(id: number) {
        const info = await this.getRepository()
            .search()
            .where('id')
            .equals(id)
            .first();
        if (!info) {
            return null;
        }
        return info.toJSON() as SocketUsers;
    }

    async list() {
        return this.getRepository().search().all();
    }

    async update(id: number, data: SocketUsers) {
        const oldData = await this.get(id);
        const entityId = oldData['entityId'];
        await this.delete(entityId);
        await this.push(data);

        return data;
    }
    async delete(id: string) {
        return this.getRepository().remove(id);
    }
    async findAllDrivers(location: string, mode: PaymentMode) {
        console.log(location);

        const all = await this.getRepository()
            .search()
            .where((s) => {
                s.where('role')
                    .equals('driver')
                    .and((s) => {
                        s.where('is_online').equals(true);
                        return s;
                    });
                return s;
            })
            .all();
        console.log(all);

        return all
            .map((map) => map.toJSON() as SocketUsers)
            .filter((driver) => driver.fence == location).filter((driver)=>{
                switch(mode){
                    case 'card':
                        return true
                    case 'cash':
                        return driver.acceptable_rides=="both" || driver.acceptable_rides=="card"
                }
            });
    }

    async findClosestDriver(
        pickup: Point,
        location: Location,
        mode: PaymentMode,
    ) {
        const allDrivers = await this.findAllDrivers(location.name, mode);
        const data = allDrivers;
        return RidesHelper.filterAndSort(data, pickup);
    }
}

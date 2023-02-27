import { Redis } from 'ioredis';
import { Entity, Schema, Client, Point } from 'redis-om';
import { SocketUsers } from 'src/common/types/socketConnectedUsers.type';
import RidesHelper from '../../rides/helpers/rides.helpers';

export interface UsersOnline {
    id: number;
    location?: {
        latitude: number;
        longitude: number;
    };
    max_distance: number;
    driverScore?: number;
    role: 'driver' | 'rider';
    is_online: boolean;
    socket_id:string
}
export class UsersOnline extends Entity {}
export class UsersOnlineRepository {
    private schema: Schema<UsersOnline>;
    private client: Client;
    constructor(client: Client) {
        this.client = client;
        this.schema = new Schema(
            UsersOnline,
            {
                id: { type: 'number' },
                location: { type: 'point' },
                is_online: { type: 'boolean' },
                driverScore: { type: 'number', sortable: true },
                role: { type: 'string' },
                socket_id:{type:'string'}
            },
            {
                dataStructure: 'JSON',
                indexedDefault: true,
            },
        );
    }
    static getInstance(client: Client) {
        const instance = new UsersOnlineRepository(client);
        return instance;
    }
    getRepository() {
        const repo = this.client.fetchRepository(this.schema);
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
    async findAllDrivers() {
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
            console.log();
            
        return all.map((map)=>map.toJSON() as SocketUsers) ;
    }

    async findClosestDriver(riderLocation: Point) {
        const allDrivers = await this.findAllDrivers();
        const data = allDrivers;
        return RidesHelper.filterAndSort(data, riderLocation);
    }
}

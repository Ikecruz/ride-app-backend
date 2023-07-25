import { Client, Entity, Repository, Schema } from 'redis-om';
import { RedisRepositoryService } from '../services/redis-repository.service';
import { RidesSession } from 'src/common/types/socketConnectedUsers.type';
import { Injectable } from '@nestjs/common';

export class SessionStore extends Entity {}
@Injectable()
export class SessionStoreRepository {
    private schema: Schema<SessionStore>;
    private client: Client;
    private repository: Repository<SessionStore>;
    constructor(private readonly redis: RedisRepositoryService) {
        this.client = redis.getClient();
        this.schema = new Schema(
            SessionStore,
            {
                id: { type: 'number' },
                data: { type: 'string' },
                roomId: { type: 'string' },
                trip_id: { type: 'number' },
            },
            {
                dataStructure: 'JSON',
                indexedDefault: true,
            },
        );
        this.initRepository();
    }

    private async initRepository() {
        this.repository = this.client.fetchRepository(this.schema);
        await this.repository.createIndex();
    }

    async push(data: RidesSession) {
        await this.initRepository()
        const session = {
            id: data.id,
            roomId: data.roomId,
            trip_id: data.trip_id,
        };
        session['data'] = JSON.stringify(data.data);
        return await this.repository.createAndSave(session);
    }

    async get(id: number): Promise<RidesSession | null> {
           await this.initRepository();
        const session = await this.repository
            .search()
            .where('id')
            .equal(id)
            .first();

        if (!session) return null;
        const json = session.toJSON();
        const data: RidesSession = {
            data: JSON.parse(json.data),
            roomId: json.roomId,
            trip_id: json.trip_id,
            id: json.id,
        };
        return data;
    }
    async delete(id: number) {
           await this.initRepository();
        const session = await this.repository
            .search()
            .where('id')
            .equal(id)
            .first();

        return this.repository.remove(session.entityId);
    }
}

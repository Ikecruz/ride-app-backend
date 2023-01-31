import { Redis } from 'ioredis';
import { Entity, Schema, Client } from 'redis-om';
export class UsersOnline extends Entity {}
export class UsersOnlineRepository {
    private schema: Schema<UsersOnline>;
    private client: Client;
    constructor(client: Client) {
        this.client=client
        this.schema = new Schema(
            UsersOnline,
            {
                id: { type: 'number' },
                location:{type:'point'},
                role:{type:'string'}
            },
            {
                dataStructure: 'JSON',
            },
        );
    }
    static getInstance(client: Client) {
        const instance = new UsersOnlineRepository(client);
        return instance;
    }
     getRepository() {
        const repo =  this.client.fetchRepository(this.schema);
        repo.createIndex()
        return repo
    }
}

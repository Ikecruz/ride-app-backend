import { Injectable } from '@nestjs/common';

@Injectable()
export class MapStore<T> {
    private _store: Map<string, Set<T>>;
    private lastValues: Map<string, T>;
    private connectedTrips:Map<string,number>
    constructor() {
        this._store = new Map();
        this.lastValues = new Map();
        this.connectedTrips = new Map()
    }

    /* Returning the first value in the set and then deleting it from the set. */
    async pop(key: string): Promise<T | null> {
        const value = this._store.get(key);

        if (value && value.size > 0) {
            const obj = [...value][0];
            value.delete(obj);
            this._store.set(key, value);
            this.lastValues.set(key, obj);
            return obj;
        }
        return null;
    }

    async set(key: string, value: Set<T>) {
        this._store.set(key, value);
    }
    async lastValue(key: string): Promise<T | null> {
        return this.lastValues.get(key) || null;
    }

    async connect(roomId:string,trip_id:number){
        return this.connectedTrips.set(roomId,trip_id)
    }
    async getConnected(roomId:string){
        return this.connectedTrips.get(roomId)
    }
}

import { Injectable } from "@nestjs/common";


@Injectable()
export class MapStore<T>{
    private _store:Map<string, Set<T>>
    constructor(){
        this._store = new Map();
    }
 
   /* Returning the first value in the set and then deleting it from the set. */
   async  pop(key:string,){
        const value = this._store.get(key)

        if(value && value.size>0){
        const arr = [...value][0]
        value.delete(arr)
        this._store.set(key,value)
        return arr
        }
        return null
    }

    async set(key:string,value:Set<T>){
        this._store.set(key,value)
    }

}
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class VehicleMakeService {
    constructor(private readonly ormService:OrmService){}
    async add(dto:any){
        return this.ormService.vehicleMake.create({
            data:{
                make:dto.make,
                active:dto.active
            }
        })
    }

    async list(){
        return this.ormService.vehicleMake.findMany({})
    }

    async get(id:number){
        const make = this.ormService.vehicleMake.findFirst({
            where:{
                id
            }
        })
        if(!make){
            throw new HttpException('Vehicle make not found',HttpStatus.NOT_FOUND)
        }
    }

    async update(id:number,dto:any){
        await this.get(id)
        return await this.ormService.vehicleMake.update({
            where:{
                id
            },
            data:{
                make:dto.make,
                active:dto.active
            }
        })
    }


    async delete(id:number){
        await this.get(id)
        return await this.ormService.vehicleMake.delete({
            where:{
                id
            },
        })
   
    }
}

import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class VehicleBrandService {
    constructor(private readonly ormService:OrmService){}
    async add(dto:any){
        return this.ormService.vehicleBrand.create({
            data:{
                name:dto.make,
                active:dto.active
            }
        })
    }

    async list(){
        return this.ormService.vehicleBrand.findMany({})
    }

    async get(id:number){
        const make = this.ormService.vehicleBrand.findFirst({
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
        return await this.ormService.vehicleBrand.update({
            where:{
                id
            },
            data:{
                name:dto.make,
                active:dto.active
            }
        })
    }


    async delete(id:number){
        await this.get(id)
        return await this.ormService.vehicleBrand.delete({
            where:{
                id
            },
        })
   
    }
}

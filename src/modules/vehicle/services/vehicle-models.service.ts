import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class VehicleModelsService {
    constructor(private readonly ormService: OrmService) {}

    async list() {
        return await this.ormService.vehicleModel.findMany({
            include:{
                vehicle_brand:true,
            }
        });
    }

    async listByBrand(brandId:number) {
        return await this.ormService.vehicleModel.findMany({
            where: {
                vehicle_brand_id: brandId,
            },
            include: {
                vehicle_brand: true,
            },
        });
    }

    async find(id:number){
        const model = await this.ormService.vehicleModel.findMany({
            where:{
                id
            },
            include:{
                vehicle_brand:true,
            }
        });

        if(!model){
            throw new HttpException('Record not found',HttpStatus.NOT_FOUND)
        }
        return model
    }
}

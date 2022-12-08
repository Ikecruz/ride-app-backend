import { Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { VehicleMakeService } from '../services/vehicle-make.service';

@Controller('vehicle-make')
export class VehicleMakeController {
    constructor(private readonly vehicleMakeService:VehicleMakeService){}
    
    @Post()
    @Permissions('create-vehicle-make')
    addVehicleMake(createVehicleDto:any){
        return this.vehicleMakeService.add(createVehicleDto)
    }


    @Get()
    @Permissions('browse-vehicle-make')
    listVehicleMakes(){
        return this.vehicleMakeService.list()
    }

    @Get('/:id')
    @Permissions('read-vehicle-make')
    getOneVehicleMake(@Param('id') id:string){
        return this.vehicleMakeService.get(+id)
    }


    @Patch('/:id')
    @Permissions('update-vehicle-make')
    updateVehicleMake(@Param('id') id:string,updateVehicleMakeDto:any){
        return this.vehicleMakeService.update(+id,updateVehicleMakeDto)
    }

    
    @Delete('/:id')
    @Permissions('delete-vehicle-make')
    deleteVehicleMake(@Param('id') id:string){
        return this.vehicleMakeService.delete(+id)
    }
}

import { Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { VehicleBrandService } from '../services/vehicle-brand.service';
import { CreateVehicleBrandDto } from '../dto/create-vehicle-brand.dto';
import { UpdateVehicleBrandDto } from '../dto/update-vehicle-brand.dto';

@Controller('vehicle-make')
export class VehicleBrandController {
    constructor(private readonly vehicleBrandService:VehicleBrandService){}
    
    @Post()
    @Permissions('create-vehicle-mabrandke')
    addVehicleMake(createVehicleBrandDto:CreateVehicleBrandDto){
        return this.vehicleBrandService.add(createVehicleBrandDto)
    }


    @Get()
    @Permissions('browse-vehicle-brand')
    listVehicleMakes(){
        return this.vehicleBrandService.list()
    }

    @Get(':id')
    @Permissions('read-vehicle-brand')
    getOneVehicleMake(@Param('id') id:string){
        return this.vehicleBrandService.get(+id)
    }


    @Patch(':id')
    @Permissions('update-vehicle-brand')
    updateVehicleMake(@Param('id') id:string,updateVehicleBrandDto:UpdateVehicleBrandDto){
        return this.vehicleBrandService.update(+id,updateVehicleBrandDto)
    }

    
    @Delete(':id')
    @Permissions('delete-vehicle-brand')
    deleteVehicleMake(@Param('id') id:string){
        return this.vehicleBrandService.delete(+id)
    }
}

import { Module } from '@nestjs/common';
import { VehicleBrandController } from './controllers/vehicle-brand.controller';
import { VehicleBrandService } from './services/vehicle-brand.service';

@Module({
    controllers:[VehicleBrandController],
    providers:[VehicleBrandService]
})
export class VehicleBrandModule {}

import { Module } from '@nestjs/common';
import { VehicleMakeController } from './controllers/vehicle-make.controller';
import { VehicleMakeService } from './services/vehicle-make.service';

@Module({
    controllers:[VehicleMakeController],
    providers:[VehicleMakeService]
})
export class VehicleMakeModule {}

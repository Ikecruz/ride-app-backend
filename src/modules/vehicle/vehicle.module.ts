import { Module } from '@nestjs/common';
import { VehicleService } from './services/vehicle.service';
import { VehicleController } from './controllers/vehicle.controller';
import { UsersService } from '../users/users.service';
import { MediaModule } from '../media/media.module';
import { VehicleBrandController } from './controllers/vehicle-brand.controller';
import { VehicleBrandService } from './services/vehicle-brand.service';
import { VehicleTypeService } from './services/vehicle-type.service';
import { VehicleTypeController } from './controllers/vehicle-type.controlller';
import { VehicleModelsService } from './services/vehicle-models.service';
import { VehicleModelsController } from './controllers/vehicle-models.controller';

@Module({
    imports: [MediaModule],
    controllers: [
        VehicleController,
        VehicleBrandController,
        VehicleTypeController,
        VehicleModelsController,
    ],
    providers: [
        VehicleService,
        UsersService,
        VehicleBrandService,
        VehicleTypeService,
        VehicleModelsService,
    ],
    exports: [VehicleService, VehicleTypeService],
})
export class VehicleModule {}

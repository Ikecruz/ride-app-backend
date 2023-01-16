import { Module } from '@nestjs/common';
import { VehicleService } from './services/vehicle.service';
import { VehicleController } from './controllers/vehicle.controller';
import { UsersService } from '../users/users.service';
import { MediaModule } from '../media/media.module';
import { VehicleBrandController } from './controllers/vehicle-brand.controller';
import { VehicleBrandService } from './services/vehicle-brand.service';

@Module({
    imports: [MediaModule],
    controllers: [VehicleController, VehicleBrandController],
    providers: [VehicleService, UsersService, VehicleBrandService],
})
export class VehicleModule {}

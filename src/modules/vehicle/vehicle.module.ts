import { Module } from '@nestjs/common';
import { VehicleService } from './services/vehicle.service';
import { VehicleController } from './controllers/vehicle.controller';
import { UsersService } from '../users/users.service';
import { MediaModule } from '../media/media.module';

@Module({
    imports: [MediaModule],
    controllers: [VehicleController],
    providers: [VehicleService, UsersService],
})
export class VehicleModule {}

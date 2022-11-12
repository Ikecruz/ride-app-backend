import { Module } from '@nestjs/common';
import { LicenseService } from './services/license.service';
import { LicenseController } from './controllers/license.controller';
import { UsersService } from '../users/users.service';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';

@Module({
  imports:[CloudinaryModule],
  controllers: [LicenseController],
  providers: [LicenseService,UsersService,]
})
export class LicenseModule {}

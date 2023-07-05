import { Module } from '@nestjs/common';
import { OfficeAddressService } from './services/office-address.service';
import { OfficeAddressController } from './controllers/office-address.controller';

@Module({
  providers: [OfficeAddressService],
  controllers: [OfficeAddressController]
})
export class OfficeAddressModule {}

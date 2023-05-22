import { Module } from '@nestjs/common';
import { ApprovalsService } from './services/approvals.service';
import { ApprovalsController } from './controllers/approvals.controller';
import { VehicleModule } from '../vehicle/vehicle.module';
import { LicenseModule } from '../license/license.module';
import { UsersModule } from '../users/users.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
    providers: [ApprovalsService],
    controllers: [ApprovalsController],
    imports: [VehicleModule, LicenseModule, UsersModule, PaymentModule],
})
export class ApprovalsModule {}

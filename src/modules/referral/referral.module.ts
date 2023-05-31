import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { UsersService } from '../users/users.service';
import { ReferralController } from './controllers/referral.controller';
import { ReferralService } from './services/referral.service';
import { ReferralRewardController } from './controllers/referral-reward.controller';
import { ReferralRewardService } from './services/referral-reward.service';
@Module({
    imports: [AuthModule, UsersModule],
    controllers: [ReferralController, ReferralRewardController],
    providers: [ReferralService, UsersService, ReferralRewardService],
})
export class ReferralModule {}

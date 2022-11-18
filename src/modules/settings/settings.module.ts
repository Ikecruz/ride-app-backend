import { Module } from '@nestjs/common';
import { ReferralSettingsController } from './controllers/referral-settings.controller';

@Module({
    controllers:[ReferralSettingsController],
    providers:[ReferralSettingsController]
})
export class SettingsModule {}

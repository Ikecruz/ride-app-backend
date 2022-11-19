import { Body, Controller, Get, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { SetReferralBonusSettings } from '../dto/referral/set-referral-settings.dto';
import { ReferralSettingsService } from '../services/referral-settings.service';

@Controller('referral-settings')
export class ReferralSettingsController {
    constructor(private readonly referralSettingsService:ReferralSettingsService){}

    @Post('set')
    @Permissions('create-settings')
    set(@Body() dto:SetReferralBonusSettings){
        return this.referralSettingsService.setReferralBonusSettings(dto)
    }

    @Get()
    @Permissions('read-settings')
    get(){
        return this.referralSettingsService.getReferralBonusSettings()
    }
}

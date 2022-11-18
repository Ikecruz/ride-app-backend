import { Body, Controller, Get, Post } from '@nestjs/common';
import { SetReferralBonusSettings } from '../dto/referral/set-referral-settings.dto';
import { ReferralSettingsService } from '../services/referral-settings.service';

@Controller('referral-settings')
export class ReferralSettingsController {
    constructor(private readonly referralSettingsService:ReferralSettingsService){}

    @Post('set')
    set(@Body() dto:SetReferralBonusSettings){
        return this.referralSettingsService.setReferralBonusSettings(dto)
    }

    @Get()
    get(){
        return this.referralSettingsService.getReferralBonusSettings()
    }
}

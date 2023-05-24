import { Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ReferralService } from '../services/referral.service';

@Controller('referrals')
export class ReferralController {
    constructor(private readonly referralService: ReferralService) {}

    @Get()
    list(@Req() request) {
        return this.referralService.list();
    }
    
}

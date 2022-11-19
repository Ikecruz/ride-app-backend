import { Controller, Get, Param, Post, Query, Req } from '@nestjs/common';
import { ReferralService } from '../services/referral.service';

@Controller('referral')
export class ReferralController {
    constructor(private readonly referralService:ReferralService){}
    @Post('add')
    saveReferral(@Query('ref') ref:string,@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        console.log(ref);
        return this.referralService.addReferral(sub,ref)
    }

    @Get('')
    getPeopleReferred(@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.referralService.getAllForUser(sub)
    }
}

import {
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
} from '@nestjs/common';
import { ReferralService } from '../services/referral.service';

@Controller('referrals')
export class ReferralController {
    constructor(
        private readonly referralService: ReferralService
    ){}

    @Get()
    @HttpCode(HttpStatus.OK)
    list() {
        return this.referralService.list();
    }

    @Get('find/user/:id')
    @HttpCode(HttpStatus.OK)
    findForUser(
        @Param('id') id: string
    ){
        return this.referralService.getForUser(+id);
    }
}
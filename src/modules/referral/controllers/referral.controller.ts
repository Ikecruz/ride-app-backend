import {
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    Query,
    Req,
} from '@nestjs/common';
import { ReferralService } from '../services/referral.service';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';

@Controller('referrals')
export class ReferralController {
    constructor(private readonly referralService: ReferralService) {}

    @Get()
    list(@Req() request) {
        return this.referralService.list();
    }

    @Get('find/user')
    @HttpCode(HttpStatus.OK)
    participate(@AuthUser() user: User) {
        return this.referralService.getForUser(user);
    }
}

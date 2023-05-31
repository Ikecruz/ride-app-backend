import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from "@nestjs/common";
import { ReferralRewardService } from "../services/referral-reward.service";
import { CreateReferralRewardDto } from "../dto/create-referral-reward.dto";
import { UpdateReferralRewardDto } from "../dto/update-referral-reward.dto";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";
import { permissions } from "src/modules/auth/permissions";

@Controller("referral-reward")
export class ReferralRewardController {

    constructor (
        private readonly referralRewardService: ReferralRewardService
    ){}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.REFERRALS.BROWSE)
    list() {
        return this.referralRewardService.list();
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.REFERRALS.READ)
    findOne(
        @Param('id') id: string
    ) {
        return this.referralRewardService.findOne(+id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.REFERRALS.CREATE)
    create(
        @Body() dto: CreateReferralRewardDto
    ) {
        return this.referralRewardService.create(dto);
    }

    @Patch(':id')
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.REFERRALS.UPDATE)
    update(
        @Body() dto: UpdateReferralRewardDto,
        @Param('id') id: string
    ) {
        return this.referralRewardService.update(+id, dto);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.REFERRALS.DELETE)
    remove(
        @Param('id') id: string
    ){
        return this.referralRewardService.remove(+id);
    }

}
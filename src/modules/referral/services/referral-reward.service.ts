import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { OrmService } from "src/database/orm.service";
import { CreateReferralRewardDto } from "../dto/create-referral-reward.dto";
import { UpdateReferralRewardDto } from "../dto/update-referral-reward.dto";

@Injectable()
export class ReferralRewardService {

    constructor (
        private readonly ormService: OrmService
    ){}

    async list() {
        return this.ormService.referralReward.findMany({});
    }

    async create(dto: CreateReferralRewardDto) {
        const rewardExists = await this.ormService.referralReward.findFirst({
            where: {
                type: dto.type
            }
        })

        if (rewardExists) {
            throw new HttpException(
                `${dto.type} referral reward already exists`,
                HttpStatus.CONFLICT
            )
        }

        const reward = await this.ormService.referralReward.create({
            data: {
                type: dto.type,
                amount: dto.amount,
                referred_user_trips: dto.referred_user_trips,
                referrer_trips: dto.referrer_trips,
                is_active: dto.is_active
            }
        })

        return reward;

    }

    async findOne(id: number) {
        const reward = await this.ormService.referralReward.findUnique({
            where: {
                id
            }
        })

        if (!reward) {
            throw new HttpException(
                'Record not found',
                HttpStatus.NOT_FOUND
            )
        }

        return reward
    }

    async update(id: number, dto: UpdateReferralRewardDto) {

        await this.findOne(id);

        return await this.ormService.referralReward.update({
            where: {
                id
            },
            data: {
                type: dto.type,
                amount: dto.amount,
                referred_user_trips: dto.referred_user_trips,
                referrer_trips: dto.referrer_trips,
                is_active: dto.is_active
            }
        })

    }

    async remove(id: number) {
        await this.findOne(id)

        return this.ormService.referralReward.delete({
            where: {
                id
            }
        })
    }

}
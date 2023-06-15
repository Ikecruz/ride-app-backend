import {
    forwardRef,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';

import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class ReferralService {
    constructor(
        private readonly ormService: OrmService,
        private readonly userService: UsersService,
    ) {}

    async create(userId: number, ref: string) {
        const referrer = await this.ormService.user.findUnique({
            where: {
                referral_code: ref,
            },
        });
        if (!referrer) {
            throw new HttpException(
                'Referral Incorrect',
                HttpStatus.BAD_REQUEST,
            );
        }
        const isReferred = await this.ormService.referral.findFirst({
            where: {
                user_id: userId,
            },
        });
        if (isReferred) {
            throw new HttpException(
                'User is already referred',
                HttpStatus.BAD_REQUEST,
            );
        }
        const referral = await this.ormService.referral.create({
            data: {
                user_id: userId,
                referrer_id: referrer.id,
            },
        });
        return referral;
    }

    async list() {
        const availableReferrer = await this.ormService.referral.groupBy({
            by: ['referrer_id'],
        });

        const referralsList = [];

        for (let referrer of availableReferrer) {
            const [user, referred_user] = await Promise.all([
                this.userService.findOne(referrer.referrer_id),
                this.getForUser(referrer.referrer_id),
            ]);

            let obj = {
                ...user,
                referred_user,
            };

            referralsList.push(obj);
        }

        return referralsList;
    }

    async getForUser(user_id: number) {
        const referrals = await this.ormService.referral.findMany({
            where: {
                referrer_id: user_id,
            },
            include: {
                referred: true,
            },
        });

        const referredUsers = referrals.map((referral) => referral.referred);

        return referredUsers;
    }
}

import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import * as moment from 'moment';
import { OtpType, Provider } from '@prisma/client';

@Injectable()
export class OtpService {
    constructor(private readonly ormService: OrmService) {}

    async create(userId: number, type: OtpType) {
        await this.clearOtps(userId, type);
        const otp = await this.ormService.otp.create({
            data: {
                type: type,
                user_id: userId,
                token: await this.genRandomToken(),
                expiry: moment().add(30, 'minutes').toDate(),
            },
        });
        if (!otp) {
            throw new HttpException(
                'An error occurred',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
        return otp.token;
    }

    private async clearOtps(userId: number, type: OtpType) {
        await this.ormService.otp.deleteMany({
            where: {
                type: type,
                user_id: userId,
            },
        });
    }

    async verify(
        userId: number,
        token: string,
        otpType: OtpType,
    ): Promise<boolean> {
        const otp = await this.ormService.otp.findFirst({
            where: {
                token,
                user_id: userId,
                used: false,
            },
            select: {
                type: true,
                expiry: true,
                id: true,
            },
        });

        if (!otp || otp.type !== otpType) {
            throw new HttpException('OTP is incorrect', HttpStatus.BAD_REQUEST);
        }
        if (moment(otp.expiry).isSameOrBefore(Date.now())) {
            throw new HttpException(
                'OTP has expired. Please request a new one',
                HttpStatus.BAD_REQUEST,
            );
        }
        const updated = await this.ormService.otp.update({
            data: {
                used: true,
            },
            where: {
                id: otp.id,
            },
        });

        return updated ? true : false;
    }

    private async genRandomToken(): Promise<string> {
        const token = [...Array(6)]
            .map(() => Math.floor(Math.random() * 9))
            .join('');
        const exist = await this.ormService.otp.findFirst({
            where: {
                token,
            },
        });
        if (exist) {
            return this.genRandomToken();
        }
        return token;
    }
}

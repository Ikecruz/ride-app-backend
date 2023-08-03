import { Injectable } from '@nestjs/common';
import { OtpType, TemplateType } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class MailTemplateHelpersService {
    constructor(private readonly ormService: OrmService) { }

    async otp({ user_id, otp_type }: { user_id: number; otp_type: OtpType }) {
        const { token } = (await this.ormService.otp.findFirst({
            where: {
                user_id,
                type: otp_type,
            },
        })) || {};
        return { token };
    }

    async tripCompleted({
        trip_id,
        user_id,
        role = 'rider',
    }: {
        trip_id: number;
        user_id: number;
        role?: 'driver' | 'rider';
    }) {
        const data = role === 'driver' ? { driver_id: user_id, trip_id } : { rider_id: user_id, trip_id };
        const user = await this.ormService.user.findFirst({
            where: {
                id: user_id,
            },
        });
        const trip = await this.ormService.trip.findFirst({
            where: data,
        });
        return { trip, user };
    }

    async welcome({ user_id }: { user_id: number }) {
        const { first_name, last_name } = await this.ormService.user.findFirst({
            where: {
                id: user_id,
            },
        });
        return { firstname: first_name, lastname: last_name };
    }

    async notification(data: Record<string, any>) {
        const user = await this.ormService.user.findFirst({
            where: {
                id: data?.user_id,
            },
        });
        return { ...data, user };
    }

    async getTemplateInfo(type: TemplateType) {
        const caseFunction = this[ type ];
        return await caseFunction ? caseFunction.bind(this) : null;
    }

    async getDefaultTemplate(type: TemplateType) {
        return await this.ormService.mailTemplate.findFirst({
            where: {
                template_type: type,
                default: true,
            },
        });
    }
}

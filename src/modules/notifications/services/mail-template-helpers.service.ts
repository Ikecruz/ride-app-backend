import { Injectable } from '@nestjs/common';
import { OtpType, TemplateType } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class MailTemplateHelpersService {
    constructor(private readonly ormService: OrmService) {}
    cases = {
        otp: async ({user_id, otp_type}) => {
            const { token } = await this.ormService.otp.findFirst({
                where: {
                    user_id,
                    type: otp_type,
                },
            });
            return { token };
        },
        trip_completed: () => {},
        welcome: async ({user_id}) => {
            const { first_name, last_name } =
                await this.ormService.user.findFirst({
                    where: {
                        id: user_id,
                    },
                });
            return { firstname: first_name, lastname: last_name };
        },
        notification: () => {},
    };
    getTemplateInfo = async (type: TemplateType) => {
        return this.cases[type];
    };

    async getDefaultTemplate(type: TemplateType){
       return await this.ormService.mailTemplate.findFirst({
        where:{
            template_type:type,
            default:true
        }
       }) 
    }
}

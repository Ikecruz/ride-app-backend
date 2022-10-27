import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import * as moment from 'moment';
import { threadId } from 'worker_threads';
type Service = 'email' | 'phone' | 'other';
@Injectable()
export class OtpService {
    constructor(private readonly ormService: OrmService) {}
    async create(userId: number,service: Service) {
        await this.clearOtps(userId,service)
        const otp = await this.ormService.otp.create({
            data: {
                service,
                userId,
                token: await this.genRandomToken(),
                expiry: moment().add(30, 'minutes').toDate(),
            },
        });
        if (!otp) {
            throw new HttpException(
                'An error occured',
                HttpStatus.INTERNAL_SERVER_ERROR,
            );
        }
        return otp.token;
    }
    private async clearOtps(userId: number, service: Service) {
        await this.ormService.otp.deleteMany({
            where: {
                service,
                userId,
            },
        });
        
    }
    async verify(token: string, userId: number,service:Service) {
        const otp = await this.ormService.otp.findFirst({
            where: {
                token,
                userId,
                used:false,
            },
            select:{
                service:true,
                expiry:true,
                id:true
            }
        });

         if (!otp || otp.service!=service) {
            throw new HttpException('Otp incorrect',HttpStatus.UNAUTHORIZED)
        }
        if (moment(otp.expiry).isSameOrBefore(Date.now())) {
            throw new HttpException('Otp has expired',HttpStatus.UNAUTHORIZED)
        }
        await this.ormService.otp.update({
            data:{
                used:true,
            },
            where:{
                id:otp.id
            }
        })
        return true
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

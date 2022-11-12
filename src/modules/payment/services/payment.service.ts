import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { AddBankInfoDto } from '../dto/add-bank-info.dto';
import { UpdateBankInfoDto } from '../dto/update-bank-info.dto';

@Injectable()
export class PaymentService {
    constructor(private readonly ormService: OrmService) {}
    async addDetails(dto: AddBankInfoDto, userId: number) {
        const exists = await this.ormService.bankInfo.findFirst();
        if (exists) {
            throw new HttpException('Info already exists', HttpStatus.CONFLICT);
        }
        const info = await this.ormService.bankInfo.create({
            data: {
                user_id: userId,
                bank_name: dto.bank_name,
                account_name: dto.account_name,
                account_number: dto.account_number,
            },
        });
        return info;
    }
    async updateDetails(dto: UpdateBankInfoDto, userId: number) {
        const exists = await this.ormService.bankInfo.findFirst({
            where: {
                user_id: userId,
            },
        });
        if (!exists)
            throw new HttpException(
                'Info does not exists',
                HttpStatus.CONFLICT,
            );

        const info = await this.ormService.bankInfo.update({
            where: {
                user_id: userId,
            },
            data: {
                bank_name: dto.bank_name,
                account_name: dto.account_name,
                account_number: dto.account_number,
            },
        });
        return info;
    }
    async getDetails(userId: number) {
        const info = await this.ormService.bankInfo.findFirst({
            where: {
                user_id: userId,
            },
        });
        return info;
    }
}

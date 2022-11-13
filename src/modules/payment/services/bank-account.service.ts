import {
    BadRequestException,
    HttpException,
    HttpStatus,
    Injectable,
} from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateBankAccountDto } from '../dto/create-bank-account.dto';
import { UpdateBankAccountDto } from '../dto/update-bank-account.dto';

@Injectable()
export class BankAccountService {
    constructor(private readonly ormService: OrmService) {}

    async list() {
        return await this.ormService.bankAccount.findMany({
            select: {
                id: true,
                account_name: true,
                account_number: true,
                user: true,
                created_at: true,
                updated_at: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async create(dto: CreateBankAccountDto) {
        const exists = await this.ormService.bankAccount.findFirst({
            where: {
                user_id: dto.user_id,
            },
        });
        if (exists) {
            throw new HttpException(
                'Bank account already exists for this user',
                HttpStatus.CONFLICT,
            );
        }
        return await this.ormService.bankAccount.create({
            data: {
                user_id: dto.user_id,
                bank_name: dto.bank_name,
                account_name: dto.account_name,
                account_number: dto.account_number,
            },
        });
    }

    async update(dto: UpdateBankAccountDto, id: number) {
        const exists = await this.findOne(id);

        if (!exists) {
            throw new HttpException(
                'Bank account does not exists',
                HttpStatus.CONFLICT,
            );
        }

        const account = await this.ormService.bankAccount.update({
            where: {
                id: id,
            },
            data: {
                bank_name: dto.bank_name,
                account_name: dto.account_name,
                account_number: dto.account_number,
            },
        });
        return account;
    }

    async findOne(id: number) {
        return await this.ormService.bankAccount.findUnique({
            where: {
                id: id,
            },
        });
    }

    async remove(id: number) {
        const bankAccount = await this.findOne(id);
        if (!bankAccount) {
            throw new BadRequestException(`Record not found`);
        }
        return await this.ormService.bankAccount.delete({
            where: {
                id: id,
            },
        });
    }
}

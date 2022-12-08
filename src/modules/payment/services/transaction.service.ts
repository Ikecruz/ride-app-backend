import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Gateway } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';
import { CreateTransactionDto } from '../dto/create-transaction.dto';

@Injectable()
export class TransactionService {
    constructor(private readonly ormService: OrmService,private readonly usersService:UsersService) {}
    async create(dto: CreateTransactionDto,gateway:Gateway) {
        const transaction = await this.ormService.transaction.create({
            data: {
                amount: dto.amount,
                currency: dto.currency,
                description: dto.description,
                status: 'processing',
                type: dto.type,
                reciever_id: dto.reciever_id,
                sender_id: dto.sender_id,
                gateway,
            },
        });
        return transaction
    }
    async list() {
        return this.ormService.transaction.findMany();
    }

    async get(id: number) {
        const transaction = this.ormService.transaction.findFirst({
            where: {
                id,
            },
        });
        if (!transaction) {
            throw new HttpException(
                'Transaction not found',
                HttpStatus.NOT_FOUND,
            );
        }
        return transaction;
    }

    async update(id: number, dto: any) {
        await this.get(id);
        return this.ormService.transaction.update({
            where: {
                id,
            },
            data: {
                amount: dto.amount,
                currency: dto.currency,
                description: dto.description,
                status: dto.status,
                type: dto.type,
                reciever_id: dto.reciever_id,
                sender_id: dto.sender_id,
            },
        });
    }
}

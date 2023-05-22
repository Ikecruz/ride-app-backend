import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class CardService {
   async findActive(rider_id: number) {
        const card = await this.ormService.card.findFirst({
            where:{
                user_id:rider_id
            }
        })
        return card
    }
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
    ) {}

    async create(data: {
        email: string;
        bank: any;
        bin: any;
        brand: any;
        expiry_month: any;
        token: any;
        expiry_year: any;
        last4: any;
    }) {
        const user = await this.usersService.findByEmail(data.email);
        return this.ormService.card.create({
            data: {
                bank: data.bank,
                bin: data.bin,
                brand: data.brand,
                email: data.email,
                expiry_month: data.expiry_month,
                user_id: user.id,
                token: data.token,
                expiry_year: data.expiry_year,
                last4: data.last4,
            },
        });
    }

    list(id: number) {
        return this.ormService.card.findMany({
            where: {
                user_id: id,
            },
        });
    }

    async update(dto: any, user_id: number) {
        await this.ormService.card.updateMany({
            where: {
                user_id,
                id: {
                    not: dto.id,
                },
            },
            data: {
                default: false,
            },
        });
        return await this.ormService.card.update({
            where: {
                id: dto.id,
            },
            data: {
                default: true,
            },
        });
    }
}

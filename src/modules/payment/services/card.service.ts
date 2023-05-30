import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class CardService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
    ) {}

    async findActive(rider_id: number) {
        // Find the active card for the rider
        const card = await this.ormService.card.findFirst({
            where: {
                user_id: rider_id,
            },
        });

        return card;
    }

    async create(data: {
        email: string;
        bank: any;
        bin: any;
        brand: any;
        expiry_month: any;
        token: any;
        expiry_year: any;
        last_four_digits: any;
    }) {
        // Find the user by email
        const user = await this.usersService.findByEmail(data.email);

        // Create a new card for the user
        return await this.ormService.card.create({
            data: {
                bank: data.bank,
                bin: data.bin,
                brand: data.brand,
                email: data.email,
                expiry_month: data.expiry_month,
                user_id: user.id,
                token: data.token,
                expiry_year: data.expiry_year,
                last_four_digits: data.last_four_digits,
            },
        });
    }

    async list(id: number) {
        // Get the list of cards for the user
        return await this.ormService.card.findMany({
            where: {
                user_id: id,
            },
        });
    }

    async update(dto: any, user_id: number) {
        // Update the cards other cards for the user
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

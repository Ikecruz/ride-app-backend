import { HttpException, HttpStatus, Inject, Injectable, forwardRef } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';
import { EarningsService } from './earnings.service';
import { TripsService } from 'src/modules/rides/services/trips.service';

@Injectable()
export class CardService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
        @Inject(forwardRef(() => TripsService))
        private readonly tripServices: TripsService,
    ) {}

    async findOne(id: number) {
        const card = await this.ormService.card.findUnique({
            where: {
                id,
            },
        });

        if (!card) {
            throw new HttpException('Record Not Found', HttpStatus.NOT_FOUND);
        }

        return card;
    }

    async findActive(user_id: number) {
        // Find the active card for the rider
        const card = await this.ormService.card.findFirst({
            where: {
                user_id,
                default: true,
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
        const active = this.findActive(user.id);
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
                default: active ? true : false,
                last_four_digits: data.last_four_digits,
            },
        });
    }

    async list(id: number) {
        // Get the list of cards for the user
        const cards = await this.ormService.card.findMany({
            where: {
                user_id: id,
            },
        });

        return {
            data: cards,
        };
    }

    async update(card_id: any, user_id: number) {
        await this.findOne(card_id);

        await this.ormService.card.updateMany({
            where: {
                user_id,
                id: {
                    not: card_id,
                },
            },
            data: {
                default: false,
            },
        });

        return await this.ormService.card.update({
            where: {
                id: card_id,
            },
            data: {
                default: true,
            },
        });
    }

    async delete(card_id: any, user_id: number) {
        const isdeletable = await this.cardIsDeletable(user_id);
        await this.findOne(card_id);
        if (!isdeletable) {
            throw new HttpException('Card is not deletable', HttpStatus.BAD_REQUEST);
        }
        return await this.ormService.card.delete({
            where: {
                id: card_id,
            },
        });
    }

    private async cardIsDeletable(user_id: number) {
            const user = await this.usersService.findOne(user_id);
            const trip = await this.tripServices.findUncompletedWithCard(
                user_id,
            );
            console.log(trip);
            if (!trip && !user.account_balance.lessThan(0)) {
                return true;
            }
            
            
            return false;
    }
}

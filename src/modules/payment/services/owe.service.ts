import { Injectable } from '@nestjs/common';
import { TransactionStatus, TransactionType, User } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { TripsService } from 'src/modules/rides/services/trips.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class OweService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
        private readonly tripservice: TripsService,
    ) {}

    async list() {
        const users = await this.usersService.selectManyRelated(
            {
                roles: {
                    some: {
                        role: {
                            name: 'driver',
                        },
                    },
                },
                account_balance: {
                    lt: 0,
                },
            },
            {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                account_balance: true,
                picture: true,
            },
        );

        const data = await Promise.all(
            users.map(async (user) => {
                const owe =
                    Number(user.account_balance) > 0
                        ? Number(user.account_balance)
                        : 0;
                const paid = await this.getPaidAmount(user.id);
                return { user, owe, paid };
            }),
        );
        return {
            data,
        };
    }

    async findOne(id: number) {
        const user = await this.usersService.findOne(id, {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            phone: true,
            account_balance: true,
            picture: true,
        });
        const owe =
            Number(user.account_balance) > 0 ? Number(user.account_balance) : 0;
        const paid = await this.getPaidAmount(user.id);
        return { user, owe, paid };
    }
    async listOwed() {
        const users = (await this.usersService.selectManyRelated(
            {
                roles: {
                    some: {
                        role: {
                            name: 'driver',
                        },
                    },
                },
                account_balance: {
                    gt: 0,
                },
            },
            {
                id: true,
                first_name: true,
                last_name: true,
                email: true,
                phone: true,
                account_balance: true,
                picture: true,
            },
        )) as any[];
        const data = await Promise.all(
            users.map(async (user: User) => {
                const unpaid = await this.tripservice.findUnpaidTrips(user.id);
                return {
                    no_of_trips: unpaid.length,
                    trips: unpaid,
                    amount: user.account_balance.toNumber(),
                };
            }),
        );
        return {
            data,
        };
    }
    async getOneOwed(id: number) {
        const user = await this.usersService.findOne(id);
        const unpaid = await this.tripservice.findUnpaidTrips(user.id);
        return {
            no_of_trips: unpaid.length,
            trips: unpaid,
            amount: user.account_balance.toNumber(),
        };
    }

    private async getPaidAmount(userId: number) {
        const transactions = await this.ormService.transaction.findMany({
            where: {
                status: TransactionStatus.success,
                user_id: userId,
                type: TransactionType.credit,
                description: 'Driver Payment', // dangerous and error prone
            },
        });
        return transactions.reduce((prev, curr) => prev + curr.amount, 0);
    }
}

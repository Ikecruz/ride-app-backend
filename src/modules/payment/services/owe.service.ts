import { Injectable } from '@nestjs/common';
import { TransactionStatus, TransactionType, Trip, User } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { PUBLIC_ROLES } from 'src/modules/auth/roles';
import { TripsService } from 'src/modules/rides/services/trips.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class OweService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
        private readonly tripservice: TripsService,
    ) {}

    /**
     * Retrieves a list of users who owe money.
     * Calculates the amount owed and the amount already paid for each user.
     * @returns {Promise<{ data: { user: User; owe: number; paid: number; }[] }>}
     */
    async list(): Promise<{
        data: { user: User; owe: number; paid: number }[];
    }> {
        const users = await this.usersService.selectManyRelated(
            {
                roles: {
                    some: {
                        role: {
                            name: PUBLIC_ROLES.DRIVER,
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
                const owe = Math.max(Number(user.account_balance), 0);
                const paid = await this.getPaidAmount(user.id);
                return { user, owe, paid };
            }),
        );

        return { data };
    }

    /**
     * Retrieves detailed information about a user who owes money.
     * Calculates the amount owed and the amount already paid for the user.
     * @param {number} id - The ID of the user.
     * @returns {Promise<{ user: User; owe: number; paid: number; }>}
     */
    async findOne(
        id: number,
    ): Promise<{ user: User; owe: number; paid: number }> {
        const user = await this.usersService.findOne(id, {
            id: true,
            first_name: true,
            last_name: true,
            email: true,
            phone: true,
            account_balance: true,
            picture: true,
        });

        const owe = Math.max(Number(user.account_balance), 0);
        const paid = await this.getPaidAmount(user.id);

        return { user, owe, paid };
    }

    /**
     * Retrieves a list of users who are owed money.
     * Calculates the number of unpaid trips, the unpaid trips themselves, and the total amount owed to each user.
     * @returns {Promise<{ data: { no_of_trips: number; trips: Trip[]; amount: number; user:Partial<User>}[] }>}
     */
    async listOwed(): Promise<{
        data: {
            no_of_trips: number;
            trips: Trip[];
            amount: number;
            user: Partial<User>;
        }[];
    }> {
        const users = (await this.usersService.selectManyRelated(
            {
                roles: {
                    some: {
                        role: {
                            name: PUBLIC_ROLES.DRIVER,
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
        )) as User[];

        const data = await Promise.all(
            users.map(async (user) => {
                const unpaid = await this.tripservice.findUnpaidTrips(user.id);
                return {
                    no_of_trips: unpaid.length,
                    trips: unpaid,
                    amount: user.account_balance.toNumber(),
                    user: {
                        first_name: user.first_name,
                        last_name: user.last_name,
                        picture: user.picture,
                        id:user.id
                    },
                };
            }),
        );

        return { data };
    }

    /**
     * Retrieves detailed information about a user who is owed money.
     * Calculates the number of unpaid trips, the unpaid trips themselves, and the total amount owed to the user.
     * @param {number} id - The ID of the user.
     * @returns {Promise<{ no_of_trips: number; trips: Trip[]; amount: number;user:Partial<User> }>}
     */
    async getOneOwed(id: number): Promise<{
        no_of_trips: number;
        trips: Trip[];
        amount: number;
        user: Partial<User>;
    }> {
        const user = await this.usersService.findOne(id);
        const unpaid = await this.tripservice.findUnpaidTrips(user.id);
        return {
            no_of_trips: unpaid.length,
            trips: unpaid,
            amount: user.account_balance.toNumber(),
            user: {
                first_name: user.first_name,
                last_name: user.last_name,
                picture: user.picture,
                id: user.id,
            },
        };
    }

    /**
     * Retrieves the total amount paid by a user.
     * @param {number} userId - The ID of the user.
     * @returns {Promise<number>}
     */
    private async getPaidAmount(userId: number): Promise<number> {
        const transactions = await this.ormService.transaction.findMany({
            where: {
                status: TransactionStatus.success,
                user_id: userId,
                type: TransactionType.credit,
                description: 'Driver Payment',
            },
        });

        return transactions.reduce((prev, curr) => prev + curr.amount, 0);
    }
}

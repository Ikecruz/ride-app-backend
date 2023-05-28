import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class OweService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
    ) {}

    async list() {
        const users = await this.usersService.findByRoles('driver');
        const data = await Promise.all(
            users.map(async (user) => {
                const owe =
                    user.account_balance.toNumber() > 0
                        ? 0
                        : user.account_balance.toNumber();
                const paid = await this.ormService.transaction.findMany({
                    where: {
                        status: 'success',
                        user_id: user.id,
                        type: 'credit',
                        description: 'Driver Payment',
                    },
                });
                return {
                    user,
                    owe,
                    paid: paid.reduce((prev, curr) => prev + curr.amount, 0),
                };
            }),
        );
        return data;
    }
    async findOne(id: number) {
        const user = await this.usersService.findOne(id);

        const owe =
            user.account_balance.toNumber() > 0
                ? 0
                : user.account_balance.toNumber();
        const paid =  (await this.ormService.transaction
            .findMany({
                where: {
                    status: 'success',
                    user_id: user.id,
                    type: 'credit',
                    description: 'Driver Payment',
                },
            }))
            .reduce((prev, curr) => prev + curr.amount, 0);
            return {user,owe,paid}
    }
}

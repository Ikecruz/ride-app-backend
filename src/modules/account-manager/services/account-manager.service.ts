import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { roles } from 'src/modules/auth/roles';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class AccountManagerService {
    constructor(private readonly ormService: OrmService) {}
    async asssignToUser(userId: number) {
        const role = await this.ormService.role.findFirst({
            where: {
                name: roles.ACCOUNT_OFFICER,
            },
        });
        const allManagers = await this.ormService.user.findMany({
            where: {
                roles: {
                    some: {
                        role_id: role.id,
                    },
                },
            },
            select: {
                drivers: true,
                id: true,
            },
        });
        let arr: { id: number; count: number }[] = [];
        for (let i = 0; i < allManagers.length; i++) {
            arr.push({
                id: allManagers[i].id,
                count: allManagers[i].drivers.length,
            });
        }
        arr = arr.sort((a, b) => a.count - b.count);
        const manager = arr[0];
        const info = await this.ormService.accountManagement.upsert({
            where: {
                user_id: userId,
            },
            create: {
                manager_id: manager.id,
                user_id: userId,
            },
            update: {
                manager_id: manager.id,
            },
        });
        return info
    }
}

import { Injectable } from '@nestjs/common';
import { Role } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { roles } from 'src/modules/auth/roles';
import { RolesService } from 'src/modules/auth/services/roles.service';

@Injectable()
export class StatsService {

    constructor (
        private readonly ormService: OrmService,
        private readonly roleService: RolesService
    ){}

    private async countByRole ( roleName: string ) {
        const role: Role = await this.roleService.findByName(roleName)

        return await this.ormService.user.count({
            where: {
                roles: {
                    some: {
                        role_id: role.id
                    }
                }
            }
        })
    }

    private async countByStatus (status: boolean, roleName: string) {
        const role: Role = await this.roleService.findByName(roleName)

        return await this.ormService.user.count({
            where: {
                roles: {
                    some: {
                        role_id: role.id
                    }
                },
                is_active: status
            }
        })
    }

    async list () {

        const total_riders = await this.countByRole(roles.RIDER);
        const total_drivers = await this.countByRole(roles.DRIVER);
        const total_admins = await this.countByRole(roles.ADMIN);
        const total_account_officer = await this.countByRole(roles.ACCOUNT_OFFICER);
        const active_drivers = await this.countByStatus(true, roles.DRIVER);
        const inactive_drivers = await this.countByStatus(false, roles.DRIVER);
        const active_riders = await this.countByStatus(true, roles.RIDER);
        const inactive_riders= await this.countByStatus(false, roles.RIDER);

        return {
            total_riders,
            total_drivers,
            total_admins,
            total_account_officer, 
            active_drivers,
            inactive_drivers,
            active_riders,
            inactive_riders
        }

    }

}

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

    private async totalRiders () {
        const role: Role = await this.roleService.findByName(roles.RIDER)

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
    
    private async totalDrivers () {
        const role: Role = await this.roleService.findByName(roles.DRIVER)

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

    private async totalAdmins () {
        const role: Role = await this.roleService.findByName(roles.ADMIN)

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

    private async totalAccountOfficers () {
        const role: Role = await this.roleService.findByName(roles.ACCOUNT_OFFICER)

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

    private async driverByStatus (status: boolean) {
        const role: Role = await this.roleService.findByName(roles.DRIVER)

        return await this.ormService.user.count({
            where: {
                roles: {
                    some: {
                        role_id: role.id
                    }
                },
            }
        })
    }

    async list () {

        const total_riders = await this.totalRiders();
        const total_drivers = await this.totalDrivers();
        const total_admins = await this.totalAdmins();
        const total_account_officer = await this.totalAccountOfficers();

        return {
            total_riders,
            total_drivers,
            total_admins,
            total_account_officer
        }

    }

}

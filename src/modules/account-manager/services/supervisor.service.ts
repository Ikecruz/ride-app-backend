import { HttpException, HttpStatus, Injectable, NotFoundException } from "@nestjs/common";
import { Role, User } from "@prisma/client";
import { OrmService } from "src/database/orm.service";
import { PRIVATE_ROLES, roles } from "src/modules/auth/roles";
import { RolesService } from "src/modules/auth/services/roles.service";
import { UsersService } from "src/modules/users/users.service";
import { AssignAllManagersDto } from "../dtos/assign-all-managers.dto";
import { AssignSpecificManagersDto } from "../dtos/assign-specific-managers.dto";

@Injectable()
export class SupervisorService {

    constructor (
        private readonly ormService: OrmService,
        private readonly roleService: RolesService,
        private readonly userService: UsersService
    ) {}

    async list(): Promise<User[]> {
        const role: Role = await this.roleService.findByName(roles.SUPERVISOR)

        const supervisors = await this.ormService.user.findMany({
            where: {
                roles: {
                    some: {
                        role_id: role.id
                    }
                }
            },
            include: {
                account_managers: {
                    select: {
                        account_manager: true
                    }
                }  
            }
        })

        return supervisors.map(supervisor => {
            return {
                ...supervisor,
                account_managers: supervisor.account_managers.map(am => am.account_manager)
            };
        });
        
    }

    async findOne(supervisor_id: number) {
        const role: Role = await this.roleService.findByName(roles.SUPERVISOR);

        const supervisor = await this.ormService.user.findFirst({
            where: {
                id: supervisor_id,
                roles: {
                    some: {
                        role_id: role.id,
                    },
                },
            }
        })

        if (!supervisor) {
            throw new HttpException(
                'Supervisor not found',
                HttpStatus.NOT_FOUND
            )
        }

        return supervisor
    }

    async assignManagers (users: User[], supervisor_id: number) {

        const promises = users.map((user) => 
            this.ormService.supervisor.upsert({
                where: {
                    manager_id: user.id,
                },
                create: {
                    supervisor_id: supervisor_id,
                    manager_id: user.id
                },
                update: {
                    supervisor_id: supervisor_id
                }
            })
        )

        return Promise.all(promises)

    }

    async assignAllManagers (dto: AssignAllManagersDto) {
        
        await this.findOne(dto.supervisor_id)

        const role: Role = await this.roleService.findByName(roles.ACCOUNT_OFFICER);

        const users: User[] = await this.ormService.user.findMany({
            where: {
                roles: {
                    some: {
                        role_id: role.id
                    },
                },
            }
        })
    
        return await this.assignManagers(users, dto.supervisor_id)
    }

    async assignSpecificManagers (dto: AssignSpecificManagersDto) {

        await this.findOne(dto.supervisor_id)

        const role: Role = await this.roleService.findByName(roles.ACCOUNT_OFFICER);
        
        const users = await this.ormService.user.findMany({
            where: {
                id: {
                    in: dto.account_managers
                },
                roles: {
                    some: {
                        role_id: role.id
                    },
                }
            }
        })

        if (users.length === 0) {
            throw new NotFoundException("Records not found")
        } 

        return this.assignManagers(users, dto.supervisor_id)

    }

}
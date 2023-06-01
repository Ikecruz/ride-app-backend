import { BadGatewayException, BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { QueryBag } from 'src/interfaces/query-bag.interface';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';
import { permissions } from '../permissions';

@Injectable()
export class RolesService {
    selectFields = {
        id: true,
        name: true,
        permissions: {
            select: {
                permission: {
                    select: {
                        name: true,
                        id: true
                    },
                },
            },
        },
    };

    constructor(private ormService: OrmService) {}

    async create(dto: CreateRoleDto): Promise<object | any> {
        const role = await this.ormService.role.create({
            data: {
                name: dto.name,
                permissions: {
                    create: this.preparePermissionsQuery(dto.permissions),
                },
            },
        });
        if (!role) return null;
        return role;
    }

    async list() {
        const roles = await this.ormService.role.findMany({
            select: this.selectFields,
            orderBy: {
                created_at: 'desc',
            },
        });

        return roles.map((role) => {
            return {
                id: role.id,
                name: role.name,
                permisions: role.permissions.map((permission) => {
                    return permission.permission.name;
                }),
            };
        });
    }

    async findOne(id: any, { includePermissionIds = false } = {}) {
        const role = await this.ormService.role.findUnique({
            where: {
                id: id,
            },
            select: this.selectFields,
        });
        if (!role) {
            throw new BadRequestException(`Record not found`);
        }

        const permissions = role.permissions.map((permission) => {
            return includePermissionIds 
            ? {
                id: permission.permission.id,
                name: permission.permission.name
            } : permission.permission.name;
        });

        delete role.permissions;

        return {
            ...role,
            permissions,
        };
    }

    async update(id: number, dto: UpdateRoleDto): Promise<any> {
        // Find the role by ID
        const role = await this.findOne(id, {
            includePermissionIds: true
        });

        const systemPermissions = Object.values(permissions)
            .map((permissionGroup) => Object.values(permissionGroup))
            .flat();

        // Determine the permissions to be removed from the role
        const permissionsToRemove = role.permissions.filter(permission => {
            return !dto.permissions.includes(permission[ 'name' ])
        });

        // Determine the permissions that will still remain in the role
        const remainingPermissions = role.permissions.filter(permission => {
            return !permissionsToRemove.includes(permission)
        }).map(permission => permission[ 'name' ])

        // Remove the permissions to be removed from the role
        await this.ormService.rolePermissions.deleteMany({
            where: {
                role_id: id,
                permission_id: {
                    in: permissionsToRemove.map(permission => {
                        return <number>permission[ 'id' ]
                    })
                }
            }
        })

        // Filter valid permissions based on system permissions and remaining permissions
        const validPermissions = dto.permissions.filter((permission) => {
            return (
                !remainingPermissions.includes(permission) &&
                systemPermissions.includes(permission)
            );
        });

        // Prepare the permissions query for the role update
        const permissionsQuery =
            validPermissions.length > 0
                ? { create: this.preparePermissionsQuery(validPermissions) }
                : {};

        // Update the role with the new data
        const updatedRole = await this.ormService.role.update({
            where: {
                id: role.id,
            },
            data: {
                name: dto.name,
                permissions: permissionsQuery,
            },
            select: this.selectFields,
        });

        // Extract the permission names from the updated role
        const updatedPermissions = updatedRole.permissions.map((permission) => {
            return permission.permission.name;
        });

        delete updatedRole.permissions;

        return {
            ...role,
            permissions: updatedPermissions,
        };
    }


    async remove(id: number) {
        const role = await this.findOne(id);
        if (!role) {
            throw new BadRequestException(`Record not found`);
        }
        return await this.ormService.role.delete({
            where: {
                id: id,
            },
        });
    }

    async findByName(name: string) {
        const role = await this.ormService.role.findUnique({
            where: {
                name: name,
            },
            select: this.selectFields,
        });
        if (!role) {
            return null;
        }

        const permissions = role.permissions?.map((permission) => {
            return permission.permission.name;
        });

        delete role.permissions;

        return {
            ...role,
            permissions,
        };
    }

    async findMany(query: QueryBag): Promise<object | any> {
        return await this.ormService.role.findMany(query);
    }

    async createMany(query: any): Promise<any> {
        return await this.ormService.role.createMany(query);
    }

    async updateMany(query: any): Promise<any> {
        return await this.ormService.role.updateMany(query);
    }

    async deleteMany(query: any): Promise<any> {
        return await this.ormService.role.deleteMany(query);
    }

    preparePermissionsQuery(permissions: string[], ) {
        const query = [];
        if (Array.isArray(permissions)) {
            permissions.forEach((permission) => {
                query.push({
                    permission: {
                        connect: {
                            name: permission,
                        },
                    },
                });
            });
        } else {
            query.push({
                permission: {
                    connect: {
                        name: permissions,
                    },
                },
            });
        }
        return query;
    }
}

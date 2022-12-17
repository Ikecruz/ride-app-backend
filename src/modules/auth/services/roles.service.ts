import { BadRequestException, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';

@Injectable()
export class RolesService {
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
        return await this.ormService.role.findMany({
            select: {
                id: true,
                name: true,
            },
            orderBy: {
                created_at: 'desc',
            },
        });
    }

    async findOne(id: any) {
        const role = await this.ormService.role.findUnique({
            where: {
                id: id,
            },
        });
        if (!role) {
            throw new BadRequestException(`Record not found`);
        }
        return role;
    }

    async update(id: number, dto: UpdateRoleDto): Promise<any> {
        const role = await this.findOne(id);
        if (!role) {
            throw new BadRequestException(`Record not found`);
        }
        return await this.ormService.role.update({
            where: {
                id: role.id,
            },
            data: {
                name: dto.name,
            },
        });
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

    async findByName(name: string): Promise<object | any> {
        const role = await this.ormService.role.findUnique({
            where: {
                name: name,
            },
        });
        if (!role) {
            return null;
        }
        return role;
    }

    async findMany(
        conditions: object,
        select: object = {},
    ): Promise<object | any> {
        const query = {};
        if (conditions) {
            query['where'] = conditions;
        }
        if (select) {
            query['select'] = select;
        }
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

    preparePermissionsQuery(permissions: string[]) {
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

import {
    BadRequestException,
    forwardRef,
    Inject,
    Injectable,
} from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
    constructor(
        private ormService: OrmService,
    ) {}

    async create(dto: CreateRoleDto): Promise<object | any> {
        const role = await this.ormService.role.create({
            data: {
                name: dto.name,
            },
        });
        if (!role) return null;
        return role;
    }

    async list() {
        return await this.ormService.role.findMany({
            select: {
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

    async createMany(query: any): Promise<any> {
        return await this.ormService.role.createMany(query);
    }

    async updateMany(query: any): Promise<any> {
        return await this.ormService.role.updateMany(query);
    }

    async deleteMany(query: any): Promise<any> {
        return await this.ormService.role.deleteMany(query);
    }
}

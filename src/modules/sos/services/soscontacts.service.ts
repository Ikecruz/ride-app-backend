import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';

@Injectable()
export class SosContactsService {
    selectfields = {
        id: true,
        name: true,
        email: true,
        phone: true,
        created_at: true,
        updated_at: true,
    };
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
    ) {}

    async create(dto: any) {
        return this.ormService.sosContacts.create({
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
            },
        });
    }
    async list(req: Request, query: any) {
        return this.paginationService.paginate(
            req,
            'sosContacts',
            query,
            this.selectfields,
        );
    }

    async findOne(id: number) {
        const option = await this.ormService.sosContacts.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!option) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
    }
    async update(id: number, dto: any) {
        await this.findOne(id);
        return this.ormService.sosContacts.update({
            where: {
                id,
            },
            data: {
                name: dto.name,
                phone: dto.phone,
                email: dto.email,
            },
        });
    }

    async delete(id: number) {
        await this.findOne(id);
        return this.ormService.sosContacts.delete({
            where: {
                id,
            },
        });
    }
}

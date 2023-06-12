import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';

@Injectable()
export class SosOptionsService {
    selectfields = {
        id: true,
        reason: true,
        created_at: true,
        updated_at: true,
    };
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
    ) {}

    async create(dto: any) {
        return this.ormService.sosOptions.create({
            data: {
                reason: dto.reason,
            },
        });
    }
    async list(req: Request, query: any) {
        return this.paginationService.paginate(
            req,
            'sosOptions',
            query,
            this.selectfields,
        );
    }

    async findOne(id: number) {
        const option = await this.ormService.sosOptions.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!option) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return option
    }
    async update(id: number, dto: any) {
        await this.findOne(id);
        return this.ormService.sosOptions.update({
            where: {
                id,
            },
            data: {
                reason: dto.reason,
            },
        });
    }

    async delete(id: number) {
        await this.findOne(id);
        return this.ormService.sosOptions.delete({
            where: {
                id,
            },
        });
    }
}

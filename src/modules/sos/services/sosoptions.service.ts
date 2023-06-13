import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { CreateSoSOptionsDto } from '../dto/create-sos-options.dto';
import { UpdateSoSContactsDto } from '../dto/update-sos-contacts.dto';
import { UpdateSoSOptionsDto } from '../dto/update-sos-options.dto';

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

    async list(req: Request, query: any) {
        return this.paginationService.paginate(
            req,
            'sosOption',
            query,
            this.selectfields,
        );
    }

    async create(dto: CreateSoSOptionsDto) {
        return this.ormService.sosOption.create({
            data: {
                reason: dto.reason,
            },
        });
    }

    async findOne(id: number) {
        const option = await this.ormService.sosOption.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!option) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return option;
    }
    
    async update(id: number, dto: UpdateSoSOptionsDto) {
        await this.findOne(id);
        return this.ormService.sosOption.update({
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
        return this.ormService.sosOption.delete({
            where: {
                id,
            },
        });
    }
}

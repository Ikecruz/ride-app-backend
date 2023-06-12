import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { CreateSoSContactsDto } from '../dto/create-sos-contacts.dto';
import { UpdateSoSContactsDto } from '../dto/update-sos-contacts.dto';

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

    async create(dto: CreateSoSContactsDto) {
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
        const contact = await this.ormService.sosContacts.findFirst({
            where: {
                id,
            },
            select: this.selectfields,
        });
        if (!contact) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return contact;
    }
    async update(id: number, dto: UpdateSoSContactsDto) {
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

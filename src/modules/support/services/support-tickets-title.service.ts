import { Injectable, NotFoundException } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateSupportTicketsTitleDto } from '../dtos/create-support-ticket-title.dto';
import { UpdateSupportTicketsTitleDto } from '../dtos/update-support-tickets-title.dto';

@Injectable()
export class SupportTicketTitleService {
    constructor(private readonly ormService: OrmService) {}

    async list() {
        return await this.ormService.supportTicketTitles.findMany({});
    }

    async create(dto: CreateSupportTicketsTitleDto) {
        return await this.ormService.supportTicketTitles.create({
            data: {
                content: dto.content,
            },
        });
    }

    async findOne(id: number) {
        const title = await this.ormService.supportTicketTitles.findFirst({
            where: {
                id,
            },
        });

        if (!title) {
            throw new NotFoundException('Record not found');
        }

        return title;
    }

    async update(id: number, dto: UpdateSupportTicketsTitleDto) {
        await this.findOne(id);

        return await this.ormService.supportTicketTitles.update({
            where: {
                id,
            },
            data: {
                content: dto.content,
                is_active: dto.is_active,
            },
        });
    }

    async remove(id: number) {
        await this.findOne(id);

        return await this.ormService.supportTicketTitles.delete({
            where: {
                id,
            },
        });
    }
}

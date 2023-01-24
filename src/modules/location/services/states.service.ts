import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';

@Injectable()
export class StatesService {
    model: string = "state"

    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService
    ) {}

    async list(query: any) {
        return await this.ormService.state.findMany({
            where: {
                country_id: +query.country_id,
            },
            select: {
                id: true,
                name: true,
                code: true,
                latitude: true,
                longitude: true,
            },
        });
    }

    async listPaginated(query: any) {
        return await this.paginationService.paginate(
            this.model,
            query,
            {
                id: true,
                name: true,
                code: true,
                latitude: true,
                longitude: true,
                is_active: true,
                created_at: true
            }
        )
    }
}

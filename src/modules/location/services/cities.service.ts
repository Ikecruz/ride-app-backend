import { Injectable, Query } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';

@Injectable()
export class CitiesService {
    model: string = "city"

    constructor(
        private readonly ormService: OrmService,
        private readonly paginationSerive: PaginationService
    ) {}

    async list(query: any) {
        return await this.ormService.city.findMany({
            where: {
                state_id: +query.state_id,
            },
            select: {
                id:true,
                name: true,
                latitude: true,
                longitude: true,
            },
        });
    }

    async listPaginated(query: any) {
        return await this.paginationSerive.paginate(
            this.model,
            query,
            {
                id: true,
                name: true,
                latitude: true,
                longitude: true,
                is_active: true,
                created_at: true
            }
        )
    }
}

import { Injectable, Query } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class CitiesService {
    constructor(private readonly ormService: OrmService) {}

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
}

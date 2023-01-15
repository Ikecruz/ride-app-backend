import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';

@Injectable()
export class StatesService {
    constructor(private readonly ormService: OrmService) {}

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
}

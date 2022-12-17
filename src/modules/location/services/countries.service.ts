import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';


@Injectable()
export class CountriesService {
    constructor(private readonly ormService: OrmService) { }

    async list() {
        return await this.ormService.country.findMany({})
    }
}

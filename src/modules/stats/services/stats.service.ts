import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class StatsService {

    constructor (
        private readonly ormService: OrmService,
        private readonly usersService: UsersService
    ){}

    async list () {

        // const riderRole =

        // const all_rider = await this.usersService.

    }

}

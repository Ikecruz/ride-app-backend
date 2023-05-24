import { Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class OweService {
    constructor(private readonly ormService:OrmService,private readonly usersService:UsersService){}

    async list(){
        const users = await this.usersService.findByRoles('driver')
        const data = users.map((user)=>{
            const owe = user.account_balance.toNumber() > 0 ? 0 :user.account_balance.toNumber()
            const paid = this.ormService.trip.findMany({
                where:{
                    driver_id:user.id,
                    status:'completed',
                    trip_fare:{
                        payment_mode:'cash',
                    },
                }
            })
        })
    }
}

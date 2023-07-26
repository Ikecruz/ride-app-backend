import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';
import { TransactionService } from './transaction.service';
import { TripsService } from 'src/modules/rides/services/trips.service';

@Injectable()
export class EarningsService {
    constructor(
        private readonly ormService: OrmService,
        private readonly usersService: UsersService,
        private readonly transactionService: TransactionService,
        @Inject(forwardRef(() => TripsService))
        private readonly tripServices: TripsService,
    ) {}

    async find(user_id: number, query: any) {
        const { start_date = undefined, end_date = new Date() } = query;
        const user = await this.usersService.findOne(user_id);
        const balance = user.account_balance;
        const transaction = await this.transactionService.listForUser(user_id);
        const earnings = (
            await this.tripServices.listByDriverForEarnings(
                user_id,
                'completed',
                end_date,
                start_date,
            )
        ).map((trip) => {
            return {
                date: trip.created_at,
                amount: trip.trip_fare.driver_commission,
            };
        });
        const net_earnings = earnings.reduce(
            (prev, curr) => prev + curr.amount,
            0,
        );

        return {
            net_earnings,
            earnings,
            transaction,
            balance,
        };
    }

    async listAdmin(query?:any){
     const { start_date = undefined, end_date = new Date() } = query;
     const earnings = (await this.tripServices.listForEarnings("completed",end_date,start_date)).map((trip) => {
            return {
                date: trip.created_at,
                amount: trip.trip_fare.admin_commission,
            };
        });
        const net_earnings = earnings.reduce(
            (prev, curr) => prev + curr.amount,
            0,
        );
         return { earnings, net_earnings };
    }
   async riderIsNotOwing(user_id:number){
      const user = await this.usersService.findOne(user_id);
      const trip = await this.tripServices.findUncompletedWithCard(user_id)
      if(!trip || user.account_balance.lessThan(0)){
        return true
      }
      return false
   }
}

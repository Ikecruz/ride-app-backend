import { Injectable } from '@nestjs/common';
import { CancelledBy, TripStatus } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { UsersService } from 'src/modules/users/users.service';

@Injectable()
export class AcceptanceRateService {
    selectFields = {
        fare: true,
        review: true,
        trip_fare: true,
        rider: true,
        driver: true,
    }
    constructor(
        private readonly usersService: UsersService,
        private readonly ormService: OrmService,
    ) { }

    async get(id: number, query: any) {
        const { start_date = undefined, end_date = new Date() } = query;

        await this.usersService.findOne(id);

        const tripsFilter = {
            driver_id: id,
            created_at: {
                gte: start_date,
                lte: end_date,
            },
        };

        const [ total, accepted, declined, cancelled ] = await Promise.all([
            this.ormService.trip.count({ where: tripsFilter }),
            this.ormService.trip.findMany({
                where: {
                    ...tripsFilter,
                    status: { in: [ TripStatus.completed, TripStatus.ongoing ] },
                },
                include: this.selectFields,
            }),
            this.ormService.trip.findMany({
                where: {
                    ...tripsFilter,
                    status: TripStatus.cancelled,
                    cancelledBy: CancelledBy.driver,
                },
                include: this.selectFields,
            }),
            this.ormService.trip.findMany({
                where: {
                    ...tripsFilter,
                    status: TripStatus.cancelled,
                    cancelledBy: CancelledBy.rider,
                },
                include: this.selectFields,
            }),
        ]);

        const totalCancelled = cancelled.length + declined.length;

        return { total, totalCancelled, cancelled, declined, accepted };
    }
}

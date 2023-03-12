import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentMode, Prisma, TripStatus } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { CreateTripDto } from '../dtos/create-trip.dto';

@Injectable()
export class TripsService {
    createRideRequest() {
        throw new Error('Method not implemented.');
    }
    constructor(private readonly ormService: OrmService,private readonly settingsService:SettingsService) {}

    async create(dto: CreateTripDto) {
        const trip = await this.ormService.trip.create({
            data: {
                destination: dto.destination,
                destination_coords:
                    dto.destination_coords as unknown as Prisma.InputJsonValue,
                rider_id: dto.rider_id,
                pickup: dto.pickup,
                pickup_coords:
                    dto.pickup_coords as unknown as Prisma.InputJsonValue,
                status: dto.status,
                duration: dto.duration,
                driver_id: dto.driver_id,
                fare_id: dto.fare_id,
            },
        });
        return trip;
    }

    async update(id: number, dto: Partial<CreateTripDto>) {
        await this.find(id);
        const data = {
            destination: dto.destination,
            destination_coords:
                dto.destination_coords as unknown as Prisma.InputJsonValue,
            rider_id: dto.rider_id,
            pickup: dto.pickup,
            pickup_coords:
                dto.pickup_coords as unknown as Prisma.InputJsonValue,
            status: dto.status,
            duration: dto.duration,
            driver_id: dto.driver_id,
            drival_arrival: dto.drival_arrival,
            start_date:dto.start_date,
            end_date: dto.end_date,
        };
        if (dto.fare_id) {
            data['fare'] = {
                connect: {
                    id: dto.fare_id,
                },
            };
        }

        const trip = await this.ormService.trip.update({
            where: {
                id,
            },
            data: {
                ...data,
            },
        });
    }
    async find(id: number) {
        const trip = await this.ormService.trip.findFirst({
            where: {
                id,
            },
            include:{
                fare:true
            }
        });
        if (!trip) {
            throw new BadRequestException('Record not found');
        }
        return trip;
    }
    async findByDriver(id: number, status: TripStatus) {
        const trip = await this.ormService.trip.findFirst({
            where: {
                driver_id: id,
                status,
            },
        });
        if (!trip) {
            throw new BadRequestException('Record not found');
        }
        return trip;
    }
    async list() {
        const all = await this.ormService.trip.findMany({
            select:{
                destination:true,
                destination_coords:true,
             drival_arrival:true,
             driver:true,
             rider:true,
             duration:true,
             trip_fare:true,
             end_date:true,
             fare:true,
             pickup:true,
             pickup_coords:true,
             start_date:true,
             status:true   
            }
        });
        return all;
    }
    async createTripFare(id:number,data: { total: number; payment_mode: PaymentMode; base_fare: number; }) {
        const trip = await this.find(id)
        const s =  parseInt((await this.settingsService.get('DRIVER_SERVICE_FARE')).value)
        const commission = (s/100)*data.total
        const owe=  data.payment_mode=="card" ? 0 : commission
        const cash_colleted= data.payment_mode=="cash" ? 0 : commission
        const tripfare = await this.ormService.tripFare.create({
            data:{
                trip_id:id,
                base_fare:data.base_fare,
                payment_mode:data.payment_mode,
                owe_amount:owe,
                admin_commission:commission,
                driver_commission:data.total-commission,
                total_fare:data.total,
                cash_colleted
            }
        })
        return tripfare
    }
}

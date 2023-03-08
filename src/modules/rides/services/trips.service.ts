import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, TripStatus } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { CreateTripDto } from '../dtos/create-trip.dto';

@Injectable()
export class TripsService {
    constructor(private readonly ormService: OrmService) {}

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
        const all = await this.ormService.trip.findMany();
        return all;
    }
    async createTripFare() {}
}

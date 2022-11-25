import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateFareDto } from '../dto/create-fare.dto';
import { UpdateFareDto } from '../dto/update-fare.dto';

@Injectable()
export class FareService {
    constructor(private readonly ormService: OrmService) {}
    async createFare(dto: CreateFareDto) {
        const fare = this.ormService.fareSettings.create({
            data: {
                capacity: dto.capacity,
                base_fare: dto.base_fare,
                location: dto.location,
                minimum_fare: dto.minimum_fare,
                per_kilometer: dto.per_kilometer,
                per_minute: dto.per_minutes,
                vehicle_type: dto.vehicle_type,
                waiting_charges: dto.waiting_time_charges,
                waiting_time_limit: dto.waiting_time_limit,
                apply_night_fare: dto.apply_night_fare,
                apply_peak_fare: dto.apply_peak_fare,
            },
        });
        return fare;
    }
    async update(id: number, dto: UpdateFareDto) {
        const one = await this.ormService.fareSettings.findFirst({
            where: {
                id,
            },
        });
        if (!one) {
            throw new HttpException('Fare Not Found', HttpStatus.NOT_FOUND);
        }
        const fare = await this.ormService.fareSettings.update({
            where: {
                id,
            },
            data: {
                capacity: dto.capacity,
                base_fare: dto.base_fare,
                minimum_fare: dto.minimum_fare,
                per_kilometer: dto.per_kilometer,
                per_minute: dto.per_minutes,
                vehicle_type: dto.vehicle_type,
                waiting_charges: dto.waiting_time_charges,
                waiting_time_limit: dto.waiting_time_limit,
                apply_night_fare: dto.apply_night_fare,
                apply_peak_fare: dto.apply_peak_fare,
            },
        });
        return fare;
    }
    async delete(id: number) {
        const one = await this.ormService.fareSettings.findFirst({
            where: {
                id,
            },
        });
        if (!one) {
            throw new HttpException('Fare Not Found', HttpStatus.NOT_FOUND);
        }
        const deleted = await this.ormService.fareSettings.delete({
            where: {
                id,
            },
        });
        return deleted;
    }

    async get() {
        const all = await this.ormService.fareSettings.findMany({
            select: {
                id: true,
                apply_night_fare: true,
                apply_peak_fare: true,
                base_fare: true,
                capacity: true,
                location: true,
                minimum_fare: true,
                night_peak_fare: true,
                peak_fares: true,
                per_kilometer: true,
                per_minute: true,
                vehicle_type: true,
                waiting_charges: true,
                waiting_time_limit: true,
            },
        });
        return all;
    }
    async getOne(id: number) {
        const one = await this.ormService.fareSettings.findFirst({
            where: {
                id,
            },
            select: {
                id: true,
                apply_night_fare: true,
                apply_peak_fare: true,
                base_fare: true,
                capacity: true,
                location: true,
                minimum_fare: true,
                night_peak_fare: true,
                peak_fares: true,
                per_kilometer: true,
                per_minute: true,
                vehicle_type: true,
                waiting_charges: true,
                waiting_time_limit: true,
            },
        });
        if (!one) {
            throw new HttpException('Fare Not Found', HttpStatus.NOT_FOUND);
        }
        return one;
    }
}

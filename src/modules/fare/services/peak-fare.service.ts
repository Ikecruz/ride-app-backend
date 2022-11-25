import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { OrmService } from 'src/database/orm.service';
import { CreatePeakFareDto } from '../dto/create-peak-fare.dto';
import { UpdatePeakFareDto } from '../dto/update-peak-fare.dto';

@Injectable()
export class PeakFareService {
    constructor(private readonly ormService: OrmService) {}

    async add(dto: CreatePeakFareDto) {
        const fare = await this.ormService.fareSettings.findFirst({
            where: {
                id: dto.fare_id,
            },
            select: {
                peak_fares: true,
            },
        });
        fare.peak_fares.forEach((peak_fare) => {
            const endTime = peak_fare.end_time;
            const startTime = peak_fare.start_time;
            const isUsed = moment(dto.start_time,['h:m a', 'H:m']).isBetween(
                moment(startTime,['h:m a', 'H:m']),
                moment(endTime,['h:m a', 'H:m']),
            );
            if (isUsed && peak_fare.day==dto.day) {
                throw new HttpException(
                    'Start time in use',
                    HttpStatus.CONFLICT,
                );
            }
        });
        const peak_fare = await this.ormService.peakFare.create({
            data: {
                fare_id: dto.fare_id,
                day: dto.day,
                end_time: dto.end_time,
                start_time: dto.start_time,
                multiplier: dto.multiplier,
            },
        });
        return peak_fare;
    }

    async get(fare_id: number) {
        return this.ormService.peakFare.findMany({
            where: {
                fare_id,
            },
        });
    }

    async getOne(id: number) {
        const peak_fare = await this.ormService.peakFare.findUnique({
            where: {
                id,
            },
        });
        if (!peak_fare) {
            throw new HttpException(
                'peak fare not found',
                HttpStatus.NOT_FOUND,
            );
        }
        return peak_fare;
    }
    async updateOne(id: number, dto: UpdatePeakFareDto) {
        const peak_fare = await this.ormService.peakFare.update({
            where: {
                id,
            },
            data: {
                day: dto.day,
                end_time: dto.end_time,
                start_time: dto.start_time,
                multiplier: dto.multiplier,
            },
        });
    }
    async deleteOne(id: number) {
        const peak_fare = await this.ormService.peakFare.delete({
            where: {
                id,
            },
        });
        if (!peak_fare) {
            throw new HttpException(
                'peak fare not found',
                HttpStatus.NOT_FOUND,
            );
        }
        return peak_fare;
    }
    async deleteMany(fare_id: number) {
        return this.ormService.peakFare.deleteMany({
            where: {
                fare_id,
            },
        });
    }
}

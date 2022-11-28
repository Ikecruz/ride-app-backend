import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateNightFareDto } from '../dto/create-night-fare.dto';
import { UpdateFareDto } from '../dto/update-fare.dto';
import {  updateNightFareDto } from '../dto/update-night-fare.dto';
import { FareService } from './fare.service';

@Injectable()
export class NightFareService {
    constructor(
        private readonly ormService: OrmService,
        private readonly fareService: FareService,
    ) {}
    async add(dto: CreateNightFareDto) {
        const fare = await this.fareService.getOne(dto.fare_id);
        if (fare.night_peak_fare) {
            throw new HttpException(
                'A night fare already exist',
                HttpStatus.CONFLICT,
            );
        }
        const night_peak_fare = await this.ormService.nightFare.create({
            data: {
                fare_id: fare.id,
                start_time: dto.start_time,
                end_time: dto.end_time,
                multiplier: dto.multiplier,
            },
        });
        return night_peak_fare;
    }
    async update(id: number, dto: updateNightFareDto) {
        const night_peak_fare = await this.ormService.nightFare.update({
            where: {
                id: id,
            },
            data: {
                start_time: dto.start_time,
                end_time: dto.end_time,
                multiplier: dto.multiplier,
            },
        });
        return night_peak_fare;
    }
    async get(fare_id: number) {
        return await this.ormService.nightFare.findMany({
            where: {
                fare_id,
            },
        });
    }
    async delete(id:number){
        const night_peak_fare = await this.ormService.nightFare.delete({
            where:{
                id
            }
        })
        return night_peak_fare
    }
}

import {
    Client,
    Distance,
    Duration,
    LatLng,
    TravelMode,
    TravelRestriction,
} from '@googlemaps/google-maps-services-js';
import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Fare } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime';
import configs from 'configs';
import { Request } from 'express';
import * as  moment from 'moment';

import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { GoogleMapsApiModule } from 'src/modules/google-maps-api/google-maps-api.module';
import { GoogleMapsApiService } from 'src/modules/google-maps-api/services/google-maps-api.service';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';
import { CreateFareDto } from '../dto/create-fare.dto';
import { CheckFare } from '../dto/test.dto';
import { UpdateFareDto } from '../dto/update-fare.dto';

@Injectable()
export class FareService {
    model: string = 'fare';
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
       private readonly googleMapsApi:GoogleMapsApiService ,
    ) {}

    async create(dto: CreateFareDto) {
        return await this.ormService.fare.create({
            data: {
                capacity: dto.capacity,
                base_fare: dto.base_fare,
                location_id: dto.location_id,
                minimum_fare: dto.minimum_fare,
                per_kilometer: dto.per_kilometer,
                per_minute: dto.per_minutes,
                vehicle_type: dto.vehicle_type,
                waiting_charges: dto.waiting_time_charges,
                waiting_time_limit: dto.waiting_time_limit,
                apply_fares: dto.apply_fares,
                apply_peak_fare: dto.apply_peak_fare,
            },
        });
    }

    async list(query: any, request: Request) {
        return await this.paginationService.paginate(
            request,
            this.model,
            query,
            {
                id: true,
                apply_fares: true,
                apply_peak_fare: true,
                base_fare: true,
                capacity: true,
                location: true,
                minimum_fare: true,
                per_kilometer: true,
                per_minute: true,
                vehicle_type: true,
                waiting_charges: true,
                waiting_time_limit: true,
                night_fare: true,
                peak_fares: true,
                created_at: true,
                updated_at: true,
            },
        );
    }
    async findByLocation(location: number) {
        const fare = await this.ormService.fare.findUnique({
            where: {
                location_id: location,
            },
            select: {
                id: true,
                apply_fares: true,
                apply_peak_fare: true,
                base_fare: true,
                capacity: true,
                location: true,
                minimum_fare: true,
                per_kilometer: true,
                per_minute: true,
                vehicle_type: true,
                waiting_charges: true,
                waiting_time_limit: true,
                night_fare: true,
                peak_fares: true,
            },
        });

        if (!fare) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return fare;
    }

    async findOne(id: number): Promise<Fare | any> {
        const fare = await this.ormService.fare.findUnique({
            where: {
                id: id,
            },
            select: {
                id: true,
                apply_fares: true,
                apply_peak_fare: true,
                base_fare: true,
                capacity: true,
                location: true,
                minimum_fare: true,
                per_kilometer: true,
                per_minute: true,
                vehicle_type: true,
                waiting_charges: true,
                waiting_time_limit: true,
                night_fare: true,
                peak_fares: true,
            },
        });

        if (!fare) {
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND);
        }
        return fare;
    }

    async update(id: number, dto: UpdateFareDto) {
        await this.findOne(id);
        return await this.ormService.fare.update({
            where: {
                id,
            },
            data: {
                location_id: dto.location_id,
                capacity: dto.capacity,
                base_fare: dto.base_fare,
                minimum_fare: dto.minimum_fare,
                per_kilometer: dto.per_kilometer,
                per_minute: dto.per_minutes,
                vehicle_type: dto.vehicle_type,
                waiting_charges: dto.waiting_time_charges,
                waiting_time_limit: dto.waiting_time_limit,
                apply_fares: dto.apply_fares,
                apply_peak_fare: dto.apply_peak_fare,
            },
        });
    }
    async delete(id: number) {
        await this.findOne(id);
        return await this.ormService.fare.delete({
            where: {
                id,
            },
        });
    }

    async calculatePrice(
        time: number,
        distance: number,
        now: moment.Moment,
        location_id:number
    ) {
        const fare = await this.findByLocation(location_id);
        let baseFare =
            fare.base_fare * (time * fare.per_minute) +
            distance * fare.per_kilometer;

        switch (true) {
            case fare.night_fare &&
                now.isBetween(
                    moment(fare.night_fare.start_time, ['h:mm A']),
                    moment(fare.night_fare.end_time, ['h:mm A']),
                ):
                baseFare *= fare.night_fare.multiplier.toNumber();
                break;
            case fare.apply_peak_fare:
                for (let peak of fare.peak_fares) {
                    if (
                        now.isBetween(
                            moment(peak.start_time),
                            moment(peak.end_time),
                        )
                    ) {
                        baseFare *= peak.multiplier.toNumber();
                        break;
                    }
                }
                break;
            default:
                break;
        }

        return fare.minimum_fare > baseFare ? fare.minimum_fare : baseFare;
        
    }

    async calculateDistanceFare(
        driverLocation: Coordinate,
        riderLocation: Coordinate,
        location_id: number,
    ) {
         const data= await this.googleMapsApi.distanceMatrix(driverLocation,riderLocation)
         const time = Math.ceil(data.rows[0].elements[0].duration.value * 0.0166667);
         console.log(data.rows[0].elements[0].distance);
         
         const distance = Math.ceil(data.rows[0].elements[0].distance.value*0.001);
         const now = moment();
        const price = await this.calculatePrice(time, distance, now,location_id);
        return {
            origin_address:data.origin_addresses[0],
            destination_address:data.destination_addresses[0],
            duration_in_words:data.rows[0].elements[0].duration.text,
            duration:time,
            distance,
            price
        }
    }

    async calculateTest(dto: CheckFare) {
        return this.calculateDistanceFare(
            dto.pickup,
            dto.destination,
            dto.location_id,
        );
    }
}

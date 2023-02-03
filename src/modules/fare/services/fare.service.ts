import { LatLng } from '@googlemaps/google-maps-services-js';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { Fare } from '@prisma/client';
import configs from 'configs';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { GoogleMapsApiService } from 'src/modules/google-maps-api/services/google-maps-api/google-maps-api.service';
import { CreateFareDto } from '../dto/create-fare.dto';
import { UpdateFareDto } from '../dto/update-fare.dto';

@Injectable()
export class FareService {
    model: string = 'fare';
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
        private readonly googleMapsApi:GoogleMapsApiService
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

    async  calculateFares(driverLocation: LatLng,riderLocation: LatLng){
        const distanceMatrix =  (await this.googleMapsApi.getClient().distancematrix({
           params:{
            destinations:[driverLocation],
            origins:[riderLocation],
            client_id:configs().google.id,
            client_secret:configs().google.secret
           } 
        })).data
        if(!(distanceMatrix.status === "OK")){ 
            return null
        }
       const time = distanceMatrix.rows[0].elements[0].duration
       const timeInTraffic = distanceMatrix.rows[0].elements[0].duration_in_traffic
       const distance = distanceMatrix.rows[0].elements[0].distance
       
    }
}

import {
    Client,
    DistanceMatrixResponse,
    DistanceMatrixResponseData,
    LatLng,
    TravelMode,
    TravelRestriction,
} from '@googlemaps/google-maps-services-js';
import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import configs from 'configs';
import { catchError, map, lastValueFrom } from 'rxjs';

@Injectable()
export class GoogleMapsApiService {
    constructor(private readonly configService: ConfigService) {}

    async distanceMatrix(riderLocation: LatLng, driverLocation: LatLng) {
        try {
            const client = new Client();
            const res = await client.distancematrix({
                params: {
                    destinations: [riderLocation],
                    origins: [driverLocation],
                    mode: TravelMode.driving,
                    key: configs().google.api_key,
                },
            });
            if (res.status == 200) {
                return res.data;
            }
            return null;
        } catch (e) {
            throw new HttpException(new Error(e),HttpStatus.BAD_REQUEST);
        }
    }
}

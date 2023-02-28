import {
    Client,
    LatLng,
    TravelMode,
} from '@googlemaps/google-maps-services-js';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import configs from 'configs';


@Injectable()
export class GoogleMapsApiService {
    constructor(private readonly configService: ConfigService) {}

    async distanceMatrix(riderLocation: LatLng, driverLocation: LatLng) {
        try {
            const client = new Client({
            
            });
            const res = await client.distancematrix({
                params: {
                    destinations: [riderLocation],
                    origins: [driverLocation],
                    mode: TravelMode.driving,
                    key: 'redacted',
                },
            });
            if (res.status == 200) {
                return res.data;
            }
            return null;
        } catch (e) {
            throw new HttpException('error occured',HttpStatus.BAD_REQUEST,{cause:e});
        }
    }
}

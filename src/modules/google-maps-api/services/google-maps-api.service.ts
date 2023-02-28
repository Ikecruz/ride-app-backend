import {
    Client,
    LatLng,
    TravelMode,
} from '@googlemaps/google-maps-services-js';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import configs from 'configs';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';

@Injectable()
export class GoogleMapsApiService {
    constructor(private readonly configService: ConfigService) {}
   
    async distanceMatrix(pickup: Coordinate, destination: Coordinate) {
        try {
            const client = new Client({});
            const res = await client.distancematrix({
                params: {
                    destinations: [this.toNumber(pickup)],
                    origins: [this.toNumber(destination)],
                    mode: TravelMode.driving,
                    key: 'redacted',
                },
            });
            if (res.status == 200) {
                return res.data;
            }
            return null;
        } catch (e) {
            throw new HttpException('error occured', HttpStatus.BAD_REQUEST, {
                cause: e,
            });
        }
    }
    toNumber(coords: Coordinate): LatLng {
        return {
            latitude: Number(coords.latitude),
            longitude: Number(coords.longitude),
        };
    }
}

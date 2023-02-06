import { Type } from "class-transformer";
import { IsLatLong, IsNotEmpty, IsNumber, IsObject, IsString } from "class-validator";
import {  LatLng } from '@googlemaps/google-maps-services-js';
export class TestDto {
    @IsNotEmpty()
    @IsNumber()
    location_id:number

    @IsNotEmpty()
    @IsObject()
    driverLocation:LatLng

    @IsNotEmpty()
    @IsObject()
    riderLocation:LatLng

   

}
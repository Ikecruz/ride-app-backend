import { Type } from "class-transformer";
import { IsLatLong, IsNotEmpty, IsNumber, IsObject, IsString } from "class-validator";
import {  LatLng } from '@googlemaps/google-maps-services-js';
import { Coordinate } from "src/modules/location/dtos/create-location.dto";
import { RecordExists } from "src/common/decorators/record_exists.decorator";
import { RecordIsActive } from "src/common/decorators/record_active.decorator";
export class CheckFare {
    @IsNotEmpty()
    @IsNumber()
    @RecordIsActive('location.is_active','id')
    location_id:number

    @IsNotEmpty()
    @IsObject()
    @Type(()=>Coordinate)
    pickup:Coordinate

    @IsNotEmpty()
    @IsObject()
    @Type(()=>Coordinate)
    destination:Coordinate

   

}
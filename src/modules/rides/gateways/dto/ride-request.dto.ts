import { PaymentMode } from '@prisma/client';
import { Type } from 'class-transformer';
import {
    IsEnum,
    IsLatitude,
    IsNotEmpty,
    ValidateNested,
} from 'class-validator';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';

export class RideRequestDto {
    @IsNotEmpty()
    @ValidateNested()
    @Type(() => Coordinate)
    pickup: Coordinate;

    @IsNotEmpty()
    @ValidateNested()
    @Type(() => Coordinate)
    dropoff: Coordinate;

    @IsNotEmpty()
    @IsEnum(PaymentMode)
    mode: PaymentMode;
}

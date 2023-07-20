import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsObject } from 'class-validator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';
import { Coordinate } from 'src/modules/location/dtos/create-location.dto';

export class ParticipateDriverPromoDto {
    @ApiProperty({
        description: 'Driver Promo id',
        example: 1,
    })
    @IsNumber()
    @RecordIsInDb('driverPromo.id')
    @IsNotEmpty()
    driver_promo_id: number;

    @ApiProperty({
        description: 'The Pickup Location For the driver',
        example: {
            latitude: '5.66666',
            longitude: '1.334555',
        },
    })
    @IsNotEmpty()
    @IsObject()
    @Type(() => Coordinate)
    location: Coordinate;
}

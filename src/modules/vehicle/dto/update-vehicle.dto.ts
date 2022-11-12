import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty, IsString } from 'class-validator';
import { AddVehicleDto } from './add-vehicle.dto';

export class UpdateVehicleDto extends PartialType(AddVehicleDto) {
    @ApiProperty({})
    @IsNotEmpty()
    @IsString()
    id: string;
}


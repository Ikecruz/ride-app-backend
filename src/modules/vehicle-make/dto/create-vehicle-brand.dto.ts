import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateVehicleBrandDto {
    @ApiProperty({
        description:'The brand name',
        example:'Toyota'
    })
    @IsNotEmpty()
    @IsString()
    name: string;
    @ApiProperty({
        description:'The status of the brand',
        example:false
    })
    @IsOptional()
    @IsBoolean()
    active: boolean;
}

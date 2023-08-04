import { IsLatitude, IsLongitude, IsNotEmpty, IsNumberString, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUsersLocationDto {
    @ApiProperty({
        description: '',
        example: '',
    })
    @IsNotEmpty()
    @IsLatitude()
    latitude: string;
    @ApiProperty({
        description: '',
        example: '',
    })
    @IsNotEmpty()
    @IsLongitude()
    longitude: string;

    @ApiProperty({
        description: '',
        example: '',
    })
    @IsString()
    @IsOptional()
    bearing: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';

export class CreateSoSDto {
    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    reason: string;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    location: string;

    @ApiProperty({
        description: '',
    })
    @IsNotEmpty()
    @IsNumber()
    @RecordIsInDb('trip.id')
    trip_id: number;

    @ApiProperty({
        description: '',
    })
    @IsNotEmpty()
    @IsNumber()
    @RecordIsInDb('sosOption.id')
    @IsOptional()
    options_id: number;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    @IsOptional()
    other_option: string;
}

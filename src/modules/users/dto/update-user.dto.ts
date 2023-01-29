import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsPositive } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';

export class UpdateUserDto extends PartialType(CreateUserDto) {
    @ApiProperty({
        description: 'Max pickup distance for drivers (KM)',
        example: 10,
    })
    @IsOptional()
    @IsPositive()
    @IsNumber()
    max_pickup_distance: number;

    @ApiProperty({
        description: 'Account Balanace',
        example: 10,
    })
    @IsOptional()
    @IsPositive()
    @IsNumber()
    account_balanace: number;
    @ApiProperty({
        description: '',
        example: 1,
    })
    @IsOptional()
    @IsPositive()
    @IsNumber()
    @RecordIsInDb('states.id')
    state_id: number;
}

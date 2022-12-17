import { ApiProperty } from '@nestjs/swagger';
import {
    IsArray,
    IsBoolean,
    IsNotEmpty,
    IsNumber,
    IsString,
} from 'class-validator';

export class CreateCancelReasonDto {
    @ApiProperty({
        description: 'Reason a Ride can be cancelled',
        example: 'Driver cancelled ride',
    })
    @IsString()
    @IsNotEmpty()
    reason: string;

    @ApiProperty({
        description: 'Status of cancel reason',
        example: 'true or false',
    })
    @IsBoolean()
    is_active: boolean;

    @ApiProperty({
        description:
            'This is a list of user groups(roles) names that this reason applies to',
        example: "['rider', 'driver']",
    })
    @IsNotEmpty()
    @IsArray()
    groups: string[];

    @ApiProperty({
        description: 'Score point to be deducted from driver',
        example: 2,
    })
    @IsNumber()
    @IsNotEmpty()
    deductible_score: number;
}

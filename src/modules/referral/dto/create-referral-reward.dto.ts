import { ApiProperty } from '@nestjs/swagger';
import { CancelledBy } from '@prisma/client';
import {
    IsBoolean,
    IsIn,
    IsNotEmpty,
    IsNumber,
    IsString,
} from 'class-validator';

export class CreateReferralRewardDto {
    @ApiProperty({
        description: 'Reward type',
        example: 'driver or rider',
    })
    @IsString()
    @IsNotEmpty()
    @IsIn(Object.values(CancelledBy))
    type: CancelledBy;

    @ApiProperty({
        description: 'Reward amount per active referee',
        example: 2000,
    })
    @IsNumber()
    @IsNotEmpty()
    amount: number;

    @ApiProperty({
        description: 'Referrer number of trips to complete',
        example: 10,
    })
    @IsNumber()
    @IsNotEmpty()
    referrer_trips: number;

    @ApiProperty({
        description: 'Referee number of trips/rides to complete',
        example: 20,
    })
    @IsNumber()
    @IsNotEmpty()
    referred_user_trips: number;

    @ApiProperty({
        description: 'Reward status',
        example: 'true / false',
    })
    @IsBoolean()
    @IsNotEmpty()
    is_active: boolean;
}

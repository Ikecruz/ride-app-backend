import { ApiProperty } from '@nestjs/swagger';
import { Channel } from '@prisma/client';
import {
    IsDateString,
    IsEnum,
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsString,
} from 'class-validator';

export class SendNotificationDto {
    @ApiProperty({
        description: 'The subject of the notification',
        example: 'Greetings from ride',
        type: String,
    })
    @IsNotEmpty()
    @IsString()
    subject: string;

    @ApiProperty({
        description: 'The Body of the notification',
        example: 'You Should Be Using Ride Today',
        type: String,
    })
    @IsNotEmpty()
    @IsString()
    body: string;

    @ApiProperty({
        description: 'Channel used to send the message',
        example: 'Mail',
    })
    @IsNotEmpty()
    @IsIn(Object.values(Channel))
    channel: Channel;

    @ApiProperty({
        description: 'Time the message is scheduled for',
        example: '2023-01-01T00:00:00.123Z',
        type: String,
    })
    @IsOptional()
    @IsDateString()
    schedule: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { Channel } from '@prisma/client';
import {
    IsDateString,
    IsIn,
    IsJSON,
    IsNotEmpty,
    IsNumber,
    IsObject,
    IsOptional,
    IsString,
} from 'class-validator';
import * as moment from 'moment';
import { MinDate } from 'src/common/decorators/custom-min-date.decorator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';
import { IsJsonString } from 'src/common/decorators/is_json_string.decorator';

const date = moment().add(1, 'hour');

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
    @MinDate(date.toDate(), {
        message: `minimal allowed date for scheduling is ${date.fromNow()} from now`,
    })
    schedule: string;

    @ApiProperty({
        description: 'The template id',
        example: 1,
        type: String,
    })
    @IsOptional()
    @IsNumber()
    @RecordIsInDb('mailTemplate.id')
    template_id: number;

    @IsOptional()
    @IsObject()
    optional_props: object;
}



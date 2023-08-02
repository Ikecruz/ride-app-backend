import { ApiProperty } from '@nestjs/swagger';
import { Channel } from '@prisma/client';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateIf } from 'class-validator';
import { SendNotificationDto } from './send-notification.dto';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';
import { IsJsonString } from 'src/common/decorators/is_json_string.decorator';

export class SendPartialNotificationDto extends SendNotificationDto {
    @ApiProperty({
        description: 'Emails of every user to send to',
        type: 'array',
        items: {
            type: 'string',
        },
    })
    @ValidateIf((o) => o.channel === Channel.mail)
    @IsNotEmpty()
    @IsArray()
    emails: string[];

    @ApiProperty({
        description: 'Phone numbers of every user to send to',
        type: 'array',
        items: {
            type: 'string',
        },
    })
    @ValidateIf((o) => o.channel === Channel.sms)
    @IsNotEmpty()
    @IsArray()
    phone_numbers: string[];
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
    @IsString()
    @IsJsonString()
    optional_props: string;
}

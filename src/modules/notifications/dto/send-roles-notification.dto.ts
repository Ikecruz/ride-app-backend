import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { roles } from 'src/modules/auth/roles';
import { SendNotificationDto } from './send-notification.dto';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';
import { IsJsonString } from 'src/common/decorators/is_json_string.decorator';

export class SendRoleNotificationDto extends SendNotificationDto {
    @ApiProperty({
        description: 'Roles of users to send notification to',
        type: 'array',
        items: {
            type: 'string',
        },
        enum: Object.values(roles),
    })
    @IsNotEmpty()
    @IsArray()
    roles: string[];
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

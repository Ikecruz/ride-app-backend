import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsNotEmpty } from "class-validator";
import { SendNotificationDto } from "./send-notification.dto";

export class SendRoleNotificationDto extends SendNotificationDto {
@ApiProperty({
    description:'Roles of users to send notication to'
})
@IsNotEmpty()
@IsArray()
roles:string[]

}
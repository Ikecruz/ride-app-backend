import { ApiProperty } from "@nestjs/swagger";
import { IsArray, IsNotEmpty, IsString } from "class-validator";
import { SendNotificationDto } from "./send-notification.dto";

export class SendPartialNotificationDto extends SendNotificationDto {
@ApiProperty({
    description:'Emails of every user to send to'
})
@IsNotEmpty()
@IsArray()
emails:string[]
}
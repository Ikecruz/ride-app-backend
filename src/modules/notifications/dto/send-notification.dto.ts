import { ApiProperty } from "@nestjs/swagger";
import { Channel } from "@prisma/client";
import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { RecordExists } from "src/common/decorators/record_exists.decorator";

export class SendNotificationDto {
    @ApiProperty({
        description:'The subject of the notification',
        example:'Greetings from ride'
    })
    @IsNotEmpty()
    @IsString()
    subject:string

    @ApiProperty({
        description:'The Body of the notification',
        example:'You Should Be Using Ride Today'
    })
    @IsNotEmpty()
    @IsString()
    body:string

    @ApiProperty({
        description:'Channel used to send the message',
        example:'Mail',
    })
    @IsNotEmpty()
    @IsEnum(Channel)
    channel:Channel

    @ApiProperty({
        description:'Time the message is scheduled for',
        example:'2023-01-01T00:00:00.123Z',
    })
    @IsOptional()
    @IsDateString()
    schedule:string
}
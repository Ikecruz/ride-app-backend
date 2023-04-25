import { ArrayNotEmpty, IsArray } from "class-validator";

export class ReadMessagesDto {

    @IsArray()
    @ArrayNotEmpty()
    message_ids: number[]

}
import { IsNotEmpty, IsPositive, IsString } from "class-validator";

export class CreateMessageDto {

    @IsNotEmpty()
    @IsString()
    content: string;

}
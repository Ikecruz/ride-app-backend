import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator"
import { RecordIsInDb } from "src/common/decorators/record_is_in_db.decorator"

export class CreateSupportTicketDto {

    @IsString()
    @IsNotEmpty()
    title: string

    @IsString()
    @IsOptional()
    description: string

}
import { SupportTicketStatus } from "@prisma/client";
import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class UpdateSuppportTicketDto {

    @IsString()
    @IsNotEmpty()
    @IsIn(Object.values(SupportTicketStatus))
    status: SupportTicketStatus

}
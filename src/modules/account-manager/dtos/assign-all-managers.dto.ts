import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber } from "class-validator";

export class AssignAllManagersDto {

    @ApiProperty({
        description: 'Supervisor id',
        type: 'number'
    })
    @IsNumber()
    @IsNotEmpty()
    supervisor_id: number

}
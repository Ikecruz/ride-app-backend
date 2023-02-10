import { ApiProperty } from "@nestjs/swagger";
import { ArrayNotEmpty, IsArray, IsNotEmpty } from "class-validator";
import { AssignAllManagersDto } from "./assign-all-managers.dto";

export class AssignSpecificManagersDto extends AssignAllManagersDto {

    @ApiProperty({
        description: 'Id of every managers',
        type: 'array',
        items: {
            type: 'string',
        },
    })
    @IsArray()
    @ArrayNotEmpty()
    account_managers: number []

}
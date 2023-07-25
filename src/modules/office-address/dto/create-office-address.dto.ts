import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";
import { RecordIsInDb } from "src/common/decorators/record_is_in_db.decorator";

export class CreateOfficeAddressDto {
    @ApiProperty({
        description: "The office's postal code",
        type: 'string',
    })
    @IsString()
    @IsNotEmpty()
    postal_code: string;

    @ApiProperty({
        description: "The office's address",
        type: 'string',
    })
    @IsString()
    @IsNotEmpty()
    address: string;

    @ApiProperty({
        description: "The id of the city ",
        type: 'number',
    })
    @IsNumber()
    @IsNotEmpty()
    @RecordIsInDb('city.id')
    city_id: number;
}
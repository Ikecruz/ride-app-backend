import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { ArrayMinSize, IsArray, IsBoolean, IsNotEmpty, IsNumber, IsString, ValidateNested } from "class-validator";

class coordinate {
    @IsNotEmpty()
    @IsNumber()
    latitude: number;

    @IsNotEmpty()
    @IsNumber()
    longitude: number;
}

export class CreateLocationDto {

    @ApiProperty({
        description: 'Name of Location',
        example: 'Lagos',
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        description: 'Location coordinates',
        example: `
            [
                {latitude: 1.900, latitude: 2.000}
            ]
        `
    })
    @IsArray()
    @ArrayMinSize(1)
    @ValidateNested({ each: true })
    @Type(() => coordinate)
    coordinates: coordinate[];

    @ApiProperty({
        description: 'Status of location',
        example: 'true or false',
    })
    @IsBoolean()
    is_active: boolean;

}
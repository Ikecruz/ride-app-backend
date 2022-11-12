import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";
export class AddLicenseDto {
    @ApiProperty({
        description:"License  number of the vehicle",
        example:"kgkfp044"
    })
    @IsNotEmpty()
    @IsString()
    license_number:string

}
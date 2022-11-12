import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsNotEmpty, IsString } from "class-validator";
export class AddVehicleDto {
    @ApiProperty({
        description:"Brand name of the vehicles",
        example:"Nissan"
    })
    @IsNotEmpty()
    @IsString()
    brand:string
    @ApiProperty({
        description:"Model of the vehicle",
        example:"Nisan2005NS"
    })
    @IsNotEmpty()
    @IsString()
    model:string
    @ApiProperty({
        description:"Color of the vehicle",
        example:"Red"
    })
    @IsNotEmpty()
    @IsString()
    color:string
    @ApiProperty({
        description:"The FRSC Number assigned to the vehivle also known as plate number",
        example:"472628183Fe92"
    })
    @IsNotEmpty()
    @IsString()
    frsc_number:string
}
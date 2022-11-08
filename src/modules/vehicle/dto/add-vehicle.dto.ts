import { ApiProperty } from "@nestjs/swagger";
import { Expose } from "class-transformer";

export class AddVehicleDto {
    @ApiProperty({
        description:"Brand name of the vehicles",
        example:"Nissan"
    })
    brand:string
    @ApiProperty({
        description:"Model of the vehicle",
        example:"Nisan2005NS"
    })
    model:string
    @ApiProperty({
        description:"Color of the vehicle",
        example:"Red"
    })
    color:string
    @ApiProperty({
        description:"The FRSC Number assigned to the vehivle also known as plate number",
        example:"472628183Fe92"
    })
    frsc_number:string
}
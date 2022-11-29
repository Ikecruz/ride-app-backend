import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsPositive, IsString } from "class-validator";

export class CreateCancelReasonDto {
    @ApiProperty({
        description: "Reason Ride got cancelled",
        example: "Driver cancelled ride"
    })
    @IsString()
    @IsNotEmpty()
    reason: string;

    @IsString()
    @IsNotEmpty()
    cancelled_by: string;

    @ApiProperty({
        description: "Score point to be deducted from driver",
        example: 2
    })
    @IsNumber()
    @IsNotEmpty()
    @IsPositive()
    score: number;
}
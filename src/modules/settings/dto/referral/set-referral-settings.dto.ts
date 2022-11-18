import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, Max, Min } from "class-validator";

export class SetReferralBonusSettings {
    @ApiProperty({
        description:'Minimum amount to be made by referree  before referrer can be paid',
        example:20000
    })
    refferal_min_money:number;
    @ApiProperty({
        description:'Percentage to  paid',
        example:20
    })
    @IsNotEmpty()
    @IsNumber()
    @Max(100)
    @Min(1)
    refferal_bonus:number;
}
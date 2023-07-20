import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsArray } from "class-validator";

export class UpdateManySettingsFiles {
    @ApiProperty({
        description: 'key of the setting you are updating',
        example: 'minimum_referral_amount',
    })
    @IsNotEmpty()
    @IsArray()
    keys: string[];

}
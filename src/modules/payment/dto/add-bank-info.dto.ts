import { ApiProperty } from "@nestjs/swagger";
import { IsEmpty, IsNotEmpty, IsString } from "class-validator";

export class AddBankInfoDto{
    @ApiProperty({
        description:'The bank name',
        example:'Access Bank'
    })
    @IsNotEmpty()
    @IsString()
    bank_name:string;
    @ApiProperty({
        description:'The account number of the user',
        example:'0012345689'
    })
    @IsNotEmpty()
    @IsString()
    account_number:string;
    @ApiProperty({
        description:'The account name of the user',
        example:'John Doe'
    })
    @IsNotEmpty()
    @IsString()
    account_name:string;
}
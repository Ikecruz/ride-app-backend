import { Type } from "class-transformer";
import { IsNotEmpty, IsString, Max, Min, ValidateNested } from "class-validator";
import { IsLess } from "src/common/decorators/isless.decorator";
import { OneIsNeeded } from "src/common/decorators/one_is_needed.decorator";

export class UpdateOweNotification {
    @ValidateNested()
    @Type(() => MailField)
    first: MailField;

    @ValidateNested()
    @Type(() => MailField)
    second: MailField;

    @ValidateNested({})
    @Type(() => MailField)
    third: MailField;

    @IsNotEmpty()
    @IsString()
    max_owe_amount: number;

    @IsNotEmpty()
    @IsString()
    @IsLess('max_owe_amount')
    min_owe_amount: number;

    @IsNotEmpty()
    @IsString()
    @Min(1)
    @Max(99)
    percentage: number;
}

export class MailField{
    @IsString()
    @IsNotEmpty()
    subject:string

    @IsString()
    @OneIsNeeded("body")
    template:string

    @IsString()
    body:string
}
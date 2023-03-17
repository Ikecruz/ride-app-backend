import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';
import {
    IsBoolean,
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsString,
} from 'class-validator';
import { IsNotOptionalIf } from 'src/common/decorators/is-optional.decorator';

export class CreateDiscountDto {
    @ApiProperty({
        description: 'The locations id ',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    location_id: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotEmpty()
    @IsBoolean()
    is_active: boolean;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotEmpty()
    @IsEnum(DiscountType)
    type: DiscountType;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    total: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default', 'active', 'inactive'))
    @IsNotEmpty()
    @IsNumber()
    percentage: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    no_of_trips: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsString()
    expiry: string;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'location'))
    @IsNotEmpty()
    @IsDateString()
    start_date: string;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'location'))
    @IsNotEmpty()
    @IsDateString()
    end_date: string;
}

function validateIf(obj: { type: string }, ...types: DiscountType[]): boolean {
    const shouldValidate = types.includes(obj.type as DiscountType);
    return shouldValidate;
}

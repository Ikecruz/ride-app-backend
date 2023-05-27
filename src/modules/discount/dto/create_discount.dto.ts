import { ApiProperty } from '@nestjs/swagger';
import { DiscountType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsDateString,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsArray,
    IsString,
} from 'class-validator';
import { IsNotOptionalIf } from 'src/common/decorators/is-optional.decorator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';

export class CreateDiscountDto {
    @ApiProperty({
        description: 'The locations id ',
        example: 1,
    })
    @IsNotEmpty()
    @IsArray()
    @Type(() => Number)
    location_ids: number[];

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotEmpty()
    @IsBoolean()
    is_active: boolean;

    @ApiProperty({
        description: 'The promo name',
        example: 'FreeMan',
    })
    @IsNotEmpty()
    @IsString()
    @RecordExists('discount.name')
    name: string;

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
    @IsNotOptionalIf((obj) =>
        validateIf(obj, 'active', 'inactive', 'dangerzone', 'event'),
    )
    @IsNotEmpty()
    @IsNumber()
    total: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) =>
        validateIf(obj, 'active', 'inactive', 'dangerzone', 'event'),
    )
    @IsNotEmpty()
    @IsNumber()
    percentage: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) =>
        validateIf(obj, 'active', 'dangerzone', 'event', 'inactive'),
    )
    @IsNotEmpty()
    @IsNumber()
    no_of_trips: number;

    @ApiProperty({
        description: 'The date the discount starts',
        example: '2021-04-21T00:00:00+01:00',
    })
    @IsNotEmpty()
    @IsDateString()
    start_date: string;

    @ApiProperty({
        description: 'The date the discount ends',
        example: '2021-04-28T00:00:00+01:00',
    })
    @IsNotEmpty()
    @IsDateString()
    end_date: string;
    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    first_stage_total: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    first_stage_percentage: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    first_stage_no_of_trips: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    last_stage_total: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    last_stage_percentage: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    last_stage_no_of_trips: number;

    @ApiProperty({
        description: 'if the discount is active',
        example: true,
    })
    @IsNotOptionalIf((obj) => validateIf(obj, 'default'))
    @IsNotEmpty()
    @IsNumber()
    second_offer_total: number;
}

function validateIf(obj: { type: string }, ...types: DiscountType[]): boolean {
    const shouldValidate = types.includes(obj.type as DiscountType);
    return shouldValidate;
}

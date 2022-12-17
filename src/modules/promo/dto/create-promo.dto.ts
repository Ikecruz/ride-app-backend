import { ApiProperty } from '@nestjs/swagger';
import { PromoPaymentType } from '@prisma/client';
import {
    IsBoolean,
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
} from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';
import { RecordExistsFields } from 'src/common/decorators/record_exists_fields.decorator';

export class CreatePromoDto {
    @ApiProperty({
        description: 'Unique code for the promo',
        example: 'ANIVERSARY10',
    })
    @IsNotEmpty()
    @IsString()
    @RecordExists('promo.code')
    code: string;
    
    @ApiProperty({
        description: 'Amount for the promo',
        example: '1000',
    })
    @IsNotEmpty()
    @IsNumber()
    amount: number;

    @ApiProperty({
        description: 'Country where the promo is applied',
        example: 'Nigeria',
    })
    @IsNotEmpty()
    @IsString()
    country: string;

    @ApiProperty({
        description: 'City where the promo is applied',
        example: 'Port Harcourt',
    })
    @IsNotEmpty()
    @IsString()
    @RecordExistsFields(['promo.city', 'country'])
    city: string;
    
    @ApiProperty({
        description: 'Expiration date of promo',
        example: '2023-12-23',
    })
    @IsNotEmpty()
    @IsString()
    expiry: string;

    @ApiProperty({
        description: 'Specifies if promo is active or not',
        example: 'true',
    })
    @IsNotEmpty()
    @IsBoolean()
    active: boolean;

    @ApiProperty({
        description: 'Choose type of promo payment amount or percentage',
        example: 'amount',
    })
    @IsOptional()
    @IsEnum(PromoPaymentType)
    promo_payment_type: PromoPaymentType;

    @ApiProperty({
        description: 'Description of the promo',
        example: 'lorem ipsum',
    })
    @IsOptional()
    @IsString()
    description: string;

    @ApiProperty({
        description: 'Number of rides the promo is applicable to',
        example: 12,
    })
    @IsOptional()
    @IsNumber()
    number_of_rides: number;
}

import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNumber, IsOptional, IsString } from 'class-validator';

export class ProgressDto {
    @ApiProperty({
        description: '',
        type: 'boolean',
    })
    @IsOptional()
    @IsBoolean()
    first_offer_complete: boolean;

    @ApiProperty({
        description: '',
        type: 'boolean',
    })
    @IsOptional()
    @IsBoolean()
    second_offer_paid: boolean;

    @ApiProperty({
        description: '',
        type: 'boolean',
    })
    @IsOptional()
    @IsBoolean()
    last_offer_active: boolean;

    @ApiProperty({
        description: '',
        type: 'number',
    })
    @IsOptional()
    @IsNumber()
    first_offer_trips: number;

    @ApiProperty({
        description: '',
        type: 'number',
    })
    @IsOptional()
    @IsNumber()
    last_offer_trips: number;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsOptional()
    @IsString()
    facebook_link: string;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsOptional()
    @IsString()
    linkedin_link: string;
    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsOptional()
    @IsString()
    instagram_link: string;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsOptional()
    @IsString()
    twitter_link: string;
}
export class UpdateProgressDto extends PartialType(ProgressDto) {}

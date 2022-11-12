import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import {  IsNotEmpty, IsString } from 'class-validator';
import { AddLicenseDto } from './add-license.dto';

export class UpdateLicenseDto extends PartialType(AddLicenseDto) {
    @ApiProperty({})
    @IsNotEmpty()
    @IsString()
    id: string;
}


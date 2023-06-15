import { PartialType } from '@nestjs/mapped-types';
import { CreateSoSDto } from './create-sos.dto';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SosStatus } from '@prisma/client';

export class UpdateSoSDto extends PartialType(CreateSoSDto) {
    @ApiProperty({
        description: '',
    })
    @IsNotEmpty()
    @IsString()
    @IsEnum(SosStatus)
    status: SosStatus;
}

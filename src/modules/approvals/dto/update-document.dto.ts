import { ApiProperty } from '@nestjs/swagger';
import { Verification } from '@prisma/client';
import { Exclude } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
export class UpdateDocumentDto {
    @ApiProperty({
        description: 'The type of document to be approved',
        example: 'vehicle',
        enum: ['vehicle', 'user', 'license', 'bank'],
    })
    @IsNotEmpty()
    @IsString()
    type: string;

    @ApiProperty({
        description: 'Id of the document or user',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    id: number;

    @ApiProperty({
        description: 'The verification state',
        example: Verification.verified,
        enum: [Verification.failed, Verification.verified],
    })
    @IsNotEmpty()
    @IsEnum(Verification)
    verification: Verification;
}

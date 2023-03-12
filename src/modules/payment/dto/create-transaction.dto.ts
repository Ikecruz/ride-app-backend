import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateTransactionDto {
    @ApiProperty({})
    @IsNotEmpty()
    @IsNumber()
    sender_id: number;

    @ApiProperty({})
    @IsNotEmpty()
    @IsNumber()
    receiver_id: number;

    @ApiProperty({})
    @IsNotEmpty()
    @IsNumber()
    amount: number;

    @ApiProperty({})
    @IsNotEmpty()
    @IsString()
    type: TransactionType;

    @ApiProperty({})
    @IsNotEmpty()
    @IsString()
    description: string;

    @ApiProperty({})
    @IsNotEmpty()
    @IsString()
    currency: string;
}

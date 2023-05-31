import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class PayDto {
    @ApiProperty({
        description: 'The amount to pay',
        example: 1000,
    })
    @IsNumber()
    @IsNotEmpty()
    amount: number;
}

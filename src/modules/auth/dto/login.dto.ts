import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsPhoneNumber } from 'class-validator';

export class LoginDto {
    @ApiProperty({
        description: 'Phone number of the user',
        example: '080000000000',
    })
    @IsNotEmpty()
    @IsPhoneNumber()
    phone: string;

    @ApiProperty({
        description: 'otp of the user',
        example: '123456',
    })
    otp: string;
}

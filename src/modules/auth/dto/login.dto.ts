import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {
    @ApiProperty({
        description: 'Email address of the user',
        example: 'example@mail.com',
    })
    @IsNotEmpty()
    @IsEmail()
    email: string;

    @ApiProperty({
        description: 'Password in plain text',
        example: 'Password@123',
    })
    @IsNotEmpty()
    password: string;
}

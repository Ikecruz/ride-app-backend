import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsPhoneNumber } from 'class-validator';
import { PUBLIC_ROLES, roles } from '../roles';

export class LoginDto {
    @ApiProperty({
        description: 'Phone number of the user',
        example: '080000000000',
    })
    @IsNotEmpty()
    phone: string;

    @ApiProperty({
        description: 'otp of the user',
        example: '123456',
    })
    otp: string;

    @ApiProperty({
        description: 'roles',
        example: 'rider',
        enum: Object.values(roles),
    })
    @IsIn(Object.values(roles))
    role: string;
}

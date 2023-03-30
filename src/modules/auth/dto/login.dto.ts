import { ApiProperty } from '@nestjs/swagger';
import {
    IsIn,
    IsNotEmpty,
    IsOptional,
    IsPhoneNumber,
    ValidateNested,
} from 'class-validator';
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
        description: 'roles to login as',
        example: ['rider'],
        enum: Object.values(roles),
    })
    @IsOptional()
    @IsIn(Object.values(roles), {
        each: true,
    })
    roles: string[];
}

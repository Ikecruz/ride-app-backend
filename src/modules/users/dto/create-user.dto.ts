import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';
import { Match } from '../../../common/decorators/match.decorator';
export class CreateUserDto {
    @ApiProperty({
        description: 'Firstname of the user',
        example: 'John',
    })
    @IsNotEmpty()
    @IsString()
    firstname: string;
    @ApiProperty({
        description: 'Lastname of the user',
        example: 'Doe',
    })
    @IsNotEmpty()
    @IsString()
    lastname: string;

    @ApiProperty({
        description: 'Email address of the user',
        example: 'example@mail.com',
    })
    @IsNotEmpty()
    @IsEmail()
    @IsString()
    @RecordExists('user.email')
    email: string;

    @ApiProperty({
        description: 'Phone number',
        example: '08000000001',
    })
    @IsNotEmpty()
    @RecordExists('user.phone')
    phone: string;

    @ApiProperty({
        description: 'This is the login provider for the user',
        example: 'email',
    })
    @IsNotEmpty()
    provider: string;

    

    @ApiProperty({
        description: 'user roles',
        example: "['admin', 'staff']",
    })
    roles: string[];
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsPhoneNumber, IsString, Length } from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';
import { Match } from '../../../common/decorators/match.decorator';

export class UpdateInfoDto {
@ApiProperty({
    description: 'Name of the user',
    example: 'John',
})
@IsNotEmpty()
@IsString()
firstname: string;
@ApiProperty({
    description: 'Name of the user',
    example: 'John',
})
@IsNotEmpty()
@IsString()
lastname: string;


@ApiProperty({
    description: 'Email address of the user',
    example: 'dev@example.com',
})
@IsNotEmpty()
@IsEmail()
@RecordExists('user.email')
email: string;

@ApiProperty({
    description: 'Gender of the user',
    example: 'Male',
})
@IsNotEmpty()
@IsString()
gender: string;

}
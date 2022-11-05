import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsPhoneNumber, IsString, Length } from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';
import { Match } from '../../../common/decorators/match.decorator';

export class RegisterDto {
    @ApiProperty({
        description: 'Phone number send with country code',
        example: '08000000001',
    })
    @IsNotEmpty()
    @IsPhoneNumber()
    @RecordExists('user.phone')
    phone: string;

    @ApiProperty({
        description: 'This is the login provider for the user',
        example: 'email',
    })
    @IsNotEmpty()
    provider: string;

}

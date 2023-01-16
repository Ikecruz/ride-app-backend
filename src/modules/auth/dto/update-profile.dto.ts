import { ApiProperty } from "@nestjs/swagger";
import { Gender, Provider } from "@prisma/client";
import { IsEmail, IsNotEmpty, IsPhoneNumber, IsString } from "class-validator";
import { IsInternationalFormat } from "src/common/decorators/is_international_format.decorator";
import { RecordExists } from "src/common/decorators/record_exists.decorator";


export class UpdateProfileDto {
    @ApiProperty({
        description: 'First name of the user',
        example: 'John',
    })
    @IsNotEmpty()
    @IsString()
    first_name: string;

    @ApiProperty({
        description: 'Last name of the user',
        example: 'Doe',
    })
    @IsNotEmpty()
    @IsString()
    last_name: string;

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
    @IsPhoneNumber('NG')
    @IsInternationalFormat()
    phone: string;

    @ApiProperty({
        description: 'This is the login provider for the user',
        example: 'email',
    })
    @IsNotEmpty()
    provider: Provider;

    @ApiProperty({
        description: 'user gender',
        example: 'female',
    })
    @IsNotEmpty()
    gender: Gender;
}

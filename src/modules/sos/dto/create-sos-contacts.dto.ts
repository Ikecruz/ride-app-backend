import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';

export class CreateSoSContactsDto {
    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    email: string;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    phone: string;

    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    name: string;
}

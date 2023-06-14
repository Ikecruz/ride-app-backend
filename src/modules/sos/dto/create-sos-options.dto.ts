import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';

export class CreateSoSOptionsDto {
    @ApiProperty({
        description: '',
        type: 'string',
    })
    @IsNotEmpty()
    @IsString()
    reason: string;
}

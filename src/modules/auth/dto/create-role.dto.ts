import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';

export class CreateRoleDto {
    @ApiProperty({
        description: 'Name of the Role',
        example: 'Admin',
    })
    @IsNotEmpty()
    @IsString()
    @RecordExists('role.name')
    name: string;
}

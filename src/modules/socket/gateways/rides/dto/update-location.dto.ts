import { IsNotEmpty,IsString} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUsersLocationDto{
    @ApiProperty({
        description:'',
        example:''
    })
    @IsNotEmpty()
    @IsString()
    latitude:string
    @ApiProperty({
        description:'',
        example:''
    })
    @IsNotEmpty()
    @IsString()
    longtitude:string
}
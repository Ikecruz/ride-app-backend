import { IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { RecordIsInDb } from 'src/common/decorators/record_is_in_db.decorator';

export class CreateSupportTicketCommentDto {
    @IsString()
    @IsNotEmpty()
    content: string;
}

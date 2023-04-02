import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { RecordExists } from 'src/common/decorators/record_exists.decorator';

export class CreateSupportTicketsTitleDto {
    @IsString()
    @IsNotEmpty()
    @RecordExists('supportTicketTitles.content')
    content: string;

    @IsBoolean()
    @IsOptional()
    is_active: boolean;
}

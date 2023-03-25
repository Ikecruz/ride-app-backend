import { PartialType } from '@nestjs/mapped-types';
import { CreateSupportTicketsTitleDto } from './create-support-ticket-title.dto';

export class UpdateSupportTicketsTitleDto extends PartialType(
    CreateSupportTicketsTitleDto,
) {}

import { Module } from '@nestjs/common';
import { SupportTicketTitleController } from './controllers/support-tickets-title.controller';
import { SupportTicketController } from './controllers/support-tickets.controller';
import { SupportTicketTitleService } from './services/support-tickets-title.service';
import { SupportTicketService } from './services/support-tickets.service';

@Module({
    providers: [SupportTicketService, SupportTicketTitleService],
    controllers: [SupportTicketController, SupportTicketTitleController],
})
export class SupportModule {}

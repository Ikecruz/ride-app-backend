import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { ConversationService } from '../services/conversation.service';

@Controller('conversation')
export class ConversationController {
    constructor(private readonly conversationService:ConversationService){}

    @Get("/supervisor/:id")
    @HttpCode(HttpStatus.OK)
    async listForSupervisor(@Param(":id") id:string){
        return this.conversationService.listForSupervisor(+id)
    }

    @Get("/officer/:id")
    @HttpCode(HttpStatus.OK)
    async listForAccountOfficer(@Param(":id") id:string){
        return this.conversationService.listForAccountOfficer(+id)
    }
}

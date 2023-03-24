import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Req } from "@nestjs/common";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";
import { CreateSupportTicketCommentDto } from "../dtos/create-support-ticket-comment.dto";
import { CreateSupportTicketDto } from "../dtos/create-support-ticket.dto";
import { UpdateSuppportTicketDto } from "../dtos/update-support-ticket.dto";
import { SupportTicketService } from "../services/support-tickets.service";

@Controller('support-tickets')
export class SupportTicketController {

    constructor (
        private readonly supportTicketService: SupportTicketService
    ){}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-support")
    list() {
        return this.supportTicketService.list()
    }

    @Get('find/user')
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-support")
    listByUser(
        @Req() request
    ) {
        const { sub, ..._ }: { sub: number; _: any } = request.user
        return this.supportTicketService.listByUser(sub)
    }

    @Get(":id")
    @HttpCode(HttpStatus.OK)
    @Permissions("read-support")
    findOne(
        @Param('id') id: string,  
    ) {
        return this.supportTicketService.findOne(+id)
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions("create-support")
    create(
        @Req() request,
        @Body() dto: CreateSupportTicketDto
    ){
        const { sub, ..._ }: { sub: number; _: any } = request.user
        return this.supportTicketService.create(+sub, dto)
    }

    @Patch(":id")
    @HttpCode(HttpStatus.CREATED)
    @Permissions("update-support")
    update(
        @Param('id') id: string,
        @Body() dto: UpdateSuppportTicketDto
    ){
        return this.supportTicketService.update(+id, dto)
    }

    @Post('comment/:id')
    @HttpCode(HttpStatus.CREATED)
    @Permissions("create-support")
    createComment(
        @Req() request,
        @Param('id') id: string,
        @Body() dto: CreateSupportTicketCommentDto
    ) {
        const { sub, ..._ }: { sub: number; _: any } = request.user
        return this.supportTicketService.createComment(sub, +id, dto)
    }

}
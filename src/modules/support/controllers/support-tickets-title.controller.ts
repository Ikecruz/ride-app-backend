import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from "@nestjs/common";
import { Permissions } from "src/modules/auth/decorators/permission.decorator";
import { CreateSupportTicketsTitleDto } from "../dtos/create-support-ticket-title.dto";
import { UpdateSupportTicketsTitleDto } from "../dtos/update-support-tickets-title.dto";
import { SupportTicketTitleService } from "../services/support-tickets-title.service";

@Controller('support-tickets-title')
export class SupportTicketTitleController {

    constructor(
        private readonly supportTicketTitltService: SupportTicketTitleService
    ){}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions("browse-support")
    list() {
        return this.supportTicketTitltService.list()
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions("create-support")
    create(
        @Body() dto: CreateSupportTicketsTitleDto 
    ){
        return this.supportTicketTitltService.create(dto)
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions("read-support")
    findOne(
        @Param('id') id: string
    ) {
        return this.supportTicketTitltService.findOne(+id)
    }

    @Patch(':id')
    @HttpCode(HttpStatus.CREATED)
    @Permissions("update-support")
    update(
        @Param('id') id: string,
        @Body() dto: UpdateSupportTicketsTitleDto 
    ){
        return this.supportTicketTitltService.update(+id, dto)
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions("delete-support")
    delete(
        @Param('id') id: string
    ){
        return this.supportTicketTitltService.remove(+id)
    }

}
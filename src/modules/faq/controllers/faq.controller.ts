import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreateFaqDto } from '../dto/create-faq.dto';
import { UpdateFaqDto } from '../dto/update-faq.dto';
import { FaqService } from '../services/faq.service';

@Controller('faqs')
export class FaqController {
    constructor(private readonly faqService:FaqService){}
    
    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('browse-faqs')
    async list(){
        return this.faqService.list()
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions('create-faqs')
    async create(@Body() createFaqDto: CreateFaqDto) {
        return this.faqService.create(createFaqDto)
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions('read-faqs')
    async find(@Param('id') id: string) {
        return this.faqService.findOne(+id)
    }

    @Patch(':id')
    @HttpCode(HttpStatus.CREATED)
    @Permissions('update-faqs')
    async update(@Param('id') id:string,@Body() updateFaqDto: UpdateFaqDto){
        return this.faqService.update(+id,updateFaqDto)
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions('delete-faqs')
    async delete(@Param('id') id:string){
        return this.faqService.delete(+id)
    }
}

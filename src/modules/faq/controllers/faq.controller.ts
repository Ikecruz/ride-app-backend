import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreateFaqDto } from '../dto/create-faq.dto';
import { UpdateFaqDto } from '../dto/update-faq.dto';
import { FaqService } from '../services/faq.service';

@Controller('faq')
export class FaqController {
    constructor(private readonly faqService:FaqService){}
    @Post()
    @Permissions('create-faqs')
    async create(@Body() createFaqDto:CreateFaqDto){
        return this.faqService.add(createFaqDto)
    }
    @Get(':id')
    @Permissions('read-faqs')
    async get(@Param('id') id:string){
        return this.faqService.get(+id)
    }
    @Get()
    @Permissions('browse-faqs')
    async list(){
        return this.faqService.list()
    }

    @Patch(':id')
    @Permissions('update-faqs')
    async update(@Param('id') id:string,@Body() updateFaqDto:UpdateFaqDto){
        return this.faqService.update(+id,updateFaqDto)
    }

    @Delete(':id')
    async delete(@Param('id') id:string){
        return this.faqService.delete(+id)
    }
}

import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateFaqDto } from '../dto/create-faq.dto';
import { UpdateFaqDto } from '../dto/update-faq.dto';

@Injectable()
export class FaqService {
    constructor(private readonly ormService:OrmService){}
    
    async list() {
        return this.ormService.faq.findMany({})
    }
    
    async create(dto:CreateFaqDto){
        const faq = await this.ormService.faq.create({
            data:{
                answer:dto.answer,
                question:dto.question
            }
        })

        return faq;
    }

    async findOne(id:number){
        const faq = await this.ormService.faq.findFirst({
            where:{
                id
            }
        })
        if(!faq){
            throw new HttpException('Record not found', HttpStatus.NOT_FOUND)
        }
        return faq
    }

    async update(id:number,dto:UpdateFaqDto){
        await this.findOne(id)
        return this.ormService.faq.update({
            where:{
                id
            },
            data:{
                answer:dto.answer,
                question:dto.question
            }
        })
    }
    async delete(id:number){
        await this.findOne(id)
        return this.ormService.faq.delete({
            where:{
                id
            }
        })
    }
}

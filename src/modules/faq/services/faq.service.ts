import { BadRequestException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateFaqDto } from '../dto/create-faq.dto';
import { UpdateFaqDto } from '../dto/update-faq.dto';

@Injectable()
export class FaqService {
    constructor(private readonly ormService:OrmService){}

    async add(dto:CreateFaqDto){
        const faq = await this.ormService.faq.create({
            data:{
                answer:dto.answer,
                question:dto.question
            }
        })
    }

    async get(id:number){
        const faq = await this.ormService.faq.findFirst({
            where:{
                id
            }
        })
        if(!faq){
            throw new NotFoundException('Record not found')
        }
        return faq
    }

    async update(id:number,dto:UpdateFaqDto){
        const data = await this.get(id)
        if(data.id!=id){
            await this.questionExists(dto.question)
        }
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
        await this.get(id)
        return this.ormService.faq.delete({
            where:{
                id
            }
        })
    }

    async list(){
        return this.ormService.faq.findMany()
    }

    async questionExists(question:string){
        const faq = await this.ormService.faq.findFirst({
            where:{
                question
            }
        })
        if(faq){
            throw new BadRequestException('Record not found')
        }
    }
}

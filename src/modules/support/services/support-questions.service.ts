import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import { OrmService } from "src/database/orm.service";
import { CreateSupportQuestionDto } from "../dtos/create-support-question.dto";
import { UpdateSupportQuestionDto } from "../dtos/update-support-question.dto";

@Injectable()
export class SupportQuestionService {

    constructor(
        private readonly ormService: OrmService
    ){}

    async list(category_id: number) {
        return await this.ormService.supportQuestions.findMany({
            where: {
                category_id: category_id
            }
        })
    }


    async create(dto: CreateSupportQuestionDto) {

        const questionExists = await this.ormService.supportQuestions.findFirst({
            where: {
                question: dto.question,
                category_id: dto.category_id
            }
        })

        if (questionExists) {
            throw new ConflictException("Question already exists")
        }

        return this.ormService.supportQuestions.create({
            data: {
                category_id: dto.category_id,
                question: dto.question,
                answer: dto.answer
            }
        })

    }


    async findOne(id: number) {

        const question = await this.ormService.supportQuestions.findUnique({
            where: {
                id
            }
        })

        if (!question) {
            throw new NotFoundException("Question not found")
        }

        return question
    }


    async update(id: number, dto: UpdateSupportQuestionDto) {

        await this.findOne(id)

        const questionExists = await this.ormService.supportQuestions.findFirst({
            where: {
                question: dto.question,
                category_id: dto.category_id,
                NOT: {
                    id
                }
            }
        })

        if (questionExists) {
            throw new ConflictException("Question already exists")
        }

        return this.ormService.supportQuestions.update({
            where: {
                id
            },
            data: {
                answer: dto.answer,
                question: dto.question
            }
        })

    }
    

    async remove(id: number) {

        await this.findOne(id)

        return this.ormService.supportQuestions.delete({
            where: {
                id
            }
        })

    }

}
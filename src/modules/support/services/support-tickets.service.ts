import { Injectable, NotFoundException } from "@nestjs/common";
import { OrmService } from "src/database/orm.service";
import { CreateSupportTicketCommentDto } from "../dtos/create-support-ticket-comment.dto";
import { CreateSupportTicketDto } from "../dtos/create-support-ticket.dto";
import { UpdateSuppportTicketDto } from "../dtos/update-support-ticket.dto";

@Injectable()
export class SupportTicketService {

    constructor (
        private readonly ormService: OrmService
    ) {}

    async list() {
        return await this.ormService.supportTickets.findMany({
            include: {
                city: true,
                comments: true,
                user: true
            }
        })
    }

    async listByUser(user_id: number) {
        return await this.ormService.supportTickets.findMany({
            where: {
                user_id
            },
            include: {
                city: true,
                comments: true,
                user: true
            }
        })
    }

    async findOne(id: number) {
        const ticket = await this.ormService.supportTickets.findFirst({
            where: {
                id
            },
            include: {
                comments: {
                    include: {
                        user: true
                    }
                },
                city: true,
                user: true
            }
        })

        if (!ticket) {
            throw new NotFoundException("Record not found")
        }

        return ticket
    }

    async create(user_id: number, dto: CreateSupportTicketDto) {
        return await this.ormService.supportTickets.create({
            data: {
                title: dto.title,
                user_id: user_id,
                description: dto.description,
                city_id: dto.city_id
            },
            include: {
                comments: {
                    include: {
                        user: true
                    }
                },
                city: true,
                user: true
            }
        })
    }

    async update(id: number, dto: UpdateSuppportTicketDto) {
        await this.findOne(id)

        return await this.ormService.supportTickets.update({
            where: {
                id
            },
            data: {
                status: dto.status
            },
            include: {
                comments: {
                    include: {
                        user: true
                    }
                },
                city: true,
                user: true
            }
        })
    }

    async createComment(
        user_id: number,
        ticket_id: number, 
        dto: CreateSupportTicketCommentDto
    ) {
        const comment = await this.ormService.supportTicketComment.create({
            data: {
                user_id,
                ticket_id,
                content: dto.content
            },
            include: {
                user: true
            }
        })

        return comment
    }

}
import { Injectable, NotFoundException } from '@nestjs/common';
import { OrmService } from 'src/database/orm.service';
import { CreateSupportTicketCommentDto } from '../dtos/create-support-ticket-comment.dto';
import { CreateSupportTicketDto } from '../dtos/create-support-ticket.dto';
import { UpdateSuppportTicketDto } from '../dtos/update-support-ticket.dto';

@Injectable()
export class SupportTicketService {
    constructor(private readonly ormService: OrmService) {}

    async list() {
        return await this.ormService.supportTickets.findMany({
            include: {
                city: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                comments: {
                    select: {
                        id: true,
                        content: true,
                        created_at: true,
                        updated_at: true,
                        user: {
                            select: {
                                id: true,
                                first_name: true,
                                last_name: true,
                                email: true,
                                phone: true,
                                gender: true,
                            },
                        },
                    },
                },
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        gender: true,
                    },
                },
            },
        });
    }

    async listByUser(user_id: number) {
        return await this.ormService.supportTickets.findMany({
            where: {
                user_id,
            },
            include: {
                city: true,
                comments: true,
                user: true,
            },
        });
    }

    async findOne(id: number) {
        const ticket = await this.ormService.supportTickets.findFirst({
            where: {
                id,
            },
            include: {
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                first_name: true,
                                last_name: true,
                                email: true,
                                phone: true,
                                gender: true,
                            },
                        },
                    },
                },
                city: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        gender: true,
                    },
                },
            },
        });

        if (!ticket) {
            throw new NotFoundException('Record not found');
        }

        return ticket;
    }

    async create(user_id: number, dto: CreateSupportTicketDto) {
        return await this.ormService.supportTickets.create({
            data: {
                title: dto.title,
                user_id: user_id,
                description: dto.description,
                city_id: dto.city_id,
            },
            include: {
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                first_name: true,
                                last_name: true,
                                email: true,
                                phone: true,
                                gender: true,
                            },
                        },
                    },
                },
                city: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        gender: true,
                    },
                },
            },
        });
    }

    async update(id: number, dto: UpdateSuppportTicketDto) {
        await this.findOne(id);

        return await this.ormService.supportTickets.update({
            where: {
                id,
            },
            data: {
                status: dto.status,
            },
            include: {
                comments: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                first_name: true,
                                last_name: true,
                                email: true,
                                phone: true,
                                gender: true,
                            },
                        },
                    },
                },
                city: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        gender: true,
                    },
                },
            },
        });
    }

    async createComment(
        user_id: number,
        ticket_id: number,
        dto: CreateSupportTicketCommentDto,
    ) {
        const comment = await this.ormService.supportTicketComment.create({
            data: {
                user_id,
                ticket_id,
                content: dto.content,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        first_name: true,
                        last_name: true,
                        email: true,
                        phone: true,
                        gender: true,
                    },
                },
            },
        });

        return comment;
    }
}

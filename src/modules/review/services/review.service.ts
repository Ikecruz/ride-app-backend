import { BadRequestException, HttpException, Injectable } from '@nestjs/common';
import { Request } from 'express';
import { OrmService } from 'src/database/orm.service';
import { PaginationService } from 'src/database/pagination.service';
import { CreateReviewDto } from '../dtos/create-review.dto';

@Injectable()
export class ReviewService {
    constructor(
        private readonly ormService: OrmService,
        private readonly paginationService: PaginationService,
    ) {}

    async create(dto: CreateReviewDto) {
        const review = await this.ormService.review.create({
            data: {
                reviewer_id: dto.reviewer_id,
                reviewed_id: dto.reviewed_id,
                rating: dto.rating,
                comment: dto.comment,
            },
        });
        return review;
    }

    async findOne(id: number) {
        const review = await this.ormService.review.findFirst({
            where: {
                id,
            },
        });
        if (!review) {
            throw new BadRequestException('Record Not Found');
        }
        return review;
    }
    async list(query: any, request: Request) {
        return this.paginationService.paginate(request, 'review', query, {
            comment: true,
            created_at: true,
            id: true,
            rating: true,
            reviewed: true,
            reviewer: true,
        });
    }

    async delete(id: number) {
        await this.findOne(id);
        return this.ormService.review.delete({
            where: {
                id,
            },
        });
    }

    async findByUser(id: number) {
        return this.ormService.review.findFirst({
            where: {
                reviewed_id: id,
            },
        });
    }
}

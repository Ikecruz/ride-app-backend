import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { User } from '@prisma/client';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreateReviewDto } from '../dtos/create-review.dto';
import { ReviewService } from '../services/review.service';

@Controller('review')
export class ReviewController {
    constructor(private readonly reviewService: ReviewService) {}

    @Post()
    async create(@Body() dto: CreateReviewDto) {
        return this.reviewService.create(dto);
    }

    @Get()
    @Permissions('browse-reviews')
    async list() {
        return this.reviewService.list();
    }

    @Get(':id')
    @Permissions('read-reviews')
    async get(@Param('id') id: string) {
        return this.reviewService.findOne(+id);
    }

    @Get('/user')
    @Permissions('read-reviews')
    async getForUser(@AuthUser() user: User) {
        return this.reviewService.findByUser(user.id);
    }

    
    @Delete(':id')
    @Permissions('delete-reviews')
    async delete(@Param('id') id: string) {
        return this.reviewService.delete(+id);
    }
}

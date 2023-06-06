import { Body, Controller, Get, Param, Patch } from '@nestjs/common';
import { DiscountProgressService } from '../services/discount-progress.service';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';
import { UpdateProgressDto } from '../dto/update_progress.dto';

@Controller('discount-progress')
export class DiscountProgressController {
    constructor(
        private readonly discountProgressService: DiscountProgressService,
    ) {}

    @Get('/:id')
    list(@Param('id') id: string) {
        return this.discountProgressService.list(+id);
    }

    @Get('/:id/:user_id')
    one(@Param('id') id: string, @Param('user_id') user_id: string) {
        return this.discountProgressService.find(+id, +user_id);
    }

    @Patch('links/:id')
    updateLinks(
        @Param('id') id: string,
        @AuthUser() user: User,
        @Body() dto: UpdateProgressDto,
    ) {
        return this.discountProgressService.updateLinks(+id, user.id, dto);
    }

    @Patch('/:id/:user_id')
    update(
        @Param('id') id: string,
        @Param('user_id') user_id: string,
        @Body() dto: UpdateProgressDto,
    ) {
        return this.discountProgressService.update(+id, +user_id, dto);
    }
}

import { Controller, Get, Param } from '@nestjs/common';
import { DiscountProgressService } from '../services/discount-progress.service';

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
        return this.discountProgressService.find(+id,+user_id);
    }
}

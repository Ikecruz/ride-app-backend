import { Controller, Get, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { EarningsService } from '../services/earnings.service';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { User } from '@prisma/client';
@Controller('payments/earnings')
export class EarningsController {
    constructor(private readonly earningsService: EarningsService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    async list(@AuthUser() user: User, @Query() query) {
        return this.earningsService.find(user.id, query);
    }

    @Get("/admin")
    @HttpCode(HttpStatus.OK)
    async listForAdmin(@AuthUser() user: User, @Query() query) {
        return this.earningsService.listAdmin(query);
    }
}

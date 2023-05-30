import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { User } from '@prisma/client';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { CardService } from '../services/card.service';
import { GatewayService } from '../services/gateway/gateway.service';

@Controller('cards')
export class CardController {
    constructor(
        private readonly cardService: CardService,
        private readonly gatewayService: GatewayService,
    ) {}

    @Get()
    list(@AuthUser() user: User) {
        return this.cardService.list(user.id);
    }

    @Patch()
    update(@AuthUser() user: User, @Body() body) {
        return this.cardService.update(body, user.id);
    }

    @Post()
    create(@AuthUser() user: User) {
        return this.gatewayService.saveCard(user.email);
    }
}

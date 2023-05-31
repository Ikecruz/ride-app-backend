import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { User } from '@prisma/client';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { CardService } from '../services/card.service';
import { GatewayService } from '../services/gateway/gateway.service';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { permissions } from 'src/modules/auth/permissions';

@Controller('payment/cards')
export class CardController {
    constructor(
        private readonly cardService: CardService,
        private readonly gatewayService: GatewayService,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.CARDS.BROWSE)
    list(@AuthUser() user: User) {
        return this.cardService.list(user.id);
    }

    @Patch()
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.CARDS.UPDATE)
    update(@AuthUser() user: User, @Body() body) {
        return this.cardService.update(body, user.id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.CARDS.CREATE)
    create(@AuthUser() user: User) {
        return this.gatewayService.saveCard(user.email);
    }
}

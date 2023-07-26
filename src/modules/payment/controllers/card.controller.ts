import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Patch,
    Post,
} from '@nestjs/common';
import { User } from '@prisma/client';
import { AuthUser } from 'src/common/decorators/auth-user.decorator';
import { CardService } from '../services/card.service';
import { GatewayService } from '../services/gateway/gateway.service';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { permissions } from 'src/modules/auth/permissions';

@Controller('payments/cards')
export class CardController {
    constructor(
        private readonly cardService: CardService,
        private readonly gatewayService: GatewayService,
    ) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    list(@AuthUser() user: User) {
        return this.cardService.list(user.id);
    }

    @Patch(':id')
    @HttpCode(HttpStatus.CREATED)
    update(@AuthUser() user: User, @Param('id') id: string) {
        return this.cardService.update(+id, user.id);
    }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(@AuthUser() user: User) {
        return this.gatewayService.saveCard(user.email);
    }
    @Delete(':id')
    @HttpCode(HttpStatus.CREATED)
    delete(@AuthUser() user: User, @Param('id') id: string) {
        return this.cardService.update(+id, user.id);
    }
}

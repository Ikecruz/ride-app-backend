import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    Patch,
    Delete,
} from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { CreatePromoDto } from '../dto/create-promo.dto';
import { UpdatePromoDto } from '../dto/update-promo.dto';
import { PromoService } from '../services/promo.service';

@Controller('promo')
export class PromoController {
    constructor(private readonly promoService: PromoService) {}

    @Post()
    @Permissions('create-promos')
    createPromo(@Body() createPromoDto: CreatePromoDto) {
        return this.promoService.add(createPromoDto);
    }

    @Get()
    @Permissions('browse-promos')
    getAllPromos() {
        return this.promoService.list();
    }

    @Get('/:id')
    @Permissions('read-promos')
    getOnePromo(@Param('id') id: string) {
        return this.promoService.get(+id);
    }

    @Patch('/:id')
    @Permissions('update-promos')
    updatePromo(
        @Body() updatePromoDto: UpdatePromoDto,
        @Param('id') id: string,
    ) {
        return this.promoService.update(+id, updatePromoDto);
    }

    @Delete('/:id')
    @Permissions('delete-promos')
    deletePromo(@Param('id') id: string) {
        return this.promoService.delete(+id);
    }
}

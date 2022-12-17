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

@Controller('promos')
export class PromoController {
    constructor(private readonly promoService: PromoService) {}

    @Get()
    @Permissions('browse-promos')
    list() {
        return this.promoService.list();
    }

    @Post()
    @Permissions('create-promos')
    create(@Body() createPromoDto: CreatePromoDto) {
        return this.promoService.create(createPromoDto);
    }

    @Get(':id')
    @Permissions('read-promos')
    find(@Param('id') id: string) {
        return this.promoService.find(+id);
    }

    @Patch(':id')
    @Permissions('update-promos')
    update(
        @Body() updatePromoDto: UpdatePromoDto,
        @Param('id') id: string,
    ) {
        return this.promoService.update(+id, updatePromoDto);
    }

    @Delete(':id')
    @Permissions('delete-promos')
    delete(@Param('id') id: string) {
        return this.promoService.remove(+id);
    }
}

import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Patch,
    Post,
    Query,
    Req,
} from '@nestjs/common';
import { SosOptionsService } from '../services/sosoptions.service';
import { ApiQuery } from '@nestjs/swagger';
import { SosContactsService } from '../services/soscontacts.service';
import { CreateSoSContactsDto } from '../dto/create-sos-contacts.dto';
import { UpdateSoSContactsDto } from '../dto/update-sos-contacts.dto';

@Controller('soscontacts')
export class SoscontactsController {
    constructor(private readonly sosContactsService: SosContactsService) {}

    @Post()
    async create(@Body() dto: CreateSoSContactsDto) {
        return this.sosContactsService.create(dto);
    }

    @Get()
    @ApiQuery({
        name: 'next_cursor',
    })
    @ApiQuery({
        name: 'sort',
    })
    @ApiQuery({
        name: 'direction',
    })
    @ApiQuery({
        name: 'filter',
    })
    async list(@Req() req, @Query() query) {
        return this.sosContactsService.list(req, query);
    }

    @Get(':id')
    find(@Param('id') id: string) {
        return this.sosContactsService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateSoSContactsDto) {
        return this.sosContactsService.update(+id, dto);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.sosContactsService.delete(+id);
    }
}

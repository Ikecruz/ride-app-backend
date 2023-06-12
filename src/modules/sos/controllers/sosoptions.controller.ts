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
import { ApiQuery } from '@nestjs/swagger';
import { SosOptionsService } from '../services/sosoptions.service';
import { CreateSoSOptionsDto } from '../dto/create-sos-options.dto';
import { UpdateSoSOptionsDto } from '../dto/update-sos-options.dto';

@Controller('sosoptions')
export class SosoptionsController {
    constructor(private readonly sosOptionsService: SosOptionsService) {}

    @Post()
    async create(@Body() dto: CreateSoSOptionsDto) {
        return this.sosOptionsService.create(dto);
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
        return this.sosOptionsService.list(req, query);
    }

    @Get(':id')
    find(@Param('id') id: string) {
        return this.sosOptionsService.findOne(+id);
    }

    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateSoSOptionsDto) {
        return this.sosOptionsService.update(+id, dto);
    }

    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.sosOptionsService.delete(+id);
    }
}

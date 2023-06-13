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
    Query,
    Req,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { SosOptionsService } from '../services/sosoptions.service';
import { CreateSoSOptionsDto } from '../dto/create-sos-options.dto';
import { UpdateSoSOptionsDto } from '../dto/update-sos-options.dto';
import { permissions } from 'src/modules/auth/permissions';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';

@Controller('sos-options')
export class SosoptionsController {
    constructor(private readonly sosOptionsService: SosOptionsService) {}

    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS_SETTINGS.BROWSE)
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

    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS_SETTINGS.CREATE)
    @Post()
    async create(@Body() dto: CreateSoSOptionsDto) {
        return this.sosOptionsService.create(dto);
    }


    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS_SETTINGS.READ)
    @Get(':id')
    find(@Param('id') id: string) {
        return this.sosOptionsService.findOne(+id);
    }


    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS_SETTINGS.UPDATE)
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateSoSOptionsDto) {
        return this.sosOptionsService.update(+id, dto);
    }

    
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS_SETTINGS.DELETE)
    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.sosOptionsService.delete(+id);
    }
}

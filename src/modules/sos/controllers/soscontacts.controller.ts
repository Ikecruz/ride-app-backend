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
import { SosOptionsService } from '../services/sosoptions.service';
import { ApiQuery } from '@nestjs/swagger';
import { SosContactsService } from '../services/soscontacts.service';
import { CreateSoSContactsDto } from '../dto/create-sos-contacts.dto';
import { UpdateSoSContactsDto } from '../dto/update-sos-contacts.dto';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { permissions } from 'src/modules/auth/permissions';

@Controller('soscontacts')
export class SoscontactsController {
    constructor(private readonly sosContactsService: SosContactsService) {}

    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS_SETTINGS.CREATE)
    @Post()
    async create(@Body() dto: CreateSoSContactsDto) {
        return this.sosContactsService.create(dto);
    }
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
        return this.sosContactsService.list(req, query);
    }
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.SOS_SETTINGS.READ)
    @Get(':id')
    find(@Param('id') id: string) {
        return this.sosContactsService.findOne(+id);
    }
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS_SETTINGS.UPDATE)
    @Patch(':id')
    update(@Param('id') id: string, @Body() dto: UpdateSoSContactsDto) {
        return this.sosContactsService.update(+id, dto);
    }
    @HttpCode(HttpStatus.CREATED)
    @Permissions(permissions.SOS_SETTINGS.DELETE)
    @Delete(':id')
    delete(@Param('id') id: string) {
        return this.sosContactsService.delete(+id);
    }
}

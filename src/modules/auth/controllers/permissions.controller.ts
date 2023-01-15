import { PermissionsService } from './../services/permissions.service';
import { Get, HttpCode, Query } from '@nestjs/common/decorators';
import { Permissions } from './../decorators/permission.decorator';
import { Controller, HttpStatus } from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
@Controller('permissions')
export class PermissionsController {
    constructor(private readonly permissionsService:PermissionsService){}
    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('browse-permissions')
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
        name: 'filter'
    })
    async list(@Query() query){
        return this.permissionsService.list(query)
    }
}
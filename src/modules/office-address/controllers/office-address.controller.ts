import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, Req } from '@nestjs/common';
import { CreateOfficeAddressDto } from '../dto/create-office-address.dto';
import { OfficeAddressService } from '../services/office-address.service';
import { ApiQuery } from '@nestjs/swagger';
import { permissions } from 'src/modules/auth/permissions';
import { Request } from 'express';
import { UpdateOfficeAddressDto } from '../dto/update-office-address.dto';
import { Guest } from 'src/modules/auth/decorators/public.decorator';
import { BypassVerification } from 'src/modules/auth/decorators/bypass-verification.decorator';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';

@Controller('office-address')
export class OfficeAddressController {
    constructor(private readonly officeAddressService: OfficeAddressService) {}
    @Post('')
    @Permissions(permissions.OFFICE_ADDRESS.CREATE)
    create(@Body() dto: CreateOfficeAddressDto) {
        return this.officeAddressService.create(dto);
    }

    @Get()
    @Guest()
    @BypassVerification()
    @HttpCode(HttpStatus.OK)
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
    @HttpCode(HttpStatus.OK)
    list(@Query() query, @Req() request: Request) {
        return this.officeAddressService.list(query, request);
    }

    @Get(':id')
    @BypassVerification()
    @Guest()
    find(@Param('id') id: string) {
        return this.officeAddressService.find(+id);
    }

    @Patch(':id')
    @Permissions(permissions.OFFICE_ADDRESS.UPDATE)
    update(@Param('id') id: string, @Body() dto: UpdateOfficeAddressDto) {
        return this.officeAddressService.update(+id, dto);
    }

    @Delete(':id')
    @Permissions(permissions.OFFICE_ADDRESS.DELETE)
    delete(@Param('id') id: string) {
        return this.officeAddressService.delete(+id);
    }
}

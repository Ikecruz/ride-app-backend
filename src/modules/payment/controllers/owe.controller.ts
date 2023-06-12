import { Controller, Get, HttpCode, HttpStatus, Param } from '@nestjs/common';
import { OweService } from '../services/owe.service';
import { permissions } from 'src/modules/auth/permissions';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';

@Controller('payments/owe')
export class OweController {
    constructor(private readonly oweService: OweService) {}

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.OWES.BROWSE)
    async list() {
        return this.oweService.list();
    }

    @Get('/owed')
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.OWES.BROWSE)
    async listOwedDrivers() {
        return this.oweService.listOwed();
    }

    @Get('/owed/:id')
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.OWES.READ)
    async getOneOwedDriver(@Param('id') id: string) {
        return this.oweService.getOneOwed(+id);
    }

    @Get(':id')
    @HttpCode(HttpStatus.OK)
    @Permissions(permissions.OWES.READ)
    async findByDriver(@Param('id') id: string) {
        return this.oweService.findOne(+id);
    }
}

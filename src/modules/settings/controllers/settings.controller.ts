import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { UpdateSettings } from '../dto/update-settings.dto';
import { SettingsService } from '../services/settings.service';

@Controller('settings')
export class SettingsController {
    constructor(
        private readonly settingsService: SettingsService,
    ) {}

    @Patch()
    @HttpCode(HttpStatus.CREATED)
    @Permissions('create-settings')
    set(@Body() dto: UpdateSettings) {
        return this.settingsService.update(dto);
    }

    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('read-settings')
    list() {
        return this.settingsService.list();
    }
}

import { Body, Controller, Get, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { UpdateSettings } from '../dto/update-settings.dto';
import { SettingsService } from '../services/settings.service';

@Controller('settings')
export class SettingsController {
    constructor(
        private readonly settingsService: SettingsService,
    ) {}

    @Post()
    @Permissions('create-settings')
    set(@Body() dto: UpdateSettings) {
        return this.settingsService.update(dto);
    }

    @Get()
    @Permissions('read-settings')
    list() {
        return this.settingsService.list();
    }
}

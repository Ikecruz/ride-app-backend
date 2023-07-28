import { UpdateManySettings } from './../dto/update-many-settings.dto';
import {
    Body,
    Controller,
    Get,
    HttpCode,
    HttpStatus,
    Patch,
    Post,
    UploadedFiles,
    UseInterceptors,
} from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { UpdateOweNotification } from '../dto/update-owe-notification.dto';
import { UpdateSettings } from '../dto/update-settings.dto';
import { OweNotificationSettingsService } from '../services/owe-notification-settings.service';
import { SettingsService } from '../services/settings.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { FileInterceptorConfig } from 'src/common/interceptors/file.interceptor.config';
import { IMAGE_MIME_TYPE, TEXT_MIME_TYPE } from 'src/common/types/mime.types';
import { UpdateManySettingsFiles } from '../dto/update-many-settings-file.dto';

@Controller('settings')
export class SettingsController {
    constructor(
        private readonly settingsService: SettingsService,
        private readonly oweNotificationSettings: OweNotificationSettingsService,
    ) {}

    @Patch()
    @HttpCode(HttpStatus.CREATED)
    @Permissions('update-settings')
    update(@Body() dto: UpdateSettings) {
        return this.settingsService.update(dto);
    }
    @Patch('/many')
    @HttpCode(HttpStatus.CREATED)
    @Permissions('update-settings')
    updateMany(@Body() dto: UpdateManySettings) {
        return this.settingsService.updateMany(dto);
    }
    @Get()
    @HttpCode(HttpStatus.OK)
    @Permissions('browse-settings')
    list() {
        return this.settingsService.list();
    }

    @Get("/nonsensitive")
    @HttpCode(HttpStatus.OK)
    listNonSensitive() {
        return this.settingsService.listNonSensitive();
    }

    @Patch('/owe')
    @Permissions('update-settings')
    updateOweNotificationSettings(@Body() dto: UpdateOweNotification) {
        return this.oweNotificationSettings.update(dto);
    }

    @Get('/owe')
    @Permissions('browse-settings')
    listOweNotificationSettings() {
        return this.oweNotificationSettings.list();
    }

    @Patch('/many')
    @HttpCode(HttpStatus.CREATED)
    @Permissions('update-settings')
    @UseInterceptors(
        FilesInterceptor(
            'files',
            null,
            new FileInterceptorConfig(
                TEXT_MIME_TYPE,
                './uploads/files',
            ).createMulterOptions(),
        ),
    )
    updateManyFiles(
        @Body() dto: UpdateManySettingsFiles,
        @UploadedFiles() files: Express.Multer.File[],
    ) {
        return this.settingsService.updateManyFiles(dto, files);
    }
}

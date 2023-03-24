import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { UpdateOweNotification } from '../dto/update-owe-notification.dto';
import { OweNotificationService } from '../services/owe-notification.service';

@Controller('owe-notification')
export class OweNotificationController {
    constructor(private oweNotificationService: OweNotificationService) {}

    @Patch()
    @Permissions('update-settings')
    update(@Body() dto: UpdateOweNotification) {
        return this.oweNotificationService.update(dto);
    }

    @Get()
    @Permissions('browse-settings')
    list() {
        return this.oweNotificationService.list();
    }
}

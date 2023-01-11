import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { SendNotificationDto } from '../dto/send-notification.dto';
import { NotificationService } from '../services/notification.service';
import { Permissions } from 'src/modules/auth/decorators/permission.decorator';
import { SendRoleNotificationDto } from '../dto/send-roles-notification.dto';
import { SendPartialNotificationDto } from '../dto/send-partail-notification.dto';

@Controller('notifications')
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) {}

    @Post('all-users')
    @Permissions('create-notifications')
    sendToAll(@Body() sendDto: SendNotificationDto) {
        return this.notificationService.sendToAllUsers(sendDto);
    }

    @Post('specific-users')
    @Permissions('create-notifications')
    sendToSome(@Body() sendPartialDto: SendPartialNotificationDto) {
        return this.notificationService.sendToSpecificUsers(sendPartialDto);
    }

    @Post('roles')
    @Permissions('create-notifications')
    sendToRoles(@Body() sendRoleDto: SendRoleNotificationDto) {
        return this.notificationService.sendToUsersWithRole(sendRoleDto);
    }

    @Post('inactive-users')
    @Permissions('create-notifications')
    sendToInactive(@Body() sendDto: SendNotificationDto) {
        return this.notificationService.sendToInactiveUsers(sendDto);
    }

    @Post('inactive-roles')
    @Permissions('create-notifications')
    sendToInactiveUserWithRoles(@Body() sendRoleDto: SendRoleNotificationDto) {
        return this.notificationService.sendToInactiveUsersWithRoles(
            sendRoleDto,
        );
    }

    @Get()
    @Permissions('browse-notifications')
    list() {
        return this.notificationService.list();
    }

    @Get(':id')
    @Permissions('read-notifications')
    find(@Param('id') id: string) {
        return this.notificationService.find(+id);
    }

    @Delete(':id')
    @Permissions('delete-notifications')
    remove(@Param('id') id: string) {
        return this.notificationService.delete(+id);
    }
}

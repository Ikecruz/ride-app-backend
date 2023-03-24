import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { OweNotificationController } from './controllers/owe-notification.controller';
import { OweNotificationService } from './services/owe-notification.service';

@Module({
  imports:[NotificationsModule],
  providers: [OweNotificationService],
  controllers: [OweNotificationController]
})
export class OweNotificationModule {}

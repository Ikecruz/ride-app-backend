import { Module } from '@nestjs/common';
import { NotificationService } from './services/notification.service';
import { NotificationController } from './controller/notification/notification.controller';
@Module({

  providers: [NotificationService],

  controllers: [NotificationController]
})
export class NotificationsModule {}

import { Module } from '@nestjs/common';
import { OweNotificationController } from './controllers/owe-notification.controller';
import { OweNotificationService } from './services/owe-notification.service';

@Module({
  providers: [OweNotificationService],
  controllers: [OweNotificationController]
})
export class OweNotificationModule {}

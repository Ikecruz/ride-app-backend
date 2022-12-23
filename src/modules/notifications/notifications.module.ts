import { Module } from '@nestjs/common';
import { NotificationService } from './services/notification.service';
import { NotificationController } from './controller/notification/notification.controller';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';
import { OrmService } from 'src/database/orm.service';
import { SettingsModule } from '../settings/settings.module';
import { CronModule } from '../cron/cron.module';
@Module({
    imports: [MailModule, SmsModule, SettingsModule, CronModule],
    providers: [NotificationService, OrmService],
    controllers: [NotificationController],
})
export class NotificationsModule {}

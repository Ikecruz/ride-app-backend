import { Module } from '@nestjs/common';
import { NotificationService } from './services/notification.service';
import { NotificationController } from './controller/notification/notification.controller';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';
import { OrmService } from 'src/database/orm.service';
@Module({
    imports: [MailModule, SmsModule, OrmService],
    providers: [NotificationService],
    controllers: [NotificationController],
})
export class NotificationsModule {}

import { Module } from '@nestjs/common';
import { NotificationService } from './services/notification.service';
import { NotificationController } from './controller/notification.controller';
import { OrmService } from 'src/database/orm.service';
import { SettingsModule } from '../settings/settings.module';
import { CronModule } from '../cron/cron.module';
import { SmsService } from './services/sms.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';
import { TwilioModule } from 'nestjs-twilio';
import { MailService } from './services/mail.service';
import { OtpService } from './services/otp.service';
import { ExampleSMSService } from './services/africas-talking.service';
@Module({
    imports: [
        SettingsModule,
        CronModule,
        TwilioModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (config: ConfigService) => ({
                accountSid: config.get('twilio.account_sid'),
                authToken: config.get('twilio.auth_token'),
            }),
            inject: [ConfigService],
        }),
        MailerModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: async (config: ConfigService) => ({
                transport: {
                    host: config.get('mail.host'),
                    // secure: config.get('mail.secure'),
                    // ignoreTLS: !config.get('mail.secure'),
                    port: config.get('mail.port'),
                    auth: {
                        user: config.get('mail.user'),
                        pass: config.get('mail.password'),
                    },
                },
                defaults: {
                    from: 'dev@example.com',
                },
                template: {
                    dir: join(__dirname, './mail-templates'),
                    adapter: new HandlebarsAdapter(),
                    options: {
                        strict: false,
                    },
                },
                // tls: {
                //     ciphers: 'SSLv3'
                // }
            }),
            inject: [ConfigService],
        }),
        ConfigModule,
    ],
    providers: [
        NotificationService,
        OrmService,
        SmsService,
        MailService,
        OtpService,
        ExampleSMSService,
    ],
    controllers: [NotificationController],
    exports: [
        NotificationService,
        OrmService,
        SmsService,
        MailService,
        OtpService,
    ],
})
export class NotificationsModule {}

import { Module } from '@nestjs/common';
import { SmsService } from './sms.service';
import { TwilioModule } from 'nestjs-twilio';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
    imports: [
        TwilioModule.forRootAsync({
            imports: [ConfigModule],
            useFactory: (config: ConfigService) => ({
                accountSid: config.get('twilio.account_sid'),
                authToken: config.get('twilio.auth_token'),
            }),
            inject: [ConfigService],
        }),
    ],
    providers: [SmsService],
    exports: [SmsService],
})
export class SmsModule {}

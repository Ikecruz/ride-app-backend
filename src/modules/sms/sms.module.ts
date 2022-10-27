import { Module } from '@nestjs/common';
import { SmsService } from './sms.service';
import { SmsController } from './sms.controller';
import { AuthModule } from '../auth/auth.module';
import { TwilioModule } from 'nestjs-twilio';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports:[TwilioModule.forRootAsync({
    imports: [ConfigModule],
    useFactory: (cfg: ConfigService) => ({
      accountSid: cfg.get('twilio.TWILIO_ACCOUNT_SID'),
      authToken: cfg.get('twiliio.TWILIO_AUTH_TOKEN'),
    }),
    inject: [ConfigService],
  }),],
  controllers: [SmsController],
  providers: [SmsService],
  exports:[SmsService]
})
export class SmsModule {}

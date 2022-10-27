import { HttpException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TwilioService } from 'nestjs-twilio';

@Injectable()
export class SmsService {
    constructor(
        private readonly twilioService: TwilioService,
        private readonly configService: ConfigService,
    ) {}
    async sendSMS(to: string, body: string) {
        try {
            const sent = await this.twilioService.client.messages.create({
                from: this.configService.get('twilio.TWILIO_PHONE_NUMBER'),
                to,
                body,
            });
            return sent;
        } catch (e) {
            throw new HttpException('Error occured sending sms', 400);
        }
    }
}

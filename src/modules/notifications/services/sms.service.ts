import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TwilioService } from 'nestjs-twilio';
import { SMS_PROVIDERS } from 'src/common/constants/constants';
import { ExampleSMSService } from './africas-talking.service';

@Injectable()
export class SmsService {
    constructor(
        private readonly twilioService: TwilioService,
        private readonly configService: ConfigService,
        private readonly examplesms: ExampleSMSService,
    ) {}

    async send(to: string, body: string): Promise<any> {
        let sms: any;
        try {
            if (
                this.configService.get('sms.active_provider') ===
                SMS_PROVIDERS.EXAMPLE_SMS
            ) {
                sms = await this.examplesms.send(to, body);
            }
            if (
                this.configService.get('sms.active_provider') ===
                SMS_PROVIDERS.TWILIO
            ) {
                sms = await this.twilioService.client.messages.create({
                    from: this.configService.get('twilio.phone_number'),
                    to,
                    body,
                });
            }
            return sms;
        } catch (error) {
            throw new HttpException(
                'Error occurred sending sms',
                HttpStatus.BAD_REQUEST,
            );
        }
    }
    async sendMany(numbers: string[], body: string) {
        const promises = numbers.map((email) => this.send(email, body));
        return Promise.all(promises);
    }
}

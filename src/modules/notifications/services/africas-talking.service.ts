import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'examplesms-ts';

@Injectable()
export class ExampleSMSService {
    private client: any;
    constructor(private readonly configService: ConfigService) {
        this.client = new Client({
            apiKey: this.configService.get('examplesms.api_key'),
            username: this.configService.get('examplesms.username'),
        });
    }

    async send(to: string, body: string): Promise<any> {
        try {
            const smsObject = await this.client.sendSms({
                to,
                message: body,
                from: this.configService.get('africastaliking.phone_number'),
            });
            console.log(JSON.stringify(smsObject));
            return smsObject;
        } catch (error) {
            throw new HttpException(
                'Error occurred sending sms',
                HttpStatus.BAD_REQUEST,
            );
        }
    }
}

import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { createHmac } from 'crypto';
import { PaystackGateway } from '../../gateways/paystack.gateway';
import { FlutterWaveGateway } from '../../gateways/flutterwave.gateway';

@Injectable()
export class WebhookService {
    constructor(
        private readonly settingsService: SettingsService,
        private readonly paystackGateway: PaystackGateway,
        private readonly flutterwaveGateway: FlutterWaveGateway,
    ) {}
    async verifyPaystackOrigin(signature: string, body: any) {
        const secret = (await this.settingsService.get('PAYSTACK_SECRET_KEY'))
            .value;
        const hash = createHmac('sha512', secret)
            .update(JSON.stringify(body))
            .digest('hex');
        if (hash == signature) {
            return;
        }
        throw new HttpException('', HttpStatus.BAD_REQUEST);
    }

    async validatePaystackRequest(body: any) {
        const data = body.data;
        console.log(data);
        switch (body.event) {
            case 'charge.success': {
                const evt = data.metadata.for;
                if (evt == 'card-add') {
                    this.paystackGateway.validateAddCard(data);
                } else if (evt == 'ride-payment') {
                    this.paystackGateway.verify(data.reference);
                }
            }
        }
    }
    async validateFlutterwaveRequest(data: any) {
        switch (data.event) {
            case 'charge.completed':
                if (data['event.type'] == 'BANK_TRANSFER_TRANSACTION') {
                    await this.flutterwaveGateway.validateDriverPayment(
                        data.data.tx_ref,
                    );
                }
            //await this.flutterwaveGateway.verify(data.tx_ref);
        }
    }
}

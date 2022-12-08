import { Injectable } from '@nestjs/common';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { CreateTransactionDto } from '../../dto/create-transaction.dto';
import { PaystackGateway } from '../../gateways/paystack.gateway';

@Injectable()
export class GatewayService {
    constructor(private readonly settingsService:SettingsService,private readonly paystackGateway:PaystackGateway){}
    async initTransaction(dto:CreateTransactionDto){
        const currentGateway =  (await this.settingsService.get('CURRENT_GATEWAY')).value
        switch (currentGateway) {
            case 'PAYSTACK':
                return this.paystackGateway.initTransaction(dto)
            default:
                break;
        }
    }
}

import { Module } from '@nestjs/common';
import { BankAccountService } from './services/bank-account.service';
import { BankAccountController } from './controllers/bank-account.controller';
import { WebhookService } from './webhooks/services/webhook.service';
import { PaystackGateway } from './gateways/paystack.gateway';
import { WebhookController } from './webhooks/webhook.controller';
import { TransactionService } from './services/transaction.service';
import { GatewayService } from './services/gateway/gateway.service';
import { TransactionController } from './controllers/transaction.controller';
import { SettingsModule } from '../settings/settings.module';
import { UsersModule } from '../users/users.module';
import { HttpModule, HttpService } from '@nestjs/axios';
import { FlutterWaveGateway } from './gateways/flutterwave.gateway';
import { StripeModule } from './gateways/stripe.module';

@Module({
    imports: [
        SettingsModule,
        UsersModule,
        HttpModule.register({}),
        StripeModule.forRoot({ apiVersion: '2022-11-15', typescript: true }),
    ],
    providers: [
        BankAccountService,
        WebhookService,
        PaystackGateway,
        TransactionService,
        GatewayService,
        FlutterWaveGateway,
    ],
    controllers: [
        BankAccountController,
        WebhookController,
        TransactionController,
    ],
})
export class PaymentModule {}

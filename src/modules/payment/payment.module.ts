import { Module } from '@nestjs/common';
import { BankAccountService } from './services/bank-account.service';
import { BankAccountController } from './controllers/bank-account.controller';
import { WithdrawalRequestController } from './controllers/withdrawal-request.controller';
import { WithdrawalRequestService } from './services/withdrawal-request.service';

@Module({
    providers: [BankAccountService, WithdrawalRequestService],
    controllers: [BankAccountController, WithdrawalRequestController],
})
export class PaymentModule {}

import { Module } from '@nestjs/common';
import { BankAccountService } from './services/bank-account.service';
import { BankAccountController } from './controllers/bank-account.controller';

@Module({
    providers: [BankAccountService],
    controllers: [BankAccountController],
})
export class PaymentModule {}

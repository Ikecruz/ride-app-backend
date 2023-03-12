import { Inject, Injectable } from '@nestjs/common';
import { STRIPE_PROVIDER } from 'src/common/constants/constants';
import { UsersService } from 'src/modules/users/users.service';
import Stripe from 'stripe';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { BankAccountService } from '../services/bank-account.service';
import { TransactionService } from '../services/transaction.service';

@Injectable({})
export class StripeGateway {
    constructor(
        @Inject(STRIPE_PROVIDER) private readonly stripe: Stripe,
        private readonly transactionService: TransactionService,
        private readonly bankAccountService: BankAccountService,
        private readonly usersService: UsersService,
    ) {}

    async initTransaction(dto: CreateTransactionDto) {
        const reference = `STRIPE-REF-${Date.now().toString()}`;
        const transaction = await this.transactionService.create(
            dto,
            'stripe',
            reference,
        );
        const stripe = await this.stripe.checkout.sessions.create({
            line_items: [
                {
                    quantity: 1,
                    price_data: {
                        currency: dto.currency,
                        unit_amount: dto.amount * 100,
                    },
                },
            ],
            mode: 'payment',
            success_url: '',
            cancel_url: '',
            client_reference_id: `STRIPE-REF-${transaction.id}`,
        });
        return stripe.url;
    }
}

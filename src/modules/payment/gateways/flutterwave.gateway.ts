import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { catchError, lastValueFrom, map } from 'rxjs';
import { OrmService } from 'src/database/orm.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { UsersService } from 'src/modules/users/users.service';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { BankAccountService } from '../services/bank-account.service';
import { TransactionService } from '../services/transaction.service';

@Injectable()
export class FlutterWaveGateway {
    private PUBLIC_KEY: string;

    private HOST: string = 'https://api.flutterwave.com';
    private CALLBACK_URL: string = '';
    constructor(
        private readonly settingsService: SettingsService,
        private readonly httpService: HttpService,
        private readonly transactionService: TransactionService,
        private readonly bankAccountService: BankAccountService,
        private readonly usersService: UsersService,
    ) {}

    async initKeys() {
        const test_mode = await this.settingsService.get('FLUTTERWAVE_MODE');
        const secret_key = await (test_mode
            ? this.settingsService.get('FLUTTERWAVE_TEST_SECRET_KEY')
            : this.settingsService.get('FLUTTERWAVE_SECRET_KEY'));
        const public_key = await (test_mode
            ? this.settingsService.get('FLUTTERWAVE_TEST_PUBLIC_KEY')
            : this.settingsService.get('FLUTTERWAVE_PUBLIC_KEY'));

        return { secret_key: secret_key.value, public_key: public_key.value };
    }

    async initTransaction(dto: CreateTransactionDto) {
        const url = this.HOST + '/v3/payments';
        const keys = await this.initKeys();
        const Authorization = `Bearer ${keys.secret_key}`;
        const from = await this.usersService.findOne(dto.sender_id);
        const to = await this.usersService.findOne(dto.reciever_id);
        const transaction = await this.transactionService.create(
            dto,
            'flutterwave',
        );
        const data = {
            email: from.email,
            tx_ref: `FLUTERWAVE-REF-${transaction.id}`,
            amount: dto.amount,
            redirect_url: 'example.com',
            customer: {
                email: from.email,
                name: `${from.first_name} ${from.last_name}`,
            },
            metadata: {
                from: from.email,
                to: to.email,
                txnId: transaction.id,
            },
        };
        const headers = {
            Authorization,
        };
        const observable = this.httpService.post(url, data, { headers }).pipe(
            catchError((e) => {
                console.log(e);
                throw new HttpException(e.response.data, e.response.status);
            }),
            map((response) => response),
        );
        const response = await lastValueFrom(observable)
        console.log(response);
        
        if (
            response.status == HttpStatus.OK &&
            response.data.status == 'success'
        ) {
            return {
                success: true,
                url: response.data.data,
            };
        }
    }
    async verify(reference: string) {
        const keys = await this.initKeys();
        const Authorization = `Bearer ${keys.secret_key}`;
        const url = `${this.HOST}/transaction/verify_by_reference?txref=${reference}`;
        const headers = {
            Authorization,
        };
        const response = await this.httpService.axiosRef.get(url, {
            headers,
        });
        if (response.status == HttpStatus.OK && response.data.status == true) {
            const id = response.data.data.tx_ref.split('-')[2];
            const transaction = this.transactionService.update(id, {
                status: 'success',
            });
            return transaction;
        }
        return;
    }

    async createRecipient(user: User) {
        const url = `${this.HOST}/beneficiaries`;
        const keys = await this.initKeys();
        const Authorization = `Bearer ${keys.secret_key}`;
        if (user.paystack_recipient_code) {
            return;
        }
        const bank_info = await this.bankAccountService.getByUser(user.id);
        const headers = {
            Authorization,
        };
        const data = {
            bank_code: bank_info.bank_code,
            account_number: bank_info.account_number,
            name: bank_info.account_name,
        };
        const response = await this.httpService.axiosRef.post(url, data, {
            headers,
        });
        if (
            response.status == HttpStatus.CREATED &&
            response.data.status == true
        ) {
            return await this.usersService.updateFields(user.id, {
                paystack_recipient_code: response.data.data.recipient_code,
            });
        }
        throw new HttpException('error creating recipient', response.status);
    }

    async pay(user: User, amount: number, reason: string) {
        const url = `${this.HOST}/transfers`;
        const keys = await this.initKeys();
        const Authorization = `Bearer ${keys.secret_key}`;
        const bank_info = await this.bankAccountService.getByUser(user.id);
        await this.createRecipient(user);
        const headers = {
            Authorization,
        };
        const data = {
            account_bank: bank_info.bank_code,
            account_number: bank_info.account_name,
            narration: reason,
            amount,
        };
        const response = await this.httpService.axiosRef.post(url, data, {
            headers,
        });
        if (response.status == HttpStatus.OK && response.data.status == true) {
        }
    }
}

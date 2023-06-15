import { HttpService } from '@nestjs/axios';
import {
    forwardRef,
    HttpException,
    HttpStatus,
    Inject,
    Injectable,
} from '@nestjs/common';
import { Transaction, TransactionStatus, User } from '@prisma/client';
import { catchError, lastValueFrom, map } from 'rxjs';
import { TripsService } from 'src/modules/rides/services/trips.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { UsersService } from 'src/modules/users/users.service';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { BankAccountService } from '../services/bank-account.service';
import { TransactionService } from '../services/transaction.service';
import { paymentMeta } from 'src/common/types/paymentMeta';
import { CardService } from '../services/card.service';
import { PayDto } from '../dto/pay.dto';

@Injectable()
export class FlutterWaveGateway {
    private HOST: string = 'https://api.flutterwave.com';
    private AUTHORIZATION_HEADER: object = null;
    constructor(
        private readonly settingsService: SettingsService,
        private readonly httpService: HttpService,
        @Inject(forwardRef(() => TransactionService))
        private readonly transactionService: TransactionService,
        private readonly bankAccountService: BankAccountService,
        private readonly usersService: UsersService,
        private readonly tripService: TripsService,
        private readonly cardService: CardService,
    ) {}

    async initKeys() {
        const [secretKey, publicKey] = await Promise.all([
            this.settingsService.get('FLUTTERWAVE_SECRET_KEY'),
            this.settingsService.get('FLUTTERWAVE_PUBLIC_KEY'),
        ]);

        this.AUTHORIZATION_HEADER = {
            Authorization: `Bearer ${secretKey.value}`,
        };

        return { secretKey: secretKey.value, publicKey: publicKey.value };
    }

    async initTransaction(dto: CreateTransactionDto) {
        const INITIALIZE_URL = this.HOST + '/v3/payments';
        const reference = `FLUTERWAVE-REF-${Date.now().toString()}`;
        const trip = await this.tripService.find(dto.trip_id);
        const [from, to, transaction, _] = await Promise.all([
            this.usersService.findOne(trip.rider_id),
            this.usersService.findOne(trip.driver_id),
            this.transactionService.create(
                {
                    amount: trip.trip_fare.total_fare,
                    currency: trip.trip_fare.currency,
                    description: 'Payment for trip',
                    sender_id: trip.rider_id,
                    type: 'credit',
                },
                'flutterwave',
                reference,
            ),
            this.initKeys(),
        ]);
        const meta: paymentMeta = {
            for: 'ride-payment',
            id: transaction.id,
            trip_id: dto.trip_id,
        };
        const { status, data } = await lastValueFrom(
            this.httpService
                .post(
                    INITIALIZE_URL,
                    {
                        email: from.email,
                        tx_ref: reference,
                        amount: trip.trip_fare.total_fare,
                        redirect_url: 'example.com',
                        customer: {
                            email: from.email,
                            name: `${from.first_name} ${from.last_name}`,
                        },
                        meta,
                    },
                    { headers: this.AUTHORIZATION_HEADER },
                )
                .pipe(
                    catchError((e) => {
                        throw new HttpException(
                            e.response.data,
                            e.response.status,
                        );
                    }),
                    map((response) => response),
                ),
        );

        if (status == HttpStatus.OK && data.status == 'success') {
            return {
                success: true,
                url: data.data?.link,
            };
        }
    }

    async verify(ref: string) {
        await this.initKeys();
        const transaction = await this.transactionService.findOneByReference(
            ref,
        );
        const VERIFY_PAYMENT_URL = `${this.HOST}/v3/transactions/${transaction.reference}/verify`;

        try {
            const { status, data } = await this.httpService.axiosRef.get(
                VERIFY_PAYMENT_URL,
                {
                    headers: this.AUTHORIZATION_HEADER,
                },
            );

            if (![HttpStatus.OK, HttpStatus.CREATED].includes(status)) {
                throw new HttpException(data?.message, status);
            }
            const responseStatus: TransactionStatus = [
                TransactionStatus.success,
                TransactionStatus.declined,
                TransactionStatus.abandoned,
            ].includes(data.status)
                ? data.status
                : TransactionStatus.failed;
            if (
                (data.meta as paymentMeta).for == 'ride-payment' &&
                responseStatus == 'success'
            ) {
                await this.tripService.updateTripPay(data.meta.trip_id, {
                    paid: true,
                });
            }
            return await this.transactionService.update(transaction.id, {
                status: responseStatus,
            });
        } catch (error) {
            throw new HttpException(
                error?.response?.data?.message,
                error?.response?.status,
            );
        }
    }

    async createRecipient(user: User) {
        const CREATE_RECEIPEINT_URL = `${this.HOST}/beneficiaries`;
        const [bank_info, _] = await Promise.all([
            this.bankAccountService.getByUser(user.id),
            this.initKeys(),
        ]);
        if (user.paystack_recipient_code) {
            return;
        }

        try {
            const { status, data } = await this.httpService.axiosRef.post(
                CREATE_RECEIPEINT_URL,
                {
                    bank_code: bank_info.bank.code,
                    account_number: bank_info.account_number,
                    name: bank_info.account_name,
                },
                {
                    headers: this.AUTHORIZATION_HEADER,
                },
            );
            if (status == HttpStatus.CREATED && data.status == true) {
                return await this.usersService.updateFields(user.id, {
                    paystack_recipient_code: data.data.recipient_code,
                });
            }
            throw new HttpException('error creating recipient', status);
        } catch (error) {
            throw new HttpException(
                error?.response?.data,
                error?.response?.status,
            );
        }
    }

    async transfer(user: User, amount: number, reason: string) {
        const TRANSFER_URL = `${this.HOST}/transfers`;
        const [bank_info] = await Promise.all([
            this.bankAccountService.getByUser(user.id),
            this.createRecipient(user),
            this.initKeys(),
        ]);
        const { status, data } = await this.httpService.axiosRef.post(
            TRANSFER_URL,
            {
                account_bank: bank_info.bank.code,
                account_number: bank_info.account_name,
                narration: reason,
                amount,
            },
            {
                headers: this.AUTHORIZATION_HEADER,
            },
        );
        if (status == HttpStatus.OK && data.status == true) {
        }
    }

    async saveCard(email: string) {
        const INITIALIZE_URL = this.HOST + '/v3/payments';
        const user = await this.usersService.findByEmail(email);
        const reference = `FLUTERWAVE-REF-${Date.now().toString()}`;
        await this.initKeys();
        const meta = {
            recurring: true,
            for: 'card-add',
        };
        const { status, data } = await lastValueFrom(
            this.httpService
                .post(
                    INITIALIZE_URL,
                    {
                        email: email,
                        amount: 50,
                        tx_ref: reference,
                        redirect_url: 'example.com',
                        payment_options: 'card',
                        customer: {
                            email: email,
                            name: `${user.first_name} ${user.last_name}`,
                        },
                        meta,
                    },
                    { headers: this.AUTHORIZATION_HEADER },
                )
                .pipe(
                    catchError((error) => {
                        throw new HttpException(
                            error?.response?.data || 'Failed',
                            error?.response?.status || HttpStatus.BAD_REQUEST,
                        );
                    }),
                    map((response) => response),
                ),
        );

        if (status === HttpStatus.OK && data.status) {
            return { success: true, url: data.data?.link };
        }
    }

    async createCard(data: any) {
        const authorization = data.authorization;
        const email = data.customer.email;
        const card = {
            bank: authorization.bank,
            bin: authorization.bin,
            brand: authorization.brand,
            email,
            expiry_year: authorization.exp_year,
            expiry_month: authorization.exp_month,
            last_four_digits: authorization.last4,
            token: authorization.authorization_code,
        };
        const res = await this.cardService.create(card);
        console.log(res);
    }

    async chargeTrip(dto: CreateTransactionDto) {
        const INITIALIZE_URL = `${this.HOST}/v3/tokenized-charges`;
        const reference = `FLUTERWAVE-REF-${Date.now().toString()}`;
        const trip = await this.tripService.find(dto.trip_id);
        if (trip.trip_fare.payment_mode != 'card') {
            throw new HttpException(
                'Cant charge cash trip',
                HttpStatus.FAILED_DEPENDENCY,
            );
        }
        const [from, to, transaction, card, _] = await Promise.all([
            this.usersService.findOne(trip.rider_id),
            this.usersService.findOne(trip.driver_id),
            this.transactionService.create(
                {
                    amount: trip.trip_fare.total_fare,
                    currency: trip.trip_fare.currency,
                    description: 'Payment for trip',
                    sender_id: trip.rider_id,
                    type: 'credit',
                },
                'flutterwave',
                reference,
            ),
            this.cardService.findActive(trip.rider_id),
            this.initKeys(),
        ]);
        const meta: paymentMeta = {
            for: 'ride-payment',
            id: transaction.id,
            trip_id: dto.trip_id,
        };
        const { status, data } = await lastValueFrom(
            this.httpService
                .post(
                    INITIALIZE_URL,
                    {
                        email: from.email,
                        tx_ref: reference,
                        amount: trip.trip_fare.total_fare,
                        meta,
                        token: card.token,
                        currency: 'NGN',
                    },
                    { headers: this.AUTHORIZATION_HEADER },
                )
                .pipe(
                    catchError((error) => {
                        throw new HttpException(
                            error?.response?.data || 'Failed',
                            error?.response?.status || HttpStatus.BAD_REQUEST,
                        );
                    }),
                    map((response) => response),
                ),
        );

        if (status === HttpStatus.OK && data.status) {
            return data;
        }
    }

    async createVirtualAccount(id: number, dto: PayDto) {
        const URL = `${this.HOST}/v3/virtual-account-numbers`;
        const reference = `FLUTERWAVE-REF-${Date.now().toString()}`;
        const [user, { value: MINIMUM_PAYMENT_AMOUNT }] = await Promise.all([
            this.usersService.selectFirstRelated(
                {
                    id,
                    roles: {
                        some: {
                            role: {
                                name: 'driver',
                            },
                        },
                    },
                },
                {
                    id: true,
                    first_name: true,
                    last_name: true,
                    email: true,
                    account_balance: true,
                },
            ),
            this.settingsService.get('MINIMUM_PAYMENT_AMOUNT'),
            this.initKeys(),
        ]);

        if (!user) {
            throw new HttpException(
                'Driver records not matched',
                HttpStatus.NOT_FOUND,
            );
        }

        if (dto.amount < parseInt(MINIMUM_PAYMENT_AMOUNT)) {
            throw new HttpException(
                'Amount is less than payment amount',
                HttpStatus.BAD_REQUEST,
            );
        }
        if (Number(user.account_balance) >= 0) {
            throw new HttpException(
                'Driver is not owing ',
                HttpStatus.BAD_REQUEST,
            );
        }
        await this.transactionService.create(
            {
                amount: dto.amount,
                currency: 'NGN',
                description: 'Driver Payment',
                sender_id: id,
                type: 'credit',
            },
            'flutterwave',
            reference,
        );
        try {
            const { status, data } = await lastValueFrom(
                this.httpService
                    .post(
                        URL,
                        {
                            amount: dto.amount,
                            email: user.email,
                            frequency: 1,
                            tx_ref: reference,
                            narration: 'RIDE',
                            firstname: 'DRIVER',
                            lastname: 'Nobody',
                        },
                        { headers: this.AUTHORIZATION_HEADER },
                    )
                    .pipe(
                        catchError((e) => {
                            throw new HttpException(
                                e.response.data,
                                e.response.status,
                            );
                        }),
                        map((response) => response),
                    ),
            );
            console.log(status, '<>', data);

            return data;
        } catch (e) {
            return e;
        }
    }
    async validateDriverPayment(ref: string) {
        console.log(ref);
        const transaction = await this.transactionService.findOneByReference(
            ref,
        );
        await this.transactionService.update(transaction.id, {
            status: TransactionStatus.success,
        });
        const balance = transaction.user.account_balance.add(
            transaction.amount,
        );
        await this.usersService.updateFields(transaction.user.id, {
            account_balance: balance,
        });
    }
}

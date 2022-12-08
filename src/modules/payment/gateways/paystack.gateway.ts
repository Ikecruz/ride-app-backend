import { HttpService } from '@nestjs/axios';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { User } from '@prisma/client';
import { OrmService } from 'src/database/orm.service';
import { SettingsService } from 'src/modules/settings/services/settings.service';
import { UsersService } from 'src/modules/users/users.service';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { BankAccountService } from '../services/bank-account.service';
import { TransactionService } from '../services/transaction.service';

@Injectable()
export class PaystackGateway {
    private PUBLIC_KEY: string;
    private SECRET_KEY: string;
    private TEST_MODE: boolean;
    private HOST: string = 'api.paystack.co';
    private CALLBACK_URL: string = '';
    constructor(
        private readonly settingsService: SettingsService,
        private readonly httpService: HttpService,
        private readonly transactionService:TransactionService,
        private readonly  bankAccountService:BankAccountService,
        private readonly  usersService:UsersService
    ) {
        this.settingsService
            .get('PAYSTACK_MODE')
            .then((settings) => (this.TEST_MODE = (settings.value=="TEST")));
        if (this.TEST_MODE) {
            this.settingsService
                .get('PAYSTACK_TEST_PUBLIC_KEY')
                .then((setting) => (this.PUBLIC_KEY = setting.value));
            this.settingsService
                .get('PAYSTACK_TEST_SECRET_KEY')
                .then((setting) => (this.SECRET_KEY = setting.value));
            return;
        }
        this.settingsService
            .get('PAYSTACK_PUBLIC_KEY')
            .then((setting) => (this.PUBLIC_KEY = setting.value));
        this.settingsService
            .get('PAYSTACK_SECRET_KEY')
            .then((setting) => (this.SECRET_KEY = setting.value));
    }

    async initTransaction(
        dto:CreateTransactionDto
    ) {
        const url = this.HOST + '/transaction/initialize';
        const Authorization = `Bearer ${this.SECRET_KEY}`;
        const from = await this.usersService.findOne(dto.sender_id)
        const to = await this.usersService.findOne(dto.reciever_id)
        const transaction = await this.transactionService.create(dto,'paystack')
        const data = {
            email: from.email,
            reference: `PAYSTACK-REF-${transaction.id}`,
            metadata: {
                from: from.email,
                to: to.email,
                txnId:transaction.id
            },
        };
        const headers = {
            Authorization,
        };
        const response = await this.httpService.axiosRef.post(url, data, {
            headers,
        });
        if(response.status==HttpStatus.OK && response.data.status==true){
            return response.data.data
        }
        throw new HttpException('error initializing payment',response.status)
    }
    async verify(reference:string){
        const Authorization = `Bearer ${this.SECRET_KEY}`;
        const url = `${this.HOST}/transaction/verify/${reference}`

        const headers = {
            Authorization
        }
        const response = await this.httpService.axiosRef.get(url,{
            headers
        })
        if(response.status==HttpStatus.OK && response.data.status==true){
            const id = response.data.data.reference.split('-')[2]
            const transaction = this.transactionService.update(id,{
                status:'success'
            })
            return transaction
        }
        return 
    }

    async createRecipient(user:User){
        const url = `${this.HOST}/transferrecipient`
        const Authorization = `Bearer ${this.SECRET_KEY}`;
        const bank_info = await this.bankAccountService.getByUser(user.id)
        const headers = {
            Authorization
        }
        const data = {
            bank_code:bank_info.bank_code,
            account_number:bank_info.account_number,
            name:bank_info.account_name,
            type:'nuban'
        }
        const response = await this.httpService.axiosRef.post(url,data,{
            headers
        })
        if(response.status==HttpStatus.CREATED && response.data.status==true){
           return await this.usersService.updateFields(user.id,{
                paystack_recipient_code:response.data.data.recipient_code
            })
        }
        throw new HttpException('error creating recipient',response.status)
    }

    async pay(user:User,amount:number,reason:string){
        const url = `${this.HOST}/transfer`
        const Authorization = `Bearer ${this.SECRET_KEY}`;
        const  headers = {
            Authorization
        }
        const data = {
            source:'balance',
            reason,
            amount,
            recipient:user.paystack_recipient_code
        }
        const response = await this.httpService.axiosRef.post(url,data,{
            headers
        })
        if(response.status==HttpStatus.OK && response.data.status==true){

        }
    }
}

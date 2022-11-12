import { Body, Controller, Get, Patch, Post, Req } from '@nestjs/common';
import { AddBankInfoDto } from '../dto/add-bank-info.dto';
import { UpdateBankInfoDto } from '../dto/update-bank-info.dto';
import { PaymentService } from '../services/payment.service';

@Controller('payment')
export class PaymentController {
    constructor(private readonly paymentService:PaymentService){}
    @Post()
    add(@Body() addBankInfoDto:AddBankInfoDto,@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.paymentService.addDetails(addBankInfoDto,sub)
    }
    @Get()
    getAll(@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.paymentService.getDetails(sub)
    }
    @Patch()
    updateDetails(@Body() updateBankInfoDto:UpdateBankInfoDto,@Req() request){
        const { sub, ..._ }: { sub: number; _: any } = request.user;
        return this.paymentService.updateDetails(updateBankInfoDto,sub)
    }
}

import { Body, Controller, Post } from '@nestjs/common';
import { CreateTransactionDto } from '../dto/create-transaction.dto';
import { GatewayService } from '../services/gateway/gateway.service';

@Controller('transaction')
export class TransactionController {
    constructor(private readonly gatewayService:GatewayService){}
    @Post('init')
    init(@Body() body:CreateTransactionDto){
        return this.gatewayService.initTransaction(body)
    }
}
